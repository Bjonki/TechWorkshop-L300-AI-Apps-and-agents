/**
 * Environmental Glow Effects
 * 
 * CSS-based glow, vignette, and ambient lighting effects
 * for the council scene. Uses CSS gradients and filters
 * for GPU-accelerated atmospheric polish.
 */

'use client';

import React, { useMemo, useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { GlowConfig, AmbientConfig } from './AtmosphereConfig';

// ============================================================
// TYPES
// ============================================================

interface EnvironmentalGlowProps {
  /** Glow configuration */
  glowConfig: GlowConfig;
  /** Ambient configuration */
  ambientConfig: AmbientConfig;
  /** Current council state */
  councilState?: 'idle' | 'thinking' | 'responding' | 'complete';
  /** Active agent ID for targeted glow */
  activeAgentId?: string;
  /** Additional className */
  className?: string;
}

// ============================================================
// COMPONENT
// ============================================================

export function EnvironmentalGlow({
  glowConfig,
  ambientConfig,
  councilState = 'idle',
  activeAgentId,
  className,
}: EnvironmentalGlowProps) {
  const [flickerIntensity, setFlickerIntensity] = useState(1);
  
  // Torchlight flicker effect
  useEffect(() => {
    if (!ambientConfig.enabled || !ambientConfig.torchlight) return;
    
    let frameId: number;
    let lastTime = 0;
    
    const flicker = (time: number) => {
      if (time - lastTime > 100) {
        // Random flicker intensity
        const base = 1 - ambientConfig.flickerIntensity;
        const variation = Math.random() * ambientConfig.flickerIntensity * 2;
        setFlickerIntensity(base + variation);
        lastTime = time;
      }
      frameId = requestAnimationFrame(flicker);
    };
    
    frameId = requestAnimationFrame(flicker);
    return () => cancelAnimationFrame(frameId);
  }, [ambientConfig.enabled, ambientConfig.torchlight, ambientConfig.flickerIntensity]);
  
  // Calculate glow intensity based on state
  const glowIntensity = useMemo(() => {
    if (!glowConfig.enabled) return 0;
    
    const base = glowConfig.platformIntensity;
    switch (councilState) {
      case 'thinking': return base * 1.5;
      case 'responding': return base * 2;
      case 'complete': return base * 1.2;
      default: return base;
    }
  }, [glowConfig.enabled, glowConfig.platformIntensity, councilState]);
  
  // Select glow color based on state
  const activeColor = useMemo(() => {
    switch (councilState) {
      case 'thinking': return glowConfig.arcaneColor;
      case 'responding': return glowConfig.goldColor;
      case 'complete': return '#10b981'; // Success green
      default: return glowConfig.arcaneColor;
    }
  }, [councilState, glowConfig.arcaneColor, glowConfig.goldColor]);
  
  return (
    <div 
      className={cn('absolute inset-0 pointer-events-none overflow-hidden', className)}
      aria-hidden="true"
    >
      {/* Depth gradient floor effect */}
      {ambientConfig.enabled && ambientConfig.depthGradient && (
        <div 
          className="absolute inset-x-0 bottom-0 h-1/2"
          style={{
            background: `linear-gradient(to top, 
              rgba(0, 0, 0, 0.4) 0%, 
              rgba(0, 0, 0, 0.2) 30%,
              transparent 100%
            )`,
          }}
        />
      )}
      
      {/* Central platform glow */}
      {glowConfig.enabled && (
        <div 
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/4"
          style={{
            width: '60%',
            height: '30%',
            background: `radial-gradient(ellipse at center,
              ${activeColor}${Math.round(glowIntensity * 255).toString(16).padStart(2, '0')} 0%,
              transparent 70%
            )`,
            filter: `blur(40px)`,
            opacity: flickerIntensity,
            transition: `background ${glowConfig.pulseSpeed / 2}ms ease-in-out`,
          }}
        />
      )}
      
      {/* Arcane circle glow pulse */}
      {glowConfig.enabled && councilState !== 'idle' && (
        <div 
          className={cn(
            'absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/4',
            'animate-pulse-glow',
          )}
          style={{
            width: '40%',
            height: '20%',
            background: `radial-gradient(ellipse at center,
              ${glowConfig.arcaneColor}30 0%,
              transparent 60%
            )`,
            filter: 'blur(20px)',
            '--pulse-speed': `${glowConfig.pulseSpeed}ms`,
          } as React.CSSProperties}
        />
      )}
      
      {/* Edge torchlight glow (left) */}
      {ambientConfig.enabled && ambientConfig.torchlight && (
        <>
          <div 
            className="absolute left-0 top-1/4 w-24 h-48"
            style={{
              background: `radial-gradient(ellipse at left center,
                ${glowConfig.goldColor}15 0%,
                transparent 70%
              )`,
              filter: 'blur(30px)',
              opacity: flickerIntensity,
            }}
          />
          <div 
            className="absolute right-0 top-1/4 w-24 h-48"
            style={{
              background: `radial-gradient(ellipse at right center,
                ${glowConfig.goldColor}15 0%,
                transparent 70%
              )`,
              filter: 'blur(30px)',
              opacity: flickerIntensity,
            }}
          />
        </>
      )}
      
      {/* Vignette effect */}
      {ambientConfig.enabled && ambientConfig.vignette && (
        <div 
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse at center,
              transparent 40%,
              rgba(0, 0, 0, ${ambientConfig.vignetteIntensity}) 100%
            )`,
          }}
        />
      )}
      
      {/* Active agent highlight beam */}
      {glowConfig.enabled && activeAgentId && councilState === 'responding' && (
        <div 
          className="absolute left-1/2 top-0 -translate-x-1/2 w-32 h-full animate-spotlight"
          style={{
            background: `linear-gradient(to bottom,
              ${glowConfig.goldColor}10 0%,
              ${glowConfig.goldColor}25 40%,
              transparent 70%
            )`,
            filter: 'blur(20px)',
          }}
        />
      )}
      
      {/* Inline keyframes */}
      <style jsx>{`
        @keyframes pulse-glow {
          0%, 100% { opacity: 0.6; transform: translate(-50%, -25%) scale(1); }
          50% { opacity: 1; transform: translate(-50%, -25%) scale(1.05); }
        }
        
        @keyframes spotlight {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
        
        .animate-pulse-glow {
          animation: pulse-glow var(--pulse-speed, 3000ms) ease-in-out infinite;
        }
        
        .animate-spotlight {
          animation: spotlight 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

export default EnvironmentalGlow;
