/**
 * Zone Section Component
 * 
 * ARCHITECTURE: Renders a single zone with its agents.
 * Agents are passed as data - no hardcoded agent types.
 */
'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { Agent, ZoneDefinition } from '@/types';
import { AgentCard } from '../agents/AgentCard';
import { ChevronDown, ChevronRight } from 'lucide-react';

interface ZoneSectionProps {
  zone: ZoneDefinition;
  agents: Agent[];
  isExpanded?: boolean;
  onToggle?: () => void;
  onSelectAgent?: (agent: Agent) => void;
  onEngageAgent?: (agent: Agent) => void;  // New: engage agent for conversation
  selectedAgentId?: string;
  variant?: 'grid' | 'list' | 'compact';
}

export function ZoneSection({
  zone,
  agents,
  isExpanded = true,
  onToggle,
  onSelectAgent,
  onEngageAgent,
  selectedAgentId,
  variant = 'grid',
}: ZoneSectionProps) {
  const activeCount = agents.filter(a => a.status === 'active' || a.status === 'busy').length;
  
  return (
    <section className="mb-6">
      {/* Zone Header */}
      <button
        onClick={onToggle}
        className={cn(
          'w-full flex items-center gap-3 px-4 py-3 rounded-lg',
          'bg-kingdom-surface/50 hover:bg-kingdom-surface/70 transition-colors',
          'border border-kingdom-gold/20'
        )}
        style={{ borderLeftColor: zone.color, borderLeftWidth: '4px' }}
      >
        <span className="text-2xl">{zone.icon}</span>
        <div className="flex-1 text-left">
          <h2 className="font-display font-bold text-kingdom-text">
            {zone.name}
          </h2>
          <p className="text-sm text-kingdom-muted">{zone.description}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-kingdom-dim">
            {activeCount}/{agents.length} active
          </span>
          {onToggle && (
            isExpanded ? (
              <ChevronDown className="w-5 h-5 text-kingdom-muted" />
            ) : (
              <ChevronRight className="w-5 h-5 text-kingdom-muted" />
            )
          )}
        </div>
      </button>

      {/* Agents Grid/List */}
      {isExpanded && agents.length > 0 && (
        <div className={cn(
          'mt-4 px-2',
          variant === 'grid' && 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4',
          variant === 'list' && 'flex flex-col gap-3',
          variant === 'compact' && 'flex flex-wrap gap-2'
        )}>
          {agents.map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              isSelected={agent.id === selectedAgentId}
              onSelect={onSelectAgent}
              onEngage={onEngageAgent}
              variant={variant === 'compact' ? 'compact' : 'full'}
            />
          ))}
        </div>
      )}

      {/* Empty state */}
      {isExpanded && agents.length === 0 && (
        <div className="mt-4 px-4 py-8 text-center text-kingdom-muted">
          <p>No agents stationed in this zone</p>
        </div>
      )}
    </section>
  );
}

export default ZoneSection;
