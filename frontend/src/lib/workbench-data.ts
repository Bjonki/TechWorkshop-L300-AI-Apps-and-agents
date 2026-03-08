/**
 * Workbench Mock Data
 * 
 * Mock data for the execution and diagnostic layer.
 * This is MOCK DATA - real data will come from backend adapters.
 */

import {
  TaskDetail,
  LogEntry,
  RouteState,
  AdapterState,
  DiagnosticSummary,
  DiagnosticItem,
  StatusBlock,
  ExecutionState,
  WorkbenchViewState,
  WorkbenchEntryContext,
} from './workbench-types';

// ============================================================
// MOCK TASKS
// ============================================================

export const MOCK_TASKS: TaskDetail[] = [
  {
    id: 'task-001',
    title: 'Implement Authentication Refactor',
    description: 'Refactor the authentication module to use OAuth 2.0 with PKCE flow',
    status: 'running',
    priority: 'high',
    assignedAgent: 'builder-agent',
    createdAt: new Date(Date.now() - 3600000),
    startedAt: new Date(Date.now() - 1800000),
    estimatedDuration: 120,
    progress: 65,
    tags: ['auth', 'refactor', 'security'],
    subtasks: ['task-001-a', 'task-001-b', 'task-001-c'],
  },
  {
    id: 'task-002',
    title: 'API Endpoint Development',
    description: 'Create REST endpoints for user preferences management',
    status: 'queued',
    priority: 'medium',
    assignedAgent: 'builder-agent',
    createdAt: new Date(Date.now() - 7200000),
    estimatedDuration: 90,
    tags: ['api', 'backend'],
  },
  {
    id: 'task-003',
    title: 'Sprint Planning Analysis',
    description: 'Analyze backlog items and create prioritized sprint plan',
    status: 'completed',
    priority: 'high',
    assignedAgent: 'planner-agent',
    createdAt: new Date(Date.now() - 86400000),
    startedAt: new Date(Date.now() - 82800000),
    completedAt: new Date(Date.now() - 79200000),
    estimatedDuration: 60,
    actualDuration: 45,
    progress: 100,
    tags: ['planning', 'sprint'],
  },
  {
    id: 'task-004',
    title: 'Code Review: UserService',
    description: 'Review recent changes to UserService for quality and security',
    status: 'pending',
    priority: 'medium',
    assignedAgent: 'workbench-orchestrator',
    createdAt: new Date(Date.now() - 1800000),
    estimatedDuration: 30,
    tags: ['review', 'code-quality'],
  },
  {
    id: 'task-005',
    title: 'Performance Optimization',
    description: 'Optimize database queries for product catalog',
    status: 'failed',
    priority: 'high',
    assignedAgent: 'builder-agent',
    createdAt: new Date(Date.now() - 172800000),
    startedAt: new Date(Date.now() - 169200000),
    completedAt: new Date(Date.now() - 165600000),
    tags: ['performance', 'database'],
    metadata: { errorMessage: 'Connection timeout to database replica' },
  },
];

// ============================================================
// MOCK LOGS
// ============================================================

export const MOCK_LOGS: LogEntry[] = [
  {
    id: 'log-001',
    timestamp: new Date(Date.now() - 5000),
    level: 'info',
    source: 'builder-agent',
    message: 'Starting authentication refactor task',
    taskId: 'task-001',
  },
  {
    id: 'log-002',
    timestamp: new Date(Date.now() - 4500),
    level: 'debug',
    source: 'builder-agent',
    message: 'Analyzing existing auth module structure',
    details: 'Found 12 files, 3 interfaces, 5 services',
    taskId: 'task-001',
  },
  {
    id: 'log-003',
    timestamp: new Date(Date.now() - 4000),
    level: 'info',
    source: 'workbench-orchestrator',
    message: 'Route established: planner-agent → builder-agent',
  },
  {
    id: 'log-004',
    timestamp: new Date(Date.now() - 3500),
    level: 'warn',
    source: 'a2a-adapter',
    message: 'High latency detected on planner route',
    details: 'Latency: 450ms (threshold: 200ms)',
  },
  {
    id: 'log-005',
    timestamp: new Date(Date.now() - 3000),
    level: 'info',
    source: 'builder-agent',
    message: 'OAuth 2.0 service scaffold created',
    taskId: 'task-001',
  },
  {
    id: 'log-006',
    timestamp: new Date(Date.now() - 2500),
    level: 'debug',
    source: 'builder-agent',
    message: 'Implementing PKCE challenge generation',
    taskId: 'task-001',
  },
  {
    id: 'log-007',
    timestamp: new Date(Date.now() - 2000),
    level: 'info',
    source: 'planner-agent',
    message: 'Updated task dependencies for sprint backlog',
  },
  {
    id: 'log-008',
    timestamp: new Date(Date.now() - 1500),
    level: 'error',
    source: 'builder-agent',
    message: 'Test suite failed: 3 assertions',
    details: 'TokenService.validateToken: Expected valid token, received null',
    taskId: 'task-001',
  },
  {
    id: 'log-009',
    timestamp: new Date(Date.now() - 1000),
    level: 'info',
    source: 'builder-agent',
    message: 'Retrying with corrected token validation logic',
    taskId: 'task-001',
  },
  {
    id: 'log-010',
    timestamp: new Date(Date.now() - 500),
    level: 'info',
    source: 'workbench-orchestrator',
    message: 'System health check: All agents online',
  },
];

// ============================================================
// MOCK ROUTES
// ============================================================

export const MOCK_ROUTES: RouteState[] = [
  {
    id: 'route-001',
    name: 'Planner → Builder',
    from: 'planner-agent',
    to: 'builder-agent',
    status: 'active',
    messageCount: 42,
    lastActivity: new Date(Date.now() - 60000),
    latency: 85,
  },
  {
    id: 'route-002',
    name: 'Builder → Orchestrator',
    from: 'builder-agent',
    to: 'workbench-orchestrator',
    status: 'active',
    messageCount: 128,
    lastActivity: new Date(Date.now() - 30000),
    latency: 45,
  },
  {
    id: 'route-003',
    name: 'Orchestrator → Planner',
    from: 'workbench-orchestrator',
    to: 'planner-agent',
    status: 'active',
    messageCount: 67,
    lastActivity: new Date(Date.now() - 120000),
    latency: 62,
  },
  {
    id: 'route-004',
    name: 'User → Orchestrator',
    from: 'user',
    to: 'workbench-orchestrator',
    status: 'active',
    messageCount: 15,
    lastActivity: new Date(Date.now() - 300000),
    latency: 120,
  },
];

// ============================================================
// MOCK ADAPTERS
// ============================================================

export const MOCK_ADAPTERS: AdapterState[] = [
  {
    id: 'adapter-a2a',
    name: 'A2A Protocol Adapter',
    type: 'a2a',
    status: 'online',
    version: '1.2.0',
    endpoint: 'wss://agents.localhost/a2a',
    lastHealthCheck: new Date(Date.now() - 15000),
    metrics: {
      requestsPerMinute: 45,
      errorRate: 0.02,
      avgLatency: 78,
    },
  },
  {
    id: 'adapter-cosmos',
    name: 'Cosmos DB Adapter',
    type: 'api',
    status: 'online',
    version: '4.0.0',
    endpoint: 'https://cosmos.azure.com',
    lastHealthCheck: new Date(Date.now() - 30000),
    metrics: {
      requestsPerMinute: 120,
      errorRate: 0.005,
      avgLatency: 25,
    },
  },
  {
    id: 'adapter-openai',
    name: 'Azure OpenAI Adapter',
    type: 'api',
    status: 'online',
    version: '2024-02-15',
    endpoint: 'https://openai.azure.com',
    lastHealthCheck: new Date(Date.now() - 10000),
    metrics: {
      requestsPerMinute: 30,
      errorRate: 0.01,
      avgLatency: 450,
    },
  },
  {
    id: 'adapter-mcp',
    name: 'MCP Server Adapter',
    type: 'mcp',
    status: 'degraded',
    version: '0.9.0',
    lastHealthCheck: new Date(Date.now() - 60000),
    metrics: {
      requestsPerMinute: 8,
      errorRate: 0.15,
      avgLatency: 890,
    },
  },
];

// ============================================================
// MOCK DIAGNOSTICS
// ============================================================

export const MOCK_DIAGNOSTIC_ITEMS: DiagnosticItem[] = [
  {
    id: 'diag-001',
    category: 'connectivity',
    severity: 'ok',
    title: 'A2A Connection',
    description: 'All agent connections healthy',
    value: '3/3 online',
    timestamp: new Date(),
  },
  {
    id: 'diag-002',
    category: 'performance',
    severity: 'warning',
    title: 'MCP Latency',
    description: 'MCP adapter response time above threshold',
    value: 890,
    threshold: 500,
    recommendation: 'Consider scaling MCP server or investigating network issues',
    timestamp: new Date(),
  },
  {
    id: 'diag-003',
    category: 'resource',
    severity: 'ok',
    title: 'Memory Usage',
    description: 'Agent memory consumption within limits',
    value: '68%',
    threshold: '85%',
    timestamp: new Date(),
  },
  {
    id: 'diag-004',
    category: 'error',
    severity: 'warning',
    title: 'Task Failures (24h)',
    description: 'Task failure rate slightly elevated',
    value: '2.3%',
    threshold: '2%',
    recommendation: 'Review failed tasks for common patterns',
    timestamp: new Date(),
  },
  {
    id: 'diag-005',
    category: 'config',
    severity: 'ok',
    title: 'Agent Config',
    description: 'All agent configurations valid',
    value: 'Valid',
    timestamp: new Date(),
  },
];

export const MOCK_DIAGNOSTICS: DiagnosticSummary = {
  overall: 'warning',
  items: MOCK_DIAGNOSTIC_ITEMS,
  lastUpdated: new Date(),
};

// ============================================================
// MOCK STATUS BLOCKS
// ============================================================

export const MOCK_STATUS_BLOCKS: StatusBlock[] = [
  {
    id: 'status-tasks',
    label: 'Active Tasks',
    value: 2,
    status: 'normal',
    icon: '📋',
  },
  {
    id: 'status-agents',
    label: 'Agents Online',
    value: '3/3',
    status: 'normal',
    icon: '🤖',
  },
  {
    id: 'status-latency',
    label: 'Avg Latency',
    value: 156,
    unit: 'ms',
    status: 'normal',
    trend: 'stable',
    icon: '⚡',
  },
  {
    id: 'status-errors',
    label: 'Errors (1h)',
    value: 3,
    status: 'warning',
    trend: 'up',
    icon: '⚠️',
  },
  {
    id: 'status-throughput',
    label: 'Throughput',
    value: 45,
    unit: 'msg/min',
    status: 'normal',
    trend: 'up',
    icon: '📊',
  },
];

// ============================================================
// MOCK EXECUTION STATE
// ============================================================

export const MOCK_EXECUTION_STATE: ExecutionState = {
  phase: 'executing',
  activeTaskId: 'task-001',
  activeAgentId: 'builder-agent',
  startTime: new Date(Date.now() - 1800000),
  stepCount: 12,
  currentStep: 8,
  lastActivity: 'Implementing PKCE validation',
};

// ============================================================
// DATA ADAPTER
// ============================================================

export interface WorkbenchDataAdapter {
  getTasks(): TaskDetail[];
  getTask(id: string): TaskDetail | undefined;
  getLogs(filter?: { level?: string; source?: string; taskId?: string }): LogEntry[];
  getRoutes(): RouteState[];
  getAdapters(): AdapterState[];
  getDiagnostics(): DiagnosticSummary;
  getStatusBlocks(): StatusBlock[];
  getExecutionState(): ExecutionState;
  
  // Actions
  pauseTask(id: string): Promise<void>;
  resumeTask(id: string): Promise<void>;
  cancelTask(id: string): Promise<void>;
  retryTask(id: string): Promise<void>;
  clearLogs(): void;
}

class MockWorkbenchDataAdapter implements WorkbenchDataAdapter {
  private tasks: TaskDetail[] = [...MOCK_TASKS];
  private logs: LogEntry[] = [...MOCK_LOGS];
  private routes: RouteState[] = [...MOCK_ROUTES];
  private adapters: AdapterState[] = [...MOCK_ADAPTERS];
  private diagnostics: DiagnosticSummary = { ...MOCK_DIAGNOSTICS };
  private statusBlocks: StatusBlock[] = [...MOCK_STATUS_BLOCKS];
  private executionState: ExecutionState = { ...MOCK_EXECUTION_STATE };
  
  getTasks(): TaskDetail[] {
    return this.tasks;
  }
  
  getTask(id: string): TaskDetail | undefined {
    return this.tasks.find(t => t.id === id);
  }
  
  getLogs(filter?: { level?: string; source?: string; taskId?: string }): LogEntry[] {
    let result = this.logs;
    
    if (filter?.level) {
      result = result.filter(l => l.level === filter.level);
    }
    if (filter?.source) {
      result = result.filter(l => l.source === filter.source);
    }
    if (filter?.taskId) {
      result = result.filter(l => l.taskId === filter.taskId);
    }
    
    return result.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }
  
  getRoutes(): RouteState[] {
    return this.routes;
  }
  
  getAdapters(): AdapterState[] {
    return this.adapters;
  }
  
  getDiagnostics(): DiagnosticSummary {
    return this.diagnostics;
  }
  
  getStatusBlocks(): StatusBlock[] {
    return this.statusBlocks;
  }
  
  getExecutionState(): ExecutionState {
    return this.executionState;
  }
  
  async pauseTask(id: string): Promise<void> {
    const task = this.tasks.find(t => t.id === id);
    if (task && task.status === 'running') {
      task.status = 'paused';
      this.addLog('info', 'workbench-orchestrator', `Task paused: ${task.title}`, id);
    }
  }
  
  async resumeTask(id: string): Promise<void> {
    const task = this.tasks.find(t => t.id === id);
    if (task && task.status === 'paused') {
      task.status = 'running';
      this.addLog('info', 'workbench-orchestrator', `Task resumed: ${task.title}`, id);
    }
  }
  
  async cancelTask(id: string): Promise<void> {
    const task = this.tasks.find(t => t.id === id);
    if (task && ['running', 'paused', 'queued'].includes(task.status)) {
      task.status = 'cancelled';
      task.completedAt = new Date();
      this.addLog('warn', 'workbench-orchestrator', `Task cancelled: ${task.title}`, id);
    }
  }
  
  async retryTask(id: string): Promise<void> {
    const task = this.tasks.find(t => t.id === id);
    if (task && task.status === 'failed') {
      task.status = 'queued';
      task.completedAt = undefined;
      task.progress = 0;
      this.addLog('info', 'workbench-orchestrator', `Task queued for retry: ${task.title}`, id);
    }
  }
  
  clearLogs(): void {
    this.logs = [];
    this.addLog('info', 'system', 'Logs cleared');
  }
  
  private addLog(level: LogEntry['level'], source: string, message: string, taskId?: string): void {
    this.logs.unshift({
      id: `log-${Date.now()}`,
      timestamp: new Date(),
      level,
      source,
      message,
      taskId,
    });
  }
}

// Export singleton
export const workbenchDataAdapter: WorkbenchDataAdapter = new MockWorkbenchDataAdapter();

// ============================================================
// INITIAL STATE FACTORY
// ============================================================

export function createInitialWorkbenchState(
  context?: WorkbenchEntryContext
): WorkbenchViewState {
  return {
    activeTab: context?.initialTab || 'overview',
    selectedTaskId: context?.sourceTaskId || null,
    executionState: workbenchDataAdapter.getExecutionState(),
    tasks: workbenchDataAdapter.getTasks(),
    logs: workbenchDataAdapter.getLogs(),
    routes: workbenchDataAdapter.getRoutes(),
    adapters: workbenchDataAdapter.getAdapters(),
    diagnostics: workbenchDataAdapter.getDiagnostics(),
    statusBlocks: workbenchDataAdapter.getStatusBlocks(),
    entryContext: context || null,
    connectionStatus: 'connected',
    isLive: true,
  };
}
