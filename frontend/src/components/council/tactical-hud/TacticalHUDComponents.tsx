/**
 * Tactical HUD Components for Little Council
 * 
 * A collection of pixel-RPG-inspired HUD overlays that maintain
 * usability while providing a cohesive tactical aesthetic.
 * 
 * Design principles:
 * - Clear typography with pixel-friendly fonts
 * - Border-heavy panels reminiscent of classic RPG interfaces
 * - Status indicators that are immediately readable
 * - Animations that inform without distracting
 */

'use client';

import React, { ReactNode, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { 
  Crown, 
  Brain, 
  MessageCircle, 
  Clock, 
  AlertTriangle,
  Loader2,
  Sparkles,
  Shield,
  Target,
  Hammer,
  Zap,
} from 'lucide-react';

// ============================================================
// TYPES
// ============================================================

export type AgentStatus = 'idle' | 'thinking' | 'speaking' | 'waiting' | 'error';

export interface AgentStatusInfo {
  id: string;
  name: string;
  status: AgentStatus;
  themeColor: string;
  icon: string;
}

// ============================================================
// CONSTANTS
// ============================================================

export const STATUS_CONFIG: Record<AgentStatus, {
  label: string;
  Icon: React.ElementType;
  colorClass: string;
  bgClass: string;
  borderClass: string;
  animation?: string;
}> = {
  idle: {
    label: 'Ready',
    Icon: Shield,
    colorClass: 'text-kingdom-muted',
    bgClass: 'bg-kingdom-muted/10',
    borderClass: 'border-kingdom-muted/30',
  },
  thinking: {
    label: 'Analyzing',
    Icon: Brain,
    colorClass: 'text-kingdom-arcane',
    bgClass: 'bg-kingdom-arcane/10',
    borderClass: 'border-kingdom-arcane/40',
    animation: 'animate-pulse',
  },
  speaking: {
    label: 'Responding',
    Icon: MessageCircle,
    colorClass: 'text-kingdom-gold',
    bgClass: 'bg-kingdom-gold/10',
    borderClass: 'border-kingdom-gold/40',
    animation: 'animate-bounce-subtle',
  },
  waiting: {
    label: 'Standing By',
    Icon: Clock,
    colorClass: 'text-kingdom-dim',
    bgClass: 'bg-kingdom-dim/10',
    borderClass: 'border-kingdom-dim/30',
  },
  error: {
    label: 'Error',
    Icon: AlertTriangle,
    colorClass: 'text-kingdom-error',
    bgClass: 'bg-kingdom-error/10',
    borderClass: 'border-kingdom-error/40',
    animation: 'animate-pulse',
  },
};

// ============================================================
// TACTICAL PANEL BASE
// ============================================================

interface TacticalPanelProps {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'gold' | 'arcane' | 'success' | 'error';
  glow?: boolean;
  title?: string;
  icon?: ReactNode;
}

/**
 * Base panel component with RPG-style borders
 */
export function TacticalPanel({
  children,
  className,
  variant = 'default',
  glow = false,
  title,
  icon,
}: TacticalPanelProps) {
  const variantStyles = {
    default: 'border-kingdom-gold/30 bg-kingdom-surface/90',
    gold: 'border-kingdom-gold/50 bg-kingdom-gold/5',
    arcane: 'border-kingdom-arcane/50 bg-kingdom-arcane/5',
    success: 'border-kingdom-active/50 bg-kingdom-active/5',
    error: 'border-kingdom-error/50 bg-kingdom-error/5',
  };
  
  const glowStyles = glow ? {
    default: 'shadow-[0_0_20px_rgba(212,168,83,0.1)]',
    gold: 'shadow-[0_0_20px_rgba(212,168,83,0.2)]',
    arcane: 'shadow-[0_0_20px_rgba(139,92,246,0.2)]',
    success: 'shadow-[0_0_20px_rgba(34,197,94,0.2)]',
    error: 'shadow-[0_0_20px_rgba(239,68,68,0.2)]',
  } : {};

  return (
    <div className={cn(
      'relative rounded-lg border-2 backdrop-blur-sm',
      variantStyles[variant],
      glow && glowStyles[variant],
      className
    )}>
      {/* Corner decorations */}
      <div className="absolute -top-px -left-px w-3 h-3 border-t-2 border-l-2 border-kingdom-gold/60 rounded-tl-lg" />
      <div className="absolute -top-px -right-px w-3 h-3 border-t-2 border-r-2 border-kingdom-gold/60 rounded-tr-lg" />
      <div className="absolute -bottom-px -left-px w-3 h-3 border-b-2 border-l-2 border-kingdom-gold/60 rounded-bl-lg" />
      <div className="absolute -bottom-px -right-px w-3 h-3 border-b-2 border-r-2 border-kingdom-gold/60 rounded-br-lg" />
      
      {/* Title bar */}
      {title && (
        <div className="flex items-center gap-2 px-3 py-1.5 border-b border-kingdom-gold/20 bg-kingdom-bg/50">
          {icon}
          <span className="text-xs font-semibold tracking-wide text-kingdom-gold uppercase">
            {title}
          </span>
        </div>
      )}
      
      {/* Content */}
      <div className="p-3">
        {children}
      </div>
    </div>
  );
}

// ============================================================
// TACTICAL STATUS INDICATOR
// ============================================================

interface TacticalStatusIndicatorProps {
  status: AgentStatus;
  agentName?: string;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Status indicator with RPG-style presentation
 */
export function TacticalStatusIndicator({
  status,
  agentName,
  showLabel = true,
  size = 'md',
  className,
}: TacticalStatusIndicatorProps) {
  const config = STATUS_CONFIG[status];
  const StatusIcon = config.Icon;
  
  const sizeStyles = {
    sm: { wrapper: 'gap-1.5', icon: 'w-3 h-3', text: 'text-[10px]' },
    md: { wrapper: 'gap-2', icon: 'w-4 h-4', text: 'text-xs' },
    lg: { wrapper: 'gap-2.5', icon: 'w-5 h-5', text: 'text-sm' },
  };
  
  const styles = sizeStyles[size];
  
  return (
    <div className={cn(
      'inline-flex items-center px-2 py-1 rounded-md',
      'border',
      config.bgClass,
      config.borderClass,
      styles.wrapper,
      className
    )}>
      <StatusIcon className={cn(styles.icon, config.colorClass, config.animation)} />
      {showLabel && (
        <span className={cn(styles.text, config.colorClass, 'font-medium')}>
          {agentName ? `${agentName}: ${config.label}` : config.label}
        </span>
      )}
    </div>
  );
}

// ============================================================
// ACTIVE SPEAKER BADGE
// ============================================================

interface ActiveSpeakerBadgeProps {
  speakerName: string;
  speakerIcon: string;
  themeColor: string;
  status: AgentStatus;
  className?: string;
}

/**
 * Prominent indicator for the currently active speaker
 */
export function ActiveSpeakerBadge({
  speakerName,
  speakerIcon,
  themeColor,
  status,
  className,
}: ActiveSpeakerBadgeProps) {
  const config = STATUS_CONFIG[status];
  const isActive = status === 'speaking' || status === 'thinking';
  
  return (
    <div 
      className={cn(
        'relative flex items-center gap-3 px-4 py-2',
        'rounded-xl border-2',
        'bg-kingdom-surface/95 backdrop-blur-md',
        isActive ? 'border-kingdom-gold/60' : 'border-kingdom-gold/30',
        isActive && 'shadow-[0_0_30px_rgba(212,168,83,0.3)]',
        'transition-all duration-300',
        className
      )}
      style={{
        '--speaker-color': themeColor,
      } as React.CSSProperties}
    >
      {/* Animated ring for active state */}
      {isActive && (
        <div className="absolute inset-0 rounded-xl border-2 border-kingdom-gold/40 animate-ping opacity-50" />
      )}
      
      {/* Avatar */}
      <div 
        className={cn(
          'relative w-10 h-10 rounded-lg flex items-center justify-center',
          'border-2 text-xl',
          isActive && 'animate-bounce-subtle'
        )}
        style={{
          backgroundColor: `${themeColor}20`,
          borderColor: `${themeColor}60`,
        }}
      >
        <span>{speakerIcon}</span>
        
        {/* Status dot */}
        <div 
          className={cn(
            'absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-kingdom-surface',
            config.animation
          )}
          style={{ backgroundColor: themeColor }}
        />
      </div>
      
      {/* Info */}
      <div className="flex-1">
        <div 
          className="font-semibold text-sm"
          style={{ color: themeColor }}
        >
          {speakerName}
        </div>
        <div className={cn('text-xs flex items-center gap-1', config.colorClass)}>
          <config.Icon className="w-3 h-3" />
          <span>{config.label}</span>
        </div>
      </div>
      
      {/* Live indicator */}
      {isActive && (
        <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-kingdom-gold/20 border border-kingdom-gold/40">
          <span className="w-2 h-2 rounded-full bg-kingdom-gold animate-pulse" />
          <span className="text-[10px] font-bold text-kingdom-gold tracking-wider">LIVE</span>
        </div>
      )}
    </div>
  );
}

// ============================================================
// AGENT STATUS ROW
// ============================================================

interface AgentStatusRowProps {
  agents: AgentStatusInfo[];
  activeSpeakerId?: string;
  className?: string;
}

/**
 * Compact row showing all agent statuses
 */
export function AgentStatusRow({
  agents,
  activeSpeakerId,
  className,
}: AgentStatusRowProps) {
  return (
    <div className={cn(
      'flex items-center gap-2',
      className
    )}>
      {agents.map((agent) => {
        const isActive = agent.id === activeSpeakerId;
        const config = STATUS_CONFIG[agent.status];
        
        return (
          <div
            key={agent.id}
            className={cn(
              'flex items-center gap-2 px-2.5 py-1.5 rounded-lg',
              'border transition-all duration-300',
              isActive 
                ? 'border-kingdom-gold/60 bg-kingdom-gold/10 shadow-[0_0_15px_rgba(212,168,83,0.2)]'
                : 'border-kingdom-gold/20 bg-kingdom-surface/50',
            )}
          >
            <div 
              className={cn(
                'w-6 h-6 rounded flex items-center justify-center text-sm',
                isActive && 'animate-bounce-subtle'
              )}
              style={{ 
                backgroundColor: `${agent.themeColor}20`,
                borderColor: `${agent.themeColor}60`,
              }}
            >
              {agent.icon}
            </div>
            <div className="text-xs">
              <div 
                className="font-medium leading-tight"
                style={{ color: isActive ? agent.themeColor : 'rgb(var(--kingdom-text))' }}
              >
                {agent.name}
              </div>
              <div className={cn('flex items-center gap-1', config.colorClass)}>
                <config.Icon className={cn('w-2.5 h-2.5', config.animation)} />
                <span className="text-[10px]">{config.label}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ============================================================
// SESSION PROGRESS BAR
// ============================================================

interface SessionProgressBarProps {
  phase: 'idle' | 'receiving' | 'processing' | 'responding' | 'complete';
  progress?: number; // 0-100
  phaseLabel?: string;
  className?: string;
}

/**
 * RPG-style progress bar for session state
 */
export function SessionProgressBar({
  phase,
  progress = 0,
  phaseLabel,
  className,
}: SessionProgressBarProps) {
  const phaseConfig = {
    idle: { color: 'bg-kingdom-muted', label: 'Ready' },
    receiving: { color: 'bg-kingdom-gold', label: 'Receiving Query' },
    processing: { color: 'bg-kingdom-arcane', label: 'Processing' },
    responding: { color: 'bg-kingdom-gold', label: 'Generating Response' },
    complete: { color: 'bg-kingdom-active', label: 'Complete' },
  };
  
  const config = phaseConfig[phase];
  const isAnimated = phase === 'processing' || phase === 'responding';
  
  return (
    <div className={cn('space-y-1', className)}>
      <div className="flex justify-between items-center text-[10px]">
        <span className="text-kingdom-muted uppercase tracking-wider">
          {phaseLabel || config.label}
        </span>
        {progress > 0 && (
          <span className="text-kingdom-dim">
            {Math.round(progress)}%
          </span>
        )}
      </div>
      
      <div className="relative h-1.5 bg-kingdom-bg rounded-full border border-kingdom-gold/20 overflow-hidden">
        <div 
          className={cn(
            'h-full transition-all duration-500 rounded-full',
            config.color,
            isAnimated && 'animate-pulse'
          )}
          style={{ width: `${progress}%` }}
        />
        
        {/* Animated shine effect */}
        {isAnimated && (
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
// PIXEL DIVIDER
// ============================================================

interface PixelDividerProps {
  variant?: 'horizontal' | 'vertical';
  className?: string;
}

/**
 * Decorative pixel-style divider
 */
export function PixelDivider({
  variant = 'horizontal',
  className,
}: PixelDividerProps) {
  if (variant === 'vertical') {
    return (
      <div className={cn('flex flex-col items-center gap-1', className)}>
        <div className="w-1 h-1 bg-kingdom-gold/40" />
        <div className="w-1 flex-1 bg-kingdom-gold/20" />
        <div className="w-1 h-1 bg-kingdom-gold/40" />
      </div>
    );
  }
  
  return (
    <div className={cn('flex items-center gap-1', className)}>
      <div className="w-1 h-1 bg-kingdom-gold/40" />
      <div className="flex-1 h-px bg-kingdom-gold/20" />
      <div className="w-2 h-1 bg-kingdom-gold/40" />
      <div className="flex-1 h-px bg-kingdom-gold/20" />
      <div className="w-1 h-1 bg-kingdom-gold/40" />
    </div>
  );
}

export default TacticalPanel;
