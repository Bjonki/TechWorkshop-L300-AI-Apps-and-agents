/**
 * Mock Adapter Implementation
 * 
 * Provides realistic mock data for development and testing.
 * Extends the existing shared-adapter pattern with typed interfaces.
 * 
 * The mock adapter simulates:
 * - Agent activity cycles
 * - Task progression
 * - Route traffic
 * - Log generation
 * - Threat detection/resolution
 * - Weather transitions
 */

import type {
  AdapterConfig,
  AdapterStatus,
  SubscriptionHandle,
  BaseAdapter,
  SystemAdapter,
  HealthAdapter,
  ChatAdapter,
  AgentAdapter,
  TaskAdapter,
  RouteAdapter,
  LogAdapter,
  ThreatAdapter,
  SystemState,
  SystemHealth,
  AgentState,
  TaskState,
  RouteState,
  LogEntry,
  ThreatState,
  HealthResponse,
  ChatMessageResponse,
  ChatStreamChunk,
  ChatSessionState,
} from './adapter-interfaces';

import {
  DEFAULT_ADAPTER_CONFIG,
  DEFAULT_ADAPTER_STATUS,
} from './adapter-interfaces';

// ============================================================
// MOCK DATA GENERATORS
// ============================================================

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

const MOCK_AGENT_NAMES = [
  'Orchestrator Prime',
  'Planning Sentinel',
  'Code Builder',
  'Test Runner',
  'Deploy Master',
  'Security Warden',
  'Data Analyst',
  'Performance Monitor',
];

const MOCK_TASK_TITLES = [
  'Compile frontend assets',
  'Run integration tests',
  'Deploy to staging',
  'Analyze performance metrics',
  'Generate security report',
  'Optimize database queries',
  'Update documentation',
  'Review pull request',
];

const MOCK_LOG_MESSAGES = [
  'Agent initialized successfully',
  'Task assigned to worker',
  'Processing request...',
  'Cache cleared',
  'Connection established',
  'Heartbeat received',
  'Resource allocated',
  'Validation passed',
  'Checkpoint saved',
  'Operation completed',
];

function createMockAgents(): AgentState[] {
  const domains: AgentState['domain'][] = ['planner', 'builder', 'workbench', 'neutral'];
  const statuses: AgentState['status'][] = ['idle', 'active', 'busy'];
  
  return MOCK_AGENT_NAMES.map((name, index) => ({
    id: `agent-${index + 1}`,
    name,
    domain: domains[index % domains.length],
    status: statuses[Math.floor(Math.random() * statuses.length)],
    health: 'healthy' as const,
    position: {
      x: (index % 4) * 5 + 2,
      y: Math.floor(index / 4) * 5 + 2,
    },
    capabilities: ['process', 'communicate', 'delegate'],
    lastActivity: new Date(),
  }));
}

function createMockTasks(agents: AgentState[]): TaskState[] {
  const statuses: TaskState['status'][] = ['pending', 'queued', 'running', 'completed', 'failed'];
  const priorities: TaskState['priority'][] = ['low', 'medium', 'high', 'critical'];
  
  return MOCK_TASK_TITLES.map((title, index) => ({
    id: `task-${index + 1}`,
    title,
    description: `Mock task: ${title}`,
    status: statuses[index % statuses.length],
    priority: priorities[index % priorities.length],
    assignedAgentId: agents[index % agents.length]?.id,
    progress: statuses[index % statuses.length] === 'running' 
      ? Math.random() 
      : statuses[index % statuses.length] === 'completed' ? 1 : 0,
    createdAt: new Date(Date.now() - Math.random() * 3600000),
    startedAt: index % 2 === 0 ? new Date(Date.now() - Math.random() * 1800000) : undefined,
    completedAt: statuses[index % statuses.length] === 'completed' 
      ? new Date() 
      : undefined,
  }));
}

function createMockRoutes(agents: AgentState[]): RouteState[] {
  const routes: RouteState[] = [];
  
  for (let i = 0; i < agents.length - 1; i++) {
    routes.push({
      id: `route-${i + 1}`,
      name: `${agents[i].name} → ${agents[i + 1].name}`,
      fromAgentId: agents[i].id,
      toAgentId: agents[i + 1].id,
      status: 'active' as const,
      messageCount: Math.floor(Math.random() * 50),
      lastActivity: new Date(),
      latencyMs: Math.floor(Math.random() * 100) + 5,
    });
  }
  
  return routes;
}

function createMockLogs(): LogEntry[] {
  const levels: LogEntry['level'][] = ['info', 'debug', 'warn', 'error'];
  const sources = ['orchestrator', 'planner', 'builder', 'monitor'];
  
  return Array.from({ length: 20 }, (_, index) => ({
    id: `log-${index + 1}`,
    timestamp: new Date(Date.now() - (20 - index) * 60000),
    level: levels[Math.floor(Math.random() * levels.length)],
    source: sources[Math.floor(Math.random() * sources.length)],
    message: MOCK_LOG_MESSAGES[Math.floor(Math.random() * MOCK_LOG_MESSAGES.length)],
  }));
}

function createMockThreats(): ThreatState[] {
  // Start with no threats in healthy state
  return [];
}

function createMockHealth(): SystemHealth {
  return {
    overall: 'healthy',
    services: [
      { name: 'api', status: 'healthy', latencyMs: 45, lastCheck: new Date() },
      { name: 'database', status: 'healthy', latencyMs: 12, lastCheck: new Date() },
      { name: 'cache', status: 'healthy', latencyMs: 3, lastCheck: new Date() },
      { name: 'queue', status: 'healthy', latencyMs: 8, lastCheck: new Date() },
    ],
    metrics: {
      uptime: 99.9,
      requestsPerMinute: 150,
      errorRate: 0.01,
      avgLatencyMs: 45,
    },
  };
}

// ============================================================
// ABSTRACT BASE MOCK ADAPTER
// ============================================================

type SubscriptionCallback<T> = (data: T) => void;

abstract class BaseMockAdapter<T> implements BaseAdapter<T> {
  protected _config: AdapterConfig;
  protected _status: AdapterStatus;
  protected _data: T;
  protected _subscriptions: Set<SubscriptionCallback<T>> = new Set();
  protected _pollInterval: NodeJS.Timeout | null = null;

  constructor(config: AdapterConfig, initialData: T) {
    this._config = { ...DEFAULT_ADAPTER_CONFIG, ...config, mode: 'mock' };
    this._status = { ...DEFAULT_ADAPTER_STATUS, mode: 'mock' };
    this._data = initialData;
  }

  get config(): AdapterConfig {
    return this._config;
  }

  get status(): AdapterStatus {
    return this._status;
  }

  async connect(): Promise<void> {
    this._status = {
      ...this._status,
      isConnected: true,
      lastUpdate: new Date(),
    };
    
    if (this._config.enableSubscriptions && this._config.pollIntervalMs) {
      this._pollInterval = setInterval(() => {
        this.simulateUpdate();
        this.notifySubscribers();
      }, this._config.pollIntervalMs);
    }
  }

  async disconnect(): Promise<void> {
    if (this._pollInterval) {
      clearInterval(this._pollInterval);
      this._pollInterval = null;
    }
    this._status = {
      ...this._status,
      isConnected: false,
    };
  }

  getSnapshot(): T {
    return this._data;
  }

  subscribe(callback: SubscriptionCallback<T>): SubscriptionHandle {
    this._subscriptions.add(callback);
    // Immediately emit current state
    callback(this._data);
    
    return {
      unsubscribe: () => {
        this._subscriptions.delete(callback);
      },
    };
  }

  async refresh(): Promise<void> {
    this.simulateUpdate();
    this.notifySubscribers();
    this._status = {
      ...this._status,
      lastUpdate: new Date(),
    };
  }

  protected notifySubscribers(): void {
    Array.from(this._subscriptions).forEach(callback => {
      callback(this._data);
    });
  }

  protected abstract simulateUpdate(): void;
}

// ============================================================
// MOCK HEALTH ADAPTER
// ============================================================

class MockHealthAdapter extends BaseMockAdapter<SystemHealth> implements HealthAdapter {
  constructor(config: AdapterConfig) {
    super(config, createMockHealth());
  }

  async checkHealth(): Promise<HealthResponse> {
    return {
      status: 'healthy',
      service: 'agentic-engineering-workbench',
    };
  }

  protected simulateUpdate(): void {
    // Occasionally fluctuate latency
    this._data = {
      ...this._data,
      services: this._data.services.map(s => ({
        ...s,
        latencyMs: Math.max(1, (s.latencyMs ?? 10) + (Math.random() - 0.5) * 10),
        lastCheck: new Date(),
      })),
      metrics: {
        ...this._data.metrics,
        requestsPerMinute: Math.floor(120 + Math.random() * 60),
        avgLatencyMs: Math.floor(30 + Math.random() * 30),
      },
    };
  }
}

// ============================================================
// MOCK CHAT ADAPTER
// ============================================================

class MockChatAdapter implements ChatAdapter {
  private _config: AdapterConfig;
  private _status: AdapterStatus;
  private _sessions: Map<string, ChatSessionState> = new Map();
  private _subscriptions: Map<string, Set<SubscriptionCallback<ChatSessionState>>> = new Map();

  constructor(config: AdapterConfig) {
    this._config = { ...DEFAULT_ADAPTER_CONFIG, ...config, mode: 'mock' };
    this._status = { ...DEFAULT_ADAPTER_STATUS, mode: 'mock', isConnected: true };
  }

  get config(): AdapterConfig {
    return this._config;
  }

  get status(): AdapterStatus {
    return this._status;
  }

  async createSession(): Promise<string> {
    const sessionId = generateId();
    const session: ChatSessionState = {
      sessionId,
      isActive: true,
      messages: [],
      isStreaming: false,
      pendingResponse: false,
    };
    this._sessions.set(sessionId, session);
    return sessionId;
  }

  getSession(sessionId: string): ChatSessionState | null {
    return this._sessions.get(sessionId) ?? null;
  }

  async sendMessage(sessionId: string, message: string): Promise<ChatMessageResponse> {
    let session = this._sessions.get(sessionId);
    if (!session) {
      session = {
        sessionId,
        isActive: true,
        messages: [],
        isStreaming: false,
        pendingResponse: false,
      };
      this._sessions.set(sessionId, session);
    }

    // Add user message
    session.messages.push({
      id: generateId(),
      role: 'user',
      content: message,
      timestamp: new Date(),
    });
    session.pendingResponse = true;
    this.notifySessionSubscribers(sessionId);

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));

    // Generate mock response
    const response = `Mock response to: "${message.slice(0, 50)}..."`;
    session.messages.push({
      id: generateId(),
      role: 'assistant',
      content: response,
      timestamp: new Date(),
    });
    session.pendingResponse = false;
    this.notifySessionSubscribers(sessionId);

    return {
      response,
      session_id: sessionId,
      is_complete: true,
      requires_input: false,
    };
  }

  async streamMessage(
    sessionId: string,
    message: string,
    onChunk: (chunk: ChatStreamChunk) => void
  ): Promise<void> {
    let session = this._sessions.get(sessionId);
    if (!session) {
      session = {
        sessionId,
        isActive: true,
        messages: [],
        isStreaming: false,
        pendingResponse: false,
      };
      this._sessions.set(sessionId, session);
    }

    // Add user message
    session.messages.push({
      id: generateId(),
      role: 'user',
      content: message,
      timestamp: new Date(),
    });
    session.isStreaming = true;
    this.notifySessionSubscribers(sessionId);

    // Simulate streaming response
    const words = `This is a mock streaming response to your message about ${message.slice(0, 20)}`.split(' ');
    let fullContent = '';

    for (const word of words) {
      await new Promise(resolve => setTimeout(resolve, 50));
      fullContent += (fullContent ? ' ' : '') + word;
      onChunk({
        content: fullContent,
        session_id: sessionId,
        is_complete: false,
        requires_input: false,
      });
    }

    // Final chunk
    onChunk({
      content: fullContent,
      session_id: sessionId,
      is_complete: true,
      requires_input: false,
    });

    // Update session
    session.messages.push({
      id: generateId(),
      role: 'assistant',
      content: fullContent,
      timestamp: new Date(),
    });
    session.isStreaming = false;
    this.notifySessionSubscribers(sessionId);
  }

  subscribeToSession(
    sessionId: string,
    callback: SubscriptionCallback<ChatSessionState>
  ): SubscriptionHandle {
    let subs = this._subscriptions.get(sessionId);
    if (!subs) {
      subs = new Set();
      this._subscriptions.set(sessionId, subs);
    }
    subs.add(callback);

    const session = this._sessions.get(sessionId);
    if (session) {
      callback(session);
    }

    return {
      unsubscribe: () => {
        subs?.delete(callback);
      },
    };
  }

  private notifySessionSubscribers(sessionId: string): void {
    const session = this._sessions.get(sessionId);
    const subs = this._subscriptions.get(sessionId);
    if (session && subs) {
      Array.from(subs).forEach(callback => {
        callback(session);
      });
    }
  }
}

// ============================================================
// MOCK AGENT ADAPTER
// ============================================================

class MockAgentAdapter extends BaseMockAdapter<AgentState[]> implements AgentAdapter {
  constructor(config: AdapterConfig) {
    super(config, createMockAgents());
  }

  getAgent(id: string): AgentState | undefined {
    return this._data.find(a => a.id === id);
  }

  getAgentsByDomain(domain: AgentState['domain']): AgentState[] {
    return this._data.filter(a => a.domain === domain);
  }

  getActiveAgents(): AgentState[] {
    return this._data.filter(a => a.status === 'active');
  }

  protected simulateUpdate(): void {
    const statuses: AgentState['status'][] = ['idle', 'active', 'busy'];
    this._data = this._data.map(agent => {
      // 20% chance to change status
      if (Math.random() < 0.2) {
        return {
          ...agent,
          status: statuses[Math.floor(Math.random() * statuses.length)],
          lastActivity: new Date(),
        };
      }
      return agent;
    });
  }
}

// ============================================================
// MOCK TASK ADAPTER
// ============================================================

class MockTaskAdapter extends BaseMockAdapter<TaskState[]> implements TaskAdapter {
  constructor(config: AdapterConfig, agents: AgentState[]) {
    super(config, createMockTasks(agents));
  }

  getTask(id: string): TaskState | undefined {
    return this._data.find(t => t.id === id);
  }

  getTasksByStatus(status: TaskState['status']): TaskState[] {
    return this._data.filter(t => t.status === status);
  }

  getTasksByAgent(agentId: string): TaskState[] {
    return this._data.filter(t => t.assignedAgentId === agentId);
  }

  protected simulateUpdate(): void {
    this._data = this._data.map(task => {
      if (task.status === 'running') {
        const newProgress = Math.min(1, (task.progress ?? 0) + Math.random() * 0.1);
        if (newProgress >= 1) {
          return {
            ...task,
            status: 'completed' as const,
            progress: 1,
            completedAt: new Date(),
          };
        }
        return { ...task, progress: newProgress };
      }
      
      // Small chance to start pending tasks
      if (task.status === 'pending' && Math.random() < 0.1) {
        return {
          ...task,
          status: 'running' as const,
          progress: 0,
          startedAt: new Date(),
        };
      }
      
      return task;
    });
  }
}

// ============================================================
// MOCK ROUTE ADAPTER
// ============================================================

class MockRouteAdapter extends BaseMockAdapter<RouteState[]> implements RouteAdapter {
  constructor(config: AdapterConfig, agents: AgentState[]) {
    super(config, createMockRoutes(agents));
  }

  getRoute(id: string): RouteState | undefined {
    return this._data.find(r => r.id === id);
  }

  getRoutesForAgent(agentId: string): RouteState[] {
    return this._data.filter(r => r.fromAgentId === agentId || r.toAgentId === agentId);
  }

  getActiveRoutes(): RouteState[] {
    return this._data.filter(r => r.status === 'active');
  }

  protected simulateUpdate(): void {
    this._data = this._data.map(route => ({
      ...route,
      messageCount: route.messageCount + Math.floor(Math.random() * 3),
      latencyMs: Math.max(1, (route.latencyMs ?? 50) + (Math.random() - 0.5) * 20),
      lastActivity: new Date(),
    }));
  }
}

// ============================================================
// MOCK LOG ADAPTER
// ============================================================

class MockLogAdapter extends BaseMockAdapter<LogEntry[]> implements LogAdapter {
  constructor(config: AdapterConfig) {
    super(config, createMockLogs());
  }

  getLogs(options?: {
    level?: LogEntry['level'];
    source?: string;
    taskId?: string;
    since?: Date;
    limit?: number;
  }): LogEntry[] {
    let logs = this._data;
    
    if (options?.level) {
      logs = logs.filter(l => l.level === options.level);
    }
    if (options?.source) {
      logs = logs.filter(l => l.source === options.source);
    }
    if (options?.taskId) {
      logs = logs.filter(l => l.taskId === options.taskId);
    }
    if (options?.since) {
      logs = logs.filter(l => l.timestamp >= options.since!);
    }
    if (options?.limit) {
      logs = logs.slice(-options.limit);
    }
    
    return logs;
  }

  protected simulateUpdate(): void {
    // Add a new log entry
    const levels: LogEntry['level'][] = ['info', 'debug', 'info', 'info', 'warn'];
    const sources = ['orchestrator', 'planner', 'builder', 'monitor'];
    
    const newLog: LogEntry = {
      id: generateId(),
      timestamp: new Date(),
      level: levels[Math.floor(Math.random() * levels.length)],
      source: sources[Math.floor(Math.random() * sources.length)],
      message: MOCK_LOG_MESSAGES[Math.floor(Math.random() * MOCK_LOG_MESSAGES.length)],
    };
    
    // Keep last 100 logs
    this._data = [...this._data.slice(-99), newLog];
  }
}

// ============================================================
// MOCK THREAT ADAPTER
// ============================================================

class MockThreatAdapter extends BaseMockAdapter<ThreatState[]> implements ThreatAdapter {
  constructor(config: AdapterConfig) {
    super(config, createMockThreats());
  }

  getThreat(id: string): ThreatState | undefined {
    return this._data.find(t => t.id === id);
  }

  getThreatsBySeverity(severity: ThreatState['severity']): ThreatState[] {
    return this._data.filter(t => t.severity === severity);
  }

  getActiveThreats(): ThreatState[] {
    return this._data;
  }

  protected simulateUpdate(): void {
    // Small chance to add a threat
    if (Math.random() < 0.02 && this._data.length < 3) {
      const severities: ThreatState['severity'][] = ['low', 'medium', 'high'];
      const categories: ThreatState['category'][] = ['performance', 'connectivity', 'resource'];
      
      this._data = [...this._data, {
        id: generateId(),
        severity: severities[Math.floor(Math.random() * severities.length)],
        title: 'Simulated threat',
        description: 'This is a mock threat for visualization testing',
        category: categories[Math.floor(Math.random() * categories.length)],
        detectedAt: new Date(),
        affectedAgentIds: [],
        affectedTaskIds: [],
      }];
    }
    
    // Small chance to resolve threats
    if (Math.random() < 0.1 && this._data.length > 0) {
      this._data = this._data.slice(1);
    }
  }
}

// ============================================================
// MOCK SYSTEM ADAPTER
// ============================================================

export class MockSystemAdapter implements SystemAdapter {
  private _config: AdapterConfig;
  private _status: AdapterStatus;
  private _subscriptions: Set<SubscriptionCallback<SystemState>> = new Set();
  private _pollInterval: NodeJS.Timeout | null = null;

  readonly health: HealthAdapter;
  readonly chat: ChatAdapter;
  readonly agents: AgentAdapter;
  readonly tasks: TaskAdapter;
  readonly routes: RouteAdapter;
  readonly logs: LogAdapter;
  readonly threats: ThreatAdapter;

  constructor(config: AdapterConfig = DEFAULT_ADAPTER_CONFIG) {
    this._config = { ...config, mode: 'mock' };
    this._status = { ...DEFAULT_ADAPTER_STATUS, mode: 'mock' };

    // Initialize sub-adapters
    this.health = new MockHealthAdapter(this._config);
    this.chat = new MockChatAdapter(this._config);
    this.agents = new MockAgentAdapter(this._config);
    
    const agentSnapshot = this.agents.getSnapshot();
    this.tasks = new MockTaskAdapter(this._config, agentSnapshot);
    this.routes = new MockRouteAdapter(this._config, agentSnapshot);
    this.logs = new MockLogAdapter(this._config);
    this.threats = new MockThreatAdapter(this._config);
  }

  get config(): AdapterConfig {
    return this._config;
  }

  get status(): AdapterStatus {
    return this._status;
  }

  async connect(): Promise<void> {
    await Promise.all([
      this.health.connect(),
      this.agents.connect(),
      this.tasks.connect(),
      this.routes.connect(),
      this.logs.connect(),
      this.threats.connect(),
    ]);

    this._status = {
      ...this._status,
      isConnected: true,
      lastUpdate: new Date(),
    };

    // Start aggregate polling
    if (this._config.enableSubscriptions && this._config.pollIntervalMs) {
      this._pollInterval = setInterval(() => {
        this.notifySubscribers();
      }, this._config.pollIntervalMs);
    }
  }

  async disconnect(): Promise<void> {
    if (this._pollInterval) {
      clearInterval(this._pollInterval);
      this._pollInterval = null;
    }

    await Promise.all([
      this.health.disconnect(),
      this.agents.disconnect(),
      this.tasks.disconnect(),
      this.routes.disconnect(),
      this.logs.disconnect(),
      this.threats.disconnect(),
    ]);

    this._status = {
      ...this._status,
      isConnected: false,
    };
  }

  getSnapshot(): SystemState {
    return {
      health: this.health.getSnapshot(),
      agents: this.agents.getSnapshot(),
      tasks: this.tasks.getSnapshot(),
      routes: this.routes.getSnapshot(),
      logs: this.logs.getSnapshot(),
      threats: this.threats.getSnapshot(),
      weather: this.getWeather(),
      timestamp: new Date(),
    };
  }

  subscribe(callback: SubscriptionCallback<SystemState>): SubscriptionHandle {
    this._subscriptions.add(callback);
    callback(this.getSnapshot());

    return {
      unsubscribe: () => {
        this._subscriptions.delete(callback);
      },
    };
  }

  async refresh(): Promise<void> {
    await Promise.all([
      this.health.refresh(),
      this.agents.refresh(),
      this.tasks.refresh(),
      this.routes.refresh(),
      this.logs.refresh(),
      this.threats.refresh(),
    ]);

    this._status = {
      ...this._status,
      lastUpdate: new Date(),
    };

    this.notifySubscribers();
  }

  async setMode(mode: 'mock' | 'live'): Promise<void> {
    // Mock adapter always stays mock
    if (mode !== 'mock') {
      console.warn('MockSystemAdapter only supports mock mode');
    }
  }

  getWeather(): SystemState['weather'] {
    const threats = this.threats.getSnapshot();
    const health = this.health.getSnapshot();
    
    const errorRate = health.metrics.errorRate ?? 0;
    const criticalThreats = threats.filter(t => t.severity === 'critical').length;
    
    if (criticalThreats > 0 || errorRate > 0.5) return 'corrupted';
    if (threats.length > 3 || errorRate > 0.2) return 'stormy';
    if (threats.length > 0 || errorRate > 0.05) return 'cloudy';
    return 'clear';
  }

  private notifySubscribers(): void {
    const snapshot = this.getSnapshot();
    Array.from(this._subscriptions).forEach(callback => {
      callback(snapshot);
    });
  }
}

// ============================================================
// SINGLETON INSTANCE
// ============================================================

let mockSystemAdapter: MockSystemAdapter | null = null;

export function getMockSystemAdapter(config?: AdapterConfig): MockSystemAdapter {
  if (!mockSystemAdapter) {
    mockSystemAdapter = new MockSystemAdapter(config);
  }
  return mockSystemAdapter;
}

export function resetMockSystemAdapter(): void {
  if (mockSystemAdapter) {
    mockSystemAdapter.disconnect();
    mockSystemAdapter = null;
  }
}
