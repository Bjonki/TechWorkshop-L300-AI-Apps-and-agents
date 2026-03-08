/**
 * Tactical Council Scene
 * 
 * The complete tactical council scene with PixiJS chamber rendering
 * and HUD overlay integration. This component replaces/augments the
 * LivingCouncilChamber with a JRPG-style tactical experience.
 * 
 * Architecture:
 * - PixiJS canvas for pixel chamber rendering
 * - HTML overlay layer for HUD elements
 * - Slot-based composition for flexible layout
 * - Preserves all existing council contracts
 */

'use client';

import React, { ReactNode, useMemo, useRef, forwardRef, useImperativeHandle } from 'react';
import { cn } from '@/lib/utils';
import { CouncilConfig, CouncilMember } from '@/types';
import { TacticalCouncilChamber } from './TacticalCouncilChamber';
import { Crown, Sparkles } from 'lucide-react';
import { 
  CouncilAtmosphereLayer, 
  CouncilAtmosphereHandle,
  type AtmosphereConfig,
} from './atmosphere';
import { SceneLayoutProvider, useSceneLayout } from './layout';

// ============================================================
// TYPES
// ============================================================

export interface TacticalCouncilSceneProps {
  /** Council configuration */
  config: CouncilConfig;
  
  /** Council members */
  members: CouncilMember[];
  
  /** IDs of members currently responding */
  respondingMemberIds?: string[];
  
  /** ID of the primary/active speaker */
  activeSpeakerId?: string;
  
  /** Whether the council is processing */
  isProcessing?: boolean;
  
  /** Council animation state */
  councilState?: 'idle' | 'thinking' | 'responding' | 'complete';
  
  /** Enable the pixel scene (false = graceful degradation) */
  enablePixelScene?: boolean;
  
  /** Enable atmosphere effects */
  enableAtmosphere?: boolean;
  
  /** Atmosphere preset: 'full' | 'reduced' | 'minimal' | 'none' | 'auto' */
  atmospherePreset?: 'full' | 'reduced' | 'minimal' | 'none' | 'auto';
  
  /** Custom atmosphere configuration overrides */
  atmosphereConfig?: Partial<AtmosphereConfig>;
  
  /** Callback for member insights refresh */
  onRefreshInsights?: (memberId: string) => void;
  
  /** Header slot content */
  headerContent?: ReactNode;
  
  /** Footer slot content (e.g., input bar) */
  footerContent?: ReactNode;
  
  /** Left panel slot content */
  leftPanel?: ReactNode;
  
  /** Right panel slot content */
  rightPanel?: ReactNode;
  
  /** Overlay content (centered) */
  overlayContent?: ReactNode;
  
  /** Additional className */
  className?: string;
}

// ============================================================
// COMPONENT
// ============================================================

/** Handle for scene atmosphere effects */
export interface TacticalCouncilSceneHandle {
  /** Reference to atmosphere effects */
  atmosphere: CouncilAtmosphereHandle | null;
}

export const TacticalCouncilScene = forwardRef<
  TacticalCouncilSceneHandle,
  TacticalCouncilSceneProps
>(function TacticalCouncilScene({
  config,
  members,
  respondingMemberIds = [],
  activeSpeakerId,
  isProcessing = false,
  councilState = 'idle',
  enablePixelScene = true,
  enableAtmosphere = true,
  atmospherePreset = 'auto',
  atmosphereConfig,
  onRefreshInsights,
  headerContent,
  footerContent,
  leftPanel,
  rightPanel,
  overlayContent,
  className,
}, ref) {
  const atmosphereRef = useRef<CouncilAtmosphereHandle>(null);
  
  // Expose atmosphere handle
  useImperativeHandle(ref, () => ({
    atmosphere: atmosphereRef.current,
  }), []);
  
  // Session state indicator color
  const stateColor = useMemo(() => {
    switch (councilState) {
      case 'thinking': return 'kingdom-arcane';
      case 'responding': return 'kingdom-gold';
      case 'complete': return 'kingdom-success';
      default: return 'kingdom-muted';
    }
  }, [councilState]);
  
  return (
    <SceneLayoutProvider>
      <TacticalSceneInner
        config={config}
        members={members}
        respondingMemberIds={respondingMemberIds}
        activeSpeakerId={activeSpeakerId}
        isProcessing={isProcessing}
        councilState={councilState}
        enablePixelScene={enablePixelScene}
        enableAtmosphere={enableAtmosphere}
        atmospherePreset={atmospherePreset}
        atmosphereConfig={atmosphereConfig}
        onRefreshInsights={onRefreshInsights}
        headerContent={headerContent}
        footerContent={footerContent}
        leftPanel={leftPanel}
        rightPanel={rightPanel}
        overlayContent={overlayContent}
        atmosphereRef={atmosphereRef}
        className={className}
      />
    </SceneLayoutProvider>
  );
});

/**
 * Inner scene component that uses layout context
 */
interface TacticalSceneInnerProps extends Omit<TacticalCouncilSceneProps, never> {
  atmosphereRef: React.RefObject<CouncilAtmosphereHandle>;
}

function TacticalSceneInner({
  config,
  members,
  respondingMemberIds = [],
  activeSpeakerId,
  isProcessing = false,
  councilState = 'idle',
  enablePixelScene = true,
  enableAtmosphere = true,
  atmospherePreset = 'auto',
  atmosphereConfig,
  onRefreshInsights,
  headerContent,
  footerContent,
  leftPanel,
  rightPanel,
  overlayContent,
  atmosphereRef,
  className,
}: TacticalSceneInnerProps) {
  const layout = useSceneLayout();
  
  /**
   * RENDERING OWNERSHIP MODEL
   * ========================
   * 
   * This component owns the complete tactical screen composition.
   * It establishes clear layer contracts:
   * 
   * LAYER A: Page Shell (z-0)
   *   - Background gradient
   *   - Corner decorations (purely decorative)
   * 
   * LAYER B: Atmosphere (z-5)
   *   - Ambient particles
   *   - Environmental glow
   *   - Transition effects
   *   - Controlled by: CouncilAtmosphereLayer
   * 
   * LAYER C: Scene Content (z-10)
   *   - Top HUD region (header slot)
   *   - PixiJS tactical chamber (TacticalCouncilChamber)
   *   - Agent entity sprites (rendered by PixiJS)
   *   - Agent labels (HTML overlay, z-15 inside chamber)
   *   - Bottom HUD region (footer slot)
   * 
   * LAYER D: Overlays/Panels (z-20)
   *   - Side panels (left/right slots)
   *   - Centered overlay content
   * 
   * LAYER E: Floating UI (z-30)
   *   - Session status badge (upper right)
   *   - Notifications
   * 
   * HUD regions (top/bottom) do NOT overlap the scene.
   * They are laid out in a flex column to guarantee separation.
   */
  
  return (
    <div className={cn(
      'relative w-full h-full min-h-screen',
      'flex flex-col',
      'bg-kingdom-bg',
      className
    )}>
      {/* 
        LAYER A: Background gradient (z-0)
        Provides depth and atmosphere base.
        Purely decorative, no interaction.
      */}
      <div className="absolute inset-0 bg-gradient-to-b from-kingdom-bg via-kingdom-bg to-kingdom-arcane/5 pointer-events-none z-0" />
      
      {/*
        LAYER B: Atmosphere Effects (z-5)
        Ambient particles, environmental glow, transition effects.
        Owned by: CouncilAtmosphereLayer
        Does not affect layout or handle input.
      */}
      {enableAtmosphere && (
        <CouncilAtmosphereLayer
          ref={atmosphereRef}
          preset={atmospherePreset}
          config={atmosphereConfig}
          councilState={councilState}
          activeAgentId={activeSpeakerId}
          className="z-5"
        />
      )}
      
      {/* 
        LAYER C: Structured Content (z-10)
        Main layout: Top HUD -> Scene -> Bottom HUD
        Uses flex column to guarantee NO OVERLAP between HUD and scene.
        The PixiJS scene fills the remaining space between HUD regions.
      */}
      <div className="relative z-10 flex flex-col h-full">
        {/* 
          TOP HUD REGION (fixed height)
          Owned by: headerContent slot
          Contains: navigation, title, objective bar
        */}
        {headerContent && (
          <div 
            className="flex-shrink-0"
            style={{ height: `${layout.hudRegions.top.height}px` }}
          >
            {headerContent}
          </div>
        )}
        
        {/* 
          SCENE REGION (fills available space)
          Contains: PixiJS tactical chamber, side panels, overlays
          The chamber manages its own entity labels at z-15.
        */}
        <div className="flex-1 relative min-h-0">
          {/* 
            LAYER D: Side panels and overlays (z-20)
            Optional panels that float over the scene edges.
          */}
          <div className="absolute inset-0 flex pointer-events-none z-20">
            {/* Left panel */}
            {leftPanel && (
              <div className="flex-shrink-0 w-64 xl:w-80 p-4 pointer-events-auto">
                {leftPanel}
              </div>
            )}
            
            {/* Center spacer with overlay */}
            <div className="flex-1 flex items-center justify-center">
              {overlayContent && (
                <div className="pointer-events-auto">
                  {overlayContent}
                </div>
              )}
            </div>
            
            {/* Right panel */}
            {rightPanel && (
              <div className="flex-shrink-0 w-64 xl:w-80 p-4 pointer-events-auto">
                {rightPanel}
              </div>
            )}
          </div>
          
          {/* 
            PixiJS Scene Canvas (z-10)
            The tactical chamber with agents.
            Labels rendered inside as HTML overlays at z-15.
            Owned by: TacticalCouncilChamber
          */}
          <div className="absolute inset-0 z-10">
            <TacticalCouncilChamber
              config={config}
              members={members}
              respondingMemberIds={respondingMemberIds}
              activeSpeakerId={activeSpeakerId}
              isProcessing={isProcessing}
              councilState={councilState}
              enablePixelScene={enablePixelScene}
              onRefreshInsights={onRefreshInsights}
            />
          </div>
        </div>
        
        {/* 
          BOTTOM HUD REGION (auto height, max constrained)
          Owned by: footerContent slot
          Contains: agent roster, recommendations, messages, command console
          Uses backdrop blur to separate from scene visually.
        */}
        {footerContent && (
          <div 
            className="flex-shrink-0 bg-kingdom-bg/95 backdrop-blur-sm border-t border-kingdom-gold/10"
            style={{ maxHeight: `${layout.hudRegions.bottom.height}px` }}
          >
            {footerContent}
          </div>
        )}
      </div>
      
      {/* 
        LAYER E: Floating UI elements (z-30)
        Session status badge, notifications.
        These float above everything but don't block HUD input.
      */}
      <div className="absolute top-4 right-4 z-30">
        <SessionStatusBadge
          state={councilState}
          isProcessing={isProcessing}
        />
      </div>
      
      {/* Decorative corner elements */}
      <CornerDecoration position="top-left" />
      <CornerDecoration position="top-right" />
      <CornerDecoration position="bottom-left" />
      <CornerDecoration position="bottom-right" />
    </div>
  );
}

// ============================================================
// SUB-COMPONENTS
// ============================================================

interface SessionStatusBadgeProps {
  state: 'idle' | 'thinking' | 'responding' | 'complete';
  isProcessing: boolean;
}

function SessionStatusBadge({ state, isProcessing }: SessionStatusBadgeProps) {
  const stateConfig = {
    idle: { label: 'Ready', color: 'kingdom-muted', icon: '⚪' },
    thinking: { label: 'Deliberating', color: 'kingdom-arcane', icon: '🟣' },
    responding: { label: 'Responding', color: 'kingdom-gold', icon: '🟡' },
    complete: { label: 'Complete', color: 'kingdom-success', icon: '🟢' },
  };
  
  const config = stateConfig[state];
  
  return (
    <div className={cn(
      'flex items-center gap-2 px-3 py-1.5 rounded-lg',
      'bg-kingdom-surface/80 backdrop-blur-sm',
      'border border-kingdom-gold/20',
      'text-xs',
    )}>
      <span className={cn(
        'w-2 h-2 rounded-full',
        isProcessing && 'animate-pulse',
        state === 'idle' && 'bg-kingdom-muted',
        state === 'thinking' && 'bg-kingdom-arcane',
        state === 'responding' && 'bg-kingdom-gold',
        state === 'complete' && 'bg-kingdom-success',
      )} />
      <span className="text-kingdom-text">{config.label}</span>
    </div>
  );
}

interface CornerDecorationProps {
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

function CornerDecoration({ position }: CornerDecorationProps) {
  const positionClasses = {
    'top-left': 'top-0 left-0',
    'top-right': 'top-0 right-0 rotate-90',
    'bottom-left': 'bottom-0 left-0 -rotate-90',
    'bottom-right': 'bottom-0 right-0 rotate-180',
  };
  
  return (
    <div className={cn(
      'absolute w-16 h-16 pointer-events-none z-0',
      positionClasses[position]
    )}>
      <svg
        viewBox="0 0 64 64"
        className="w-full h-full text-kingdom-gold/10"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      >
        <path d="M0 0 L24 0 L24 4 L4 4 L4 24 L0 24 Z" />
        <path d="M8 8 L16 8 L16 10 L10 10 L10 16 L8 16 Z" />
      </svg>
    </div>
  );
}

export default TacticalCouncilScene;
