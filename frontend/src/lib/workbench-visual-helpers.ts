/**
 * Workbench Visual Helpers
 * 
 * Styling utilities for Workbench (execution and diagnostic) view.
 * Provides consistent, clarity-focused styling for technical inspection.
 * 
 * Design principles:
 * - Engineering clarity over fantasy metaphor
 * - High contrast for quick scanning
 * - Clear severity hierarchy
 * - Accessible color coding
 */

import {
  PANEL_STYLES,
  HEALTH_STATUS_STYLES,
  THREAT_SEVERITY_STYLES,
  DOMAIN_THEMES,
  ANIMATION_PRESETS,
  getPanelClasses,
} from './visual-theme';
import {
  TaskStatus,
  TaskPriority,
  LogLevel,
  AdapterStatus,
  DiagnosticSeverity,
  TASK_STATUS_COLORS,
  LOG_LEVEL_COLORS,
  ADAPTER_STATUS_COLORS,
  DIAGNOSTIC_SEVERITY_COLORS,
} from './workbench-types';

// ============================================================
// TASK CARD STYLING
// ============================================================

export interface TaskCardStyle {
  containerClasses: string;
  borderColor: string;
  statusBadgeClasses: string;
  priorityIndicator: string;
  progressBarColor: string;
}

/**
 * Get computed styles for a task card
 */
export function getTaskCardStyle(
  status: TaskStatus,
  priority: TaskPriority,
  isSelected: boolean = false
): TaskCardStyle {
  const statusColor = TASK_STATUS_COLORS[status];
  
  // Container classes
  const containerClasses = [
    getPanelClasses('inline'),
    'p-4',
    'cursor-pointer',
    'transition-all duration-200',
    isSelected ? 'ring-2 ring-blue-500/50 bg-slate-800/80' : 'hover:bg-slate-800/70',
    status === 'failed' ? 'border-l-2 border-l-red-500' : '',
    status === 'running' ? 'border-l-2 border-l-green-500' : '',
    status === 'paused' ? 'border-l-2 border-l-yellow-500' : '',
  ].filter(Boolean).join(' ');
  
  // Priority indicator
  const priorityIndicators: Record<TaskPriority, string> = {
    critical: '🔴',
    high: '🟠',
    medium: '🟡',
    low: '⚪',
  };
  
  // Status badge classes
  const statusBadgeClasses = [
    'px-2 py-0.5 rounded-full text-xs font-medium',
    status === 'running' ? ANIMATION_PRESETS.pulseSlow.cssClass : '',
  ].join(' ');
  
  // Progress bar color based on status
  const progressBarColors: Record<TaskStatus, string> = {
    pending: '#6b7280',
    queued: '#3b82f6',
    running: '#22c55e',
    paused: '#f59e0b',
    completed: '#10b981',
    failed: '#ef4444',
    cancelled: '#9ca3af',
  };
  
  return {
    containerClasses,
    borderColor: statusColor,
    statusBadgeClasses,
    priorityIndicator: priorityIndicators[priority],
    progressBarColor: progressBarColors[status],
  };
}

// ============================================================
// LOG ENTRY STYLING
// ============================================================

export interface LogEntryStyle {
  containerClasses: string;
  levelBadgeClasses: string;
  levelIcon: string;
  timestampClasses: string;
  messageClasses: string;
}

/**
 * Get computed styles for a log entry
 */
export function getLogEntryStyle(
  level: LogLevel,
  isHighlighted: boolean = false
): LogEntryStyle {
  const levelColor = LOG_LEVEL_COLORS[level];
  
  // Level icons for quick scanning
  const levelIcons: Record<LogLevel, string> = {
    debug: '🔍',
    info: 'ℹ️',
    warn: '⚠️',
    error: '❌',
    trace: '📍',
  };
  
  // Container classes
  const containerClasses = [
    'flex items-start gap-3 py-2 px-3',
    'border-l-2 transition-colors',
    level === 'error' ? 'border-l-red-500 bg-red-950/20' : '',
    level === 'warn' ? 'border-l-yellow-500 bg-yellow-950/10' : '',
    level === 'info' ? 'border-l-blue-500/50' : '',
    level === 'debug' ? 'border-l-slate-600/50 opacity-70' : '',
    level === 'trace' ? 'border-l-purple-500/50' : '',
    isHighlighted ? 'bg-slate-800/50' : '',
  ].filter(Boolean).join(' ');
  
  // Level badge
  const levelBadgeClasses = 'px-1.5 py-0.5 rounded text-[10px] font-mono uppercase';
  
  return {
    containerClasses,
    levelBadgeClasses,
    levelIcon: levelIcons[level],
    timestampClasses: 'text-[10px] text-slate-500 font-mono tabular-nums',
    messageClasses: level === 'error' ? 'text-red-300' : level === 'warn' ? 'text-yellow-200' : 'text-slate-300',
  };
}

// ============================================================
// ROUTE STATE STYLING
// ============================================================

export interface RouteStateStyle {
  connectorColor: string;
  statusDotClasses: string;
  labelClasses: string;
  metricsClasses: string;
  animationClass: string;
}

/**
 * Get computed styles for a route state display
 */
export function getRouteStateStyle(
  status: 'active' | 'pending' | 'completed' | 'error',
  latency?: number
): RouteStateStyle {
  // Connector colors based on status
  const connectorColors: Record<string, string> = {
    active: '#22c55e',
    pending: '#f59e0b',
    completed: '#6b7280',
    error: '#ef4444',
  };
  
  // Status dot classes
  const statusDotClasses = [
    'w-2 h-2 rounded-full',
    status === 'active' ? 'bg-green-500 shadow-lg shadow-green-500/30' : '',
    status === 'pending' ? 'bg-yellow-500' : '',
    status === 'completed' ? 'bg-slate-500' : '',
    status === 'error' ? 'bg-red-500 shadow-lg shadow-red-500/30' : '',
  ].filter(Boolean).join(' ');
  
  // Latency-aware metrics styling
  const latencyClass = latency !== undefined
    ? latency > 500 ? 'text-red-400' : latency > 200 ? 'text-yellow-400' : 'text-green-400'
    : 'text-slate-400';
  
  return {
    connectorColor: connectorColors[status],
    statusDotClasses,
    labelClasses: 'text-sm font-medium text-slate-200',
    metricsClasses: `text-xs ${latencyClass}`,
    animationClass: status === 'active' ? ANIMATION_PRESETS.breathe.cssClass : '',
  };
}

// ============================================================
// ADAPTER STATUS STYLING
// ============================================================

export interface AdapterStatusStyle {
  statusColor: string;
  statusLabel: string;
  statusIcon: string;
  containerClasses: string;
  healthBarWidth: string;
}

/**
 * Get computed styles for adapter status display
 */
export function getAdapterStatusStyle(
  status: AdapterStatus,
  errorRate?: number
): AdapterStatusStyle {
  const statusColor = ADAPTER_STATUS_COLORS[status];
  
  const statusLabels: Record<AdapterStatus, string> = {
    online: 'Online',
    degraded: 'Degraded',
    offline: 'Offline',
    unknown: 'Unknown',
  };
  
  const statusIcons: Record<AdapterStatus, string> = {
    online: '🟢',
    degraded: '🟡',
    offline: '🔴',
    unknown: '⚪',
  };
  
  // Health bar width based on status
  const healthWidths: Record<AdapterStatus, string> = {
    online: '100%',
    degraded: '60%',
    offline: '0%',
    unknown: '50%',
  };
  
  // Container with status-aware styling
  const containerClasses = [
    getPanelClasses('inline'),
    'p-3',
    status === 'offline' ? 'opacity-60' : '',
    status === 'degraded' ? 'border-l-2 border-l-yellow-500' : '',
  ].filter(Boolean).join(' ');
  
  return {
    statusColor,
    statusLabel: statusLabels[status],
    statusIcon: statusIcons[status],
    containerClasses,
    healthBarWidth: healthWidths[status],
  };
}

// ============================================================
// DIAGNOSTIC PANEL STYLING
// ============================================================

export interface DiagnosticPanelStyle {
  headerClasses: string;
  overallBadgeStyle: { backgroundColor: string; color: string };
  categoryHeaderClasses: string;
  itemContainerClasses: string;
}

/**
 * Get computed styles for diagnostic panel
 */
export function getDiagnosticPanelStyle(
  overallSeverity: DiagnosticSeverity
): DiagnosticPanelStyle {
  const overallColor = DIAGNOSTIC_SEVERITY_COLORS[overallSeverity];
  
  return {
    headerClasses: 'flex items-center justify-between pb-3 border-b border-slate-700/50',
    overallBadgeStyle: {
      backgroundColor: `${overallColor}20`,
      color: overallColor,
    },
    categoryHeaderClasses: 'text-xs font-medium text-slate-400 uppercase tracking-wide flex items-center gap-2',
    itemContainerClasses: 'space-y-2',
  };
}

/**
 * Get severity-specific item classes
 */
export function getDiagnosticItemClasses(severity: DiagnosticSeverity): string {
  const baseClasses = 'p-3 rounded-lg border-l-2 transition-colors';
  
  const severityClasses: Record<DiagnosticSeverity, string> = {
    ok: 'border-l-green-500/50 bg-slate-800/30',
    warning: 'border-l-yellow-500/50 bg-yellow-950/10',
    error: 'border-l-red-500/50 bg-red-950/20',
    critical: 'border-l-red-600/70 bg-red-950/30',
  };
  
  return `${baseClasses} ${severityClasses[severity]}`;
}

// ============================================================
// STATUS BLOCK STYLING
// ============================================================

export interface StatusBlockStyle {
  containerClasses: string;
  valueClasses: string;
  trendIcon: string;
  trendClasses: string;
}

/**
 * Get computed styles for a status block
 */
export function getStatusBlockStyle(
  status: 'normal' | 'warning' | 'error' | 'inactive',
  trend?: 'up' | 'down' | 'stable'
): StatusBlockStyle {
  // Container classes with status border
  const borderClasses: Record<string, string> = {
    normal: 'border-slate-700/50',
    warning: 'border-yellow-500/50',
    error: 'border-red-500/50',
    inactive: 'border-slate-700/50 opacity-50',
  };
  
  const containerClasses = [
    'flex flex-col p-3 rounded-xl bg-slate-800/60 border',
    borderClasses[status],
    'transition-all duration-200 hover:bg-slate-800/80',
  ].join(' ');
  
  // Value classes based on status
  const valueClasses = [
    'text-xl font-bold',
    status === 'error' ? 'text-red-400' : '',
    status === 'warning' ? 'text-yellow-400' : '',
    status === 'normal' ? 'text-white' : '',
    status === 'inactive' ? 'text-slate-500' : '',
  ].filter(Boolean).join(' ');
  
  // Trend styling
  const trendIcons: Record<string, string> = {
    up: '↑',
    down: '↓',
    stable: '→',
  };
  
  // Trend coloring depends on context (for errors, up is bad)
  const getTrendClasses = () => {
    if (!trend) return 'text-slate-500';
    if (status === 'error' || status === 'warning') {
      return trend === 'up' ? 'text-red-400' : 'text-green-400';
    }
    return trend === 'up' ? 'text-green-400' : trend === 'down' ? 'text-yellow-400' : 'text-slate-500';
  };
  
  return {
    containerClasses,
    valueClasses,
    trendIcon: trend ? trendIcons[trend] : '',
    trendClasses: `text-xs font-medium ${getTrendClasses()}`,
  };
}

// ============================================================
// EXECUTION STATE STYLING
// ============================================================

export interface ExecutionStateStyle {
  phaseLabel: string;
  phaseColor: string;
  phaseIcon: string;
  progressIndicator: string;
  animationClass: string;
}

/**
 * Get computed styles for execution state display
 */
export function getExecutionStateStyle(
  phase: 'idle' | 'planning' | 'executing' | 'reviewing' | 'finalizing'
): ExecutionStateStyle {
  const phaseConfig: Record<string, { label: string; color: string; icon: string }> = {
    idle: { label: 'Idle', color: '#6b7280', icon: '○' },
    planning: { label: 'Planning', color: '#8b5cf6', icon: '🎯' },
    executing: { label: 'Executing', color: '#22c55e', icon: '⚡' },
    reviewing: { label: 'Reviewing', color: '#3b82f6', icon: '🔍' },
    finalizing: { label: 'Finalizing', color: '#f59e0b', icon: '✓' },
  };
  
  const config = phaseConfig[phase];
  
  return {
    phaseLabel: config.label,
    phaseColor: config.color,
    phaseIcon: config.icon,
    progressIndicator: phase === 'executing' ? '...' : '',
    animationClass: phase === 'executing' ? ANIMATION_PRESETS.pulseSlow.cssClass : '',
  };
}

// ============================================================
// INSPECTOR PANEL LAYOUT
// ============================================================

export interface InspectorLayoutConfig {
  mainPanelWidth: string;
  sidePanelWidth: string;
  headerHeight: string;
  tabBarHeight: string;
  logPanelMaxHeight: string;
  taskListMaxHeight: string;
}

export const INSPECTOR_LAYOUT: InspectorLayoutConfig = {
  mainPanelWidth: '70%',
  sidePanelWidth: '30%',
  headerHeight: '48px',
  tabBarHeight: '40px',
  logPanelMaxHeight: '400px',
  taskListMaxHeight: '500px',
};

// ============================================================
// WORKBENCH TAB STYLING
// ============================================================

export interface WorkbenchTabStyle {
  activeClasses: string;
  inactiveClasses: string;
  badgeClasses: string;
}

export const WORKBENCH_TAB_STYLES: WorkbenchTabStyle = {
  activeClasses: 'bg-slate-700/80 text-white border-b-2 border-blue-500',
  inactiveClasses: 'text-slate-400 hover:text-slate-300 hover:bg-slate-800/50',
  badgeClasses: 'ml-2 px-1.5 py-0.5 rounded-full text-[10px] bg-red-500/20 text-red-400',
};

// ============================================================
// METRIC DISPLAY HELPERS
// ============================================================

/**
 * Format a latency value with appropriate color
 */
export function formatLatencyDisplay(latencyMs: number): { text: string; classes: string } {
  const text = latencyMs < 1000 ? `${latencyMs}ms` : `${(latencyMs / 1000).toFixed(1)}s`;
  const classes = latencyMs > 500 ? 'text-red-400' : latencyMs > 200 ? 'text-yellow-400' : 'text-green-400';
  return { text, classes };
}

/**
 * Format an error rate with appropriate color
 */
export function formatErrorRateDisplay(errorRate: number): { text: string; classes: string } {
  const text = `${(errorRate * 100).toFixed(1)}%`;
  const classes = errorRate > 0.05 ? 'text-red-400' : errorRate > 0.01 ? 'text-yellow-400' : 'text-green-400';
  return { text, classes };
}

/**
 * Format a requests per minute value
 */
export function formatRPMDisplay(rpm: number): string {
  if (rpm >= 1000) return `${(rpm / 1000).toFixed(1)}k/min`;
  return `${rpm}/min`;
}

// ============================================================
// COPY-TO-CLIPBOARD STYLING
// ============================================================

export const COPY_BUTTON_CLASSES = [
  'text-xs text-slate-500 hover:text-slate-300',
  'px-1.5 py-0.5 rounded',
  'hover:bg-slate-700/50',
  'transition-colors',
  'font-mono',
].join(' ');

// ============================================================
// EMPTY STATE STYLING
// ============================================================

export interface EmptyStateStyle {
  containerClasses: string;
  iconClasses: string;
  textClasses: string;
}

export const EMPTY_STATE_STYLE: EmptyStateStyle = {
  containerClasses: 'flex flex-col items-center justify-center py-12 text-center',
  iconClasses: 'text-4xl mb-4 opacity-40',
  textClasses: 'text-sm text-slate-500',
};
