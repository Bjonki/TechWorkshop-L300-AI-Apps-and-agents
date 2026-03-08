/**
 * StatusBadge Component
 * 
 * Reusable status indicator for agents, connections, and system states.
 * Supports multiple variants and optional pulse animation.
 * 
 * Usage:
 * <StatusBadge status="active" />
 * <StatusBadge status="busy" showLabel />
 * <StatusBadge status="error" pulse />
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export type BadgeStatus = 'active' | 'busy' | 'idle' | 'offline' | 'error' | 'connected' | 'disconnected';

interface StatusBadgeProps {
  status: BadgeStatus;
  showLabel?: boolean;
  pulse?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

// Status configurations
const STATUS_CONFIG: Record<BadgeStatus, { 
  color: string; 
  bgColor: string; 
  borderColor: string;
  label: string;
}> = {
  active: {
    color: 'bg-green-500',
    bgColor: 'bg-green-500/20',
    borderColor: 'border-green-500/30',
    label: 'Active',
  },
  busy: {
    color: 'bg-amber-500',
    bgColor: 'bg-amber-500/20',
    borderColor: 'border-amber-500/30',
    label: 'Busy',
  },
  idle: {
    color: 'bg-gray-400',
    bgColor: 'bg-gray-400/20',
    borderColor: 'border-gray-400/30',
    label: 'Idle',
  },
  offline: {
    color: 'bg-gray-600',
    bgColor: 'bg-gray-600/20',
    borderColor: 'border-gray-600/30',
    label: 'Offline',
  },
  error: {
    color: 'bg-red-500',
    bgColor: 'bg-red-500/20',
    borderColor: 'border-red-500/30',
    label: 'Error',
  },
  connected: {
    color: 'bg-kingdom-active',
    bgColor: 'bg-kingdom-active/20',
    borderColor: 'border-kingdom-active/30',
    label: 'Connected',
  },
  disconnected: {
    color: 'bg-red-500',
    bgColor: 'bg-red-500/20',
    borderColor: 'border-red-500/30',
    label: 'Disconnected',
  },
};

const SIZE_CONFIG = {
  sm: { dot: 'w-1.5 h-1.5', text: 'text-[10px]', padding: 'px-1.5 py-0.5' },
  md: { dot: 'w-2 h-2', text: 'text-xs', padding: 'px-2 py-1' },
  lg: { dot: 'w-2.5 h-2.5', text: 'text-sm', padding: 'px-3 py-1.5' },
};

/**
 * StatusBadge - Visual status indicator
 * 
 * Features:
 * - Color-coded status
 * - Optional pulse animation for active states
 * - Optional text label
 * - Multiple sizes
 */
export function StatusBadge({
  status,
  showLabel = false,
  pulse = false,
  size = 'md',
  className,
}: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  const sizeConfig = SIZE_CONFIG[size];

  // Auto-pulse for active/connected status if not explicitly set
  const shouldPulse = pulse || status === 'active' || status === 'connected';

  // Just the dot indicator
  if (!showLabel) {
    return (
      <span className={cn('relative inline-flex', className)}>
        <span className={cn('rounded-full', sizeConfig.dot, config.color)} />
        {shouldPulse && (
          <motion.span
            className={cn(
              'absolute inset-0 rounded-full',
              config.color,
              'opacity-50'
            )}
            animate={{
              scale: [1, 1.8, 1],
              opacity: [0.5, 0, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        )}
      </span>
    );
  }

  // Full badge with label
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded border',
        sizeConfig.padding,
        config.bgColor,
        config.borderColor,
        className
      )}
    >
      <span className={cn('relative inline-flex')}>
        <span className={cn('rounded-full', sizeConfig.dot, config.color)} />
        {shouldPulse && (
          <motion.span
            className={cn(
              'absolute inset-0 rounded-full',
              config.color,
              'opacity-50'
            )}
            animate={{
              scale: [1, 1.8, 1],
              opacity: [0.5, 0, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        )}
      </span>
      <span className={cn(sizeConfig.text, 'font-medium text-current')}>
        {config.label}
      </span>
    </span>
  );
}

export default StatusBadge;
