'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { formatRelativeTime } from '@/lib/utils';
import { AgentEvent, AgentEventType } from '@/types';
import { getAgentColorClass } from '@/lib/agent-registry';
import { 
  Play, 
  CheckCircle, 
  XCircle, 
  Users, 
  Lightbulb, 
  AlertTriangle,
  Settings,
  Activity,
  Code,
  Eye
} from 'lucide-react';

interface ActivityStreamProps {
  events: AgentEvent[];
  maxEvents?: number;
  className?: string;
}

// Event type icons and colors - supports old and new event types
const eventConfig: Record<string, { icon: React.ElementType; colorClass: string }> = {
  // New event types
  agent_started_task: { icon: Play, colorClass: 'text-blue-400 bg-blue-400/10' },
  agent_finished_task: { icon: CheckCircle, colorClass: 'text-green-400 bg-green-400/10' },
  agent_generated_code: { icon: Code, colorClass: 'text-emerald-400 bg-emerald-400/10' },
  agent_reviewed_code: { icon: Eye, colorClass: 'text-amber-400 bg-amber-400/10' },
  agent_collaboration: { icon: Users, colorClass: 'text-purple-400 bg-purple-400/10' },
  agent_insight: { icon: Lightbulb, colorClass: 'text-yellow-400 bg-yellow-400/10' },
  agent_warning: { icon: AlertTriangle, colorClass: 'text-orange-400 bg-orange-400/10' },
  agent_error: { icon: XCircle, colorClass: 'text-red-400 bg-red-400/10' },
  
  // Legacy event types (for backwards compatibility)
  task_started: { icon: Play, colorClass: 'text-blue-400 bg-blue-400/10' },
  task_completed: { icon: CheckCircle, colorClass: 'text-green-400 bg-green-400/10' },
  task_failed: { icon: XCircle, colorClass: 'text-red-400 bg-red-400/10' },
  collaboration: { icon: Users, colorClass: 'text-purple-400 bg-purple-400/10' },
  insight: { icon: Lightbulb, colorClass: 'text-yellow-400 bg-yellow-400/10' },
  warning: { icon: AlertTriangle, colorClass: 'text-orange-400 bg-orange-400/10' },
  system: { icon: Settings, colorClass: 'text-gray-400 bg-gray-400/10' },
};

export function ActivityStream({ events, maxEvents = 50, className }: ActivityStreamProps) {
  const displayEvents = events.slice(0, maxEvents);

  return (
    <div className={cn(
      'flex flex-col h-full bg-kingdom-surface rounded-xl border border-kingdom-gold/20',
      'shadow-kingdom-card',
      className
    )}>
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-kingdom-gold/10">
        <div className="w-8 h-8 rounded-full bg-kingdom-gold/10 flex items-center justify-center">
          <Activity className="w-4 h-4 text-kingdom-gold" />
        </div>
        <div>
          <h3 className="font-display font-bold text-kingdom-text">Activity Stream</h3>
          <p className="text-xs text-kingdom-muted">Real-time agent events</p>
        </div>
        {events.length > 0 && (
          <span className="ml-auto text-xs text-kingdom-dim">
            {events.length} events
          </span>
        )}
      </div>

      {/* Events List */}
      <div className="flex-1 overflow-y-auto">
        {displayEvents.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="divide-y divide-kingdom-gold/5">
            {displayEvents.map((event) => (
              <EventItem key={event.id} event={event} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Individual event item
function EventItem({ event }: { event: AgentEvent }) {
  const config = eventConfig[event.type] || eventConfig.system;
  const Icon = config.icon;
  // Use agentId for color styling (maps to zone via personas)
  const agentColor = getAgentColorClass(event.agentId);
  // Use agentName from event, or fall back to agentId
  const displayName = event.agentName || event.agentId;

  return (
    <div className="px-4 py-3 hover:bg-kingdom-bg/30 transition-colors">
      <div className="flex items-start gap-3">
        {/* Event Icon */}
        <div className={cn(
          'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
          config.colorClass
        )}>
          <Icon className="w-4 h-4" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className={cn('text-sm font-medium', agentColor)}>
              {displayName}
            </span>
            <span className="text-[10px] text-kingdom-dim">
              {formatRelativeTime(new Date(event.timestamp))}
            </span>
          </div>
          <p className="text-sm text-kingdom-text">
            {event.message}
          </p>
          {event.details && (
            <p className="text-xs text-kingdom-muted mt-1 line-clamp-2">
              {event.details}
            </p>
          )}
          {event.relatedQuestId && (
            <span className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded text-[10px] bg-kingdom-bg text-kingdom-dim">
              Quest: {event.relatedQuestId}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// Empty state
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full py-12 text-center px-4">
      <div className="w-12 h-12 rounded-full bg-kingdom-gold/10 flex items-center justify-center mb-3">
        <Activity className="w-6 h-6 text-kingdom-gold opacity-50" />
      </div>
      <h4 className="text-sm font-medium text-kingdom-text mb-1">
        No Activity Yet
      </h4>
      <p className="text-xs text-kingdom-muted max-w-xs">
        Agent activities will appear here as they work on quests.
      </p>
    </div>
  );
}

export default ActivityStream;
