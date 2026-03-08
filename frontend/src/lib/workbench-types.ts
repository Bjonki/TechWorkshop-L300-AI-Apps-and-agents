/**
 * Workbench Types
 * 
 * Type definitions for the execution and diagnostic layer.
 * This is the technical inspector that turns fantasy metaphor
 * back into engineering clarity.
 * 
 * The Workbench focuses on:
 * - Task details and execution state
 * - Log/execution panels
 * - Route/adapter state
 * - Diagnostic summaries
 * - Traces, config, runtime info (future)
 */

// ============================================================
// TASK TYPES
// ============================================================

export type TaskStatus = 
  | 'pending'       // Waiting to start
  | 'queued'        // In execution queue
  | 'running'       // Currently executing
  | 'paused'        // Temporarily halted
  | 'completed'     // Successfully finished
  | 'failed'        // Ended with error
  | 'cancelled';    // Manually stopped

export type TaskPriority = 'critical' | 'high' | 'medium' | 'low';

export interface TaskDetail {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignedAgent: string;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  estimatedDuration?: number; // minutes
  actualDuration?: number;    // minutes
  progress?: number;          // 0-100
  parentTaskId?: string;
  subtasks?: string[];
  tags?: string[];
  metadata?: Record<string, unknown>;
}

// ============================================================
// LOG TYPES
// ============================================================

export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'trace';

export interface LogEntry {
  id: string;
  timestamp: Date;
  level: LogLevel;
  source: string;         // Agent or system component
  message: string;
  details?: string;       // Expanded details
  taskId?: string;        // Related task
  traceId?: string;       // Trace correlation
  metadata?: Record<string, unknown>;
}

// ============================================================
// EXECUTION TYPES
// ============================================================

export type ExecutionPhase = 
  | 'idle'
  | 'planning'
  | 'executing'
  | 'reviewing'
  | 'finalizing';

export interface ExecutionState {
  phase: ExecutionPhase;
  activeTaskId?: string;
  activeAgentId?: string;
  startTime?: Date;
  stepCount: number;
  currentStep: number;
  lastActivity?: string;
}

// ============================================================
// ADAPTER/ROUTE STATE
// ============================================================

export type AdapterStatus = 'online' | 'degraded' | 'offline' | 'unknown';
export type RouteStatus = 'active' | 'pending' | 'completed' | 'error';

export interface RouteState {
  id: string;
  name: string;
  from: string;         // Agent ID
  to: string;           // Agent ID
  status: RouteStatus;
  messageCount: number;
  lastActivity?: Date;
  latency?: number;     // ms
}

export interface AdapterState {
  id: string;
  name: string;
  type: 'a2a' | 'api' | 'mcp' | 'internal';
  status: AdapterStatus;
  version?: string;
  endpoint?: string;
  lastHealthCheck?: Date;
  metrics?: {
    requestsPerMinute?: number;
    errorRate?: number;
    avgLatency?: number;
  };
}

// ============================================================
// DIAGNOSTIC TYPES
// ============================================================

export type DiagnosticSeverity = 'ok' | 'warning' | 'error' | 'critical';

export interface DiagnosticItem {
  id: string;
  category: 'performance' | 'connectivity' | 'resource' | 'error' | 'config';
  severity: DiagnosticSeverity;
  title: string;
  description: string;
  value?: string | number;
  threshold?: string | number;
  recommendation?: string;
  timestamp: Date;
}

export interface DiagnosticSummary {
  overall: DiagnosticSeverity;
  items: DiagnosticItem[];
  lastUpdated: Date;
}

// ============================================================
// STATUS BLOCK TYPES
// ============================================================

export interface StatusBlock {
  id: string;
  label: string;
  value: string | number;
  unit?: string;
  status: 'normal' | 'warning' | 'error' | 'inactive';
  trend?: 'up' | 'down' | 'stable';
  icon?: string;
}

// ============================================================
// ENTRY CONTEXT
// ============================================================

export interface WorkbenchEntryContext {
  sourceView?: 'kingdom' | 'council';
  sourceTaskId?: string;
  sourceAgentId?: string;
  sourceRecommendationId?: string;
  initialTab?: WorkbenchTab;
}

// ============================================================
// VIEW STATE
// ============================================================

export type WorkbenchTab = 'overview' | 'tasks' | 'logs' | 'routes' | 'diagnostics';
export type WorkbenchConnectionStatus = 'connected' | 'connecting' | 'disconnected' | 'error';

export interface WorkbenchViewState {
  activeTab: WorkbenchTab;
  selectedTaskId: string | null;
  executionState: ExecutionState;
  tasks: TaskDetail[];
  logs: LogEntry[];
  routes: RouteState[];
  adapters: AdapterState[];
  diagnostics: DiagnosticSummary;
  statusBlocks: StatusBlock[];
  entryContext: WorkbenchEntryContext | null;
  connectionStatus: WorkbenchConnectionStatus;
  isLive: boolean;        // Whether to auto-refresh
}

// ============================================================
// COLORS & STYLING
// ============================================================

export const TASK_STATUS_COLORS: Record<TaskStatus, string> = {
  pending: '#6b7280',
  queued: '#3b82f6',
  running: '#22c55e',
  paused: '#f59e0b',
  completed: '#10b981',
  failed: '#ef4444',
  cancelled: '#9ca3af',
};

export const LOG_LEVEL_COLORS: Record<LogLevel, string> = {
  debug: '#6b7280',
  info: '#3b82f6',
  warn: '#f59e0b',
  error: '#ef4444',
  trace: '#8b5cf6',
};

export const ADAPTER_STATUS_COLORS: Record<AdapterStatus, string> = {
  online: '#22c55e',
  degraded: '#f59e0b',
  offline: '#ef4444',
  unknown: '#6b7280',
};

export const DIAGNOSTIC_SEVERITY_COLORS: Record<DiagnosticSeverity, string> = {
  ok: '#22c55e',
  warning: '#f59e0b',
  error: '#ef4444',
  critical: '#dc2626',
};
