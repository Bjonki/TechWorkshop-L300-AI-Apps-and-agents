/**
 * Tactical Council Chamber Component
 * 
 * A PixiJS-rendered tactical council chamber scene that replaces or 
 * augments the DOM-based LivingCouncilChamber. Players see a JRPG-style
 * strategic chamber with spatially placed council agents.
 * 
 * RENDERING OWNERSHIP:
 * ====================
 * This component owns:
 * - PixiJS canvas with chamber renderer
 * - Agent sprite positioning and animation
 * - Agent name labels (HTML overlays at z-15)
 * - Loading indicator
 * 
 * This component does NOT own:
 * - Session status badge (owned by TacticalCouncilScene at z-50)
 * - HUD overlays (owned by TacticalCouncilScene at z-40)
 * - Recommendations display (owned by TacticalLittleCouncilScreen)
 * 
 * LABEL POSITIONING:
 * Labels are positioned using the layout context's getAgentLabelPosition()
 * which converts scene coordinates to viewport coordinates. This ensures
 * labels stay properly aligned with PixiJS sprites regardless of scaling.
 * 
 * Z-INDEX LAYER (defined in tailwind.config.ts):
 * - Canvas: z-10 (scene region)
 * - Labels: z-15 (above canvas, below side panels)
 * 
 * See: RENDERING_ARCHITECTURE.md for full layer contract.
 */

'use client';

import React, { useCallback, useMemo, useEffect, useState, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Application, Container } from 'pixi.js';
// Use the lite renderer with PixiJS 8-compatible API
import { CouncilChamberRendererLite as CouncilChamberRenderer, CouncilAgent, CouncilChamberState } from './CouncilChamberRendererLite';
import { CouncilMember, CouncilConfig } from '@/types';
import { initializePixelRendering } from '../pixel-assets';
import {
  useSceneLayout,
  SCENE_DIMENSIONS,
  AGENT_FLOOR_POSITIONS,
} from './layout';

// ============================================================
// TYPES
// ============================================================

export interface TacticalCouncilChamberProps {
  /** Council configuration */
  config: CouncilConfig;
  
  /** Council members (from useCouncil hook) */
  members: CouncilMember[];
  
  /** IDs of members currently responding */
  respondingMemberIds?: string[];
  
  /** ID of the primary active speaker */
  activeSpeakerId?: string;
  
  /** Whether the council is processing */
  isProcessing?: boolean;
  
  /** Council animation state */
  councilState?: 'idle' | 'thinking' | 'responding' | 'complete';
  
  /** Callback when an agent is clicked */
  onAgentSelect?: (agentId: string) => void;
  
  /** Callback for insight refresh */
  onRefreshInsights?: (memberId: string) => void;
  
  /** Whether to show pixel canvas (false = DOM fallback) */
  enablePixelScene?: boolean;
  
  /** Additional className */
  className?: string;
}

// ============================================================
// MEMBER TO AGENT MAPPER
// ============================================================

function mapMemberToAgent(
  member: CouncilMember,
  respondingMemberIds: string[],
  activeSpeakerId?: string,
  isProcessing?: boolean
): CouncilAgent {
  // Determine state
  let state: CouncilAgent['state'] = 'idle';
  
  if (activeSpeakerId === member.id) {
    state = 'speaking';
  } else if (respondingMemberIds.includes(member.id)) {
    state = 'working';
  } else if (isProcessing) {
    state = 'thinking';
  }
  
  // Map role from member type
  const roleMap: Record<string, CouncilAgent['role']> = {
    'planner-agent': 'strategist',
    'workbench-orchestrator': 'coordinator',
    'builder-agent': 'executor',
  };
  
  return {
    id: member.id,
    name: member.name,
    role: roleMap[member.id] || 'executor',
    position: member.position as 'left' | 'center' | 'right',
    state,
    themeColor: parseInt(member.themeColor?.replace('#', '') || 'ffffff', 16),
  };
}

function mapCouncilStateToChamber(
  councilState?: 'idle' | 'thinking' | 'responding' | 'complete'
): CouncilChamberState['chamberState'] {
  switch (councilState) {
    case 'thinking': return 'deliberating';
    case 'responding': return 'responding';
    case 'complete': return 'complete';
    default: return 'idle';
  }
}

// ============================================================
// COMPONENT
// ============================================================

export function TacticalCouncilChamber({
  config,
  members,
  respondingMemberIds = [],
  activeSpeakerId,
  isProcessing = false,
  councilState = 'idle',
  onAgentSelect,
  onRefreshInsights,
  enablePixelScene = true,
  className,
}: TacticalCouncilChamberProps) {
  // Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<Application | null>(null);
  const rendererRef = useRef<CouncilChamberRenderer | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  
  // Layout context - provides proper scaling and positioning
  const layout = useSceneLayout();
  
  // State
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  
  // Scene transform state (for positioning HTML labels to match PixiJS content)
  const [sceneTransform, setSceneTransform] = useState<{
    scale: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);
  
  // Map members to agents
  const agents = useMemo<CouncilAgent[]>(() => {
    return members.map(member => 
      mapMemberToAgent(member, respondingMemberIds, activeSpeakerId, isProcessing)
    );
  }, [members, respondingMemberIds, activeSpeakerId, isProcessing]);
  
  // Map chamber state
  const chamberState = useMemo<CouncilChamberState>(() => ({
    agents,
    activeAgentId: activeSpeakerId,
    isProcessing,
    chamberState: mapCouncilStateToChamber(councilState),
  }), [agents, activeSpeakerId, isProcessing, councilState]);
  
  // Initialize PixiJS
  // FIXED: Use proven patterns from MinimalTacticalScene
  useEffect(() => {
    if (!enablePixelScene || !canvasRef.current) return;
    
    let mounted = true;
    
    const init = async () => {
      try {
        console.log('[TacticalCouncilChamber] Initializing PixiJS...');
        
        // Initialize pixel rendering globals
        initializePixelRendering();
        
        // CRITICAL FIX: Use fixed dimensions like MinimalTacticalScene
        // Instead of resizeTo which can fail with 0-sized containers
        const app = new Application();
        
        await app.init({
          width: SCENE_DIMENSIONS.width,
          height: SCENE_DIMENSIONS.height,
          background: 0x1a1a2e,
          antialias: false, // Pixel art = no antialiasing
          resolution: 1, // FIXED: Use simple resolution like MinimalTacticalScene
        });
        
        if (!mounted) {
          app.destroy();
          return;
        }
        
        appRef.current = app;
        
        // FIXED: Style canvas for responsive scaling like MinimalTacticalScene
        const canvas = app.canvas as HTMLCanvasElement;
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.objectFit = 'contain';
        canvas.style.imageRendering = 'pixelated';
        canvasRef.current!.appendChild(canvas);
        
        console.log('[TacticalCouncilChamber] Canvas mounted');
        
        // Create renderer
        const renderer = new CouncilChamberRenderer();
        await renderer.initialize();
        rendererRef.current = renderer;
        
        console.log('[TacticalCouncilChamber] Renderer initialized');
        
        // Add renderer container to stage
        // FIXED: No transform/scale needed - CSS handles responsive sizing
        const container = renderer.getContainer();
        app.stage.addChild(container);
        
        // Store scene transform for HTML label positioning
        // Labels use this to position relative to the canvas
        const updateTransformForLabels = () => {
          const canvasRect = canvasRef.current?.getBoundingClientRect();
          if (!canvasRect) return;
          
          // Calculate how the scene is actually displayed (after CSS object-fit)
          const displayAspect = canvasRect.width / canvasRect.height;
          const sceneAspect = SCENE_DIMENSIONS.width / SCENE_DIMENSIONS.height;
          
          let scale: number;
          let offsetX: number;
          let offsetY: number;
          
          if (displayAspect > sceneAspect) {
            // Container wider than scene - letterboxed left/right
            scale = canvasRect.height / SCENE_DIMENSIONS.height;
            const scaledWidth = SCENE_DIMENSIONS.width * scale;
            offsetX = (canvasRect.width - scaledWidth) / 2;
            offsetY = 0;
          } else {
            // Container taller than scene - letterboxed top/bottom
            scale = canvasRect.width / SCENE_DIMENSIONS.width;
            const scaledHeight = SCENE_DIMENSIONS.height * scale;
            offsetX = 0;
            offsetY = (canvasRect.height - scaledHeight) / 2;
          }
          
          setSceneTransform({ scale, offsetX, offsetY });
        };
        
        updateTransformForLabels();
        window.addEventListener('resize', updateTransformForLabels);
        
        // Start render loop
        let lastTime = performance.now();
        
        const animate = () => {
          if (!mounted) return;
          
          const now = performance.now();
          const delta = now - lastTime;
          lastTime = now;
          
          renderer.update(delta);
          
          animationFrameRef.current = requestAnimationFrame(animate);
        };
        
        animationFrameRef.current = requestAnimationFrame(animate);
        
        console.log('[TacticalCouncilChamber] ✓ Scene ready');
        setIsReady(true);
        
        // Cleanup resize listener
        return () => {
          window.removeEventListener('resize', updateTransformForLabels);
        };
        
      } catch (err) {
        console.error('[TacticalCouncilChamber] Failed to initialize:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
      }
    };
    
    init();
    
    return () => {
      mounted = false;
      
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      
      if (rendererRef.current) {
        rendererRef.current.destroy();
        rendererRef.current = null;
      }
      
      if (appRef.current) {
        appRef.current.destroy(true);
        appRef.current = null;
      }
    };
  }, [enablePixelScene]);
  
  // Update renderer state when props change
  useEffect(() => {
    if (rendererRef.current && isReady) {
      rendererRef.current.setState(chamberState);
    }
  }, [chamberState, isReady]);
  
  // REMOVED: Old resize handler that applied scale transforms
  // The new approach uses CSS object-fit and fixed canvas dimensions
  // Label transform updates are handled in the init effect
  
  // Error or unsupported fallback
  if (error || !enablePixelScene) {
    return (
      <div className={cn(
        'relative w-full h-full min-h-[400px]',
        'flex items-center justify-center',
        'bg-kingdom-bg',
        className
      )}>
        <div className="text-center text-kingdom-muted">
          <p>Tactical scene unavailable</p>
          <p className="text-xs mt-2">Using standard view</p>
        </div>
      </div>
    );
  }
  
  return (
    <div
      ref={containerRef}
      className={cn(
        'relative w-full h-full min-h-[400px]',
        'overflow-hidden',
        className
      )}
    >
      {/* PixiJS Canvas Container (z-10) */}
      <div
        ref={canvasRef}
        className={cn(
          'absolute inset-0 z-10',
          'transition-opacity duration-500',
          isReady ? 'opacity-100' : 'opacity-0',
        )}
        style={{
          imageRendering: 'pixelated',
        }}
      />
      
      {/* Loading overlay */}
      {!isReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-kingdom-bg">
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-kingdom-arcane/20 animate-pulse flex items-center justify-center">
              <span className="text-2xl">👑</span>
            </div>
            <p className="text-kingdom-muted text-sm">Preparing chamber...</p>
          </div>
        </div>
      )}
      
      {/* 
        Agent name labels (HTML overlay for crisp text)
        OWNERSHIP: These labels are anchored to PixiJS entity positions.
        They use z-15 to sit above the canvas but below side panels.
        Position calculation uses sceneTransform to match PixiJS content positioning.
      */}
      {isReady && agents.map(agent => {
        // Map agent position to floor position data
        const positionMap: Record<string, keyof typeof AGENT_FLOOR_POSITIONS> = {
          left: 'planner',
          center: 'orchestrator',
          right: 'builder',
        };
        const floorKey = positionMap[agent.position] || 'orchestrator';
        const floorPos = AGENT_FLOOR_POSITIONS[floorKey];
        
        // Calculate container-relative position using same transform as PixiJS content
        const posStyle = sceneTransform
          ? {
              left: `${sceneTransform.offsetX + floorPos.sceneX * sceneTransform.scale}px`,
              top: `${sceneTransform.offsetY + floorPos.floorY * sceneTransform.scale + (8 * sceneTransform.scale)}px`,
            }
          : {
              // Fallback percentages when transform not ready
              left: agent.position === 'center' ? '50%' 
                : agent.position === 'left' ? '25%' : '75%',
              top: agent.position === 'center' ? '45%' : '55%',
            };
        
        return (
          <div
            key={agent.id}
            className={cn(
              'absolute z-15 transform -translate-x-1/2',
              'text-center pointer-events-none',
              'transition-opacity duration-300',
              activeSpeakerId && activeSpeakerId !== agent.id ? 'opacity-60' : 'opacity-100',
            )}
            style={{
              left: posStyle.left,
              top: posStyle.top,
            }}
          >
            <div className={cn(
              'px-3 py-1 rounded-lg',
              'bg-kingdom-surface/80 backdrop-blur-sm',
              'border',
              agent.state === 'speaking' && 'ring-2 ring-offset-2 ring-offset-kingdom-bg',
            )}
            style={{
              borderColor: `#${agent.themeColor.toString(16).padStart(6, '0')}40`,
              ...(agent.state === 'speaking' && {
                ringColor: `#${agent.themeColor.toString(16).padStart(6, '0')}`,
              }),
            }}
            >
              <p className="text-sm font-medium text-kingdom-text">{agent.name}</p>
              <p className="text-xs text-kingdom-muted capitalize">{agent.role}</p>
            </div>
            
            {/* State indicator */}
            {agent.state !== 'idle' && (
              <div className="mt-2">
                <span className={cn(
                  'inline-block px-2 py-0.5 rounded text-xs',
                  agent.state === 'speaking' && 'bg-kingdom-gold/20 text-kingdom-gold',
                  agent.state === 'thinking' && 'bg-kingdom-arcane/20 text-kingdom-arcane-light animate-pulse',
                  agent.state === 'working' && 'bg-kingdom-success/20 text-kingdom-success',
                )}>
                  {agent.state === 'speaking' && '💬 Speaking'}
                  {agent.state === 'thinking' && '🤔 Thinking...'}
                  {agent.state === 'working' && '⚙️ Working'}
                </span>
              </div>
            )}
          </div>
        );
      })}
      
      {/* 
        NOTE: Processing indicator removed.
        Processing state is now displayed by HUD components:
        - ActiveFocusIndicator (shows focused agent with progress)
        - TacticalAgentRoster (shows agent status bars)
        - TacticalObjectiveBar (shows session phase)
        This avoids duplication and maintains clear ownership.
      */}
    </div>
  );
}

export default TacticalCouncilChamber;
