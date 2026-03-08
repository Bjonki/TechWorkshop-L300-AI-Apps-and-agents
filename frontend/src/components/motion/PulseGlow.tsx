/**
 * PulseGlow Component
 * 
 * Provides pulsing glow effect for active/highlighted elements.
 * Uses framer-motion for smooth, interruptible animations.
 * 
 * Usage:
 * <PulseGlow color="#d4a853" intensity="normal" enabled={isActive}>
 *   <AgentCard ... />
 * </PulseGlow>
 */

'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

type GlowIntensity = 'subtle' | 'normal' | 'bright';

interface PulseGlowProps {
  children: React.ReactNode;
  color?: string;
  intensity?: GlowIntensity;
  enabled?: boolean;
  className?: string;
}

// Intensity configurations
const intensityConfig: Record<GlowIntensity, { 
  opacityRange: [number, number]; 
  blur: number;
  scale: [number, number];
}> = {
  subtle: { opacityRange: [0.15, 0.25], blur: 10, scale: [1, 1.02] },
  normal: { opacityRange: [0.3, 0.5], blur: 20, scale: [1, 1.03] },
  bright: { opacityRange: [0.5, 0.7], blur: 30, scale: [1, 1.05] },
};

/**
 * PulseGlow - Wrapper for pulsing glow effects
 * 
 * Respects user's prefers-reduced-motion setting.
 */
export function PulseGlow({
  children,
  color = '#d4a853',
  intensity = 'normal',
  enabled = true,
  className,
}: PulseGlowProps) {
  const prefersReducedMotion = useReducedMotion();
  const config = intensityConfig[intensity];

  if (!enabled) {
    return <div className={className}>{children}</div>;
  }

  // Use static glow if reduced motion is preferred
  if (prefersReducedMotion) {
    return (
      <div className={cn('relative', className)}>
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            boxShadow: `0 0 ${config.blur}px ${color}`,
            opacity: config.opacityRange[0],
            borderRadius: 'inherit',
          }}
        />
        <div className="relative">{children}</div>
      </div>
    );
  }

  return (
    <div className={cn('relative', className)}>
      {/* Animated glow layer */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{
          borderRadius: 'inherit',
        }}
        animate={{
          boxShadow: [
            `0 0 ${config.blur}px ${color}`,
            `0 0 ${config.blur * 1.5}px ${color}`,
            `0 0 ${config.blur}px ${color}`,
          ],
          opacity: [config.opacityRange[0], config.opacityRange[1], config.opacityRange[0]],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
      {/* Content */}
      <div className="relative">{children}</div>
    </div>
  );
}

export default PulseGlow;
