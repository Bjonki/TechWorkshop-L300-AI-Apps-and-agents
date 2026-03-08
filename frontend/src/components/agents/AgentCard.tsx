'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { Agent } from '@/types';
import { getAgentColorClass, getAgentBgClass, getStatusColor, getAgentAccentClass } from '@/lib/agent-registry';
import { 
  Crown, Compass, Hammer, Eye, Activity, Clock, CheckCircle, 
  BookOpen, Search, Shield, Bug, FileText, Plug, Rocket, Users,
  MessageSquare
} from 'lucide-react';

interface AgentCardProps {
  agent: Agent;
  isSelected?: boolean;
  onSelect?: (agent: Agent) => void;
  onEngage?: (agent: Agent) => void;  // New: engage agent for conversation
  variant?: 'compact' | 'full';
}

// Zone/role-based icons - expandable for new agents
const agentIcons: Record<string, React.ElementType> = {
  // By agent ID
  architect: Crown,
  planner: Compass,
  coordinator: Users,
  builder: Hammer,
  coder: FileText,
  debugger: Bug,
  documenter: BookOpen,
  researcher: Search,
  reviewer: Eye,
  tester: CheckCircle,
  security: Shield,
  integrator: Plug,
  deployer: Rocket,
  
  // By zone (fallbacks)
  'castle': Crown,
  'war-room': Compass,
  'forge': Hammer,
  'library': BookOpen,
  'watchtower': Eye,
  'marketplace': Plug,
};

/**
 * Get icon for an agent based on their ID or zone
 */
function getAgentIcon(agent: Agent): React.ElementType {
  // First try by agent ID
  if (agentIcons[agent.id]) {
    return agentIcons[agent.id];
  }
  
  // Then by zone
  if (agent.zone && agentIcons[agent.zone]) {
    return agentIcons[agent.zone];
  }
  
  // Default
  return Activity;
}

export function AgentCard({ agent, isSelected, onSelect, onEngage, variant = 'full' }: AgentCardProps) {
  const Icon = getAgentIcon(agent);
  // Use zone for styling, fallback to id or role
  const styleKey = agent.zone || agent.id || agent.role || '';
  const colorClass = getAgentColorClass(styleKey);
  const bgClass = getAgentBgClass(styleKey);
  const statusColor = getStatusColor(agent.status);
  const accentClass = getAgentAccentClass(styleKey);

  // Handle engage button click
  const handleEngage = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card selection
    onEngage?.(agent);
  };

  if (variant === 'compact') {
    return (
      <button
        onClick={() => onSelect?.(agent)}
        className={cn(
          'flex items-center gap-3 p-3 rounded-lg transition-all duration-200',
          'border border-kingdom-gold/20 hover:border-kingdom-gold/40',
          bgClass,
          isSelected && 'ring-2 ring-kingdom-gold shadow-glow-gold'
        )}
      >
        <div className="relative">
          <AgentAvatar agent={agent} size="sm" />
          <span className={cn(
            'absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-kingdom-surface',
            statusColor
          )} />
        </div>
        <div className="text-left flex-1">
          <p className={cn('font-medium text-sm', colorClass)}>{agent.name}</p>
          <p className="text-xs text-kingdom-muted">{agent.title || agent.role}</p>
        </div>
        {onEngage && agent.status !== 'offline' && (
          <button
            onClick={handleEngage}
            className="p-1.5 rounded-lg bg-kingdom-gold/10 hover:bg-kingdom-gold/20 
                       text-kingdom-gold transition-colors"
            title="Start conversation"
          >
            <MessageSquare className="w-3.5 h-3.5" />
          </button>
        )}
      </button>
    );
  }

  return (
    <div
      onClick={() => onSelect?.(agent)}
      className={cn(
        'relative p-5 rounded-xl cursor-pointer transition-all duration-300',
        'border border-kingdom-gold/20 hover:border-kingdom-gold/40',
        'shadow-kingdom-card hover:shadow-glow-gold',
        bgClass,
        isSelected && 'ring-2 ring-kingdom-gold'
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <AgentAvatar agent={agent} size="md" />
          <div>
            <h3 className={cn('font-display font-bold text-lg', colorClass)}>
              {agent.name}
            </h3>
            <p className="text-sm text-kingdom-muted flex items-center gap-1.5">
              <Icon className="w-3.5 h-3.5" />
              {agent.title || agent.role}
            </p>
          </div>
        </div>
        <StatusBadge status={agent.status} />
      </div>

      {/* Description */}
      <p className="text-sm text-kingdom-muted mb-4 line-clamp-2">
        {agent.description}
      </p>

      {/* Current Task */}
      {agent.currentTask && (
        <div className="mb-4 p-3 rounded-lg bg-kingdom-bg/50 border border-kingdom-gold/10">
          <p className="text-xs text-kingdom-dim uppercase tracking-wider mb-1">Current Quest</p>
          <p className="text-sm text-kingdom-text truncate">{agent.currentTask}</p>
        </div>
      )}

      {/* Stats */}
      {agent.stats && (
        <div className="grid grid-cols-3 gap-3 pt-3 border-t border-kingdom-gold/10">
          <StatItem
            icon={CheckCircle}
            label="Completed"
            value={agent.stats.tasksCompleted}
          />
          <StatItem
            icon={Activity}
            label="Success"
            value={`${agent.stats.successRate}%`}
          />
          <StatItem
            icon={Clock}
            label="Avg Time"
            value={`${agent.stats.avgResponseTime}s`}
          />
        </div>
      )}

      {/* Engage Action Button */}
      {onEngage && agent.status !== 'offline' && (
        <div className="mt-4 pt-3 border-t border-kingdom-gold/10">
          <button
            onClick={handleEngage}
            className={cn(
              'w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg',
              'bg-kingdom-gold/10 hover:bg-kingdom-gold/20 border border-kingdom-gold/30',
              'text-kingdom-gold font-medium text-sm transition-all duration-200',
              'hover:shadow-glow-gold'
            )}
          >
            <MessageSquare className="w-4 h-4" />
            Start Conversation
          </button>
        </div>
      )}

      {/* Decorative border glow effect - uses zone-based accent color */}
      <div className={cn(
        'absolute inset-0 rounded-xl opacity-0 transition-opacity duration-300 pointer-events-none',
        'bg-gradient-to-b from-transparent via-transparent',
        agent.status === 'active' && 'animate-pulse-glow opacity-30',
        accentClass
      )} />
    </div>
  );
}

// Avatar component
interface AvatarProps {
  agent: Agent;
  size?: 'sm' | 'md' | 'lg';
}

export function AgentAvatar({ agent, size = 'md' }: AvatarProps) {
  const Icon = getAgentIcon(agent);
  const styleKey = agent.zone || agent.id || agent.role || '';
  const colorClass = getAgentColorClass(styleKey);
  
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  };

  return (
    <div className={cn(
      'rounded-full flex items-center justify-center',
      'bg-gradient-to-br from-kingdom-surface to-kingdom-bg',
      'border-2 border-kingdom-gold/30',
      sizeClasses[size]
    )}>
      <Icon className={cn(iconSizes[size], colorClass)} />
    </div>
  );
}

// Status badge
function StatusBadge({ status }: { status: string }) {
  const statusLabels: Record<string, string> = {
    active: 'Active',
    idle: 'Idle',
    busy: 'Busy',
    offline: 'Offline',
    error: 'Error',
  };

  const statusColors: Record<string, string> = {
    active: 'bg-kingdom-active/20 text-kingdom-active border-kingdom-active/30',
    idle: 'bg-kingdom-idle/20 text-kingdom-muted border-kingdom-idle/30',
    busy: 'bg-kingdom-busy/20 text-kingdom-busy border-kingdom-busy/30',
    offline: 'bg-gray-600/20 text-gray-400 border-gray-600/30',
    error: 'bg-kingdom-error/20 text-kingdom-error border-kingdom-error/30',
  };

  return (
    <span className={cn(
      'px-2.5 py-1 rounded-full text-xs font-medium border',
      statusColors[status] || statusColors.idle
    )}>
      {statusLabels[status] || status}
    </span>
  );
}

// Stat item
interface StatItemProps {
  icon: React.ElementType;
  label: string;
  value: string | number;
}

function StatItem({ icon: Icon, label, value }: StatItemProps) {
  return (
    <div className="text-center">
      <div className="flex items-center justify-center gap-1 text-kingdom-muted mb-1">
        <Icon className="w-3 h-3" />
        <span className="text-[10px] uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-sm font-bold text-kingdom-text">{value}</p>
    </div>
  );
}

export default AgentCard;
