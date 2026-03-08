/**
 * Kingdom Map Component
 * 
 * ARCHITECTURE: Main layout component that renders all zones with their agents.
 * Fully data-driven - zones and agents come from props.
 * Supports 50+ agents across any number of zones.
 */
'use client';

import React, { useState, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Agent, ZoneDefinition } from '@/types';
import { ZoneSection } from './ZoneSection';
import { groupAgentsByZone, DEFAULT_ZONES } from '@/lib/agent-service';
import { Grid, List, LayoutGrid, Search } from 'lucide-react';

interface KingdomMapProps {
  agents: Agent[];
  zones?: ZoneDefinition[];
  selectedAgentId?: string;
  onSelectAgent?: (agent: Agent) => void;
  onEngageAgent?: (agent: Agent) => void;  // New: engage agent for conversation
  className?: string;
}

type ViewMode = 'grid' | 'list' | 'compact';

export function KingdomMap({
  agents,
  zones = DEFAULT_ZONES,
  selectedAgentId,
  onSelectAgent,
  onEngageAgent,
  className,
}: KingdomMapProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedZones, setExpandedZones] = useState<Set<string>>(
    new Set(zones.map(z => z.id))
  );

  // Group agents by zone
  const agentsByZone = useMemo(() => {
    return groupAgentsByZone(agents);
  }, [agents]);

  // Filter agents by search
  const filteredAgentsByZone = useMemo(() => {
    if (!searchQuery.trim()) return agentsByZone;

    const query = searchQuery.toLowerCase();
    const filtered: Record<string, Agent[]> = {};

    for (const [zoneId, zoneAgents] of Object.entries(agentsByZone)) {
      filtered[zoneId] = zoneAgents.filter(agent =>
        agent.name.toLowerCase().includes(query) ||
        agent.role.toLowerCase().includes(query) ||
        agent.title?.toLowerCase().includes(query) ||
        agent.currentTask?.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [agentsByZone, searchQuery]);

  // Sort zones by order
  const sortedZones = useMemo(() => {
    return [...zones].sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [zones]);

  const toggleZone = (zoneId: string) => {
    setExpandedZones(prev => {
      const next = new Set(prev);
      if (next.has(zoneId)) {
        next.delete(zoneId);
      } else {
        next.add(zoneId);
      }
      return next;
    });
  };

  const expandAll = () => setExpandedZones(new Set(zones.map(z => z.id)));
  const collapseAll = () => setExpandedZones(new Set());

  // Stats
  const totalAgents = agents.length;
  const activeAgents = agents.filter(a => a.status === 'active' || a.status === 'busy').length;

  return (
    <div className={cn('flex flex-col h-full', className)}>
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4 mb-6 p-4 bg-kingdom-surface/30 rounded-lg border border-kingdom-gold/20">
        {/* Search */}
        <div className="flex-1 max-w-md relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-kingdom-muted" />
          <input
            type="text"
            placeholder="Search agents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={cn(
              'w-full pl-10 pr-4 py-2 rounded-lg',
              'bg-kingdom-bg border border-kingdom-gold/20',
              'text-kingdom-text placeholder:text-kingdom-muted',
              'focus:outline-none focus:ring-2 focus:ring-kingdom-gold/50'
            )}
          />
        </div>

        {/* Stats */}
        <div className="hidden md:flex items-center gap-4 text-sm text-kingdom-muted">
          <span>{activeAgents} active</span>
          <span className="text-kingdom-dim">|</span>
          <span>{totalAgents} total</span>
        </div>

        {/* View mode toggles */}
        <div className="flex items-center gap-1 p-1 bg-kingdom-bg rounded-lg border border-kingdom-gold/20">
          <ViewModeButton
            icon={Grid}
            active={viewMode === 'grid'}
            onClick={() => setViewMode('grid')}
            label="Grid view"
          />
          <ViewModeButton
            icon={List}
            active={viewMode === 'list'}
            onClick={() => setViewMode('list')}
            label="List view"
          />
          <ViewModeButton
            icon={LayoutGrid}
            active={viewMode === 'compact'}
            onClick={() => setViewMode('compact')}
            label="Compact view"
          />
        </div>

        {/* Expand/Collapse */}
        <div className="flex items-center gap-2">
          <button
            onClick={expandAll}
            className="text-xs text-kingdom-muted hover:text-kingdom-text"
          >
            Expand all
          </button>
          <span className="text-kingdom-dim">|</span>
          <button
            onClick={collapseAll}
            className="text-xs text-kingdom-muted hover:text-kingdom-text"
          >
            Collapse all
          </button>
        </div>
      </div>

      {/* Zones */}
      <div className="flex-1 overflow-y-auto">
        {sortedZones.map((zone) => {
          const zoneAgents = filteredAgentsByZone[zone.id] || [];
          
          // Skip empty zones when searching
          if (searchQuery && zoneAgents.length === 0) return null;

          return (
            <ZoneSection
              key={zone.id}
              zone={zone}
              agents={zoneAgents}
              isExpanded={expandedZones.has(zone.id)}
              onToggle={() => toggleZone(zone.id)}
              onSelectAgent={onSelectAgent}
              onEngageAgent={onEngageAgent}
              selectedAgentId={selectedAgentId}
              variant={viewMode}
            />
          );
        })}

        {/* No results */}
        {searchQuery && Object.values(filteredAgentsByZone).every(arr => arr.length === 0) && (
          <div className="text-center py-12 text-kingdom-muted">
            <p>No agents found matching &ldquo;{searchQuery}&rdquo;</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Helper button component for view modes
function ViewModeButton({
  icon: Icon,
  active,
  onClick,
  label,
}: {
  icon: React.ElementType;
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      className={cn(
        'p-2 rounded transition-colors',
        active
          ? 'bg-kingdom-gold/20 text-kingdom-gold'
          : 'text-kingdom-muted hover:text-kingdom-text'
      )}
    >
      <Icon className="w-4 h-4" />
    </button>
  );
}

export default KingdomMap;
