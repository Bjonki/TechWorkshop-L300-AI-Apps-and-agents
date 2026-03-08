/**
 * Kingdom World State Types
 * 
 * Typed models for the world-state layer that drives the Kingdom map.
 * These models represent the operational state of the agent system.
 * 
 * Source of Truth:
 * - docs/AGENT-KINGDOM-DESIGN-DOCTRINE.md
 * - docs/AGENT-KINGDOM-CITY-LAYOUT.md
 * - docs/KINGDOM-WORLD-STATE-MODEL.md
 * 
 * IMPORTANT: This is mock-driven for now. Backend integration will come later.
 */

import type { AgentDomain, HealthState, ActivityState } from './kingdom-tilemap-types';

// ============================================================
// SYSTEM HEALTH STATE
// ============================================================

/**
 * System-wide health state.
 * Maps to visual "weather" in the Kingdom view.
 */
export type SystemHealthState = 
  | 'clear'      // All systems healthy - sunny weather
  | 'cloudy'     // Minor issues - overcast weather
  | 'stormy'     // Major issues - storm weather
  | 'critical';  // System failure - dark/red weather

/**
 * System health metadata with explanation.
 */
export interface SystemHealth {
  state: SystemHealthState;
  message: string;
  timestamp: Date;
  affectedDomains: AgentDomain[];
}

// ============================================================
// AGENT ENTITY
// ============================================================

/**
 * Role classification for agents.
 * Determines agent capabilities and visual representation.
 */
export type AgentRole = 
  | 'orchestrator'  // Human command coordination
  | 'planner'       // Strategy and design
  | 'strategist'    // High-level planning
  | 'architect'     // Technical architecture
  | 'builder'       // Code implementation
  | 'coder'         // Specific coding tasks
  | 'refactorer'    // Code improvement
  | 'executor'      // Task execution
  | 'tester'        // Quality assurance
  | 'reviewer'      // Code review
  | 'deployer'      // Deployment operations
  | 'messenger';    // Communication

/**
 * Agent's current operational state.
 */
export type AgentStatus = 
  | 'idle'          // Not currently working
  | 'working'       // Actively processing a task
  | 'waiting'       // Waiting for input/dependency
  | 'blocked'       // Cannot proceed
  | 'offline';      // Not available

/**
 * An agent entity in the Kingdom world.
 * Represents a specialist worker capable of specific work types.
 */
export interface AgentEntity {
  id: string;
  name: string;
  title: string;         // e.g., "Planner Sage", "Builder Knight"
  domain: AgentDomain;
  role: AgentRole;
  
  // Location
  locationId: string;    // ID of landmark/building where agent is located
  locationName: string;  // Display name of location
  
  // Visual representation
  icon: string;          // Emoji or icon identifier
  avatarUrl?: string;    // Optional avatar image
  
  // Operational state
  status: AgentStatus;
  currentTaskId: string | null;
  taskCount: number;     // Number of tasks assigned
  
  // Metadata
  description: string;
  capabilities: string[];
  lastActive: Date;
}

// ============================================================
// TASK / QUEST
// ============================================================

/**
 * Task priority levels.
 */
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

/**
 * Task status in the pipeline.
 */
export type TaskStatus = 
  | 'queued'       // Waiting to start
  | 'planning'     // Being planned
  | 'building'     // Being implemented
  | 'executing'    // Running/processing
  | 'reviewing'    // Under review
  | 'completed'    // Successfully finished
  | 'failed'       // Encountered error
  | 'blocked';     // Cannot proceed

/**
 * A task/quest in the Kingdom world.
 * Represents a unit of work pinned to a location.
 */
export interface TaskQuest {
  id: string;
  title: string;
  description: string;
  
  // Location and assignment
  locationId: string;        // Current landmark location
  assignedAgentId: string | null;
  assignedAgentName: string | null;
  domain: AgentDomain;
  
  // Status
  status: TaskStatus;
  priority: TaskPriority;
  progress: number;          // 0-100 percentage
  
  // Visual representation
  icon: string;              // Quest marker icon
  markerType: 'task' | 'quest' | 'alert' | 'error' | 'success';
  
  // Pipeline tracking
  startedAt: Date | null;
  completedAt: Date | null;
  estimatedDuration: number; // In minutes
  
  // Metadata
  tags: string[];
  errorMessage?: string;
}

// ============================================================
// PIPELINE / ROUTE
// ============================================================

/**
 * Pipeline flow direction.
 */
export type PipelineDirection = 'forward' | 'reverse' | 'bidirectional';

/**
 * Pipeline health status.
 */
export type PipelineStatus = 'active' | 'idle' | 'congested' | 'blocked';

/**
 * A pipeline route connecting districts.
 * Represents a data handoff path where work transfers.
 */
export interface PipelineRoute {
  id: string;
  name: string;
  
  // Connections
  fromLandmarkId: string;
  fromLandmarkName: string;
  toLandmarkId: string;
  toLandmarkName: string;
  
  // Route definition (tile coordinates)
  path: Array<{ x: number; y: number }>;
  width: number;
  
  // Operational state
  status: PipelineStatus;
  direction: PipelineDirection;
  
  // Traffic
  activeTaskCount: number;   // Tasks currently on this route
  throughputRate: number;    // Tasks per minute
  
  // Visual style
  style: 'main' | 'secondary' | 'knowledge' | 'review';
  color: number;             // Hex color
}

// ============================================================
// LANDMARK (EXTENDED)
// ============================================================

/**
 * Extended landmark with full world state.
 * This extends the base KingdomLandmark with runtime state.
 */
export interface Landmark {
  id: string;
  name: string;
  domain: AgentDomain;
  description: string;
  
  // Position in tile coordinates
  tileX: number;
  tileY: number;
  tileWidth: number;
  tileHeight: number;
  
  // Visual style
  icon: string;
  buildingColor: number;
  roofColor: number;
  
  // Operational state (live)
  health: HealthState;
  activity: ActivityState;
  
  // Agents at this location
  agentIds: string[];
  agents: AgentEntity[];
  
  // Tasks at this location
  taskIds: string[];
  tasks: TaskQuest[];
  
  // Connections to other landmarks
  connectionIds: string[];
  connections: PipelineRoute[];
  
  // Statistics
  activeTaskCount: number;
  errorCount: number;
  throughput: number;        // Tasks completed recently
}

// ============================================================
// FAILURE / THREAT
// ============================================================

/**
 * Failure severity level.
 */
export type FailureSeverity = 'warning' | 'error' | 'critical' | 'fatal';

/**
 * Failure type classification.
 */
export type FailureType = 
  | 'timeout'        // Operation took too long
  | 'dependency'     // Missing or failed dependency
  | 'resource'       // Resource exhaustion
  | 'validation'     // Input/output validation failed
  | 'runtime'        // Runtime error
  | 'network'        // Network/connectivity issue
  | 'configuration'  // Configuration problem
  | 'unknown';       // Unclassified error

/**
 * A failure or threat in the Kingdom.
 * Represents a blocker, error, or system problem.
 */
export interface FailureThreat {
  id: string;
  type: FailureType;
  severity: FailureSeverity;
  
  // Location
  locationId: string;
  locationName: string;
  
  // Details
  title: string;
  message: string;
  stackTrace?: string;
  
  // Impact
  affectedAgentIds: string[];
  affectedTaskIds: string[];
  
  // Timing
  occurredAt: Date;
  resolvedAt: Date | null;
  isResolved: boolean;
  
  // Visual
  icon: string;
  markerType: 'alert' | 'error';
}

// ============================================================
// KINGDOM WORLD STATE
// ============================================================

/**
 * Complete Kingdom world state.
 * This is the root state object that drives the entire map.
 */
export interface KingdomWorldState {
  // Version for state updates
  version: number;
  lastUpdated: Date;
  
  // System-wide state
  systemHealth: SystemHealth;
  
  // Entities
  agents: AgentEntity[];
  tasks: TaskQuest[];
  pipelines: PipelineRoute[];
  landmarks: Landmark[];
  failures: FailureThreat[];
  
  // Quick lookups by ID
  agentMap: Map<string, AgentEntity>;
  taskMap: Map<string, TaskQuest>;
  pipelineMap: Map<string, PipelineRoute>;
  landmarkMap: Map<string, Landmark>;
  failureMap: Map<string, FailureThreat>;
  
  // Derived statistics
  stats: {
    totalAgents: number;
    activeAgents: number;
    totalTasks: number;
    activeTasks: number;
    completedTasks: number;
    failedTasks: number;
    errorCount: number;
  };
}

// ============================================================
// STATE ACTIONS
// ============================================================

/**
 * Action types for state updates.
 * These will be used when backend integration is added.
 */
export type WorldStateAction =
  | { type: 'SET_STATE'; payload: KingdomWorldState }
  | { type: 'UPDATE_AGENT'; payload: AgentEntity }
  | { type: 'UPDATE_TASK'; payload: TaskQuest }
  | { type: 'UPDATE_LANDMARK'; payload: Partial<Landmark> & { id: string } }
  | { type: 'ADD_FAILURE'; payload: FailureThreat }
  | { type: 'RESOLVE_FAILURE'; payload: { id: string } }
  | { type: 'SET_SYSTEM_HEALTH'; payload: SystemHealth }
  | { type: 'TICK'; payload: { timestamp: Date } };

// ============================================================
// STATE SELECTORS (for future use)
// ============================================================

/**
 * Selector types for querying world state.
 */
export interface WorldStateSelectors {
  getAgentById: (id: string) => AgentEntity | undefined;
  getTaskById: (id: string) => TaskQuest | undefined;
  getLandmarkById: (id: string) => Landmark | undefined;
  getAgentsAtLandmark: (landmarkId: string) => AgentEntity[];
  getTasksAtLandmark: (landmarkId: string) => TaskQuest[];
  getActiveFailures: () => FailureThreat[];
  getAgentsByStatus: (status: AgentStatus) => AgentEntity[];
  getTasksByStatus: (status: TaskStatus) => TaskQuest[];
}
