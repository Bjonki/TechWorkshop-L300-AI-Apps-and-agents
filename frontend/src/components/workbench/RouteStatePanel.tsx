'use client';

/**
 * RouteStatePanel
 * 
 * Shows routes between agents and adapter connection states.
 */

import React from 'react';
import { 
  RouteState, 
  AdapterState, 
  ADAPTER_STATUS_COLORS 
} from '@/lib/workbench-types';

interface RouteStatePanelProps {
  routes: RouteState[];
  adapters: AdapterState[];
  className?: string;
}

const ROUTE_STATUS_STYLES = {
  active: { bg: 'bg-green-500/20', text: 'text-green-400', dot: 'bg-green-500' },
  pending: { bg: 'bg-yellow-500/20', text: 'text-yellow-400', dot: 'bg-yellow-500' },
  completed: { bg: 'bg-slate-500/20', text: 'text-slate-400', dot: 'bg-slate-500' },
  error: { bg: 'bg-red-500/20', text: 'text-red-400', dot: 'bg-red-500' },
};

const AGENT_ICONS: Record<string, string> = {
  'builder-agent': '⚒️',
  'planner-agent': '🎯',
  'workbench-orchestrator': '👑',
  'user': '👤',
};

function formatLatency(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

function formatTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  return `${Math.floor(seconds / 3600)}h ago`;
}

function RouteCard({ route }: { route: RouteState }) {
  const style = ROUTE_STATUS_STYLES[route.status];
  
  return (
    <div className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg border border-slate-700/30">
      {/* From */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className="text-lg">{AGENT_ICONS[route.from] || '🤖'}</span>
        <span className="text-xs text-slate-400 truncate max-w-20">{route.from.split('-')[0]}</span>
      </div>
      
      {/* Arrow with status */}
      <div className="flex-1 flex items-center gap-2">
        <div className="flex-1 h-px bg-slate-700" />
        <div className={`px-2 py-0.5 rounded-full ${style.bg} flex items-center gap-1`}>
          <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
          <span className={`text-[10px] ${style.text}`}>{route.status}</span>
        </div>
        <div className="flex-1 h-px bg-slate-700 relative">
          <span className="absolute right-0 -top-px text-slate-500">→</span>
        </div>
      </div>
      
      {/* To */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className="text-lg">{AGENT_ICONS[route.to] || '🤖'}</span>
        <span className="text-xs text-slate-400 truncate max-w-20">{route.to.split('-')[0]}</span>
      </div>
      
      {/* Metrics */}
      <div className="flex-shrink-0 text-right ml-2 border-l border-slate-700/50 pl-3">
        <div className="text-xs text-white">{route.messageCount} msgs</div>
        {route.latency && (
          <div className="text-[10px] text-slate-400">{formatLatency(route.latency)}</div>
        )}
      </div>
    </div>
  );
}

function AdapterCard({ adapter }: { adapter: AdapterState }) {
  const statusColor = ADAPTER_STATUS_COLORS[adapter.status];
  
  return (
    <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700/30">
      <div className="flex items-start justify-between mb-2">
        <div>
          <h4 className="text-sm font-medium text-white">{adapter.name}</h4>
          <p className="text-[10px] text-slate-400">
            {adapter.type.toUpperCase()} {adapter.version && `v${adapter.version}`}
          </p>
        </div>
        <span 
          className="px-2 py-0.5 rounded-full text-[10px] font-medium"
          style={{ 
            backgroundColor: `${statusColor}20`,
            color: statusColor,
          }}
        >
          {adapter.status}
        </span>
      </div>
      
      {adapter.metrics && (
        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="text-xs text-white">{adapter.metrics.requestsPerMinute}</div>
            <div className="text-[10px] text-slate-500">req/min</div>
          </div>
          <div>
            <div className={`text-xs ${(adapter.metrics.errorRate || 0) > 0.1 ? 'text-red-400' : 'text-white'}`}>
              {((adapter.metrics.errorRate || 0) * 100).toFixed(1)}%
            </div>
            <div className="text-[10px] text-slate-500">errors</div>
          </div>
          <div>
            <div className={`text-xs ${(adapter.metrics.avgLatency || 0) > 500 ? 'text-yellow-400' : 'text-white'}`}>
              {formatLatency(adapter.metrics.avgLatency || 0)}
            </div>
            <div className="text-[10px] text-slate-500">latency</div>
          </div>
        </div>
      )}
      
      {adapter.lastHealthCheck && (
        <div className="mt-2 text-[10px] text-slate-500 text-right">
          Last check: {formatTimeAgo(adapter.lastHealthCheck)}
        </div>
      )}
    </div>
  );
}

export function RouteStatePanel({ routes, adapters, className = '' }: RouteStatePanelProps) {
  return (
    <div className={`grid grid-cols-2 gap-4 ${className}`}>
      {/* Routes */}
      <div className="bg-slate-900/30 rounded-xl border border-slate-700/30 p-4">
        <h3 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
          <span>🔗</span>
          Agent Routes
        </h3>
        <div className="space-y-2">
          {routes.map(route => (
            <RouteCard key={route.id} route={route} />
          ))}
        </div>
      </div>
      
      {/* Adapters */}
      <div className="bg-slate-900/30 rounded-xl border border-slate-700/30 p-4">
        <h3 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
          <span>🔌</span>
          Adapters
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {adapters.map(adapter => (
            <AdapterCard key={adapter.id} adapter={adapter} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default RouteStatePanel;
