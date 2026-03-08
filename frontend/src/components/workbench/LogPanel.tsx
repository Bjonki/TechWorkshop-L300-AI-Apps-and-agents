'use client';

/**
 * LogPanel
 * 
 * Displays real-time log entries with filtering and level indicators.
 */

import React, { useState, useRef, useEffect } from 'react';
import { LogEntry, LogLevel, LOG_LEVEL_COLORS } from '@/lib/workbench-types';

interface LogPanelProps {
  logs: LogEntry[];
  onClear?: () => void;
  className?: string;
  autoScroll?: boolean;
}

const LEVEL_ICONS: Record<LogLevel, string> = {
  debug: '🔍',
  info: 'ℹ️',
  warn: '⚠️',
  error: '❌',
  trace: '📍',
};

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit',
    fractionalSecondDigits: 3,
  } as Intl.DateTimeFormatOptions);
}

export function LogPanel({ logs, onClear, className = '', autoScroll = true }: LogPanelProps) {
  const [levelFilter, setLevelFilter] = useState<LogLevel | 'all'>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [expandedLogs, setExpandedLogs] = useState<Set<string>>(new Set());
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Get unique sources
  const sources = Array.from(new Set(logs.map(l => l.source)));
  
  // Filter logs
  const filteredLogs = logs.filter(log => {
    if (levelFilter !== 'all' && log.level !== levelFilter) return false;
    if (sourceFilter !== 'all' && log.source !== sourceFilter) return false;
    return true;
  });
  
  // Auto-scroll
  useEffect(() => {
    if (autoScroll && containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs.length, autoScroll]);
  
  const toggleExpand = (logId: string) => {
    setExpandedLogs(prev => {
      const next = new Set(prev);
      if (next.has(logId)) {
        next.delete(logId);
      } else {
        next.add(logId);
      }
      return next;
    });
  };

  return (
    <div className={`flex flex-col bg-slate-900/50 rounded-xl border border-slate-700/50 overflow-hidden ${className}`}>
      {/* Header with filters */}
      <div className="flex-shrink-0 flex items-center justify-between gap-4 p-3 border-b border-slate-700/50 bg-slate-800/50">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-medium text-white">Logs</h3>
          
          {/* Level filter */}
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value as LogLevel | 'all')}
            className="px-2 py-1 bg-slate-700 border border-slate-600 rounded text-xs text-slate-300 focus:outline-none focus:ring-1 focus:ring-violet-500"
          >
            <option value="all">All Levels</option>
            <option value="debug">Debug</option>
            <option value="info">Info</option>
            <option value="warn">Warning</option>
            <option value="error">Error</option>
            <option value="trace">Trace</option>
          </select>
          
          {/* Source filter */}
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="px-2 py-1 bg-slate-700 border border-slate-600 rounded text-xs text-slate-300 focus:outline-none focus:ring-1 focus:ring-violet-500"
          >
            <option value="all">All Sources</option>
            {sources.map(source => (
              <option key={source} value={source}>{source}</option>
            ))}
          </select>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-400">
            {filteredLogs.length} entries
          </span>
          {onClear && (
            <button
              onClick={onClear}
              className="px-2 py-1 bg-slate-700 hover:bg-slate-600 rounded text-xs text-slate-300 transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>
      
      {/* Log entries */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto p-2 font-mono text-xs space-y-0.5"
      >
        {filteredLogs.length === 0 ? (
          <div className="flex items-center justify-center h-full text-slate-500">
            <p>No log entries</p>
          </div>
        ) : (
          filteredLogs.map(log => (
            <div
              key={log.id}
              className="group hover:bg-slate-800/50 rounded px-2 py-1 cursor-pointer"
              onClick={() => log.details && toggleExpand(log.id)}
            >
              <div className="flex items-start gap-2">
                {/* Timestamp */}
                <span className="flex-shrink-0 text-slate-500 w-24">
                  {formatTime(log.timestamp)}
                </span>
                
                {/* Level indicator */}
                <span 
                  className="flex-shrink-0 w-5 text-center"
                  title={log.level}
                >
                  {LEVEL_ICONS[log.level]}
                </span>
                
                {/* Source */}
                <span 
                  className="flex-shrink-0 w-36 truncate"
                  style={{ color: LOG_LEVEL_COLORS[log.level] }}
                >
                  [{log.source}]
                </span>
                
                {/* Message */}
                <span className="flex-1 text-slate-300">
                  {log.message}
                </span>
                
                {/* Task ID if present */}
                {log.taskId && (
                  <span className="flex-shrink-0 px-1.5 py-0.5 bg-slate-700/50 rounded text-[10px] text-slate-400">
                    {log.taskId}
                  </span>
                )}
                
                {/* Expand indicator */}
                {log.details && (
                  <span className="flex-shrink-0 text-slate-500 group-hover:text-slate-300 transition-colors">
                    {expandedLogs.has(log.id) ? '▼' : '▶'}
                  </span>
                )}
              </div>
              
              {/* Expanded details */}
              {log.details && expandedLogs.has(log.id) && (
                <div className="mt-1 ml-32 pl-2 border-l-2 border-slate-700">
                  <pre className="text-slate-400 whitespace-pre-wrap break-words">
                    {log.details}
                  </pre>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default LogPanel;
