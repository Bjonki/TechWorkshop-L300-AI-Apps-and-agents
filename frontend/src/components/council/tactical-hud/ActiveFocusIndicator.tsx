/**
 * Active Focus Indicator
 * 
 * A prominent visual indicator showing the currently active/speaking agent.
 * Inspired by JRPG "active turn" indicators and speaking character highlights.
 * 
 * Features:
 * - Large character portrait/icon display
 * - Activity type indicator (speaking, thinking, working)
 * - Animated attention-grabbing effects
 * - Speech preview/current task display
 * - ATB-style progress indicator
 * 
 * Design: Combines JRPG character spotlight with productivity context.
 */

'use client';

import React, { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { 
  MessageCircle,
  Brain,
  Hammer,
  AlertTriangle,
  Sparkles,
  ChevronRight,
  Crown,
  Zap,
  Activity,
} from 'lucide-react';
import { AgentStatus, STATUS_CONFIG } from './TacticalHUDComponents';

// ============================================================
// TYPES
// ============================================================

export interface FocusedAgent {
  id: string;
  name: string;
  icon: string;
  themeColor: string;
  status: AgentStatus;
  specialization?: string;
  currentTask?: string;
  progress?: number;
}

export interface ActiveFocusIndicatorProps {
  agent?: FocusedAgent;
  variant?: 'prominent' | 'compact' | 'minimal';
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'inline';
  showProgress?: boolean;
  showTask?: boolean;
  className?: string;
}

// ============================================================
// ACTIVITY ICON MAPPER
// ============================================================

function getActivityIcon(status: AgentStatus): React.ElementType {
  switch (status) {
    case 'speaking':
      return MessageCircle;
    case 'thinking':
      return Brain;
    case 'waiting':
      return Activity;
    case 'error':
      return AlertTriangle;
    default:
      return Sparkles;
  }
}

// ============================================================
// PROMINENT VARIANT
// ============================================================

function ProminentFocusIndicator({
  agent,
  showProgress = true,
  showTask = true,
  className,
}: {
  agent: FocusedAgent;
  showProgress?: boolean;
  showTask?: boolean;
  className?: string;
}) {
  const statusConfig = STATUS_CONFIG[agent.status];
  const ActivityIcon = getActivityIcon(agent.status);
  const isActive = agent.status === 'speaking' || agent.status === 'thinking';
  
  return (
    <div className={cn(
      'relative',
      className,
    )}>
      {/* Glowing backdrop */}
      {isActive && (
        <div 
          className="absolute inset-0 rounded-2xl blur-xl opacity-30 animate-pulse"
          style={{ backgroundColor: agent.themeColor }}
        />
      )}
      
      {/* Main container */}
      <div className={cn(
        'relative overflow-hidden',
        'rounded-2xl border-2',
        'bg-kingdom-surface/95 backdrop-blur-md',
        isActive 
          ? 'border-kingdom-gold/70 shadow-[0_0_30px_rgba(212,168,83,0.3)]'
          : 'border-kingdom-gold/30',
        'transition-all duration-300',
      )}>
        {/* Header banner with animated gradient */}
        <div 
          className="relative px-4 py-2 border-b border-kingdom-gold/20"
          style={{
            background: `linear-gradient(135deg, ${agent.themeColor}20 0%, transparent 50%, ${agent.themeColor}10 100%)`,
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crown className="w-4 h-4 text-kingdom-gold" />
              <span className="text-[10px] font-bold text-kingdom-gold uppercase tracking-[0.2em]">
                Active Council Member
              </span>
            </div>
            
            {isActive && (
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-kingdom-gold/20">
                <span className="w-2 h-2 rounded-full bg-kingdom-gold animate-pulse" />
                <span className="text-[9px] font-bold text-kingdom-gold tracking-wider">LIVE</span>
              </div>
            )}
          </div>
        </div>
        
        {/* Main content */}
        <div className="px-4 py-3">
          <div className="flex gap-4">
            {/* Large avatar */}
            <div className="relative flex-shrink-0">
              <div
                className={cn(
                  'w-16 h-16 rounded-xl flex items-center justify-center text-3xl',
                  'border-3',
                  isActive && 'animate-bounce-subtle',
                )}
                style={{
                  backgroundColor: `${agent.themeColor}20`,
                  borderColor: `${agent.themeColor}80`,
                  boxShadow: isActive ? `0 0 20px ${agent.themeColor}40` : undefined,
                }}
              >
                {agent.icon}
              </div>
              
              {/* Activity indicator badge */}
              <div 
                className={cn(
                  'absolute -bottom-1 -right-1 w-7 h-7 rounded-lg',
                  'flex items-center justify-center',
                  'border-2 border-kingdom-surface',
                  statusConfig.bgClass,
                  statusConfig.animation,
                )}
              >
                <ActivityIcon className={cn('w-4 h-4', statusConfig.colorClass)} />
              </div>
            </div>
            
            {/* Info section */}
            <div className="flex-1 min-w-0">
              {/* Name */}
              <div className="flex items-center gap-2">
                <h3 
                  className="text-lg font-bold"
                  style={{ color: agent.themeColor }}
                >
                  {agent.name}
                </h3>
                {agent.specialization && (
                  <span className="px-2 py-0.5 text-[9px] rounded-full bg-kingdom-bg/60 text-kingdom-muted border border-kingdom-gold/20">
                    {agent.specialization}
                  </span>
                )}
              </div>
              
              {/* Status */}
              <div className={cn('flex items-center gap-1.5 mt-1', statusConfig.colorClass)}>
                <statusConfig.Icon className={cn('w-4 h-4', statusConfig.animation)} />
                <span className="text-sm font-medium">{statusConfig.label}</span>
              </div>
              
              {/* Current task preview */}
              {showTask && agent.currentTask && (
                <div className="mt-2 flex items-start gap-1.5">
                  <ChevronRight className="w-3 h-3 text-kingdom-dim mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-kingdom-muted line-clamp-2">
                    {agent.currentTask}
                  </p>
                </div>
              )}
            </div>
          </div>
          
          {/* Progress bar */}
          {showProgress && agent.progress !== undefined && (
            <div className="mt-3 space-y-1">
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-kingdom-dim uppercase tracking-wider">Response Progress</span>
                <span className="text-kingdom-muted font-mono">{Math.round(agent.progress)}%</span>
              </div>
              <div className="relative h-2 bg-kingdom-bg rounded-full border border-kingdom-gold/20 overflow-hidden">
                <div
                  className={cn(
                    'h-full transition-all duration-300 rounded-full',
                    agent.status === 'speaking' ? 'bg-kingdom-gold' : 'bg-kingdom-arcane',
                    isActive && 'animate-pulse',
                  )}
                  style={{ width: `${agent.progress}%` }}
                />
                {/* Shimmer effect */}
                {isActive && (
                  <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        
        {/* Corner decorations */}
        <div className="absolute -top-px -left-px w-4 h-4 border-t-2 border-l-2 border-kingdom-gold/60 rounded-tl-2xl" />
        <div className="absolute -top-px -right-px w-4 h-4 border-t-2 border-r-2 border-kingdom-gold/60 rounded-tr-2xl" />
        <div className="absolute -bottom-px -left-px w-4 h-4 border-b-2 border-l-2 border-kingdom-gold/60 rounded-bl-2xl" />
        <div className="absolute -bottom-px -right-px w-4 h-4 border-b-2 border-r-2 border-kingdom-gold/60 rounded-br-2xl" />
      </div>
    </div>
  );
}

// ============================================================
// COMPACT VARIANT
// ============================================================

function CompactFocusIndicator({
  agent,
  showProgress = true,
  className,
}: {
  agent: FocusedAgent;
  showProgress?: boolean;
  className?: string;
}) {
  const statusConfig = STATUS_CONFIG[agent.status];
  const isActive = agent.status === 'speaking' || agent.status === 'thinking';
  
  return (
    <div className={cn(
      'relative flex items-center gap-3 px-4 py-2.5',
      'rounded-xl border-2',
      'bg-kingdom-surface/95 backdrop-blur-md',
      isActive 
        ? 'border-kingdom-gold/60 shadow-[0_0_20px_rgba(212,168,83,0.2)]'
        : 'border-kingdom-gold/30',
      'transition-all duration-300',
      className,
    )}>
      {/* Ping effect for active state */}
      {isActive && (
        <div className="absolute inset-0 rounded-xl border-2 border-kingdom-gold/40 animate-ping opacity-30" />
      )}
      
      {/* Avatar */}
      <div
        className={cn(
          'relative w-11 h-11 rounded-lg flex items-center justify-center text-xl',
          'border-2',
          isActive && 'animate-bounce-subtle',
        )}
        style={{
          backgroundColor: `${agent.themeColor}20`,
          borderColor: `${agent.themeColor}60`,
        }}
      >
        {agent.icon}
        
        {/* Status dot */}
        <div
          className={cn(
            'absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full',
            'border-2 border-kingdom-surface',
            statusConfig.animation,
          )}
          style={{ backgroundColor: agent.themeColor }}
        />
      </div>
      
      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span 
            className="font-bold text-sm"
            style={{ color: agent.themeColor }}
          >
            {agent.name}
          </span>
          
          {isActive && (
            <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-kingdom-gold/20">
              <span className="w-1.5 h-1.5 rounded-full bg-kingdom-gold animate-pulse" />
              <span className="text-[8px] font-bold text-kingdom-gold">ACTIVE</span>
            </div>
          )}
        </div>
        
        <div className={cn('flex items-center gap-1', statusConfig.colorClass)}>
          <statusConfig.Icon className={cn('w-3 h-3', statusConfig.animation)} />
          <span className="text-xs">{statusConfig.label}</span>
        </div>
      </div>
      
      {/* Progress indicator */}
      {showProgress && agent.progress !== undefined && (
        <div className="w-16 space-y-0.5">
          <div className="h-1.5 bg-kingdom-bg rounded-full overflow-hidden border border-kingdom-gold/20">
            <div
              className={cn(
                'h-full transition-all duration-300',
                'bg-kingdom-gold',
                isActive && 'animate-pulse',
              )}
              style={{ width: `${agent.progress}%` }}
            />
          </div>
          <div className="text-[8px] text-kingdom-dim text-center">
            {Math.round(agent.progress)}%
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// MINIMAL VARIANT
// ============================================================

function MinimalFocusIndicator({
  agent,
  className,
}: {
  agent: FocusedAgent;
  className?: string;
}) {
  const statusConfig = STATUS_CONFIG[agent.status];
  const isActive = agent.status === 'speaking' || agent.status === 'thinking';
  
  return (
    <div className={cn(
      'inline-flex items-center gap-2 px-3 py-1.5 rounded-full',
      'bg-kingdom-surface/90 backdrop-blur-sm',
      'border border-kingdom-gold/40',
      isActive && 'shadow-[0_0_10px_rgba(212,168,83,0.2)]',
      className,
    )}>
      <div
        className={cn(
          'w-6 h-6 rounded-full flex items-center justify-center text-xs',
          isActive && 'animate-bounce-subtle',
        )}
        style={{
          backgroundColor: `${agent.themeColor}30`,
          border: `1px solid ${agent.themeColor}60`,
        }}
      >
        {agent.icon}
      </div>
      
      <span 
        className="text-xs font-semibold"
        style={{ color: agent.themeColor }}
      >
        {agent.name}
      </span>
      
      <statusConfig.Icon 
        className={cn('w-3 h-3', statusConfig.colorClass, statusConfig.animation)} 
      />
    </div>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export function ActiveFocusIndicator({
  agent,
  variant = 'compact',
  position = 'inline',
  showProgress = true,
  showTask = true,
  className,
}: ActiveFocusIndicatorProps) {
  // Don't render if no agent
  if (!agent) {
    return null;
  }
  
  // Position classes
  const positionClasses = {
    'top-left': 'fixed top-4 left-4 z-50',
    'top-right': 'fixed top-4 right-4 z-50',
    'bottom-left': 'fixed bottom-4 left-4 z-50',
    'bottom-right': 'fixed bottom-4 right-4 z-50',
    'inline': '',
  };
  
  const wrapperClassName = cn(positionClasses[position], className);
  
  switch (variant) {
    case 'prominent':
      return (
        <ProminentFocusIndicator
          agent={agent}
          showProgress={showProgress}
          showTask={showTask}
          className={wrapperClassName}
        />
      );
    
    case 'minimal':
      return (
        <MinimalFocusIndicator
          agent={agent}
          className={wrapperClassName}
        />
      );
    
    case 'compact':
    default:
      return (
        <CompactFocusIndicator
          agent={agent}
          showProgress={showProgress}
          className={wrapperClassName}
        />
      );
  }
}

// ============================================================
// SPEAKING INDICATOR
// ============================================================

export interface SpeakingIndicatorProps {
  agentName: string;
  agentIcon: string;
  themeColor: string;
  className?: string;
}

/**
 * Simple animated indicator showing that an agent is speaking
 */
export function SpeakingIndicator({
  agentName,
  agentIcon,
  themeColor,
  className,
}: SpeakingIndicatorProps) {
  return (
    <div className={cn(
      'inline-flex items-center gap-2 px-3 py-1.5 rounded-lg',
      'bg-kingdom-surface/90 backdrop-blur-sm',
      'border border-kingdom-gold/40',
      'shadow-[0_0_15px_rgba(212,168,83,0.15)]',
      className,
    )}>
      <div
        className="w-6 h-6 rounded flex items-center justify-center text-sm animate-bounce-subtle"
        style={{
          backgroundColor: `${themeColor}20`,
          border: `1px solid ${themeColor}60`,
        }}
      >
        {agentIcon}
      </div>
      
      <span className="text-xs font-medium" style={{ color: themeColor }}>
        {agentName}
      </span>
      
      {/* Speaking dots animation */}
      <div className="flex items-center gap-0.5">
        <span 
          className="w-1.5 h-1.5 rounded-full animate-bounce"
          style={{ backgroundColor: themeColor, animationDelay: '0ms' }}
        />
        <span 
          className="w-1.5 h-1.5 rounded-full animate-bounce"
          style={{ backgroundColor: themeColor, animationDelay: '150ms' }}
        />
        <span 
          className="w-1.5 h-1.5 rounded-full animate-bounce"
          style={{ backgroundColor: themeColor, animationDelay: '300ms' }}
        />
      </div>
    </div>
  );
}

export default ActiveFocusIndicator;
