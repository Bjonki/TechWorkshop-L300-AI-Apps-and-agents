/**
 * Adapter Interfaces
 * 
 * Core interfaces for backend integration adapters.
 * Defines the contract between frontend views and data sources.
 * 
 * Design principles:
 * - All data flows through adapters (never direct fetch in components)
 * - Each adapter can be mock or live
 * - Adapters emit typed events for state changes
 * - View-specific projections derived from raw adapter data
 * 
 * Existing backend contracts (DO NOT BREAK):
 * - GET  /health              → { status: string, service: string }
 * - POST /api/chat/message    → ChatResponse
 * - POST /api/chat/stream     → SSE stream
 * - GET  /agent-card          → A2A Agent Card
 * - *    /a2a/*               → A2A protocol endpoints
 */

// ============================================================
// CORE ADAPTER INTERFACE
// ============================================================

export interface AdapterConfig {
  mode: 'mock' | 'live';
  baseUrl?: string;
  pollIntervalMs?: number;
  enableSubscriptions?: boolean;
}

export interface AdapterStatus {
  isConnected: boolean;
  mode: 'mock' | 'live';
  lastUpdate: Date | null;
  errorCount: number;
  lastError: string | null;
}

export interface SubscriptionHandle {
  unsubscribe: () => void;
}

/**
 * Base adapter interface for all data sources
 */
export interface BaseAdapter<T> {
  // Configuration
  readonly config: AdapterConfig;
  readonly status: AdapterStatus;
  
  // Connection
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  
  // Data access
  getSnapshot(): T;
  
  // Subscriptions
  subscribe(callback: (data: T) => void): SubscriptionHandle;
  
  // Refresh
  refresh(): Promise<void>;
}

// ============================================================
// BACKEND CONTRACT TYPES (EXISTING ENDPOINTS)
// ============================================================

/**
 * GET /health response
 */
export interface HealthResponse {
  status: 'healthy' | 'unhealthy';
  service: string;
}

/**
 * POST /api/chat/message request
 */
export interface ChatMessageRequest {
  message: string;
  session_id?: string;
}

/**
 * POST /api/chat/message response
 */
export interface ChatMessageResponse {
  response: string;
  session_id: string;
  is_complete: boolean;
  requires_input: boolean;
}

/**
 * SSE chunk from /api/chat/stream
 */
export interface ChatStreamChunk {
  content: string;
  session_id: string;
  is_complete: boolean;
  requires_input: boolean;
}

/**
 * GET /agent-card response (A2A Agent Card)
 */
export interface AgentCard {
  name: string;
  description: string;
  url: string;
  version?: string;
  capabilities?: {
    streaming?: boolean;
    pushNotifications?: boolean;
    stateTransfer?: boolean;
  };
  skills?: Array<{
    id: string;
    name: string;
    description?: string;
  }>;
  defaultInputModes?: string[];
  defaultOutputModes?: string[];
}

// ============================================================
// DERIVED DOMAIN TYPES (FRONTEND-ONLY)
// ============================================================

/**
 * System health aggregated from multiple sources
 */
export interface SystemHealth {
  overall: 'healthy' | 'degraded' | 'critical' | 'offline';
  services: Array<{
    name: string;
    status: 'healthy' | 'degraded' | 'offline';
    latencyMs?: number;
    lastCheck: Date;
  }>;
  metrics: {
    uptime?: number;
    requestsPerMinute?: number;
    errorRate?: number;
    avgLatencyMs?: number;
  };
}

/**
 * Agent state for Kingdom visualization
 */
export interface AgentState {
  id: string;
  name: string;
  domain: 'planner' | 'builder' | 'workbench' | 'neutral';
  status: 'idle' | 'active' | 'busy' | 'offline';
  health: 'healthy' | 'degraded' | 'critical' | 'offline';
  currentTaskId?: string;
  position: { x: number; y: number }; // Tile coordinates
  capabilities: string[];
  lastActivity: Date;
}

/**
 * Task state for Workbench visualization
 */
export interface TaskState {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'queued' | 'running' | 'paused' | 'completed' | 'failed' | 'cancelled';
  priority: 'critical' | 'high' | 'medium' | 'low';
  assignedAgentId?: string;
  progress?: number;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  metadata?: Record<string, unknown>;
}

/**
 * Route/connection state
 */
export interface RouteState {
  id: string;
  name: string;
  fromAgentId: string;
  toAgentId: string;
  status: 'active' | 'pending' | 'completed' | 'error';
  messageCount: number;
  lastActivity?: Date;
  latencyMs?: number;
}

/**
 * Log entry
 */
export interface LogEntry {
  id: string;
  timestamp: Date;
  level: 'debug' | 'info' | 'warn' | 'error' | 'trace';
  source: string;
  message: string;
  details?: string;
  taskId?: string;
  traceId?: string;
}

/**
 * Active threat/failure
 */
export interface ThreatState {
  id: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  category: 'performance' | 'connectivity' | 'resource' | 'error' | 'security';
  detectedAt: Date;
  affectedAgentIds: string[];
  affectedTaskIds: string[];
}

/**
 * Chat session state
 */
export interface ChatSessionState {
  sessionId: string;
  isActive: boolean;
  messages: Array<{
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: Date;
  }>;
  isStreaming: boolean;
  pendingResponse: boolean;
}

// ============================================================
// SPECIALIZED ADAPTER INTERFACES
// ============================================================

/**
 * Health adapter - monitors system health
 */
export interface HealthAdapter extends BaseAdapter<SystemHealth> {
  checkHealth(): Promise<HealthResponse>;
}

/**
 * Chat adapter - manages chat sessions
 */
export interface ChatAdapter {
  readonly config: AdapterConfig;
  readonly status: AdapterStatus;
  
  // Session management
  createSession(): Promise<string>;
  getSession(sessionId: string): ChatSessionState | null;
  
  // Messaging
  sendMessage(sessionId: string, message: string): Promise<ChatMessageResponse>;
  streamMessage(
    sessionId: string, 
    message: string, 
    onChunk: (chunk: ChatStreamChunk) => void
  ): Promise<void>;
  
  // Subscriptions
  subscribeToSession(
    sessionId: string, 
    callback: (state: ChatSessionState) => void
  ): SubscriptionHandle;
}

/**
 * Agent adapter - tracks agent states
 */
export interface AgentAdapter extends BaseAdapter<AgentState[]> {
  getAgent(id: string): AgentState | undefined;
  getAgentsByDomain(domain: AgentState['domain']): AgentState[];
  getActiveAgents(): AgentState[];
}

/**
 * Task adapter - tracks task states
 */
export interface TaskAdapter extends BaseAdapter<TaskState[]> {
  getTask(id: string): TaskState | undefined;
  getTasksByStatus(status: TaskState['status']): TaskState[];
  getTasksByAgent(agentId: string): TaskState[];
}

/**
 * Route adapter - tracks agent connections
 */
export interface RouteAdapter extends BaseAdapter<RouteState[]> {
  getRoute(id: string): RouteState | undefined;
  getRoutesForAgent(agentId: string): RouteState[];
  getActiveRoutes(): RouteState[];
}

/**
 * Log adapter - provides log stream
 */
export interface LogAdapter extends BaseAdapter<LogEntry[]> {
  getLogs(options?: {
    level?: LogEntry['level'];
    source?: string;
    taskId?: string;
    since?: Date;
    limit?: number;
  }): LogEntry[];
}

/**
 * Threat adapter - tracks active threats
 */
export interface ThreatAdapter extends BaseAdapter<ThreatState[]> {
  getThreat(id: string): ThreatState | undefined;
  getThreatsBySeverity(severity: ThreatState['severity']): ThreatState[];
  getActiveThreats(): ThreatState[];
}

// ============================================================
// AGGREGATE ADAPTER (COMBINES ALL)
// ============================================================

/**
 * Complete system state from all adapters
 */
export interface SystemState {
  health: SystemHealth;
  agents: AgentState[];
  tasks: TaskState[];
  routes: RouteState[];
  logs: LogEntry[];
  threats: ThreatState[];
  weather: 'clear' | 'cloudy' | 'stormy' | 'corrupted';
  timestamp: Date;
}

/**
 * Master adapter that aggregates all data sources
 */
export interface SystemAdapter extends BaseAdapter<SystemState> {
  // Sub-adapters
  readonly health: HealthAdapter;
  readonly chat: ChatAdapter;
  readonly agents: AgentAdapter;
  readonly tasks: TaskAdapter;
  readonly routes: RouteAdapter;
  readonly logs: LogAdapter;
  readonly threats: ThreatAdapter;
  
  // Switch mode
  setMode(mode: 'mock' | 'live'): Promise<void>;
  
  // Derived weather state
  getWeather(): SystemState['weather'];
}

// ============================================================
// ADAPTER FACTORY
// ============================================================

export interface AdapterFactory {
  createHealthAdapter(config: AdapterConfig): HealthAdapter;
  createChatAdapter(config: AdapterConfig): ChatAdapter;
  createAgentAdapter(config: AdapterConfig): AgentAdapter;
  createTaskAdapter(config: AdapterConfig): TaskAdapter;
  createRouteAdapter(config: AdapterConfig): RouteAdapter;
  createLogAdapter(config: AdapterConfig): LogAdapter;
  createThreatAdapter(config: AdapterConfig): ThreatAdapter;
  createSystemAdapter(config: AdapterConfig): SystemAdapter;
}

// ============================================================
// DEFAULT CONFIG
// ============================================================

export const DEFAULT_ADAPTER_CONFIG: AdapterConfig = {
  mode: 'mock',
  baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001',
  pollIntervalMs: 5000,
  enableSubscriptions: true,
};

export const DEFAULT_ADAPTER_STATUS: AdapterStatus = {
  isConnected: false,
  mode: 'mock',
  lastUpdate: null,
  errorCount: 0,
  lastError: null,
};
