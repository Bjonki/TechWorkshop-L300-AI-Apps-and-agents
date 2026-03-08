/**
 * Agent Types for the Agent Kingdom Workbench
 * 
 * ARCHITECTURE PRINCIPLE: Agents are fully data-driven.
 * No agent types are hardcoded - all agents come from the API.
 * The UI renders agents dynamically based on data, not fixed components.
 */

// Agent status states
export type AgentStatus = 'active' | 'idle' | 'busy' | 'offline' | 'error';

// Zone where agents operate in the kingdom
// Using string union with fallback allows custom zones from API
export type AgentZone = 
  | 'castle'      // Leadership/Architecture
  | 'war-room'    // Planning/Strategy  
  | 'forge'       // Building/Implementation
  | 'library'     // Documentation/Knowledge
  | 'marketplace' // Integration/External
  | 'watchtower'  // Monitoring/Review
  | string;       // Allow custom zones from API

// Agent data from API (runtime state)
export interface AgentRuntime {
  id: string;
  name: string;
  role: string;            // Dynamic role, not hardcoded
  zone: AgentZone;
  status: AgentStatus;
  avatar?: string;
  currentTask?: string;
  capabilities?: string[];
  stats?: AgentStats;
  metadata?: Record<string, unknown>;
}

// Agent persona (character definition loaded from /agent-personas/)
export interface AgentPersona {
  id: string;
  name: string;
  title: string;
  description: string;
  speechStyle: string;
  avatar: string;
  zone: AgentZone;
  themeColor?: string;
  icon?: string;
}

// Combined agent (runtime + persona merged)
// This is what components receive after merging API data with personas
export interface Agent {
  // From runtime
  id: string;
  name: string;
  role: string;
  zone: AgentZone;
  status: AgentStatus;
  currentTask?: string;
  capabilities?: string[];
  stats?: AgentStats;
  metadata?: Record<string, unknown>;
  
  // From persona (merged)
  title: string;
  description: string;
  speechStyle?: string;
  avatar: string;
  themeColor?: string;
  icon?: string;
}

// Agent statistics
export interface AgentStats {
  tasksCompleted: number;
  successRate: number;     // 0-100
  avgResponseTime: number; // in seconds
  lastActive?: string;     // ISO date string
}

// Agent event from the activity stream (via WebSocket)
export interface AgentEvent {
  id: string;
  agentId: string;
  agentName?: string;
  type: AgentEventType;
  message: string;
  details?: string;
  timestamp: string;       // ISO date string
  relatedQuestId?: string;
  metadata?: Record<string, unknown>;
}

// Event types matching backend WebSocket events
export type AgentEventType = 
  | 'agent_started_task'
  | 'agent_finished_task'
  | 'agent_generated_code'
  | 'agent_reviewed_code'
  | 'agent_collaboration'
  | 'agent_insight'
  | 'agent_warning'
  | 'agent_error'
  | 'system';

// Agent capability definition
export interface AgentCapability {
  id: string;
  name: string;
  description: string;
}

// Zone definition for UI layout (loaded from API)
export interface ZoneDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  order: number;
}

// API Response types
export interface AgentsResponse {
  agents: AgentRuntime[];
  timestamp: string;
}

export interface PersonasResponse {
  personas: AgentPersona[];
}

export interface ZonesResponse {
  zones: ZoneDefinition[];
}
