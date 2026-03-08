'use client';

/**
 * TaskCard
 * 
 * Compact card showing task overview with status and actions.
 */

import React from 'react';
import { TaskDetail, TaskStatus, TASK_STATUS_COLORS } from '@/lib/workbench-types';

interface TaskCardProps {
  task: TaskDetail;
  isSelected?: boolean;
  onClick?: () => void;
  onAction?: (action: 'pause' | 'resume' | 'cancel' | 'retry') => void;
}

const STATUS_LABELS: Record<TaskStatus, string> = {
  pending: 'Pending',
  queued: 'Queued',
  running: 'Running',
  paused: 'Paused',
  completed: 'Done',
  failed: 'Failed',
  cancelled: 'Cancelled',
};

const AGENT_ICONS: Record<string, string> = {
  'builder-agent': '⚒️',
  'planner-agent': '🎯',
  'workbench-orchestrator': '👑',
};

export function TaskCard({ task, isSelected, onClick, onAction }: TaskCardProps) {
  const statusColor = TASK_STATUS_COLORS[task.status];
  
  const getAvailableActions = (): Array<{ action: 'pause' | 'resume' | 'cancel' | 'retry'; label: string }> => {
    switch (task.status) {
      case 'running':
        return [
          { action: 'pause', label: 'Pause' },
          { action: 'cancel', label: 'Cancel' },
        ];
      case 'paused':
        return [
          { action: 'resume', label: 'Resume' },
          { action: 'cancel', label: 'Cancel' },
        ];
      case 'queued':
        return [{ action: 'cancel', label: 'Cancel' }];
      case 'failed':
        return [{ action: 'retry', label: 'Retry' }];
      default:
        return [];
    }
  };
  
  const actions = getAvailableActions();
  
  return (
    <div
      onClick={onClick}
      className={`
        p-4 rounded-xl border cursor-pointer transition-all duration-200
        ${isSelected 
          ? 'bg-slate-700/80 border-violet-500/50 ring-1 ring-violet-500/30'
          : 'bg-slate-800/60 border-slate-700/50 hover:bg-slate-700/60'
        }
      `}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-lg">{AGENT_ICONS[task.assignedAgent] || '🤖'}</span>
          <div>
            <h3 className="text-sm font-medium text-white line-clamp-1">
              {task.title}
            </h3>
            <p className="text-xs text-slate-400">{task.id}</p>
          </div>
        </div>
        
        {/* Status badge */}
        <span
          className="px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap"
          style={{ 
            backgroundColor: `${statusColor}20`,
            color: statusColor,
          }}
        >
          {STATUS_LABELS[task.status]}
        </span>
      </div>
      
      {/* Description */}
      <p className="text-xs text-slate-400 line-clamp-2 mb-3">
        {task.description}
      </p>
      
      {/* Progress (if running) */}
      {task.status === 'running' && task.progress !== undefined && (
        <div className="mb-3">
          <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
            <span>Progress</span>
            <span>{task.progress}%</span>
          </div>
          <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-green-500 rounded-full transition-all duration-500"
              style={{ width: `${task.progress}%` }}
            />
          </div>
        </div>
      )}
      
      {/* Tags */}
      {task.tags && task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {task.tags.slice(0, 3).map(tag => (
            <span
              key={tag}
              className="px-1.5 py-0.5 bg-slate-700/50 rounded text-[10px] text-slate-400"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
      
      {/* Actions */}
      {actions.length > 0 && (
        <div className="flex gap-2 pt-2 border-t border-slate-700/50">
          {actions.map(({ action, label }) => (
            <button
              key={action}
              onClick={(e) => {
                e.stopPropagation();
                onAction?.(action);
              }}
              className={`
                px-2 py-1 rounded text-[10px] font-medium transition-colors
                ${action === 'cancel' 
                  ? 'bg-red-600/20 text-red-400 hover:bg-red-600/30'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }
              `}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default TaskCard;
