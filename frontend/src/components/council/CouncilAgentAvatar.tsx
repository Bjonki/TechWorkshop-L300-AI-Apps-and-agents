/**
 * CouncilAgentAvatar Component
 * 
 * Renders animated pixel art avatars for council members using PixiJS.
 * Supports multiple animation states with smooth transitions.
 * 
 * Features:
 * - PixiJS AnimatedSprite for frame-based animations
 * - Nearest-neighbor scaling for crisp pixel edges
 * - Graceful fallback to emoji icons when sprites unavailable
 * - Optional pedestal and particle effects
 * - Responsive sizing
 */

'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Application, Container, AnimatedSprite, Graphics, Texture } from 'pixi.js';
import { cn } from '@/lib/utils';
import {
  CouncilAgentId,
  AvatarAnimationState,
  CouncilAgentAvatarProps,
  LoadedAvatarSheet,
  getAvatarSheet,
  getAnimationSpeedMultiplier,
} from '@/lib/council-avatar-types';
import {
  loadAvatarSheet,
  getAnimationFPS,
  shouldAnimationLoop,
} from '@/lib/council-avatar-loader';

// Agent-specific fallback icons (used when sprites not loaded)
const FALLBACK_ICONS: Record<CouncilAgentId, string> = {
  'workbench-orchestrator': '👑',
  'planner-agent': '🎯',
  'builder-agent': '🔨',
};

// Theme colors for each agent
const AGENT_COLORS: Record<CouncilAgentId, string> = {
  'workbench-orchestrator': '#8b5cf6',
  'planner-agent': '#3b82f6',
  'builder-agent': '#22c55e',
};

export function CouncilAgentAvatar({
  agentId,
  animationState,
  size,
  themeColor,
  isHighlighted = false,
  isResponding = false,
  className,
  showPedestal = true,
  showParticles = false,
}: CouncilAgentAvatarProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<Application | null>(null);
  const spriteRef = useRef<AnimatedSprite | null>(null);
  const containerRef = useRef<Container | null>(null);
  const particleContainerRef = useRef<Container | null>(null);
  
  const [sheetData, setSheetData] = useState<LoadedAvatarSheet | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [useFallback, setUseFallback] = useState(false);
  
  const resolvedColor = themeColor || AGENT_COLORS[agentId];
  const config = getAvatarSheet(agentId);

  // Calculate canvas dimensions
  const canvasWidth = size;
  const canvasHeight = showPedestal ? size + 16 : size;

  // ============================================================
  // INITIALIZATION
  // ============================================================

  useEffect(() => {
    if (!canvasRef.current) return;

    let mounted = true;
    let app: Application | null = null;

    async function init() {
      try {
        // Load sprite sheet
        const sheet = await loadAvatarSheet(agentId);
        
        if (!mounted) return;
        
        setSheetData(sheet);
        
        if (sheet.fallback) {
          setUseFallback(true);
          setIsLoading(false);
          return;
        }

        // Initialize PixiJS
        app = new Application();
        await app.init({
          width: canvasWidth,
          height: canvasHeight,
          backgroundAlpha: 0,
          resolution: window.devicePixelRatio || 1,
          autoDensity: true,
          antialias: false, // Crisp pixels
        });

        if (!mounted || !canvasRef.current) {
          app.destroy(true);
          return;
        }

        // Append canvas
        canvasRef.current.appendChild(app.canvas);
        appRef.current = app;

        // Create main container
        const mainContainer = new Container();
        app.stage.addChild(mainContainer);
        containerRef.current = mainContainer;

        // Add pedestal if enabled
        if (showPedestal) {
          const pedestal = createPedestal(size, resolvedColor);
          pedestal.position.set(canvasWidth / 2, canvasHeight - 8);
          mainContainer.addChild(pedestal);
        }

        // Add particle container if enabled
        if (showParticles) {
          const particleContainer = new Container();
          mainContainer.addChild(particleContainer);
          particleContainerRef.current = particleContainer;
        }

        // Create animated sprite
        const idleFrames = sheet.animations.get('idle');
        if (idleFrames && idleFrames.length > 0) {
          const sprite = new AnimatedSprite(idleFrames);
          sprite.anchor.set(0.5, 1);
          sprite.position.set(canvasWidth / 2, showPedestal ? canvasHeight - 16 : canvasHeight);
          
          // Scale to fit
          const scale = Math.min(
            (size * 0.8) / config.frameWidth,
            (size * 0.9) / config.frameHeight
          );
          sprite.scale.set(scale);
          
          // Animation settings
          sprite.animationSpeed = getAnimationFPS('idle') / 60;
          sprite.loop = true;
          sprite.play();
          
          mainContainer.addChild(sprite);
          spriteRef.current = sprite;
        }

        setIsLoading(false);
      } catch (error) {
        console.error('[CouncilAgentAvatar] Init error:', error);
        setUseFallback(true);
        setIsLoading(false);
      }
    }

    init();

    return () => {
      mounted = false;
      if (appRef.current) {
        appRef.current.destroy(true, { children: true });
        appRef.current = null;
      }
      spriteRef.current = null;
      containerRef.current = null;
      particleContainerRef.current = null;
    };
  }, [agentId, size, canvasWidth, canvasHeight, resolvedColor, showPedestal, showParticles, config.frameWidth, config.frameHeight]);

  // ============================================================
  // ANIMATION STATE CHANGES
  // ============================================================

  useEffect(() => {
    const sprite = spriteRef.current;
    if (!sprite || !sheetData || useFallback) return;

    const frames = sheetData.animations.get(animationState);
    if (!frames || frames.length === 0) return;

    // Update textures
    sprite.textures = frames;
    sprite.animationSpeed = (getAnimationFPS(animationState) * getAnimationSpeedMultiplier(animationState)) / 60;
    sprite.loop = shouldAnimationLoop(animationState);
    sprite.gotoAndPlay(0);
  }, [animationState, sheetData, useFallback]);

  // ============================================================
  // RESPONDING/HIGHLIGHT EFFECTS
  // ============================================================

  useEffect(() => {
    const sprite = spriteRef.current;
    if (!sprite) return;

    // Apply visual feedback for responding state
    if (isResponding) {
      sprite.alpha = 1;
      // Subtle scale pulse could be added here via ticker
    } else {
      sprite.alpha = isHighlighted ? 1 : 0.95;
    }
  }, [isResponding, isHighlighted]);

  // ============================================================
  // PARTICLE EFFECTS
  // ============================================================

  useEffect(() => {
    if (!showParticles || !particleContainerRef.current || !appRef.current) return;

    const container = particleContainerRef.current;
    const particles: Graphics[] = [];
    const particleCount = 5;

    // Create initial particles
    for (let i = 0; i < particleCount; i++) {
      const particle = new Graphics()
        .circle(0, 0, 1.5)
        .fill({ color: parseInt(resolvedColor.replace('#', ''), 16), alpha: 0.3 });
      
      particle.position.set(
        Math.random() * canvasWidth,
        Math.random() * canvasHeight
      );
      (particle as any)._velocity = {
        x: (Math.random() - 0.5) * 0.3,
        y: -Math.random() * 0.5 - 0.2,
      };
      (particle as any)._life = Math.random();
      
      container.addChild(particle);
      particles.push(particle);
    }

    // Animate particles
    const ticker = appRef.current.ticker;
    const updateParticles = () => {
      for (const particle of particles) {
        const vel = (particle as any)._velocity;
        let life = (particle as any)._life;
        
        particle.position.x += vel.x;
        particle.position.y += vel.y;
        life -= 0.005;
        
        if (life <= 0 || particle.position.y < 0) {
          // Reset particle
          particle.position.set(
            Math.random() * canvasWidth,
            canvasHeight + 10
          );
          life = 1;
        }
        
        particle.alpha = life * 0.3;
        (particle as any)._life = life;
      }
    };

    ticker.add(updateParticles);

    return () => {
      ticker.remove(updateParticles);
      for (const particle of particles) {
        particle.destroy();
      }
    };
  }, [showParticles, canvasWidth, canvasHeight, resolvedColor]);

  // ============================================================
  // RENDER
  // ============================================================

  // Fallback rendering (emoji icon)
  if (useFallback || isLoading) {
    return (
      <div 
        className={cn(
          'relative flex items-center justify-center',
          'bg-kingdom-surface rounded-lg',
          isLoading && 'animate-pulse',
          className
        )}
        style={{ width: size, height: canvasHeight }}
      >
        {/* Glow effect */}
        <div 
          className="absolute inset-0 rounded-lg opacity-20"
          style={{
            background: `radial-gradient(circle at center, ${resolvedColor} 0%, transparent 70%)`,
          }}
        />
        
        {/* Fallback icon */}
        <span 
          className="text-4xl select-none"
          style={{ fontSize: size * 0.5 }}
        >
          {FALLBACK_ICONS[agentId]}
        </span>
        
        {/* Loading indicator */}
        {isLoading && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
            <div 
              className="w-4 h-4 border-2 rounded-full animate-spin"
              style={{ 
                borderColor: `${resolvedColor}40`,
                borderTopColor: resolvedColor,
              }}
            />
          </div>
        )}
      </div>
    );
  }

  // PixiJS canvas rendering
  return (
    <div 
      ref={canvasRef}
      className={cn(
        'relative overflow-hidden',
        className
      )}
      style={{ 
        width: canvasWidth, 
        height: canvasHeight,
        imageRendering: 'pixelated',
      }}
    />
  );
}

// ============================================================
// HELPER: CREATE PEDESTAL
// ============================================================

function createPedestal(size: number, color: string): Container {
  const container = new Container();
  const pedestalWidth = size * 0.6;
  const pedestalHeight = 12;
  
  // Parse color
  const colorNum = parseInt(color.replace('#', ''), 16);
  
  // Shadow
  const shadow = new Graphics()
    .ellipse(0, 4, pedestalWidth / 2, 6)
    .fill({ color: 0x000000, alpha: 0.3 });
  container.addChild(shadow);
  
  // Main pedestal
  const pedestal = new Graphics()
    .ellipse(0, 0, pedestalWidth / 2, pedestalHeight / 2)
    .fill({ color: colorNum, alpha: 0.4 });
  container.addChild(pedestal);
  
  // Highlight
  const highlight = new Graphics()
    .ellipse(0, -2, pedestalWidth / 3, pedestalHeight / 3)
    .fill({ color: 0xffffff, alpha: 0.1 });
  container.addChild(highlight);
  
  return container;
}

export default CouncilAgentAvatar;
