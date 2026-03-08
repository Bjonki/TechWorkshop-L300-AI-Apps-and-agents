/**
 * World Entity Types
 * 
 * Core type definitions for entities in the Agent Kingdom World.
 * Represents the multi-agent system as world-facing objects.
 * 
 * Part of Phase 4.3 (Entity Layer).
 * 
 * ARCHITECTURE NOTE:
 * These types are VIEW MODELS - they represent how the frontend
 * sees agent state. They are NOT the same as backend agent schemas.
 * 
 * The adapter layer (world-state-adapter.ts) is responsible for
 * transforming backend data into these view models.
 */

// ============================================================
// AGENT DOMAIN
// ============================================================

/**
 * Core agent domains in the kingdom
 * Maps to architectural roles in the multi-agent system
 */
export type AgentDomainType = 
  | 'planner'     // Orchestrator/Router (Lord Strategist)
  | 'builder'     // Executor/Constructor (Master Builder)
  | 'workbench'   // Tester/Validator (Chief Tester)
  | 'library'     // Knowledge/RAG (Keeper of Records)
  | 'watchtower'  // Monitor/Observer (The Watcher)
  | 'marketplace';// Integration/Exchange (Trade Master)

/**
 * Domain configuration and metadata
 */
export interface AgentDomain {
  id: AgentDomainType;
  name: string;
  description: string;
  primaryColor: number;   // Hex color for theming
  accentColor: number;
  icon: string;           // Lucide icon name
  landmarkId: string;     // Reference to world landmark
}

// ============================================================
// AGENT PRESENCE
// ============================================================

/**
 * Current operational status of an agent
 */
export type AgentStatus = 
  | 'active'      // Currently processing
  | 'idle'        // Ready, waiting for work
  | 'processing'  // Busy with task
  | 'offline'     // Unavailable
  | 'error';      // In error state

/**
 * Activity type the agent is performing
 */
export type AgentActivityType =
  | 'thinking'
  | 'building'
  | 'testing'
  | 'searching'
  | 'routing'
  | 'monitoring'
  | 'idle'
  | 'error';

/**
 * Represents an agent's presence and state in the world
 * This is the runtime state, not the static definition
 */
export interface AgentPresence {
  domainId: AgentDomainType;
  status: AgentStatus;
  activity: AgentActivityType;
  activityLabel: string;      // Human-readable activity description
  lastActiveAt: number;       // Unix timestamp
  taskCount: number;          // Current queued tasks
  completedCount: number;     // Tasks completed this session
  errorCount: number;         // Errors this session
  healthScore: number;        // 0-100 health indicator
}

// ============================================================
// WORLD TASK MARKER
// ============================================================

/**
 * Task priority levels
 */
export type TaskPriority = 'low' | 'normal' | 'high' | 'critical';

/**
 * Task state
 */
export type TaskState = 
  | 'pending'
  | 'in-progress'
  | 'completed'
  | 'failed'
  | 'cancelled';

/**
 * A task marker visible in the world
 * Shows work flowing through the system
 */
export interface WorldTaskMarker {
  id: string;
  title: string;
  sourceDomain: AgentDomainType | null;  // Where it originated
  targetDomain: AgentDomainType;         // Where it's being processed
  state: TaskState;
  priority: TaskPriority;
  progress: number;           // 0-100 completion percentage
  startedAt: number;
  estimatedDuration?: number; // Milliseconds
}

// ============================================================
// WORLD STATUS STATE
// ============================================================

/**
 * Overall system health status
 */
export type SystemHealth = 'healthy' | 'degraded' | 'critical' | 'unknown';

/**
 * Aggregate status of the entire world
 * Provides overall health metrics
 */
export interface WorldStatusState {
  systemHealth: SystemHealth;
  activeAgents: number;
  totalAgents: number;
  pendingTasks: number;
  activeTasks: number;
  completedTasks: number;
  failedTasks: number;
  lastUpdatedAt: number;
  uptime: number;             // Seconds since start
}

// ============================================================
// ENTITY VISUAL STATE
// ============================================================

/**
 * Visual effects to apply to a domain/landmark
 */
export interface DomainVisualState {
  domainId: AgentDomainType;
  glowIntensity: number;      // 0-1, 0 = no glow
  pulseRate: number;          // Pulses per second, 0 = no pulse
  statusBadge: 'none' | 'task' | 'alert' | 'success' | 'error';
  statusCount?: number;       // Number to show in badge
  activityIndicator: boolean; // Show spinning/animating indicator
}

// ============================================================
// COMBINED WORLD ENTITY STATE
// ============================================================

/**
 * Complete entity state for the world
 * Aggregates all domain states
 */
export interface WorldEntityState {
  domains: Map<AgentDomainType, AgentDomain>;
  presences: Map<AgentDomainType, AgentPresence>;
  tasks: WorldTaskMarker[];
  worldStatus: WorldStatusState;
  visuals: Map<AgentDomainType, DomainVisualState>;
  
  // Timestamps for change detection
  lastPresenceUpdate: number;
  lastTaskUpdate: number;
  lastStatusUpdate: number;
}

// ============================================================
// DOMAIN DEFINITIONS (STATIC DATA)
// ============================================================

export const AGENT_DOMAINS: Record<AgentDomainType, AgentDomain> = {
  planner: {
    id: 'planner',
    name: 'Lord Strategist',
    description: 'Orchestrates kingdom operations and routes tasks to appropriate domains.',
    primaryColor: 0x7c3aed,
    accentColor: 0xa78bfa,
    icon: 'crown',
    landmarkId: 'planner-castle',
  },
  builder: {
    id: 'builder',
    name: 'Master Builder',
    description: 'Constructs solutions from requirements using tools and knowledge.',
    primaryColor: 0xf59e0b,
    accentColor: 0xfbbf24,
    icon: 'hammer',
    landmarkId: 'builder-forge',
  },
  workbench: {
    id: 'workbench',
    name: 'Chief Tester',
    description: 'Validates creations through rigorous testing and quality checks.',
    primaryColor: 0xef4444,
    accentColor: 0xf87171,
    icon: 'flask-conical',
    landmarkId: 'workbench-grounds',
  },
  library: {
    id: 'library',
    name: 'Keeper of Records',
    description: 'Maintains knowledge repository and retrieval patterns.',
    primaryColor: 0x3b82f6,
    accentColor: 0x60a5fa,
    icon: 'book-open',
    landmarkId: 'library-archives',
  },
  watchtower: {
    id: 'watchtower',
    name: 'The Watcher',
    description: 'Monitors system health and alerts on anomalies.',
    primaryColor: 0x06b6d4,
    accentColor: 0x22d3ee,
    icon: 'eye',
    landmarkId: 'watchtower',
  },
  marketplace: {
    id: 'marketplace',
    name: 'Trade Master',
    description: 'Manages external integrations and data exchange.',
    primaryColor: 0x10b981,
    accentColor: 0x34d399,
    icon: 'store',
    landmarkId: 'marketplace',
  },
};

// ============================================================
// HELPER FUNCTIONS
// ============================================================

/**
 * Get domain from landmark ID
 */
export function getDomainByLandmarkId(landmarkId: string): AgentDomain | null {
  for (const domain of Object.values(AGENT_DOMAINS)) {
    if (domain.landmarkId === landmarkId) {
      return domain;
    }
  }
  return null;
}

/**
 * Get status color for an agent status
 */
export function getStatusColor(status: AgentStatus): number {
  switch (status) {
    case 'active': return 0x22c55e;     // Green
    case 'idle': return 0x6b7280;       // Gray
    case 'processing': return 0xf59e0b; // Amber
    case 'offline': return 0x64748b;    // Slate
    case 'error': return 0xef4444;      // Red
  }
}

/**
 * Get health color based on score
 */
export function getHealthColor(score: number): number {
  if (score >= 80) return 0x22c55e;     // Green
  if (score >= 60) return 0xf59e0b;     // Amber
  if (score >= 40) return 0xf97316;     // Orange
  return 0xef4444;                       // Red
}

/**
 * Compute visual state from presence
 */
export function computeVisualState(presence: AgentPresence): DomainVisualState {
  const isActive = presence.status === 'active' || presence.status === 'processing';
  const hasError = presence.errorCount > 0 || presence.status === 'error';
  const hasTasks = presence.taskCount > 0;
  
  return {
    domainId: presence.domainId,
    glowIntensity: isActive ? 0.6 : (presence.status === 'idle' ? 0.2 : 0),
    pulseRate: presence.status === 'processing' ? 1.5 : 0,
    statusBadge: hasError ? 'error' : (hasTasks ? 'task' : 'none'),
    statusCount: hasTasks ? presence.taskCount : undefined,
    activityIndicator: isActive,
  };
}
