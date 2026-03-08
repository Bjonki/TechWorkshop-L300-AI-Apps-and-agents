/**
 * Tactical Objective Bar
 * 
 * A JRPG-inspired top header showing the current objective or active request.
 * Mimics the "battle header" pattern from classic tactical RPGs.
 * 
 * Features:
 * - Current objective/request display
 * - Session phase indicator
 * - Time elapsed tracker
 * - Turn/phase progression indicator
 * 
 * Design: Horizontal banner with pixel-perfect borders and status indicators.
 */

'use client';

import React, { useMemo, useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { 
  Target, 
  Clock, 
  Zap,
  AlertTriangle,
  CheckCircle2,
  Hourglass,
  MessageSquare,
  Brain,
  Sparkles,
} from 'lucide-react';
import { PixelDivider } from './TacticalHUDComponents';

// ============================================================
// TYPES
// ============================================================

export type SessionPhase = 
  | 'idle'           // Waiting for input
  | 'receiving'      // Input being typed
  | 'thinking'       // Council analyzing
  | 'deliberating'   // Council discussing
  | 'responding'     // Generating response
  | 'complete'       // Response delivered
  | 'error';         // Error state

export interface TacticalObjectiveBarProps {
  /** Current objective text (the user's query/request) */
  objective?: string;
  /** Session phase */
  phase: SessionPhase;
  /** Phase progress (0-100) */
  progress?: number;
  /** Turn number (message count) */
  turnNumber?: number;
  /** Session start time */
  sessionStartTime?: Date;
  /** Show time elapsed */
  showElapsedTime?: boolean;
  /** Custom phase label override */
  phaseLabel?: string;
  /** Additional CSS class */
  className?: string;
}

// ============================================================
// CONSTANTS
// ============================================================

const PHASE_CONFIG: Record<SessionPhase, {
  label: string;
  Icon: React.ElementType;
  color: string;
  bgColor: string;
  borderColor: string;
  animation?: string;
}> = {
  idle: {
    label: 'Awaiting Directive',
    Icon: Target,
    color: 'text-kingdom-muted',
    bgColor: 'bg-kingdom-muted/10',
    borderColor: 'border-kingdom-muted/30',
  },
  receiving: {
    label: 'Receiving Input',
    Icon: MessageSquare,
    color: 'text-kingdom-gold',
    bgColor: 'bg-kingdom-gold/10',
    borderColor: 'border-kingdom-gold/40',
    animation: 'animate-pulse',
  },
  thinking: {
    label: 'Council Analyzing',
    Icon: Brain,
    color: 'text-kingdom-arcane',
    bgColor: 'bg-kingdom-arcane/10',
    borderColor: 'border-kingdom-arcane/40',
    animation: 'animate-pulse',
  },
  deliberating: {
    label: 'Deliberating',
    Icon: Hourglass,
    color: 'text-kingdom-arcane',
    bgColor: 'bg-kingdom-arcane/10',
    borderColor: 'border-kingdom-arcane/40',
    animation: 'animate-spin-slow',
  },
  responding: {
    label: 'Generating Response',
    Icon: Sparkles,
    color: 'text-kingdom-gold',
    bgColor: 'bg-kingdom-gold/10',
    borderColor: 'border-kingdom-gold/40',
    animation: 'animate-pulse',
  },
  complete: {
    label: 'Response Ready',
    Icon: CheckCircle2,
    color: 'text-kingdom-active',
    bgColor: 'bg-kingdom-active/10',
    borderColor: 'border-kingdom-active/40',
  },
  error: {
    label: 'Error',
    Icon: AlertTriangle,
    color: 'text-kingdom-error',
    bgColor: 'bg-kingdom-error/10',
    borderColor: 'border-kingdom-error/40',
    animation: 'animate-pulse',
  },
};

// ============================================================
// HELPER: Elapsed Time
// ============================================================

function useElapsedTime(startTime: Date | undefined): string {
  const [elapsed, setElapsed] = useState('0:00');
  
  useEffect(() => {
    if (!startTime) return;
    
    const updateElapsed = () => {
      const now = new Date();
      const diff = Math.floor((now.getTime() - startTime.getTime()) / 1000);
      const mins = Math.floor(diff / 60);
      const secs = diff % 60;
      setElapsed(`${mins}:${secs.toString().padStart(2, '0')}`);
    };
    
    updateElapsed();
    const interval = setInterval(updateElapsed, 1000);
    return () => clearInterval(interval);
  }, [startTime]);
  
  return elapsed;
}

// ============================================================
// COMPONENT
// ============================================================

export function TacticalObjectiveBar({
  objective,
  phase,
  progress = 0,
  turnNumber = 0,
  sessionStartTime,
  showElapsedTime = true,
  phaseLabel,
  className,
}: TacticalObjectiveBarProps) {
  const phaseConfig = PHASE_CONFIG[phase];
  const PhaseIcon = phaseConfig.Icon;
  const elapsedTime = useElapsedTime(sessionStartTime);
  
  const isActive = phase === 'thinking' || phase === 'deliberating' || phase === 'responding';
  const truncatedObjective = useMemo(() => {
    if (!objective) return null;
    return objective.length > 80 ? objective.slice(0, 77) + '...' : objective;
  }, [objective]);

  return (
    <div className={cn(
      'relative',
      className
    )}>
      {/* Main objective bar */}
      <div className={cn(
        'relative',
        'bg-kingdom-surface/95 backdrop-blur-md',
        'border-2 border-t-0 rounded-b-xl',
        isActive 
          ? 'border-kingdom-gold/50 shadow-[0_4px_20px_rgba(212,168,83,0.15)]' 
          : 'border-kingdom-gold/30',
        'transition-all duration-300',
      )}>
        {/* Top edge decoration (simulates hanging from top of screen) */}
        <div className="absolute -top-0 left-4 right-4 h-px bg-gradient-to-r from-transparent via-kingdom-gold/40 to-transparent" />
        
        {/* Content layout */}
        <div className="flex items-center px-4 py-2 gap-4">
          {/* Turn indicator */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-kingdom-bg/60 border border-kingdom-gold/20">
            <Zap className="w-3 h-3 text-kingdom-gold" />
            <span className="text-[10px] font-bold text-kingdom-gold tracking-wider">
              TURN {turnNumber || 1}
            </span>
          </div>
          
          <PixelDivider variant="vertical" className="h-6" />
          
          {/* Objective section */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-kingdom-gold flex-shrink-0" />
              <span className="text-[10px] text-kingdom-dim uppercase tracking-wider flex-shrink-0">
                Objective
              </span>
              {truncatedObjective && (
                <>
                  <span className="text-kingdom-muted">:</span>
                  <span className="text-sm text-kingdom-text truncate font-medium">
                    {truncatedObjective}
                  </span>
                </>
              )}
              {!truncatedObjective && (
                <span className="text-sm text-kingdom-muted italic">
                  Issue a directive to begin...
                </span>
              )}
            </div>
          </div>
          
          <PixelDivider variant="vertical" className="h-6" />
          
          {/* Phase indicator */}
          <div className={cn(
            'flex items-center gap-2 px-3 py-1.5 rounded-lg',
            'border',
            phaseConfig.bgColor,
            phaseConfig.borderColor,
          )}>
            <PhaseIcon className={cn('w-4 h-4', phaseConfig.color, phaseConfig.animation)} />
            <span className={cn('text-xs font-semibold', phaseConfig.color)}>
              {phaseLabel || phaseConfig.label}
            </span>
          </div>
          
          {/* Time elapsed */}
          {showElapsedTime && sessionStartTime && (
            <>
              <PixelDivider variant="vertical" className="h-6" />
              <div className="flex items-center gap-1.5 text-kingdom-muted">
                <Clock className="w-3.5 h-3.5" />
                <span className="text-xs font-mono tabular-nums">{elapsedTime}</span>
              </div>
            </>
          )}
        </div>
        
        {/* Progress bar (when active) */}
        {isActive && progress > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-kingdom-bg/50">
            <div
              className={cn(
                'h-full transition-all duration-500',
                phase === 'thinking' ? 'bg-kingdom-arcane' : 'bg-kingdom-gold',
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
        
        {/* Bottom corner decorations */}
        <div className="absolute -bottom-px -left-px w-3 h-3 border-b-2 border-l-2 border-kingdom-gold/60 rounded-bl-xl" />
        <div className="absolute -bottom-px -right-px w-3 h-3 border-b-2 border-r-2 border-kingdom-gold/60 rounded-br-xl" />
      </div>
    </div>
  );
}

// ============================================================
// COMPACT VARIANT
// ============================================================

export interface CompactObjectiveBarProps {
  phase: SessionPhase;
  objective?: string;
  className?: string;
}

/**
 * Minimal objective indicator for space-constrained layouts
 */
export function CompactObjectiveBar({
  phase,
  objective,
  className,
}: CompactObjectiveBarProps) {
  const phaseConfig = PHASE_CONFIG[phase];
  const PhaseIcon = phaseConfig.Icon;
  
  return (
    <div className={cn(
      'inline-flex items-center gap-2 px-3 py-1.5 rounded-full',
      'bg-kingdom-surface/80 backdrop-blur-sm',
      'border border-kingdom-gold/30',
      className
    )}>
      <PhaseIcon className={cn('w-3.5 h-3.5', phaseConfig.color, phaseConfig.animation)} />
      <span className={cn('text-xs font-medium', phaseConfig.color)}>
        {objective ? objective.slice(0, 30) + (objective.length > 30 ? '...' : '') : phaseConfig.label}
      </span>
    </div>
  );
}

export default TacticalObjectiveBar;
