'use client';

import React from 'react';
import { Agent } from '@/types';
import { AgentCard } from './AgentCard';
import { cn } from '@/lib/utils';
import { Users } from 'lucide-react';

interface AgentGridProps {
  agents: Agent[];
  selectedAgent?: Agent | null;
  onSelectAgent?: (agent: Agent) => void;
  variant?: 'compact' | 'full';
}

export function AgentGrid({ 
  agents, 
  selectedAgent, 
  onSelectAgent,
  variant = 'full' 
}: AgentGridProps) {
  if (agents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-kingdom-muted">
        <Users className="w-12 h-12 mb-3 opacity-50" />
        <p className="text-lg font-medium">No agents available</p>
        <p className="text-sm">Agents will appear here once connected</p>
      </div>
    );
  }

  return (
    <div className={cn(
      'grid gap-4',
      variant === 'full' 
        ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-4' 
        : 'grid-cols-2 md:grid-cols-4'
    )}>
      {agents.map((agent) => (
        <AgentCard
          key={agent.id}
          agent={agent}
          variant={variant}
          isSelected={selectedAgent?.id === agent.id}
          onSelect={onSelectAgent}
        />
      ))}
    </div>
  );
}

export default AgentGrid;
