/**
 * HoverCard Component
 * 
 * Floating UI-based popover for agent/zone details on hover.
 * Uses @floating-ui/react for smart positioning with collision detection.
 * 
 * Usage:
 * <HoverCard trigger={<AgentTower ... />} agent={agent} />
 */

'use client';

import React, { useState, useRef } from 'react';
import {
  useFloating,
  autoUpdate,
  offset,
  flip,
  shift,
  useHover,
  useFocus,
  useDismiss,
  useRole,
  useInteractions,
  FloatingPortal,
  arrow,
  FloatingArrow,
  Placement,
} from '@floating-ui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Agent, AgentStatus } from '@/types';

interface HoverCardProps {
  trigger: React.ReactNode;
  agent: Agent;
  placement?: Placement;
  showStats?: boolean;
  showActions?: boolean;
  delay?: number;
  className?: string;
}

// Status badge colors
const STATUS_BADGE_STYLES: Record<AgentStatus, string> = {
  active: 'bg-green-500/20 text-green-400 border-green-500/30',
  busy: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  idle: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  offline: 'bg-gray-600/20 text-gray-500 border-gray-600/30',
  error: 'bg-red-500/20 text-red-400 border-red-500/30',
};

/**
 * HoverCard - Agent detail popover with Floating UI
 * 
 * Features:
 * - Auto-placement with collision detection (flip/shift)
 * - Arrow positioning tracked to reference element
 * - Hover, focus, and dismiss interactions
 * - Accessible tooltip role
 * - Smooth enter/exit animations
 */
export function HoverCard({
  trigger,
  agent,
  placement = 'top',
  showStats = true,
  showActions = false,
  delay = 200,
  className,
}: HoverCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const arrowRef = useRef(null);

  // Floating UI setup with middleware
  const { refs, floatingStyles, context } = useFloating({
    open: isOpen,
    onOpenChange: setIsOpen,
    placement,
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(10),
      flip({
        fallbackAxisSideDirection: 'start',
      }),
      shift({ padding: 8 }),
      arrow({ element: arrowRef }),
    ],
  });

  // Interactions
  const hover = useHover(context, { 
    delay: { open: delay, close: 0 },
    move: false,
  });
  const focus = useFocus(context);
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: 'tooltip' });

  const { getReferenceProps, getFloatingProps } = useInteractions([
    hover,
    focus,
    dismiss,
    role,
  ]);

  return (
    <>
      {/* Trigger element */}
      <div 
        ref={refs.setReference} 
        {...getReferenceProps()}
        className="inline-block"
      >
        {trigger}
      </div>

      {/* Floating hover card */}
      <AnimatePresence>
        {isOpen && (
          <FloatingPortal>
            <motion.div
              ref={refs.setFloating}
              style={floatingStyles}
              {...getFloatingProps()}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className={cn(
                'z-50 min-w-[220px] max-w-[300px]',
                'bg-kingdom-surface/95 backdrop-blur-md',
                'border border-kingdom-gold/30',
                'rounded-lg shadow-kingdom-card',
                'p-3',
                className
              )}
            >
              {/* Header */}
              <div className="flex items-start gap-3 mb-2">
                {/* Avatar */}
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-lg"
                  style={{ backgroundColor: agent.themeColor || '#7c3aed' }}
                >
                  {agent.icon || agent.name.charAt(0)}
                </div>

                {/* Name and title */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-kingdom-text truncate">
                      {agent.name}
                    </span>
                    <span
                      className={cn(
                        'px-1.5 py-0.5 text-[10px] rounded border uppercase',
                        STATUS_BADGE_STYLES[agent.status]
                      )}
                    >
                      {agent.status}
                    </span>
                  </div>
                  <p className="text-xs text-kingdom-muted truncate">
                    {agent.title}
                  </p>
                </div>
              </div>

              {/* Description */}
              <p className="text-xs text-kingdom-muted leading-relaxed mb-2">
                {agent.description}
              </p>

              {/* Current task */}
              {agent.currentTask && (
                <div className="text-xs bg-kingdom-bg/50 rounded p-2 mb-2">
                  <span className="text-kingdom-dim">Working on: </span>
                  <span className="text-kingdom-text">{agent.currentTask}</span>
                </div>
              )}

              {/* Stats */}
              {showStats && agent.stats && (
                <div className="flex gap-3 text-xs border-t border-kingdom-gold/10 pt-2">
                  <div>
                    <span className="text-kingdom-dim">Tasks: </span>
                    <span className="text-kingdom-gold">{agent.stats.tasksCompleted}</span>
                  </div>
                  <div>
                    <span className="text-kingdom-dim">Success: </span>
                    <span className="text-green-400">{agent.stats.successRate}%</span>
                  </div>
                </div>
              )}

              {/* Actions */}
              {showActions && (
                <div className="flex gap-2 mt-2 pt-2 border-t border-kingdom-gold/10">
                  <button className="flex-1 px-2 py-1 text-xs bg-kingdom-gold/20 text-kingdom-gold rounded hover:bg-kingdom-gold/30 transition-colors">
                    Engage
                  </button>
                  <button className="px-2 py-1 text-xs text-kingdom-muted hover:text-kingdom-text transition-colors">
                    Details
                  </button>
                </div>
              )}

              {/* Arrow - positioned by Floating UI */}
              <FloatingArrow
                ref={arrowRef}
                context={context}
                className="fill-kingdom-surface/95"
                strokeWidth={1}
                stroke="rgba(212, 168, 83, 0.3)"
              />
            </motion.div>
          </FloatingPortal>
        )}
      </AnimatePresence>
    </>
  );
}

export default HoverCard;
