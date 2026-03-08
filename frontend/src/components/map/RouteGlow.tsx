/**
 * RouteGlow Component
 * 
 * SVG glowing path visualization for agent communication routes.
 * Shows active connections between agents with animated effects.
 * 
 * Usage:
 * <RouteGlow
 *   from={{ x: 100, y: 100 }}
 *   to={{ x: 300, y: 200 }}
 *   isActive={true}
 *   intensity="normal"
 * />
 */

'use client';

import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface Point {
  x: number;
  y: number;
}

type RouteIntensity = 'subtle' | 'normal' | 'bright';
type RouteStatus = 'idle' | 'active' | 'urgent';

interface RouteGlowProps {
  from: Point;
  to: Point;
  isActive?: boolean;
  status?: RouteStatus;
  color?: string;
  intensity?: RouteIntensity;
  animated?: boolean;
  curved?: boolean;
  className?: string;
}

// Intensity configurations
const INTENSITY_CONFIG: Record<RouteIntensity, { 
  strokeWidth: number; 
  glowWidth: number; 
  opacity: number;
}> = {
  subtle: { strokeWidth: 1, glowWidth: 4, opacity: 0.3 },
  normal: { strokeWidth: 2, glowWidth: 8, opacity: 0.5 },
  bright: { strokeWidth: 3, glowWidth: 12, opacity: 0.7 },
};

// Status colors
const STATUS_COLORS: Record<RouteStatus, string> = {
  idle: 'rgba(124, 58, 237, 0.4)',
  active: '#7c3aed',
  urgent: '#ef4444',
};

/**
 * Calculate control point for curved path
 */
function calculateControlPoint(from: Point, to: Point): Point {
  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len === 0) return { x: midX, y: midY };
  const offset = len * 0.15;
  return {
    x: midX - (dy / len) * offset,
    y: midY + (dx / len) * offset,
  };
}

/**
 * RouteGlow - SVG route path with animated glow
 * 
 * Features:
 * - Curved bezier paths
 * - Gradient glow effect
 * - Animated dash flow for active routes
 * - Particle effects for urgent status
 * - Respects reduced motion preferences
 */
export function RouteGlow({
  from,
  to,
  isActive = false,
  status = 'idle',
  color,
  intensity = 'normal',
  animated = true,
  curved = true,
  className,
}: RouteGlowProps) {
  const prefersReducedMotion = useReducedMotion();
  const config = INTENSITY_CONFIG[intensity];
  const strokeColor = color || STATUS_COLORS[status];
  const shouldAnimate = animated && !prefersReducedMotion;
  
  // Generate path data
  const pathData = useMemo(() => {
    if (curved) {
      const control = calculateControlPoint(from, to);
      return `M ${from.x} ${from.y} Q ${control.x} ${control.y} ${to.x} ${to.y}`;
    }
    return `M ${from.x} ${from.y} L ${to.x} ${to.y}`;
  }, [from.x, from.y, to.x, to.y, curved]);

  // Generate unique ID for gradient
  const gradientId = useMemo(
    () => `route-gradient-${Math.random().toString(36).substr(2, 9)}`,
    []
  );

  // Calculate path length for dash animation
  const pathLength = useMemo(() => {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    return Math.sqrt(dx * dx + dy * dy);
  }, [from.x, from.y, to.x, to.y]);

  return (
    <g className={cn('route-glow', className)}>
      {/* Gradient definition */}
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={strokeColor} stopOpacity="0.1" />
          <stop offset="50%" stopColor={strokeColor} stopOpacity="1" />
          <stop offset="100%" stopColor={strokeColor} stopOpacity="0.1" />
        </linearGradient>
        
        {/* Glow filter */}
        <filter id={`${gradientId}-glow`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Glow layer (background blur) - only for active or non-idle */}
      {(isActive || status !== 'idle') && (
        <motion.path
          d={pathData}
          fill="none"
          stroke={strokeColor}
          strokeWidth={config.glowWidth}
          strokeLinecap="round"
          initial={{ opacity: 0 }}
          animate={{ opacity: config.opacity * 0.5 }}
          filter={`url(#${gradientId}-glow)`}
        />
      )}

      {/* Main route path */}
      <motion.path
        d={pathData}
        fill="none"
        stroke={isActive ? `url(#${gradientId})` : strokeColor}
        strokeWidth={config.strokeWidth}
        strokeLinecap="round"
        strokeDasharray={isActive ? '8 4' : undefined}
        initial={{
          strokeDashoffset: 0,
          opacity: status === 'idle' ? 0.3 : 0.6,
        }}
        animate={{
          strokeDashoffset: shouldAnimate && isActive ? -24 : 0,
          opacity: isActive ? 1 : status === 'idle' ? 0.3 : 0.6,
        }}
        transition={
          shouldAnimate && isActive
            ? { strokeDashoffset: { duration: 1, repeat: Infinity, ease: 'linear' } }
            : { duration: 0.3 }
        }
      />

      {/* Animated particles along route (for urgent status) */}
      {status === 'urgent' && shouldAnimate && (
        <>
          <motion.circle
            r="3"
            fill={strokeColor}
            initial={{ offsetDistance: '0%' }}
            animate={{ offsetDistance: '100%' }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
            style={{ offsetPath: `path('${pathData}')` }}
          />
          <motion.circle
            r="2"
            fill={strokeColor}
            opacity={0.7}
            initial={{ offsetDistance: '0%' }}
            animate={{ offsetDistance: '100%' }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear', delay: 0.5 }}
            style={{ offsetPath: `path('${pathData}')` }}
          />
        </>
      )}

      {/* Flow direction indicator (pulse at destination) */}
      {isActive && (
        <motion.circle
          cx={to.x}
          cy={to.y}
          r="4"
          fill={strokeColor}
          initial={{ scale: 1, opacity: 0.7 }}
          animate={
            shouldAnimate
              ? { scale: [1, 1.3, 1], opacity: [0.7, 1, 0.7] }
              : { scale: 1, opacity: 0.7 }
          }
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
    </g>
  );
}

export default RouteGlow;
