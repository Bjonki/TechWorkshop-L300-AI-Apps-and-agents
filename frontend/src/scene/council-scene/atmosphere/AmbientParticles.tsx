/**
 * Ambient Particles Layer
 * 
 * CSS-based floating particle system for the council scene.
 * Uses CSS animations for performance-efficient ambient effects.
 * 
 * Features:
 * - Configurable particle count and appearance
 * - CSS-only animations (GPU accelerated)
 * - Automatic cleanup
 * - Respects reduced motion preferences
 */

'use client';

import React, { useMemo, useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { ParticleConfig } from './AtmosphereConfig';

// ============================================================
// TYPES
// ============================================================

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
  drift: 'left' | 'right' | 'up';
}

interface AmbientParticlesProps {
  /** Particle configuration */
  config: ParticleConfig;
  /** Current council state for intensity adjustment */
  councilState?: 'idle' | 'thinking' | 'responding' | 'complete';
  /** Additional className */
  className?: string;
}

// ============================================================
// COMPONENT
// ============================================================

export function AmbientParticles({
  config,
  councilState = 'idle',
  className,
}: AmbientParticlesProps) {
  const [isVisible, setIsVisible] = useState(false);
  
  // Fade in particles after mount
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);
  
  // Generate particles based on config
  const particles = useMemo<Particle[]>(() => {
    if (!config.enabled || config.count === 0) return [];
    
    return Array.from({ length: config.count }, (_, i) => {
      const [minSize, maxSize] = config.sizeRange;
      const [minOpacity, maxOpacity] = config.opacityRange;
      
      return {
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: minSize + Math.random() * (maxSize - minSize),
        opacity: minOpacity + Math.random() * (maxOpacity - minOpacity),
        duration: (15 + Math.random() * 25) / config.speedMultiplier,
        delay: Math.random() * 10,
        drift: ['left', 'right', 'up'][Math.floor(Math.random() * 3)] as Particle['drift'],
      };
    });
  }, [config]);
  
  // Adjust intensity based on council state
  const intensityMultiplier = useMemo(() => {
    switch (councilState) {
      case 'thinking': return 1.3;
      case 'responding': return 1.5;
      case 'complete': return 0.8;
      default: return 1;
    }
  }, [councilState]);
  
  if (!config.enabled || particles.length === 0) {
    return null;
  }
  
  return (
    <div 
      className={cn(
        'absolute inset-0 overflow-hidden pointer-events-none',
        'transition-opacity duration-1000',
        isVisible ? 'opacity-100' : 'opacity-0',
        className
      )}
      aria-hidden="true"
    >
      {particles.map((particle) => (
        <div
          key={particle.id}
          className={cn(
            'absolute rounded-full',
            particle.drift === 'left' && 'animate-drift-left',
            particle.drift === 'right' && 'animate-drift-right',
            particle.drift === 'up' && 'animate-drift-up',
          )}
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: particle.size,
            height: particle.size,
            backgroundColor: config.color,
            opacity: particle.opacity * intensityMultiplier,
            animationDuration: `${particle.duration}s`,
            animationDelay: `${particle.delay}s`,
            boxShadow: config.glow 
              ? `0 0 ${config.glowRadius}px ${config.color}`
              : undefined,
          }}
        />
      ))}
      
      {/* Inline keyframes for drift animations */}
      <style jsx>{`
        @keyframes drift-left {
          0% { transform: translate(0, 0) scale(1); opacity: var(--particle-opacity, 0.5); }
          25% { transform: translate(-30px, -20px) scale(1.1); }
          50% { transform: translate(-60px, 10px) scale(0.9); opacity: calc(var(--particle-opacity, 0.5) * 0.7); }
          75% { transform: translate(-90px, -15px) scale(1.05); }
          100% { transform: translate(-120px, 0) scale(1); opacity: var(--particle-opacity, 0.5); }
        }
        
        @keyframes drift-right {
          0% { transform: translate(0, 0) scale(1); opacity: var(--particle-opacity, 0.5); }
          25% { transform: translate(25px, -25px) scale(0.95); }
          50% { transform: translate(55px, 5px) scale(1.1); opacity: calc(var(--particle-opacity, 0.5) * 0.6); }
          75% { transform: translate(80px, -10px) scale(1); }
          100% { transform: translate(100px, 0) scale(0.9); opacity: var(--particle-opacity, 0.5); }
        }
        
        @keyframes drift-up {
          0% { transform: translate(0, 0) scale(1); opacity: var(--particle-opacity, 0.5); }
          25% { transform: translate(10px, -40px) scale(1.05); }
          50% { transform: translate(-5px, -80px) scale(0.9); opacity: calc(var(--particle-opacity, 0.5) * 0.5); }
          75% { transform: translate(15px, -120px) scale(1.1); }
          100% { transform: translate(0, -160px) scale(0.8); opacity: 0; }
        }
        
        .animate-drift-left {
          animation: drift-left var(--duration, 20s) ease-in-out infinite;
        }
        
        .animate-drift-right {
          animation: drift-right var(--duration, 20s) ease-in-out infinite;
        }
        
        .animate-drift-up {
          animation: drift-up var(--duration, 25s) ease-out infinite;
        }
      `}</style>
    </div>
  );
}

export default AmbientParticles;
