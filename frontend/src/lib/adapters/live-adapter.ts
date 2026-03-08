/**
 * Live Adapter Implementation
 * 
 * Connects to real backend endpoints.
 * 
 * IMPORTANT: This file provides stubs for future integration.
 * The actual implementation will call:
 * - GET  /health              → System health check
 * - POST /api/chat/message    → Chat message processing
 * - POST /api/chat/stream     → Streaming chat (SSE)
 * - GET  /agent-card          → A2A Agent Card discovery
 * 
 * Current backend contracts (DO NOT BREAK):
 * - /health returns { status: "healthy", service: "agentic-engineering-workbench" }
 * - /api/chat/message accepts { message, session_id? } returns { response, session_id, is_complete, requires_input }
 * - /api/chat/stream accepts same, returns SSE stream
 * - /agent-card returns A2A Agent Card JSON
 * 
 * Future expansion points (optional endpoints):
 * - /api/agents          → List agents
 * - /api/tasks           → Task management
 * - /api/routes          → Connection status
 * - /api/logs            → Log stream (websocket?)
 * - /api/metrics         → System metrics
 */

import type {
  AdapterConfig,
  AdapterStatus,
  SubscriptionHandle,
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

import { getMockSystemAdapter, MockSystemAdapter } from './mock-adapter';

// ============================================================
// LIVE HEALTH ADAPTER
// ============================================================

class LiveHealthAdapter implements HealthAdapter {
  private _config: AdapterConfig;
  private _status: AdapterStatus;
  private _data: SystemHealth;
  private _subscriptions: Set<(data: SystemHealth) => void> = new Set();
  private _pollInterval: NodeJS.Timeout | null = null;

  constructor(config: AdapterConfig) {
    this._config = { ...DEFAULT_ADAPTER_CONFIG, ...config, mode: 'live' };
    this._status = { ...DEFAULT_ADAPTER_STATUS, mode: 'live' };
    this._data = {
      overall: 'offline',
      services: [],
      metrics: {},
    };
  }

  get config(): AdapterConfig {
    return this._config;
  }

  get status(): AdapterStatus {
    return this._status;
  }

  async connect(): Promise<void> {
    try {
      await this.refresh();
      this._status = {
        ...this._status,
        isConnected: true,
        lastUpdate: new Date(),
        errorCount: 0,
        lastError: null,
      };

      // Start polling
      if (this._config.enableSubscriptions && this._config.pollIntervalMs) {
        this._pollInterval = setInterval(async () => {
          try {
            await this.refresh();
          } catch (error) {
            console.error('Health poll error:', error);
          }
        }, this._config.pollIntervalMs);
      }
    } catch (error) {
      this._status = {
        ...this._status,
        isConnected: false,
        errorCount: this._status.errorCount + 1,
        lastError: error instanceof Error ? error.message : 'Unknown error',
      };
      throw error;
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

  getSnapshot(): SystemHealth {
    return this._data;
  }

  subscribe(callback: (data: SystemHealth) => void): SubscriptionHandle {
    this._subscriptions.add(callback);
    callback(this._data);
    return {
      unsubscribe: () => {
        this._subscriptions.delete(callback);
      },
    };
  }

  async refresh(): Promise<void> {
    const healthResponse = await this.checkHealth();
    
    // Map backend response to SystemHealth
    this._data = {
      overall: healthResponse.status === 'healthy' ? 'healthy' : 'degraded',
      services: [
        {
          name: healthResponse.service,
          status: healthResponse.status === 'healthy' ? 'healthy' : 'degraded',
          lastCheck: new Date(),
        },
      ],
      metrics: {},
    };

    this._status = {
      ...this._status,
      lastUpdate: new Date(),
    };

    this.notifySubscribers();
  }

  async checkHealth(): Promise<HealthResponse> {
    const baseUrl = this._config.baseUrl ?? DEFAULT_ADAPTER_CONFIG.baseUrl;
    const response = await fetch(`${baseUrl}/health`);
    
    if (!response.ok) {
      throw new Error(`Health check failed: ${response.status}`);
    }
    
    return response.json();
  }

  private notifySubscribers(): void {
    Array.from(this._subscriptions).forEach(callback => {
      callback(this._data);
    });
  }
}

// ============================================================
// LIVE CHAT ADAPTER
// ============================================================

class LiveChatAdapter implements ChatAdapter {
  private _config: AdapterConfig;
  private _status: AdapterStatus;
  private _sessions: Map<string, ChatSessionState> = new Map();
  private _subscriptions: Map<string, Set<(state: ChatSessionState) => void>> = new Map();

  constructor(config: AdapterConfig) {
    this._config = { ...DEFAULT_ADAPTER_CONFIG, ...config, mode: 'live' };
    this._status = { ...DEFAULT_ADAPTER_STATUS, mode: 'live', isConnected: true };
  }

  get config(): AdapterConfig {
    return this._config;
  }

  get status(): AdapterStatus {
    return this._status;
  }

  async createSession(): Promise<string> {
    const sessionId = `live-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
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
      id: `msg-${Date.now()}`,
      role: 'user',
      content: message,
      timestamp: new Date(),
    });
    session.pendingResponse = true;
    this.notifySessionSubscribers(sessionId);

    // Call backend
    const baseUrl = this._config.baseUrl ?? DEFAULT_ADAPTER_CONFIG.baseUrl;
    const response = await fetch(`${baseUrl}/api/chat/message`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        session_id: sessionId,
      }),
    });

    if (!response.ok) {
      session.pendingResponse = false;
      this.notifySessionSubscribers(sessionId);
      throw new Error(`Chat request failed: ${response.status}`);
    }

    const result: ChatMessageResponse = await response.json();

    // Add assistant response
    session.messages.push({
      id: `msg-${Date.now()}-response`,
      role: 'assistant',
      content: result.response,
      timestamp: new Date(),
    });
    session.pendingResponse = false;
    this.notifySessionSubscribers(sessionId);

    return result;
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
      id: `msg-${Date.now()}`,
      role: 'user',
      content: message,
      timestamp: new Date(),
    });
    session.isStreaming = true;
    this.notifySessionSubscribers(sessionId);

    // Call streaming endpoint
    const baseUrl = this._config.baseUrl ?? DEFAULT_ADAPTER_CONFIG.baseUrl;
    const response = await fetch(`${baseUrl}/api/chat/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        session_id: sessionId,
      }),
    });

    if (!response.ok) {
      session.isStreaming = false;
      this.notifySessionSubscribers(sessionId);
      throw new Error(`Stream request failed: ${response.status}`);
    }

    // Process SSE stream
    const reader = response.body?.getReader();
    const decoder = new TextDecoder();
    let fullContent = '';

    if (reader) {
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                fullContent = data.content ?? fullContent;
                onChunk({
                  content: fullContent,
                  session_id: sessionId,
                  is_complete: data.is_complete ?? false,
                  requires_input: data.requires_input ?? false,
                });
              } catch {
                // Skip non-JSON lines
              }
            }
          }
        }
      } finally {
        reader.releaseLock();
      }
    }

    // Update session
    session.messages.push({
      id: `msg-${Date.now()}-response`,
      role: 'assistant',
      content: fullContent,
      timestamp: new Date(),
    });
    session.isStreaming = false;
    this.notifySessionSubscribers(sessionId);
  }

  subscribeToSession(
    sessionId: string,
    callback: (state: ChatSessionState) => void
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
// STUB ADAPTERS (Use mock implementation until backend endpoints exist)
// ============================================================

/**
 * NOTE: The following adapters use mock data because the backend
 * does not yet have endpoints for:
 * - /api/agents
 * - /api/tasks
 * - /api/routes
 * - /api/logs
 * - /api/threats
 * 
 * When these endpoints are added, implement real fetching here.
 */

class LiveAgentAdapter implements AgentAdapter {
  // Stub: Delegates to mock adapter
  private mock: AgentAdapter;

  constructor(config: AdapterConfig) {
    const mockAdapter = getMockSystemAdapter(config);
    this.mock = mockAdapter.agents;
  }

  get config() { return this.mock.config; }
  get status() { return this.mock.status; }
  connect() { return this.mock.connect(); }
  disconnect() { return this.mock.disconnect(); }
  getSnapshot() { return this.mock.getSnapshot(); }
  subscribe(cb: (data: AgentState[]) => void) { return this.mock.subscribe(cb); }
  refresh() { return this.mock.refresh(); }
  getAgent(id: string) { return this.mock.getAgent(id); }
  getAgentsByDomain(d: AgentState['domain']) { return this.mock.getAgentsByDomain(d); }
  getActiveAgents() { return this.mock.getActiveAgents(); }
}

class LiveTaskAdapter implements TaskAdapter {
  private mock: TaskAdapter;

  constructor(config: AdapterConfig) {
    const mockAdapter = getMockSystemAdapter(config);
    this.mock = mockAdapter.tasks;
  }

  get config() { return this.mock.config; }
  get status() { return this.mock.status; }
  connect() { return this.mock.connect(); }
  disconnect() { return this.mock.disconnect(); }
  getSnapshot() { return this.mock.getSnapshot(); }
  subscribe(cb: (data: TaskState[]) => void) { return this.mock.subscribe(cb); }
  refresh() { return this.mock.refresh(); }
  getTask(id: string) { return this.mock.getTask(id); }
  getTasksByStatus(s: TaskState['status']) { return this.mock.getTasksByStatus(s); }
  getTasksByAgent(agentId: string) { return this.mock.getTasksByAgent(agentId); }
}

class LiveRouteAdapter implements RouteAdapter {
  private mock: RouteAdapter;

  constructor(config: AdapterConfig) {
    const mockAdapter = getMockSystemAdapter(config);
    this.mock = mockAdapter.routes;
  }

  get config() { return this.mock.config; }
  get status() { return this.mock.status; }
  connect() { return this.mock.connect(); }
  disconnect() { return this.mock.disconnect(); }
  getSnapshot() { return this.mock.getSnapshot(); }
  subscribe(cb: (data: RouteState[]) => void) { return this.mock.subscribe(cb); }
  refresh() { return this.mock.refresh(); }
  getRoute(id: string) { return this.mock.getRoute(id); }
  getRoutesForAgent(agentId: string) { return this.mock.getRoutesForAgent(agentId); }
  getActiveRoutes() { return this.mock.getActiveRoutes(); }
}

class LiveLogAdapter implements LogAdapter {
  private mock: LogAdapter;

  constructor(config: AdapterConfig) {
    const mockAdapter = getMockSystemAdapter(config);
    this.mock = mockAdapter.logs;
  }

  get config() { return this.mock.config; }
  get status() { return this.mock.status; }
  connect() { return this.mock.connect(); }
  disconnect() { return this.mock.disconnect(); }
  getSnapshot() { return this.mock.getSnapshot(); }
  subscribe(cb: (data: LogEntry[]) => void) { return this.mock.subscribe(cb); }
  refresh() { return this.mock.refresh(); }
  getLogs(options?: Parameters<LogAdapter['getLogs']>[0]) { return this.mock.getLogs(options); }
}

class LiveThreatAdapter implements ThreatAdapter {
  private mock: ThreatAdapter;

  constructor(config: AdapterConfig) {
    const mockAdapter = getMockSystemAdapter(config);
    this.mock = mockAdapter.threats;
  }

  get config() { return this.mock.config; }
  get status() { return this.mock.status; }
  connect() { return this.mock.connect(); }
  disconnect() { return this.mock.disconnect(); }
  getSnapshot() { return this.mock.getSnapshot(); }
  subscribe(cb: (data: ThreatState[]) => void) { return this.mock.subscribe(cb); }
  refresh() { return this.mock.refresh(); }
  getThreat(id: string) { return this.mock.getThreat(id); }
  getThreatsBySeverity(s: ThreatState['severity']) { return this.mock.getThreatsBySeverity(s); }
  getActiveThreats() { return this.mock.getActiveThreats(); }
}

// ============================================================
// LIVE SYSTEM ADAPTER
// ============================================================

export class LiveSystemAdapter implements SystemAdapter {
  private _config: AdapterConfig;
  private _status: AdapterStatus;
  private _subscriptions: Set<(data: SystemState) => void> = new Set();
  private _pollInterval: NodeJS.Timeout | null = null;

  readonly health: HealthAdapter;
  readonly chat: ChatAdapter;
  readonly agents: AgentAdapter;
  readonly tasks: TaskAdapter;
  readonly routes: RouteAdapter;
  readonly logs: LogAdapter;
  readonly threats: ThreatAdapter;

  constructor(config: AdapterConfig = DEFAULT_ADAPTER_CONFIG) {
    this._config = { ...config, mode: 'live' };
    this._status = { ...DEFAULT_ADAPTER_STATUS, mode: 'live' };

    // Live adapters for endpoints that exist
    this.health = new LiveHealthAdapter(this._config);
    this.chat = new LiveChatAdapter(this._config);

    // Stub adapters (use mock data until backend endpoints exist)
    this.agents = new LiveAgentAdapter(this._config);
    this.tasks = new LiveTaskAdapter(this._config);
    this.routes = new LiveRouteAdapter(this._config);
    this.logs = new LiveLogAdapter(this._config);
    this.threats = new LiveThreatAdapter(this._config);
  }

  get config(): AdapterConfig {
    return this._config;
  }

  get status(): AdapterStatus {
    return this._status;
  }

  async connect(): Promise<void> {
    try {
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
        errorCount: 0,
        lastError: null,
      };

      // Start aggregate polling
      if (this._config.enableSubscriptions && this._config.pollIntervalMs) {
        this._pollInterval = setInterval(() => {
          this.notifySubscribers();
        }, this._config.pollIntervalMs);
      }
    } catch (error) {
      this._status = {
        ...this._status,
        isConnected: false,
        errorCount: this._status.errorCount + 1,
        lastError: error instanceof Error ? error.message : 'Unknown error',
      };
      throw error;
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

  subscribe(callback: (data: SystemState) => void): SubscriptionHandle {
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
    if (mode !== 'live') {
      console.warn('LiveSystemAdapter only supports live mode');
    }
  }

  getWeather(): SystemState['weather'] {
    const threats = this.threats.getSnapshot();
    const health = this.health.getSnapshot();
    
    if (health.overall === 'offline') return 'corrupted';
    if (health.overall === 'critical') return 'corrupted';
    
    const criticalThreats = threats.filter(t => t.severity === 'critical').length;
    if (criticalThreats > 0) return 'corrupted';
    if (threats.length > 3) return 'stormy';
    if (threats.length > 0 || health.overall === 'degraded') return 'cloudy';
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

let liveSystemAdapter: LiveSystemAdapter | null = null;

export function getLiveSystemAdapter(config?: AdapterConfig): LiveSystemAdapter {
  if (!liveSystemAdapter) {
    liveSystemAdapter = new LiveSystemAdapter(config);
  }
  return liveSystemAdapter;
}

export function resetLiveSystemAdapter(): void {
  if (liveSystemAdapter) {
    liveSystemAdapter.disconnect();
    liveSystemAdapter = null;
  }
}
