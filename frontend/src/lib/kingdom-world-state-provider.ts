/**
 * Kingdom World State Provider
 * 
 * Mock-driven world state provider for the Kingdom map.
 * Provides structured state that drives landmarks, agents, tasks, and pipelines.
 * 
 * IMPORTANT: This uses mock data only. Backend integration will be added later.
 * 
 * Source of Truth:
 * - docs/KINGDOM-WORLD-STATE-MODEL.md
 * - docs/AGENT-KINGDOM-CITY-LAYOUT.md
 */

import {
  AgentEntity,
  TaskQuest,
  PipelineRoute,
  Landmark,
  KingdomWorldState,
  SystemHealth,
  FailureThreat,
  AgentRole,
  AgentStatus,
  TaskStatus,
  PipelineStatus,
} from './kingdom-world-state-types';
import { AgentDomain, HealthState, ActivityState, DOMAIN_COLORS } from './kingdom-tilemap-types';

// ============================================================
// MOCK AGENTS
// ============================================================

export const MOCK_AGENTS: AgentEntity[] = [
  // Planner District Agents
  {
    id: 'agent-planner-sage',
    name: 'Planner Sage',
    title: 'Lord Strategist',
    domain: 'planner',
    role: 'planner',
    locationId: 'planner-tower',
    locationName: 'Planner Tower',
    icon: '📜',
    status: 'working',
    currentTaskId: 'task-plan-frontend',
    taskCount: 2,
    description: 'Master strategist who decomposes complex requirements into structured plans.',
    capabilities: ['task-decomposition', 'dependency-mapping', 'priority-ranking', 'timeline-estimation'],
    lastActive: new Date(),
  },
  {
    id: 'agent-architect',
    name: 'Architecture Sage',
    title: 'System Architect',
    domain: 'planner',
    role: 'architect',
    locationId: 'planner-tower',
    locationName: 'Planner Tower',
    icon: '🏗️',
    status: 'idle',
    currentTaskId: null,
    taskCount: 0,
    description: 'Technical architect who designs system structures and integration patterns.',
    capabilities: ['system-design', 'api-architecture', 'data-modeling', 'integration-patterns'],
    lastActive: new Date(Date.now() - 300000), // 5 mins ago
  },
  
  // Builder District Agents
  {
    id: 'agent-builder-knight',
    name: 'Builder Knight',
    title: 'Master Builder',
    domain: 'builder',
    role: 'builder',
    locationId: 'builder-forge',
    locationName: 'Builder Forge',
    icon: '⚒️',
    status: 'working',
    currentTaskId: 'task-implement-pixi',
    taskCount: 3,
    description: 'Master implementer who forges code from requirements and designs.',
    capabilities: ['code-generation', 'file-creation', 'refactoring', 'testing'],
    lastActive: new Date(),
  },
  {
    id: 'agent-code-smith',
    name: 'Code Smith',
    title: 'Junior Builder',
    domain: 'builder',
    role: 'coder',
    locationId: 'builder-forge',
    locationName: 'Builder Forge',
    icon: '🔧',
    status: 'working',
    currentTaskId: null,
    taskCount: 1,
    description: 'Specialist coder focused on specific implementation tasks.',
    capabilities: ['code-generation', 'debugging', 'unit-testing'],
    lastActive: new Date(),
  },
  
  // Workbench District Agents
  {
    id: 'agent-workbench-engineer',
    name: 'Workbench Engineer',
    title: 'Execution Master',
    domain: 'workbench',
    role: 'executor',
    locationId: 'workbench-hall',
    locationName: 'Workbench Hall',
    icon: '🛠️',
    status: 'working',
    currentTaskId: 'task-inspect-registry',
    taskCount: 1,
    description: 'Execution specialist who runs tasks and manages interactive sessions.',
    capabilities: ['task-execution', 'session-management', 'real-time-streaming', 'artifact-management'],
    lastActive: new Date(),
  },
  {
    id: 'agent-test-guardian',
    name: 'Test Guardian',
    title: 'Quality Keeper',
    domain: 'workbench',
    role: 'tester',
    locationId: 'workbench-hall',
    locationName: 'Workbench Hall',
    icon: '🛡️',
    status: 'idle',
    currentTaskId: null,
    taskCount: 0,
    description: 'Quality guardian who validates outputs and catches errors.',
    capabilities: ['test-execution', 'validation', 'error-detection', 'regression-testing'],
    lastActive: new Date(Date.now() - 600000), // 10 mins ago
  },
  
  // Neutral Agents (Message Tower)
  {
    id: 'agent-messenger',
    name: 'Message Courier',
    title: 'Communication Herald',
    domain: 'neutral',
    role: 'messenger',
    locationId: 'message-tower',
    locationName: 'Message Tower',
    icon: '📡',
    status: 'working',
    currentTaskId: null,
    taskCount: 24,
    description: 'Communication specialist who routes messages between agents.',
    capabilities: ['message-routing', 'notification', 'event-broadcasting', 'status-updates'],
    lastActive: new Date(),
  },
];

// ============================================================
// MOCK TASKS
// ============================================================

export const MOCK_TASKS: TaskQuest[] = [
  {
    id: 'task-plan-frontend',
    title: 'Plan frontend shell',
    description: 'Create architectural plan for the frontend shell application structure.',
    locationId: 'planner-tower',
    assignedAgentId: 'agent-planner-sage',
    assignedAgentName: 'Planner Sage',
    domain: 'planner',
    status: 'planning',
    priority: 'high',
    progress: 65,
    icon: '📋',
    markerType: 'quest',
    startedAt: new Date(Date.now() - 1800000), // 30 mins ago
    completedAt: null,
    estimatedDuration: 45,
    tags: ['frontend', 'architecture', 'planning'],
  },
  {
    id: 'task-implement-pixi',
    title: 'Implement Pixi world',
    description: 'Build the PixiJS-based world renderer with tilemap and viewport.',
    locationId: 'builder-forge',
    assignedAgentId: 'agent-builder-knight',
    assignedAgentName: 'Builder Knight',
    domain: 'builder',
    status: 'building',
    priority: 'high',
    progress: 40,
    icon: '🎮',
    markerType: 'quest',
    startedAt: new Date(Date.now() - 3600000), // 1 hour ago
    completedAt: null,
    estimatedDuration: 120,
    tags: ['frontend', 'pixijs', 'rendering'],
  },
  {
    id: 'task-inspect-registry',
    title: 'Inspect agent registry',
    description: 'Review and validate the agent registry configuration.',
    locationId: 'workbench-hall',
    assignedAgentId: 'agent-workbench-engineer',
    assignedAgentName: 'Workbench Engineer',
    domain: 'workbench',
    status: 'executing',
    priority: 'medium',
    progress: 80,
    icon: '🔍',
    markerType: 'task',
    startedAt: new Date(Date.now() - 900000), // 15 mins ago
    completedAt: null,
    estimatedDuration: 20,
    tags: ['infrastructure', 'registry', 'validation'],
  },
  {
    id: 'task-archive-docs',
    title: 'Archive documentation',
    description: 'Store completed documentation in the archive library.',
    locationId: 'archive-library',
    assignedAgentId: null,
    assignedAgentName: null,
    domain: 'neutral',
    status: 'queued',
    priority: 'low',
    progress: 0,
    icon: '📚',
    markerType: 'task',
    startedAt: null,
    completedAt: null,
    estimatedDuration: 10,
    tags: ['documentation', 'archive'],
  },
  {
    id: 'task-deploy-preview',
    title: 'Deploy preview build',
    description: 'Create and deploy a preview build for testing.',
    locationId: 'builder-forge',
    assignedAgentId: null,
    assignedAgentName: null,
    domain: 'builder',
    status: 'queued',
    priority: 'medium',
    progress: 0,
    icon: '🚀',
    markerType: 'task',
    startedAt: null,
    completedAt: null,
    estimatedDuration: 30,
    tags: ['deployment', 'preview', 'testing'],
  },
];

// ============================================================
// MOCK PIPELINES
// ============================================================

export const MOCK_PIPELINES: PipelineRoute[] = [
  {
    id: 'pipeline-planner-builder',
    name: 'Main Pipeline',
    fromLandmarkId: 'planner-tower',
    fromLandmarkName: 'Planner Tower',
    toLandmarkId: 'builder-forge',
    toLandmarkName: 'Builder Forge',
    path: [
      { x: 35, y: 24 },
      { x: 40, y: 24 },
      { x: 46, y: 24 },
    ],
    width: 3,
    status: 'active',
    direction: 'forward',
    activeTaskCount: 1,
    throughputRate: 2.5,
    style: 'main',
    color: DOMAIN_COLORS.planner.primary,
  },
  {
    id: 'pipeline-builder-workbench',
    name: 'Execution Pipeline',
    fromLandmarkId: 'builder-forge',
    fromLandmarkName: 'Builder Forge',
    toLandmarkId: 'workbench-hall',
    toLandmarkName: 'Workbench Hall',
    path: [
      { x: 46, y: 28 },
      { x: 32, y: 28 },
      { x: 18, y: 28 },
    ],
    width: 3,
    status: 'active',
    direction: 'forward',
    activeTaskCount: 0,
    throughputRate: 3.0,
    style: 'main',
    color: DOMAIN_COLORS.builder.primary,
  },
  {
    id: 'pipeline-planner-archive',
    name: 'Knowledge Road',
    fromLandmarkId: 'planner-tower',
    fromLandmarkName: 'Planner Tower',
    toLandmarkId: 'archive-library',
    toLandmarkName: 'Archive Library',
    path: [
      { x: 32, y: 20 },
      { x: 32, y: 14 },
      { x: 38, y: 10 },
    ],
    width: 2,
    status: 'idle',
    direction: 'bidirectional',
    activeTaskCount: 0,
    throughputRate: 0.5,
    style: 'knowledge',
    color: 0x6b7280,
  },
  {
    id: 'pipeline-message-all',
    name: 'Communication Network',
    fromLandmarkId: 'message-tower',
    fromLandmarkName: 'Message Tower',
    toLandmarkId: 'planner-tower',
    toLandmarkName: 'Planner Tower',
    path: [
      { x: 24, y: 12 },
      { x: 28, y: 16 },
      { x: 30, y: 20 },
    ],
    width: 2,
    status: 'active',
    direction: 'bidirectional',
    activeTaskCount: 5,
    throughputRate: 12.0,
    style: 'secondary',
    color: 0x0ea5e9,
  },
];

// ============================================================
// MOCK LANDMARKS (Extended from tilemap data)
// ============================================================

export const MOCK_LANDMARKS: Landmark[] = [
  {
    id: 'planner-tower',
    name: 'Planner Tower',
    domain: 'planner',
    description: 'Central command where the Lord Strategist orchestrates kingdom operations.',
    tileX: 28,
    tileY: 20,
    tileWidth: 8,
    tileHeight: 8,
    icon: '🏰',
    buildingColor: 0x7c3aed,
    roofColor: 0x4c1d95,
    health: 'healthy',
    activity: 'active',
    agentIds: ['agent-planner-sage', 'agent-architect'],
    agents: [],
    taskIds: ['task-plan-frontend'],
    tasks: [],
    connectionIds: ['pipeline-planner-builder', 'pipeline-planner-archive', 'pipeline-message-all'],
    connections: [],
    activeTaskCount: 1,
    errorCount: 0,
    throughput: 5,
  },
  {
    id: 'builder-forge',
    name: 'Builder Forge',
    domain: 'builder',
    description: 'Where Master Builder and smiths craft solutions from raw requirements.',
    tileX: 46,
    tileY: 22,
    tileWidth: 10,
    tileHeight: 6,
    icon: '⚒️',
    buildingColor: 0xf59e0b,
    roofColor: 0x78350f,
    health: 'healthy',
    activity: 'busy',
    agentIds: ['agent-builder-knight', 'agent-code-smith'],
    agents: [],
    taskIds: ['task-implement-pixi', 'task-deploy-preview'],
    tasks: [],
    connectionIds: ['pipeline-planner-builder', 'pipeline-builder-workbench'],
    connections: [],
    activeTaskCount: 2,
    errorCount: 0,
    throughput: 8,
  },
  {
    id: 'workbench-hall',
    name: 'Workbench Hall',
    domain: 'workbench',
    description: 'Where creations are tested, debugged, and refined.',
    tileX: 8,
    tileY: 22,
    tileWidth: 10,
    tileHeight: 6,
    icon: '🔧',
    buildingColor: 0xef4444,
    roofColor: 0x7f1d1d,
    health: 'healthy',
    activity: 'processing',
    agentIds: ['agent-workbench-engineer', 'agent-test-guardian'],
    agents: [],
    taskIds: ['task-inspect-registry'],
    tasks: [],
    connectionIds: ['pipeline-builder-workbench'],
    connections: [],
    activeTaskCount: 1,
    errorCount: 0,
    throughput: 6,
  },
  {
    id: 'archive-library',
    name: 'Archive Library',
    domain: 'neutral',
    description: 'Repository of knowledge, patterns, and historical records.',
    tileX: 36,
    tileY: 8,
    tileWidth: 6,
    tileHeight: 5,
    icon: '📚',
    buildingColor: 0x6b7280,
    roofColor: 0x374151,
    health: 'healthy',
    activity: 'idle',
    agentIds: [],
    agents: [],
    taskIds: ['task-archive-docs'],
    tasks: [],
    connectionIds: ['pipeline-planner-archive'],
    connections: [],
    activeTaskCount: 1,
    errorCount: 0,
    throughput: 0,
  },
  {
    id: 'message-tower',
    name: 'Message Tower',
    domain: 'neutral',
    description: 'Communication hub for inter-agent messaging and notifications.',
    tileX: 22,
    tileY: 8,
    tileWidth: 4,
    tileHeight: 5,
    icon: '📡',
    buildingColor: 0x0ea5e9,
    roofColor: 0x0369a1,
    health: 'healthy',
    activity: 'active',
    agentIds: ['agent-messenger'],
    agents: [],
    taskIds: [],
    tasks: [],
    connectionIds: ['pipeline-message-all'],
    connections: [],
    activeTaskCount: 0,
    errorCount: 0,
    throughput: 24,
  },
];

// ============================================================
// MOCK SYSTEM HEALTH
// ============================================================

export const MOCK_SYSTEM_HEALTH: SystemHealth = {
  state: 'clear',
  message: 'All systems operational',
  timestamp: new Date(),
  affectedDomains: [],
};

// ============================================================
// MOCK FAILURES (empty for healthy state)
// ============================================================

export const MOCK_FAILURES: FailureThreat[] = [];

// Example failure for testing (not active by default):
export const EXAMPLE_FAILURE: FailureThreat = {
  id: 'failure-example',
  type: 'timeout',
  severity: 'warning',
  locationId: 'builder-forge',
  locationName: 'Builder Forge',
  title: 'Build Timeout',
  message: 'Task "Implement Pixi world" exceeded estimated duration.',
  affectedAgentIds: ['agent-builder-knight'],
  affectedTaskIds: ['task-implement-pixi'],
  occurredAt: new Date(),
  resolvedAt: null,
  isResolved: false,
  icon: '⚠️',
  markerType: 'alert',
};

// ============================================================
// STATE BUILDER
// ============================================================

/**
 * Build a complete KingdomWorldState from mock data.
 */
export function buildMockWorldState(): KingdomWorldState {
  // Hydrate landmarks with agents and tasks
  const landmarks = MOCK_LANDMARKS.map(landmark => ({
    ...landmark,
    agents: MOCK_AGENTS.filter(a => a.locationId === landmark.id),
    tasks: MOCK_TASKS.filter(t => t.locationId === landmark.id),
    connections: MOCK_PIPELINES.filter(
      p => p.fromLandmarkId === landmark.id || p.toLandmarkId === landmark.id
    ),
  }));
  
  // Build lookup maps
  const agentMap = new Map(MOCK_AGENTS.map(a => [a.id, a]));
  const taskMap = new Map(MOCK_TASKS.map(t => [t.id, t]));
  const pipelineMap = new Map(MOCK_PIPELINES.map(p => [p.id, p]));
  const landmarkMap = new Map(landmarks.map(l => [l.id, l]));
  const failureMap = new Map(MOCK_FAILURES.map(f => [f.id, f]));
  
  // Calculate stats
  const activeAgents = MOCK_AGENTS.filter(a => a.status === 'working').length;
  const activeTasks = MOCK_TASKS.filter(t => 
    t.status === 'planning' || t.status === 'building' || t.status === 'executing'
  ).length;
  const completedTasks = MOCK_TASKS.filter(t => t.status === 'completed').length;
  const failedTasks = MOCK_TASKS.filter(t => t.status === 'failed').length;
  
  return {
    version: 1,
    lastUpdated: new Date(),
    systemHealth: MOCK_SYSTEM_HEALTH,
    agents: MOCK_AGENTS,
    tasks: MOCK_TASKS,
    pipelines: MOCK_PIPELINES,
    landmarks,
    failures: MOCK_FAILURES,
    agentMap,
    taskMap,
    pipelineMap,
    landmarkMap,
    failureMap,
    stats: {
      totalAgents: MOCK_AGENTS.length,
      activeAgents,
      totalTasks: MOCK_TASKS.length,
      activeTasks,
      completedTasks,
      failedTasks,
      errorCount: MOCK_FAILURES.length,
    },
  };
}

// ============================================================
// WORLD STATE PROVIDER HOOK
// ============================================================

/**
 * Options for the world state hook.
 */
export interface UseKingdomWorldStateOptions {
  mode: 'mock' | 'live';
  refreshInterval?: number; // milliseconds
}

/**
 * Return type for the world state hook.
 */
export interface UseKingdomWorldStateResult {
  worldState: KingdomWorldState;
  isLoading: boolean;
  error: Error | null;
  refresh: () => void;
}

/**
 * Singleton mock state (for consistent state across components).
 */
let _mockWorldState: KingdomWorldState | null = null;

/**
 * Get the current mock world state.
 * Creates it if it doesn't exist.
 */
export function getMockWorldState(): KingdomWorldState {
  if (!_mockWorldState) {
    _mockWorldState = buildMockWorldState();
  }
  return _mockWorldState;
}

/**
 * Reset the mock world state.
 * Useful for testing.
 */
export function resetMockWorldState(): void {
  _mockWorldState = null;
}

// ============================================================
// ADAPTERS (for compatibility with existing code)
// ============================================================

/**
 * Convert world state agents to existing KingdomAgent format.
 * This maintains backward compatibility with existing adapters.
 */
export function toKingdomViewModelAgents(agents: AgentEntity[]) {
  return agents.map(agent => ({
    id: agent.id,
    name: agent.name,
    domain: agent.domain,
    status: agent.status === 'working' ? 'busy' as const :
            agent.status === 'offline' ? 'offline' as const : 'idle' as const,
    tileX: 0, // Would need landmark lookup
    tileY: 0,
    mood: 'neutral' as const,
    currentTask: agent.currentTaskId ? 
      MOCK_TASKS.find(t => t.id === agent.currentTaskId)?.title : undefined,
  }));
}

/**
 * Convert world state tasks to existing marker format.
 */
export function toKingdomViewModelMarkers(tasks: TaskQuest[]) {
  return tasks.map(task => ({
    id: task.id,
    type: task.markerType,
    label: task.title,
    tileX: 0, // Would need landmark lookup
    tileY: 0,
    priority: task.priority,
  }));
}
