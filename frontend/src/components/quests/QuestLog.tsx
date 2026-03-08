'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { formatRelativeTime } from '@/lib/utils';
import { Quest, QuestStatus, QuestPriority, QuestCategory } from '@/types';
import { getAgentColorClass } from '@/lib/agent-registry';
import { getPersona } from '@/lib/agent-personas';
import { 
  Scroll, 
  Clock, 
  AlertCircle,
  CheckCircle,
  XCircle,
  Circle,
  Eye,
  ChevronRight,
  Zap
} from 'lucide-react';

interface QuestLogProps {
  quests: Quest[];
  onSelectQuest?: (quest: Quest) => void;
  selectedQuestId?: string;
  className?: string;
}

// Status configuration
const statusConfig: Record<QuestStatus, { icon: React.ElementType; colorClass: string; label: string }> = {
  pending: { icon: Circle, colorClass: 'text-gray-400', label: 'Pending' },
  in_progress: { icon: Clock, colorClass: 'text-blue-400', label: 'In Progress' },
  review: { icon: Eye, colorClass: 'text-yellow-400', label: 'In Review' },
  completed: { icon: CheckCircle, colorClass: 'text-green-400', label: 'Completed' },
  failed: { icon: XCircle, colorClass: 'text-red-400', label: 'Failed' },
};

// Priority configuration
const priorityConfig: Record<QuestPriority, { colorClass: string; bgClass: string }> = {
  low: { colorClass: 'text-gray-400', bgClass: 'bg-gray-400/10' },
  medium: { colorClass: 'text-blue-400', bgClass: 'bg-blue-400/10' },
  high: { colorClass: 'text-orange-400', bgClass: 'bg-orange-400/10' },
  critical: { colorClass: 'text-red-400', bgClass: 'bg-red-400/10' },
};

// Category icons
const categoryIcons: Record<QuestCategory, string> = {
  architecture: '🏛️',
  implementation: '⚙️',
  refactoring: '♻️',
  debugging: '🐛',
  documentation: '📚',
  testing: '🧪',
  deployment: '🚀',
};

export function QuestLog({ quests, onSelectQuest, selectedQuestId, className }: QuestLogProps) {
  // Group quests by status
  const activeQuests = quests.filter(q => q.status === 'in_progress' || q.status === 'review');
  const pendingQuests = quests.filter(q => q.status === 'pending');
  const completedQuests = quests.filter(q => q.status === 'completed' || q.status === 'failed');

  return (
    <div className={cn(
      'flex flex-col h-full bg-kingdom-surface rounded-xl border border-kingdom-gold/20',
      'shadow-kingdom-card',
      className
    )}>
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-kingdom-gold/10">
        <div className="w-8 h-8 rounded-full bg-kingdom-gold/10 flex items-center justify-center">
          <Scroll className="w-4 h-4 text-kingdom-gold" />
        </div>
        <div>
          <h3 className="font-display font-bold text-kingdom-text">Quest Log</h3>
          <p className="text-xs text-kingdom-muted">Engineering tasks</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-kingdom-active">{activeQuests.length} active</span>
          <span className="text-xs text-kingdom-dim">• {pendingQuests.length} pending</span>
        </div>
      </div>

      {/* Quest List */}
      <div className="flex-1 overflow-y-auto">
        {quests.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="p-2 space-y-4">
            {/* Active Quests */}
            {activeQuests.length > 0 && (
              <QuestSection title="Active Quests" icon={Zap} quests={activeQuests} onSelect={onSelectQuest} selectedId={selectedQuestId} />
            )}
            
            {/* Pending Quests */}
            {pendingQuests.length > 0 && (
              <QuestSection title="Pending" icon={Clock} quests={pendingQuests} onSelect={onSelectQuest} selectedId={selectedQuestId} />
            )}

            {/* Completed Quests */}
            {completedQuests.length > 0 && (
              <QuestSection title="Completed" icon={CheckCircle} quests={completedQuests} onSelect={onSelectQuest} selectedId={selectedQuestId} collapsed />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Quest section
interface QuestSectionProps {
  title: string;
  icon: React.ElementType;
  quests: Quest[];
  onSelect?: (quest: Quest) => void;
  selectedId?: string;
  collapsed?: boolean;
}

function QuestSection({ title, icon: Icon, quests, onSelect, selectedId, collapsed = false }: QuestSectionProps) {
  const [isExpanded, setIsExpanded] = React.useState(!collapsed);

  return (
    <div>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 w-full px-2 py-1.5 text-xs font-medium text-kingdom-muted hover:text-kingdom-text transition-colors"
      >
        <Icon className="w-3.5 h-3.5" />
        <span>{title}</span>
        <span className="ml-1 text-kingdom-dim">({quests.length})</span>
        <ChevronRight className={cn(
          'w-3.5 h-3.5 ml-auto transition-transform',
          isExpanded && 'rotate-90'
        )} />
      </button>
      
      {isExpanded && (
        <div className="space-y-1.5 mt-1">
          {quests.map((quest) => (
            <QuestItem 
              key={quest.id} 
              quest={quest} 
              isSelected={quest.id === selectedId}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Individual quest item
interface QuestItemProps {
  quest: Quest;
  isSelected?: boolean;
  onSelect?: (quest: Quest) => void;
}

function QuestItem({ quest, isSelected, onSelect }: QuestItemProps) {
  const status = statusConfig[quest.status];
  const priority = priorityConfig[quest.priority];
  const StatusIcon = status.icon;

  return (
    <div
      onClick={() => onSelect?.(quest)}
      className={cn(
        'p-3 rounded-lg cursor-pointer transition-all',
        'border border-transparent hover:border-kingdom-gold/20',
        'bg-kingdom-bg/50 hover:bg-kingdom-bg',
        isSelected && 'border-kingdom-gold/40 bg-kingdom-bg'
      )}
    >
      {/* Title row */}
      <div className="flex items-start gap-2 mb-2">
        <StatusIcon className={cn('w-4 h-4 mt-0.5 flex-shrink-0', status.colorClass)} />
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium text-kingdom-text truncate">
            {categoryIcons[quest.category]} {quest.title}
          </h4>
          <p className="text-xs text-kingdom-muted line-clamp-1 mt-0.5">
            {quest.description}
          </p>
        </div>
        <span className={cn(
          'text-[10px] font-medium px-1.5 py-0.5 rounded capitalize',
          priority.colorClass, priority.bgClass
        )}>
          {quest.priority}
        </span>
      </div>

      {/* Progress bar */}
      {quest.progress !== undefined && quest.status === 'in_progress' && (
        <div className="mb-2">
          <div className="h-1.5 bg-kingdom-bg rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-kingdom-arcane to-kingdom-gold transition-all duration-500"
              style={{ width: `${quest.progress}%` }}
            />
          </div>
          <p className="text-[10px] text-kingdom-dim mt-0.5 text-right">
            {quest.progress}% complete
          </p>
        </div>
      )}

      {/* Assigned agents */}
      {quest.assignedAgents.length > 0 && (
        <div className="flex items-center gap-1 flex-wrap">
          {quest.assignedAgents.slice(0, 3).map((agentId) => {
            // Extract role from agent ID (e.g., "agent-builder-001" -> "builder")
            const roleMatch = agentId.match(/agent-(\w+)-/);
            const role = roleMatch?.[1];
            const persona = role ? getPersona(role) : null;
            
            return (
              <span
                key={agentId}
                className={cn(
                  'text-[10px] px-1.5 py-0.5 rounded bg-kingdom-surface border border-kingdom-gold/10',
                  role ? getAgentColorClass(role) : 'text-kingdom-muted'
                )}
              >
                {persona?.name || agentId.split('-')[1]}
              </span>
            );
          })}
          {quest.assignedAgents.length > 3 && (
            <span className="text-[10px] text-kingdom-dim">
              +{quest.assignedAgents.length - 3} more
            </span>
          )}
        </div>
      )}

      {/* Timestamps */}
      <div className="flex items-center justify-between mt-2 text-[10px] text-kingdom-dim">
        <span>Created {formatRelativeTime(new Date(quest.createdAt))}</span>
        {quest.estimatedTime && (
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            ~{quest.estimatedTime}m
          </span>
        )}
      </div>
    </div>
  );
}

// Empty state
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full py-12 text-center px-4">
      <div className="w-12 h-12 rounded-full bg-kingdom-gold/10 flex items-center justify-center mb-3">
        <Scroll className="w-6 h-6 text-kingdom-gold opacity-50" />
      </div>
      <h4 className="text-sm font-medium text-kingdom-text mb-1">
        No Quests Available
      </h4>
      <p className="text-xs text-kingdom-muted max-w-xs">
        Engineering quests will appear here as they are created and assigned.
      </p>
    </div>
  );
}

export default QuestLog;
