/**
 * FadeTransition Component
 * 
 * Provides fade transitions for content changes and route transitions.
 * Uses framer-motion AnimatePresence for smooth enter/exit animations.
 * 
 * Usage:
 * <FadeTransition show={isVisible}>
 *   <Modal ... />
 * </FadeTransition>
 */

'use client';

import React from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface FadeTransitionProps {
  children: React.ReactNode;
  show?: boolean;
  duration?: number;
  className?: string;
  /** Unique key for AnimatePresence to track element identity */
  transitionKey?: string | number;
  /** Optional slide direction combined with fade */
  slideDirection?: 'up' | 'down' | 'left' | 'right' | 'none';
  slideDistance?: number;
}

/**
 * FadeTransition - Wrapper for fade enter/exit animations
 * 
 * Respects user's prefers-reduced-motion setting.
 */
export function FadeTransition({
  children,
  show = true,
  duration = 0.2,
  className,
  transitionKey,
  slideDirection = 'none',
  slideDistance = 10,
}: FadeTransitionProps) {
  const prefersReducedMotion = useReducedMotion();

  // Calculate initial position offset based on slide direction
  const getSlideOffset = () => {
    if (slideDirection === 'none' || prefersReducedMotion) {
      return { x: 0, y: 0 };
    }
    switch (slideDirection) {
      case 'up':
        return { x: 0, y: slideDistance };
      case 'down':
        return { x: 0, y: -slideDistance };
      case 'left':
        return { x: slideDistance, y: 0 };
      case 'right':
        return { x: -slideDistance, y: 0 };
      default:
        return { x: 0, y: 0 };
    }
  };

  const offset = getSlideOffset();
  const animationDuration = prefersReducedMotion ? 0 : duration;

  return (
    <AnimatePresence mode="wait">
      {show && (
        <motion.div
          key={transitionKey}
          initial={{ 
            opacity: 0,
            x: offset.x,
            y: offset.y,
          }}
          animate={{ 
            opacity: 1,
            x: 0,
            y: 0,
          }}
          exit={{ 
            opacity: 0,
            x: offset.x,
            y: offset.y,
          }}
          transition={{ 
            duration: animationDuration,
            ease: 'easeOut',
          }}
          className={cn(className)}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default FadeTransition;
