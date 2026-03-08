/**
 * CouncilAtmosphereLayer Component
 * 
 * Creates a living, ambient background for The Little Council chamber.
 * Features floating particles, magical glow effects, and subtle environmental motion.
 * 
 * Visual direction: Premium fantasy-meets-engineering council chamber
 */

'use client';

import React, { useMemo } from 'react';
import { cn } from '@/lib/utils';

export interface CouncilAtmosphereLayerProps {
  /** Whether to enable particle effects */
  enableParticles?: boolean;
  /** Whether to enable glow effects */
  enableGlow?: boolean;
  /** Whether to enable floor treatment */
  enableFloor?: boolean;
  /** Intensity of effects (0.0 to 1.0) */
  intensity?: number;
  /** Additional CSS class */
  className?: string;
}

// Particle configuration for ambient floating effects
interface Particle {
  id: number;
  type: 'gold' | 'arcane';
  size: number;
  left: string;
  delay: number;
  duration: number;
  opacity: number;
}

export function CouncilAtmosphereLayer({
  enableParticles = true,
  enableGlow = true,
  enableFloor = true,
  intensity = 1.0,
  className,
}: CouncilAtmosphereLayerProps) {
  // Generate particle configurations
  const particles = useMemo<Particle[]>(() => {
    if (!enableParticles) return [];
    
    const particleCount = Math.floor(15 * intensity);
    return Array.from({ length: particleCount }, (_, i) => ({
      id: i,
      type: Math.random() > 0.5 ? 'gold' : 'arcane',
      size: Math.random() * 4 + 2,
      left: `${Math.random() * 100}%`,
      delay: Math.random() * 8,
      duration: 6 + Math.random() * 6,
      opacity: 0.3 + Math.random() * 0.4,
    }));
  }, [enableParticles, intensity]);

  return (
    <div 
      className={cn(
        'absolute inset-0 pointer-events-none overflow-hidden',
        className
      )}
      aria-hidden="true"
    >
      {/* Primary chamber glow - central arcane radiance */}
      {enableGlow && (
        <>
          {/* Main central glow */}
          <div 
            className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{
              width: '120%',
              height: '80%',
              background: `radial-gradient(
                ellipse 50% 40% at 50% 40%,
                rgba(124, 58, 237, ${0.08 * intensity}) 0%,
                rgba(139, 92, 246, ${0.04 * intensity}) 30%,
                transparent 60%
              )`,
            }}
          />
          
          {/* Secondary gold accent glow */}
          <div 
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{
              width: '80%',
              height: '60%',
              background: `radial-gradient(
                ellipse 60% 50% at 50% 50%,
                rgba(212, 168, 83, ${0.05 * intensity}) 0%,
                transparent 50%
              )`,
            }}
          />
          
          {/* Top spotlight effect */}
          <div 
            className="absolute top-0 left-1/2 -translate-x-1/2"
            style={{
              width: '40%',
              height: '50%',
              background: `linear-gradient(
                to bottom,
                rgba(139, 92, 246, ${0.06 * intensity}) 0%,
                transparent 70%
              )`,
            }}
          />
          
          {/* Left member glow zone */}
          <div 
            className="absolute top-1/2 left-[20%] -translate-x-1/2 -translate-y-1/2"
            style={{
              width: '25%',
              height: '50%',
              background: `radial-gradient(
                ellipse at center,
                rgba(59, 130, 246, ${0.04 * intensity}) 0%,
                transparent 60%
              )`,
            }}
          />
          
          {/* Right member glow zone */}
          <div 
            className="absolute top-1/2 right-[20%] translate-x-1/2 -translate-y-1/2"
            style={{
              width: '25%',
              height: '50%',
              background: `radial-gradient(
                ellipse at center,
                rgba(34, 197, 94, ${0.04 * intensity}) 0%,
                transparent 60%
              )`,
            }}
          />
        </>
      )}

      {/* Floating particles */}
      {enableParticles && particles.map((particle) => (
        <div
          key={particle.id}
          className={cn(
            'council-particle',
            particle.type === 'gold' ? 'council-particle-gold' : 'council-particle-arcane'
          )}
          style={{
            width: particle.size,
            height: particle.size,
            left: particle.left,
            bottom: '-20px',
            animationDelay: `${particle.delay}s`,
            animationDuration: `${particle.duration}s`,
            '--particle-opacity': particle.opacity,
          } as React.CSSProperties}
        />
      ))}

      {/* Floor treatment - platform/stage effect */}
      {enableFloor && (
        <>
          {/* Floor gradient */}
          <div 
            className="absolute bottom-0 left-0 right-0 h-48"
            style={{
              background: `linear-gradient(
                to top,
                rgba(13, 15, 26, ${0.8 * intensity}) 0%,
                rgba(13, 15, 26, ${0.4 * intensity}) 40%,
                transparent 100%
              )`,
            }}
          />
          
          {/* Council platform line */}
          <div 
            className="absolute bottom-32 left-1/2 -translate-x-1/2"
            style={{
              width: '70%',
              height: '1px',
              background: `linear-gradient(
                to right,
                transparent 0%,
                rgba(212, 168, 83, ${0.3 * intensity}) 30%,
                rgba(139, 92, 246, ${0.3 * intensity}) 50%,
                rgba(212, 168, 83, ${0.3 * intensity}) 70%,
                transparent 100%
              )`,
            }}
          />
          
          {/* Platform glow */}
          <div 
            className="absolute bottom-28 left-1/2 -translate-x-1/2"
            style={{
              width: '60%',
              height: '40px',
              background: `linear-gradient(
                to top,
                transparent 0%,
                rgba(124, 58, 237, ${0.08 * intensity}) 100%
              )`,
              filter: 'blur(8px)',
            }}
          />
          
          {/* Corner decorative elements */}
          <div 
            className="absolute bottom-8 left-8"
            style={{
              width: '60px',
              height: '60px',
              borderLeft: `1px solid rgba(212, 168, 83, ${0.2 * intensity})`,
              borderBottom: `1px solid rgba(212, 168, 83, ${0.2 * intensity})`,
            }}
          />
          <div 
            className="absolute bottom-8 right-8"
            style={{
              width: '60px',
              height: '60px',
              borderRight: `1px solid rgba(212, 168, 83, ${0.2 * intensity})`,
              borderBottom: `1px solid rgba(212, 168, 83, ${0.2 * intensity})`,
            }}
          />
        </>
      )}

      {/* Vignette effect */}
      <div 
        className="absolute inset-0"
        style={{
          background: `radial-gradient(
            ellipse 70% 60% at 50% 50%,
            transparent 30%,
            rgba(13, 15, 26, ${0.3 * intensity}) 100%
          )`,
        }}
      />
    </div>
  );
}

export default CouncilAtmosphereLayer;
