/**
 * Tactical Agent Roster
 * 
 * JRPG-inspired party roster showing agent status with HP/MP-style bars.
 * Maps traditional RPG concepts to productive engineering metrics:
 * - HP bar → Readiness / Availability
 * - MP bar → Confidence / Certainty
 * - ATB gauge → Response Progress / Workload
 * 
 * Design: Classic SNES/PS1 battle party display with pixel-perfect styling.
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { 
  Shield,
  Brain,
  MessageCircle,
  Clock,
  AlertTriangle,
  Activity,
  Zap,
  Target,
  Sparkles,
  Crown,
} from 'lucide-react';
import { AgentStatus, STATUS_CONFIG } from './TacticalHUDComponents';

// ============================================================
// TYPES
// ============================================================

export interface AgentRosterEntry {
  id: string;
  name: string;
  shortName?: string;        // 3-4 letter abbreviation
  icon: string;
  themeColor: string;
  status: AgentStatus;
  // Productivity metrics mapped to RPG bars
  readiness: number;         // 0-100, like HP
  confidence: number;        // 0-100, like MP
  progress?: number;         // 0-100, like ATB/action gauge
  specialization?: string;   // Role/class label
  isActiveSpeaker?: boolean;
}

export interface TacticalAgentRosterProps {
  agents: AgentRosterEntry[];
  layout?: 'vertical' | 'horizontal' | 'compact';
  showBars?: boolean;
  showSpecialization?: boolean;
  highlightActive?: boolean;
  className?: string;
}

// ============================================================
// STATUS BAR COMPONENT
// ============================================================

interface StatusBarProps {
  value: number;
  maxValue?: number;
  label: string;
  color: string;
  bgColor: string;
  showValue?: boolean;
  size?: 'sm' | 'md';
  animated?: boolean;
  className?: string;
}

function StatusBar({
  value,
  maxValue = 100,
  label,
  color,
  bgColor,
  showValue = true,
  size = 'md',
  animated = false,
  className,
}: StatusBarProps) {
  const percentage = Math.min(100, Math.max(0, (value / maxValue) * 100));
  
  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      {/* Label */}
      <span className={cn(
        'font-bold tracking-wider flex-shrink-0',
        size === 'sm' ? 'text-[8px] w-4' : 'text-[9px] w-5',
        'text-kingdom-muted',
      )}>
        {label}
      </span>
      
      {/* Bar container */}
      <div className={cn(
        'flex-1 relative rounded-sm overflow-hidden',
        'border border-kingdom-gold/20',
        size === 'sm' ? 'h-1.5' : 'h-2',
        bgColor,
      )}>
        {/* Fill */}
        <div
          className={cn(
            'h-full transition-all duration-500',
            animated && 'animate-pulse',
            color,
          )}
          style={{ width: `${percentage}%` }}
        />
        
        {/* Segment markers for that classic look */}
        <div className="absolute inset-0 flex">
          {[...Array(10)].map((_, i) => (
            <div 
              key={i} 
              className="flex-1 border-r border-kingdom-bg/20 last:border-r-0" 
            />
          ))}
        </div>
      </div>
      
      {/* Value */}
      {showValue && (
        <span className={cn(
          'font-mono tabular-nums flex-shrink-0',
          size === 'sm' ? 'text-[8px] w-6' : 'text-[9px] w-7',
          'text-kingdom-dim text-right',
        )}>
          {Math.round(value)}
        </span>
      )}
    </div>
  );
}

// ============================================================
// AGENT CARD COMPONENT
// ============================================================

interface AgentCardProps {
  agent: AgentRosterEntry;
  showBars?: boolean;
  showSpecialization?: boolean;
  layout: 'vertical' | 'horizontal' | 'compact';
  className?: string;
}

function AgentCard({
  agent,
  showBars = true,
  showSpecialization = true,
  layout,
  className,
}: AgentCardProps) {
  const statusConfig = STATUS_CONFIG[agent.status];
  const StatusIcon = statusConfig.Icon;
  const isActive = agent.isActiveSpeaker || agent.status === 'speaking';
  
  // Color derivation for bars
  const readinessColor = agent.readiness > 60 
    ? 'bg-kingdom-active' 
    : agent.readiness > 30 
      ? 'bg-kingdom-gold' 
      : 'bg-kingdom-error';
  
  const confidenceColor = 'bg-kingdom-arcane';
  const progressColor = 'bg-kingdom-gold';

  if (layout === 'compact') {
    return (
      <div className={cn(
        'flex items-center gap-2 px-2 py-1.5',
        'rounded-lg border',
        isActive 
          ? 'border-kingdom-gold/60 bg-kingdom-gold/5 shadow-[0_0_12px_rgba(212,168,83,0.2)]' 
          : 'border-kingdom-gold/20 bg-kingdom-surface/50',
        'transition-all duration-300',
        className,
      )}>
        {/* Avatar */}
        <div
          className={cn(
            'w-6 h-6 rounded flex items-center justify-center text-sm',
            isActive && 'animate-bounce-subtle',
          )}
          style={{
            backgroundColor: `${agent.themeColor}20`,
            border: `1px solid ${agent.themeColor}60`,
          }}
        >
          {agent.icon}
        </div>
        
        {/* Name + status */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1">
            <span 
              className="text-xs font-semibold truncate"
              style={{ color: isActive ? agent.themeColor : 'rgb(var(--kingdom-text))' }}
            >
              {agent.shortName || agent.name.slice(0, 3).toUpperCase()}
            </span>
            <StatusIcon className={cn('w-2.5 h-2.5', statusConfig.colorClass, statusConfig.animation)} />
          </div>
        </div>
        
        {/* Mini progress bar if in progress */}
        {agent.progress !== undefined && agent.progress > 0 && (
          <div className="w-12 h-1 bg-kingdom-bg rounded-full overflow-hidden">
            <div
              className="h-full bg-kingdom-gold transition-all duration-300"
              style={{ width: `${agent.progress}%` }}
            />
          </div>
        )}
      </div>
    );
  }

  if (layout === 'horizontal') {
    return (
      <div className={cn(
        'relative flex items-center gap-3 px-3 py-2',
        'rounded-xl border-2',
        isActive 
          ? 'border-kingdom-gold/60 bg-kingdom-surface/90 shadow-[0_0_20px_rgba(212,168,83,0.2)]' 
          : 'border-kingdom-gold/25 bg-kingdom-surface/70',
        'transition-all duration-300',
        className,
      )}>
        {/* Active indicator ring */}
        {isActive && (
          <div className="absolute inset-0 rounded-xl border-2 border-kingdom-gold/30 animate-ping opacity-30" />
        )}
        
        {/* Avatar section */}
        <div className="relative flex-shrink-0">
          <div
            className={cn(
              'w-10 h-10 rounded-lg flex items-center justify-center text-xl',
              'border-2',
              isActive && 'animate-bounce-subtle',
            )}
            style={{
              backgroundColor: `${agent.themeColor}20`,
              borderColor: `${agent.themeColor}60`,
            }}
          >
            {agent.icon}
          </div>
          {/* Status dot */}
          <div
            className={cn(
              'absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full',
              'border-2 border-kingdom-surface',
              statusConfig.animation,
            )}
            style={{ backgroundColor: agent.themeColor }}
          />
        </div>
        
        {/* Info section */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span 
              className="font-semibold text-sm"
              style={{ color: isActive ? agent.themeColor : 'rgb(var(--kingdom-text))' }}
            >
              {agent.name}
            </span>
            {isActive && (
              <span className="px-1.5 py-0.5 text-[9px] font-bold bg-kingdom-gold/20 text-kingdom-gold rounded uppercase tracking-wider">
                Active
              </span>
            )}
          </div>
          
          {showSpecialization && agent.specialization && (
            <div className="text-[10px] text-kingdom-muted mt-0.5">
              {agent.specialization}
            </div>
          )}
          
          {/* Status indicator */}
          <div className={cn('flex items-center gap-1 mt-0.5', statusConfig.colorClass)}>
            <StatusIcon className={cn('w-3 h-3', statusConfig.animation)} />
            <span className="text-[10px] font-medium">{statusConfig.label}</span>
          </div>
        </div>
        
        {/* Bars section */}
        {showBars && (
          <div className="w-28 space-y-1">
            <StatusBar
              value={agent.readiness}
              label="RDY"
              color={readinessColor}
              bgColor="bg-kingdom-bg/60"
              size="sm"
            />
            <StatusBar
              value={agent.confidence}
              label="CNF"
              color={confidenceColor}
              bgColor="bg-kingdom-bg/60"
              size="sm"
            />
            {agent.progress !== undefined && (
              <StatusBar
                value={agent.progress}
                label="PRG"
                color={progressColor}
                bgColor="bg-kingdom-bg/60"
                size="sm"
                animated={agent.status === 'speaking' || agent.status === 'thinking'}
              />
            )}
          </div>
        )}
      </div>
    );
  }

  // Vertical layout (default) - like a classic party member slot
  return (
    <div className={cn(
      'relative',
      'rounded-xl border-2 overflow-hidden',
      isActive 
        ? 'border-kingdom-gold/60 shadow-[0_0_25px_rgba(212,168,83,0.25)]' 
        : 'border-kingdom-gold/25',
      'bg-kingdom-surface/90 backdrop-blur-sm',
      'transition-all duration-300',
      className,
    )}>
      {/* Active glow overlay */}
      {isActive && (
        <div className="absolute inset-0 bg-gradient-to-t from-kingdom-gold/10 to-transparent pointer-events-none" />
      )}
      
      {/* Header with avatar */}
      <div className="relative px-3 py-2 border-b border-kingdom-gold/20 bg-kingdom-bg/30">
        <div className="flex items-center gap-2">
          {/* Avatar */}
          <div
            className={cn(
              'w-9 h-9 rounded-lg flex items-center justify-center text-lg',
              'border-2',
              isActive && 'animate-bounce-subtle',
            )}
            style={{
              backgroundColor: `${agent.themeColor}20`,
              borderColor: `${agent.themeColor}60`,
            }}
          >
            {agent.icon}
          </div>
          
          {/* Name + Class */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span 
                className="font-bold text-sm truncate"
                style={{ color: isActive ? agent.themeColor : 'rgb(var(--kingdom-text))' }}
              >
                {agent.name}
              </span>
              {isActive && <Crown className="w-3 h-3 text-kingdom-gold animate-pulse" />}
            </div>
            {showSpecialization && agent.specialization && (
              <div className="text-[10px] text-kingdom-dim truncate">
                {agent.specialization}
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Status bars section */}
      {showBars && (
        <div className="px-3 py-2 space-y-1.5">
          <StatusBar
            value={agent.readiness}
            label="RDY"
            color={readinessColor}
            bgColor="bg-kingdom-bg/50"
            size="md"
          />
          <StatusBar
            value={agent.confidence}
            label="CNF"
            color={confidenceColor}
            bgColor="bg-kingdom-bg/50"
            size="md"
          />
          {agent.progress !== undefined && (
            <StatusBar
              value={agent.progress}
              label="PRG"
              color={progressColor}
              bgColor="bg-kingdom-bg/50"
              size="md"
              animated={agent.status === 'speaking' || agent.status === 'thinking'}
            />
          )}
        </div>
      )}
      
      {/* Status footer */}
      <div className={cn(
        'px-3 py-1.5',
        'border-t border-kingdom-gold/20',
        'flex items-center justify-between',
        statusConfig.bgClass,
      )}>
        <div className={cn('flex items-center gap-1', statusConfig.colorClass)}>
          <StatusIcon className={cn('w-3 h-3', statusConfig.animation)} />
          <span className="text-[10px] font-semibold uppercase tracking-wider">
            {statusConfig.label}
          </span>
        </div>
        
        {isActive && (
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-kingdom-gold animate-pulse" />
            <span className="text-[9px] font-bold text-kingdom-gold tracking-wider">
              LIVE
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
// MAIN ROSTER COMPONENT
// ============================================================

export function TacticalAgentRoster({
  agents,
  layout = 'horizontal',
  showBars = true,
  showSpecialization = true,
  highlightActive = true,
  className,
}: TacticalAgentRosterProps) {
  const layoutClasses = {
    vertical: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3',
    horizontal: 'flex flex-wrap gap-2',
    compact: 'flex flex-wrap gap-1.5',
  };

  return (
    <div className={cn(layoutClasses[layout], className)}>
      {agents.map((agent) => (
        <AgentCard
          key={agent.id}
          agent={highlightActive ? agent : { ...agent, isActiveSpeaker: false }}
          showBars={showBars}
          showSpecialization={showSpecialization}
          layout={layout}
        />
      ))}
    </div>
  );
}

// ============================================================
// MINIMAL STRIP VARIANT
// ============================================================

export interface AgentStripProps {
  agents: AgentRosterEntry[];
  activeSpeakerId?: string;
  className?: string;
}

/**
 * Ultra-compact horizontal strip showing just icons and status
 */
export function AgentStrip({
  agents,
  activeSpeakerId,
  className,
}: AgentStripProps) {
  return (
    <div className={cn(
      'flex items-center gap-1 p-1.5 rounded-full',
      'bg-kingdom-surface/80 backdrop-blur-sm',
      'border border-kingdom-gold/30',
      className,
    )}>
      {agents.map((agent) => {
        const isActive = agent.id === activeSpeakerId || agent.isActiveSpeaker;
        const statusConfig = STATUS_CONFIG[agent.status];
        
        return (
          <div
            key={agent.id}
            className={cn(
              'relative w-8 h-8 rounded-full flex items-center justify-center',
              'border-2 transition-all duration-300',
              isActive && 'scale-110 shadow-[0_0_12px_rgba(212,168,83,0.4)]',
            )}
            style={{
              backgroundColor: `${agent.themeColor}20`,
              borderColor: isActive ? agent.themeColor : `${agent.themeColor}40`,
            }}
            title={`${agent.name}: ${statusConfig.label}`}
          >
            <span className={cn('text-sm', isActive && 'animate-bounce-subtle')}>
              {agent.icon}
            </span>
            
            {/* Status indicator dot */}
            <div 
              className={cn(
                'absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full',
                'border border-kingdom-surface',
                statusConfig.animation,
              )}
              style={{ 
                backgroundColor: isActive 
                  ? 'rgb(var(--kingdom-gold))' 
                  : statusConfig.colorClass.includes('active') 
                    ? 'rgb(var(--kingdom-active))'
                    : statusConfig.colorClass.includes('arcane')
                      ? 'rgb(var(--kingdom-arcane))'
                      : 'rgb(var(--kingdom-muted))',
              }}
            />
          </div>
        );
      })}
    </div>
  );
}

export default TacticalAgentRoster;
