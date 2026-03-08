'use client';

/**
 * TaskDetailPanel
 * 
 * Full detail view for a selected task showing all metadata,
 * subtasks, timeline, and actions.
 */

import React from 'react';
import { TaskDetail, TaskStatus, TASK_STATUS_COLORS } from '@/lib/workbench-types';

interface TaskDetailPanelProps {
  task: TaskDetail;
  onAction?: (action: 'pause' | 'resume' | 'cancel' | 'retry') => void;
  onClose?: () => void;
}

const STATUS_LABELS: Record<TaskStatus, string> = {
  pending: 'Pending',
  queued: 'Queued',
  running: 'Running',
  paused: 'Paused',
  completed: 'Completed',
  failed: 'Failed',
  cancelled: 'Cancelled',
};

const PRIORITY_STYLES: Record<string, { bg: string; text: string }> = {
  critical: { bg: 'bg-red-500/20', text: 'text-red-400' },
  high: { bg: 'bg-orange-500/20', text: 'text-orange-400' },
  medium: { bg: 'bg-yellow-500/20', text: 'text-yellow-400' },
  low: { bg: 'bg-slate-500/20', text: 'text-slate-400' },
};

const AGENT_INFO: Record<string, { icon: string; name: string }> = {
  'builder-agent': { icon: '⚒️', name: 'Master Builder' },
  'planner-agent': { icon: '🎯', name: 'Lord Planner' },
  'workbench-orchestrator': { icon: '👑', name: 'Workbench Orchestrator' },
};

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

function formatDate(date: Date): string {
  return date.toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function getAgentInfo(agentId: string): { icon: string; name: string } {
  return AGENT_INFO[agentId] || { icon: '🤖', name: agentId };
}

export function TaskDetailPanel({ task, onAction, onClose }: TaskDetailPanelProps) {
  const statusColor = TASK_STATUS_COLORS[task.status];
  const priorityStyle = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium;
  const agentInfo = getAgentInfo(task.assignedAgent);
  
  const getAvailableActions = (): Array<{ action: 'pause' | 'resume' | 'cancel' | 'retry'; label: string; primary?: boolean }> => {
    switch (task.status) {
      case 'running':
        return [
          { action: 'pause', label: 'Pause', primary: true },
          { action: 'cancel', label: 'Cancel' },
        ];
      case 'paused':
        return [
          { action: 'resume', label: 'Resume', primary: true },
          { action: 'cancel', label: 'Cancel' },
        ];
      case 'queued':
        return [{ action: 'cancel', label: 'Cancel' }];
      case 'failed':
        return [{ action: 'retry', label: 'Retry', primary: true }];
      default:
        return [];
    }
  };
  
  const actions = getAvailableActions();
  
  // Get error message safely
  const errorMessage = task.metadata?.errorMessage;
  const hasError = task.status === 'failed' && typeof errorMessage === 'string';

  return (
    <div className="h-full flex flex-col bg-slate-800/50 rounded-xl border border-slate-700/50 overflow-hidden">
      {/* Header */}
      <div className="flex-shrink-0 p-4 border-b border-slate-700/50">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-medium"
                style={{ 
                  backgroundColor: `${statusColor}20`,
                  color: statusColor,
                }}
              >
                {STATUS_LABELS[task.status]}
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${priorityStyle.bg} ${priorityStyle.text}`}>
                {task.priority.toUpperCase()}
              </span>
            </div>
            <h2 className="text-lg font-semibold text-white mb-1">{task.title}</h2>
            <p className="text-xs text-slate-400">{task.id}</p>
          </div>
          
          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-700/50 text-slate-400 hover:text-white transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>
      
      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Description */}
        <section>
          <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">Description</h3>
          <p className="text-sm text-slate-300 leading-relaxed">{task.description}</p>
        </section>
        
        {/* Progress */}
        {task.status === 'running' && task.progress !== undefined && (
          <section>
            <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">Progress</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-300">{task.progress}% complete</span>
                {task.estimatedDuration !== undefined && (
                  <span className="text-slate-400">
                    Est. {formatDuration(task.estimatedDuration)}
                  </span>
                )}
              </div>
              <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full transition-all duration-500"
                  style={{ width: `${task.progress}%` }}
                />
              </div>
            </div>
          </section>
        )}
        
        {/* Assigned Agent */}
        <section>
          <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">Assigned Agent</h3>
          <div className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-lg">
            <span className="text-2xl">{agentInfo.icon}</span>
            <div>
              <p className="text-sm font-medium text-white">{agentInfo.name}</p>
              <p className="text-xs text-slate-400">{task.assignedAgent}</p>
            </div>
          </div>
        </section>
        
        {/* Timeline */}
        <section>
          <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">Timeline</h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">Created</span>
              <span className="text-slate-300">{formatDate(task.createdAt)}</span>
            </div>
            {task.startedAt !== undefined && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Started</span>
                <span className="text-slate-300">{formatDate(task.startedAt)}</span>
              </div>
            )}
            {task.completedAt !== undefined && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Completed</span>
                <span className="text-slate-300">{formatDate(task.completedAt)}</span>
              </div>
            )}
            {task.actualDuration !== undefined && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Duration</span>
                <span className="text-slate-300">{formatDuration(task.actualDuration)}</span>
              </div>
            )}
          </div>
        </section>
        
        {/* Tags */}
        {task.tags !== undefined && task.tags.length > 0 && (
          <section>
            <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {task.tags.map((tag: string) => (
                <span
                  key={tag}
                  className="px-2 py-1 bg-slate-700/50 rounded text-xs text-slate-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </section>
        )}
        
        {/* Error info (for failed tasks) */}
        {hasError && (
          <section>
            <h3 className="text-xs font-medium text-red-400 uppercase tracking-wide mb-2">Error</h3>
            <div className="p-3 bg-red-900/20 border border-red-500/30 rounded-lg">
              <p className="text-sm text-red-300">{errorMessage}</p>
            </div>
          </section>
        )}
      </div>
      
      {/* Actions Footer */}
      {actions.length > 0 && (
        <div className="flex-shrink-0 p-4 border-t border-slate-700/50 flex gap-2">
          {actions.map((actionItem) => (
            <button
              key={actionItem.action}
              onClick={() => onAction?.(actionItem.action)}
              className={`
                flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors
                ${actionItem.primary 
                  ? 'bg-violet-600 hover:bg-violet-500 text-white'
                  : actionItem.action === 'cancel'
                    ? 'bg-red-600/20 text-red-400 hover:bg-red-600/30'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }
              `}
            >
              {actionItem.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default TaskDetailPanel;
