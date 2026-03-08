/**
 * AnimatedEntrance Component
 * 
 * Provides reusable entrance animations for components.
 * Uses framer-motion for smooth, interruptible animations.
 * 
 * Usage:
 * <AnimatedEntrance type="fade" delay={0.1}>
 *   <YourComponent />
 * </AnimatedEntrance>
 */

'use client';

import React from 'react';
import { motion, Variants, useReducedMotion } from 'framer-motion';

// Types
type EntranceType = 'fade' | 'slide' | 'scale' | 'blur';
type SlideDirection = 'up' | 'down' | 'left' | 'right';

interface AnimatedEntranceProps {
  children: React.ReactNode;
  type?: EntranceType;
  direction?: SlideDirection;
  delay?: number;
  duration?: number;
  className?: string;
  /** Set to true to disable animation */
  disabled?: boolean;
}

/**
 * Get hidden state based on animation type
 */
function getHiddenState(type: EntranceType, direction: SlideDirection): Record<string, number | string> {
  const offset = 20;
  
  switch (type) {
    case 'fade':
      return { opacity: 0 };
    case 'slide':
      return {
        opacity: 0,
        y: direction === 'up' ? offset : direction === 'down' ? -offset : 0,
        x: direction === 'left' ? offset : direction === 'right' ? -offset : 0,
      };
    case 'scale':
      return { opacity: 0, scale: 0.95 };
    case 'blur':
      return { opacity: 0, filter: 'blur(8px)' };
    default:
      return { opacity: 0 };
  }
}

/**
 * AnimatedEntrance - Wrapper for entrance animations
 * 
 * Respects user's prefers-reduced-motion setting.
 */
export function AnimatedEntrance({
  children,
  type = 'fade',
  direction = 'up',
  delay = 0,
  duration = 0.3,
  className,
  disabled = false,
}: AnimatedEntranceProps) {
  const prefersReducedMotion = useReducedMotion();
  
  // Skip animation if disabled or user prefers reduced motion
  if (disabled || prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const variants: Variants = {
    hidden: getHiddenState(type, direction),
    visible: {
      opacity: 1,
      y: 0,
      x: 0,
      scale: 1,
      filter: 'blur(0px)',
    },
  };

  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="visible"
      variants={variants}
      transition={{
        duration,
        delay,
        ease: [0.25, 0.46, 0.45, 0.94], // easeOutQuad
      }}
    >
      {children}
    </motion.div>
  );
}

export default AnimatedEntrance;
