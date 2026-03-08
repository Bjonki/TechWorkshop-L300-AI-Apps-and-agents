/**
 * Shared Semantic Types
 * 
 * Core domain models that flow through all three views:
 * - Kingdom (spatial state)
 * - Council (decision context)
 * - Workbench (technical detail)
 * 
 * These types represent the single source of truth for system state.
 * Each view projects these types into its own visual representation.
 */

// ============================================================
// AGENT DOMAIN - What an agent specializes in
// ============================================================

export type AgentDomainType = 
  | 'orchestration'    // Coordinates other agents
  | 'commerce'         // Product/inventory management
  | 'knowledge'        // Information retrieval
  | 'communication'    // User interaction
  | 'analytics'        // Data analysis
  | 'security'         // Protection/validation
  | 'integration';     // External system connections

export interface AgentDomain {
  id: string;
  type: AgentDomainType;
  name: string;
  description: string;
  capabilities: string[];
  color: string;          // Hex color for consistency
  icon: string;           // Emoji or icon key
  kingdomZone: string;    // Mapped zone in Kingdom view
}

// ============================================================
// AGENT PRESENCE - Where an agent is and what it's doing
// ============================================================

export type PresenceActivityType = 
  | 'idle'
  | 'processing'
  | 'traveling'
  | 'communicating'
  | 'waiting'
  | 'executing'
  | 'reviewing'
  | 'offline';

export interface AgentPresence {
  agentId: string;
  activity: PresenceActivityType;
  location: AgentLocation;
  destination?: AgentLocation;
  currentTaskId?: string;
  startedAt: Date;
  lastActivityAt: Date;
  message?: string;        // What the agent is working on
  healthScore: number;     // 0-100 health indicator
}

export interface AgentLocation {
  zoneId: string;
  position: { x: number; y: number };
  tileCoords?: { col: number; row: number };  // For tilemap
}

// ============================================================
// TASK QUEST - A task represented as a mission/quest
// ============================================================

export type QuestPhase = 
  | 'proposed'      // Suggested, not yet started
  | 'accepted'      // User approved
  | 'in-progress'   // Currently executing
  | 'blocked'       // Waiting on dependency
  | 'completed'     // Successfully finished
  | 'failed'        // Ended with error
  | 'cancelled';    // User cancelled

export type QuestPriority = 'legendary' | 'epic' | 'rare' | 'common';

export interface TaskQuest {
  id: string;
  title: string;
  description: string;
  phase: QuestPhase;
  priority: QuestPriority;
  assignedAgentIds: string[];
  requesterAgentId?: string;
  
  // Timeline
  createdAt: Date;
  acceptedAt?: Date;
  startedAt?: Date;
  completedAt?: Date;
  
  // Progress
  progress: number;           // 0-100
  estimatedMinutes?: number;
  actualMinutes?: number;
  
  // Dependencies
  prerequisiteQuestIds?: string[];
  blockedByQuestIds?: string[];
  childQuestIds?: string[];
  
  // Context
  tags: string[];
  kingdomObjective?: string;  // How it appears in Kingdom
  councilRecommendationId?: string;  // Linked Council recommendation
  
  // Technical
  metadata?: Record<string, unknown>;
  errorMessage?: string;
}

// ============================================================
// PIPELINE ROUTE - Data flow paths between agents
// ============================================================

export type RouteFlowType = 
  | 'request'       // Agent requesting data/action
  | 'response'      // Agent returning result
  | 'broadcast'     // One-to-many notification
  | 'stream'        // Continuous data flow
  | 'handoff';      // Task delegation

export type RouteHealthStatus = 'healthy' | 'degraded' | 'failing' | 'offline';

export interface PipelineRoute {
  id: string;
  name: string;
  fromAgentId: string;
  toAgentId: string;
  flowType: RouteFlowType;
  
  // State
  health: RouteHealthStatus;
  isActive: boolean;
  lastMessageAt?: Date;
  messageCount: number;
  
  // Performance
  avgLatencyMs: number;
  errorRate: number;         // 0-1
  throughputPerMinute: number;
  
  // Visual
  kingdomRoadId?: string;    // Mapped road in Kingdom
  pathNodes?: Array<{ x: number; y: number }>;  // For rendering
}

// ============================================================
// HEALTH WEATHER STATE - System health as weather metaphor
// ============================================================

export type WeatherCondition = 
  | 'clear'         // All systems nominal
  | 'cloudy'        // Minor issues, functioning
  | 'rainy'         // Performance degraded
  | 'stormy'        // Significant problems
  | 'hazardous';    // Critical failures

export type WeatherTrend = 'improving' | 'stable' | 'worsening';

export interface HealthWeatherState {
  id: string;
  condition: WeatherCondition;
  trend: WeatherTrend;
  affectedZoneIds: string[];
  affectedAgentIds: string[];
  
  // Metrics
  overallScore: number;       // 0-100
  latencyScore: number;
  errorScore: number;
  availabilityScore: number;
  
  // Details
  message: string;
  startedAt: Date;
  estimatedResolutionAt?: Date;
  
  // Impact
  activeIncidentIds: string[];
  impactedQuestIds: string[];
}

// ============================================================
// FAILURE THREAT - Errors/failures as threats
// ============================================================

export type ThreatSeverity = 'catastrophic' | 'severe' | 'moderate' | 'minor';
export type ThreatType = 
  | 'error'            // Application error
  | 'timeout'          // Response timeout
  | 'unavailable'      // Service down
  | 'capacity'         // Resource exhaustion
  | 'security'         // Security incident
  | 'data-integrity';  // Data corruption/loss

export interface FailureThreat {
  id: string;
  type: ThreatType;
  severity: ThreatSeverity;
  title: string;
  description: string;
  
  // Source
  sourceAgentId?: string;
  sourceZoneId?: string;
  affectedRouteIds: string[];
  affectedQuestIds: string[];
  
  // Timeline
  detectedAt: Date;
  acknowledgedAt?: Date;
  resolvedAt?: Date;
  
  // Response
  isAcknowledged: boolean;
  isResolved: boolean;
  suggestedActions: string[];
  
  // Technical
  errorCode?: string;
  stackTrace?: string;
  metadata?: Record<string, unknown>;
}

// ============================================================
// WORKBENCH INSPECTION TARGET - What can be inspected
// ============================================================

export type InspectionTargetType = 
  | 'agent'
  | 'quest'
  | 'route'
  | 'zone'
  | 'threat'
  | 'weather';

export interface WorkbenchInspectionTarget {
  type: InspectionTargetType;
  id: string;
  label: string;
  source: 'kingdom' | 'council' | 'workbench';  // Where selection originated
  
  // Context
  relatedIds: {
    agentIds?: string[];
    questIds?: string[];
    routeIds?: string[];
    threatIds?: string[];
  };
  
  // Display
  inspectionDepth: 'summary' | 'detailed' | 'trace';
  timestamp: Date;
}

// ============================================================
// SHARED SYSTEM STATE - Complete semantic state
// ============================================================

export interface SharedSemanticState {
  // Entities
  domains: Map<string, AgentDomain>;
  presences: Map<string, AgentPresence>;
  quests: Map<string, TaskQuest>;
  routes: Map<string, PipelineRoute>;
  
  // Status
  weather: HealthWeatherState;
  threats: Map<string, FailureThreat>;
  
  // UI State
  inspectionTarget?: WorkbenchInspectionTarget;
  
  // Meta
  lastUpdated: Date;
  version: number;
}

// ============================================================
// COLOR & VISUAL CONSTANTS
// ============================================================

export const DOMAIN_COLORS: Record<AgentDomainType, string> = {
  orchestration: '#8B5CF6',  // Violet
  commerce: '#10B981',       // Emerald
  knowledge: '#F59E0B',      // Amber
  communication: '#3B82F6',  // Blue
  analytics: '#EC4899',      // Pink
  security: '#EF4444',       // Red
  integration: '#06B6D4',    // Cyan
};

export const WEATHER_COLORS: Record<WeatherCondition, string> = {
  clear: '#10B981',
  cloudy: '#F59E0B',
  rainy: '#6366F1',
  stormy: '#EF4444',
  hazardous: '#DC2626',
};

export const QUEST_PRIORITY_COLORS: Record<QuestPriority, string> = {
  legendary: '#F59E0B',   // Gold
  epic: '#8B5CF6',        // Purple
  rare: '#3B82F6',        // Blue
  common: '#6B7280',      // Gray
};

export const THREAT_SEVERITY_COLORS: Record<ThreatSeverity, string> = {
  catastrophic: '#DC2626',
  severe: '#EF4444',
  moderate: '#F59E0B',
  minor: '#6B7280',
};

export const ROUTE_HEALTH_COLORS: Record<RouteHealthStatus, string> = {
  healthy: '#10B981',
  degraded: '#F59E0B',
  failing: '#EF4444',
  offline: '#6B7280',
};
