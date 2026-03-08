/**
 * Agent Adapter Service
 * 
 * PURPOSE: Maps backend agent responses to UI personas and zones
 * 
 * ALIGNMENT: Bridges the gap between:
 * - Backend agent definitions (AGENT_REGISTRY.md)
 * - Frontend UI personas (agent-personas.ts)
 * - Zone-based visualization (Agent Kingdom UI)
 * 
 * ARCHITECTURE:
 * - System Agents (A2A Runtime) → Castle Zone (command/control)
 * - Engineering Agents (A2A Runtime) → War Room, Forge, Watchtower
 * - Domain Agents (Foundry Runtime) → Library, Marketplace
 * - External Agents → Marketplace Zone
 */

import { getPersona, DEFAULT_PERSONA } from './agent-personas';
import type { AgentPersona, Agent as UIAgentType, AgentZone } from '@/types';

/**
 * Agent runtime categories from AGENT_REGISTRY.md
 */
export type AgentCategory = 'system' | 'engineering' | 'domain' | 'external';
export type AgentRuntime = 'A2A' | 'Foundry' | 'External';

/**
 * Zone IDs matching the Agent Kingdom UI
 */
export type ZoneId = 'castle' | 'war-room' | 'forge' | 'library' | 'watchtower' | 'marketplace';

/**
 * Mapping from backend agent IDs to zone assignments
 * Based on agent responsibilities and AGENT_ORCHESTRATION_FLOW.md
 */
const AGENT_ZONE_MAP: Record<string, ZoneId> = {
  // System Agents → Castle (Command Center)
  'workbench-orchestrator': 'castle',
  'handoff-agent': 'castle',
  
  // Planning Agents → War Room (Strategic Planning)
  'planner-agent': 'war-room',
  
  // Builder Agents → Forge (Implementation)
  'builder-agent': 'forge',
  'provisioning-agent': 'forge',
  
  // Knowledge Agents → Library (Research & Inventory)
  'knowledge-agent': 'library',
  
  // Review/Governance Agents → Watchtower (Quality & Compliance)
  'reviewer-agent': 'watchtower',
  'governance-agent': 'watchtower',
  
  // Domain & External Agents → Marketplace (External Services)
  'planning-agent-domain': 'marketplace',
  'chatgpt-agent': 'marketplace',
  'copilot-agent': 'marketplace',
};

/**
 * Agent category classification
 */
const AGENT_CATEGORY_MAP: Record<string, AgentCategory> = {
  'workbench-orchestrator': 'system',
  'handoff-agent': 'system',
  'planner-agent': 'engineering',
  'builder-agent': 'engineering',
  'reviewer-agent': 'engineering',
  'knowledge-agent': 'domain',
  'governance-agent': 'domain',
  'provisioning-agent': 'domain',
  'planning-agent-domain': 'domain',
  'chatgpt-agent': 'external',
  'copilot-agent': 'external',
};

/**
 * Agent runtime mapping
 */
const AGENT_RUNTIME_MAP: Record<string, AgentRuntime> = {
  'workbench-orchestrator': 'A2A',
  'handoff-agent': 'Foundry',
  'planner-agent': 'A2A',
  'builder-agent': 'A2A',
  'reviewer-agent': 'A2A',
  'knowledge-agent': 'Foundry',
  'governance-agent': 'Foundry',
  'provisioning-agent': 'Foundry',
  'planning-agent-domain': 'Foundry',
  'chatgpt-agent': 'External',
  'copilot-agent': 'External',
};

/**
 * Backend agent response (from /a2a/agents endpoint)
 */
export interface BackendAgent {
  id: string;
  name: string;
  status: string;
  current_task?: string;
  capabilities?: string[];
  [key: string]: unknown;
}

/**
 * UI-ready agent with persona and zone information
 * Combines runtime data with persona for display
 */
export interface UIAgent {
  id: string;
  name: string;
  title: string;
  description: string;
  zone: ZoneId;
  status: 'active' | 'busy' | 'idle';
  currentTask?: string;
  capabilities: string[];
  avatar: string;
  speechStyle: string;
  themeColor?: string;
  icon?: string;
  category: AgentCategory;
  runtime: AgentRuntime;
}

/**
 * Get zone for an agent ID
 */
export function getAgentZone(agentId: string): ZoneId {
  return AGENT_ZONE_MAP[agentId] || 'marketplace';
}

/**
 * Get category for an agent ID
 */
export function getAgentCategory(agentId: string): AgentCategory {
  return AGENT_CATEGORY_MAP[agentId] || 'domain';
}

/**
 * Get runtime for an agent ID
 */
export function getAgentRuntime(agentId: string): AgentRuntime {
  return AGENT_RUNTIME_MAP[agentId] || 'Foundry';
}

/**
 * Transform backend agent response to UI-ready agent
 */
export function adaptBackendAgent(backendAgent: BackendAgent): UIAgent {
  const persona = getPersona(backendAgent.id) || DEFAULT_PERSONA;
  const zone = getAgentZone(backendAgent.id);
  const category = getAgentCategory(backendAgent.id);
  const runtime = getAgentRuntime(backendAgent.id);
  
  // Map backend status to UI status
  let status: 'active' | 'busy' | 'idle' = 'idle';
  if (backendAgent.status === 'active' || backendAgent.status === 'running') {
    status = 'active';
  } else if (backendAgent.status === 'busy' || backendAgent.status === 'processing') {
    status = 'busy';
  }
  
  return {
    id: backendAgent.id,
    name: persona.name,
    title: persona.title,
    description: persona.description,
    zone,
    status,
    currentTask: backendAgent.current_task,
    capabilities: backendAgent.capabilities || [],
    avatar: persona.avatar,
    speechStyle: persona.speechStyle,
    themeColor: persona.themeColor,
    icon: persona.icon,
    category,
    runtime,
  };
}

/**
 * Transform array of backend agents to UI-ready agents
 */
export function adaptAgents(backendAgents: BackendAgent[]): UIAgent[] {
  return backendAgents.map(adaptBackendAgent);
}

/**
 * Group agents by zone for zone-based rendering
 */
export function groupAgentsByZone(agents: UIAgent[]): Record<ZoneId, UIAgent[]> {
  const zones: Record<ZoneId, UIAgent[]> = {
    'castle': [],
    'war-room': [],
    'forge': [],
    'library': [],
    'watchtower': [],
    'marketplace': [],
  };
  
  for (const agent of agents) {
    zones[agent.zone].push(agent);
  }
  
  return zones;
}

/**
 * Group agents by category
 */
export function groupAgentsByCategory(agents: UIAgent[]): Record<AgentCategory, UIAgent[]> {
  const categories: Record<AgentCategory, UIAgent[]> = {
    'system': [],
    'engineering': [],
    'domain': [],
    'external': [],
  };
  
  for (const agent of agents) {
    categories[agent.category].push(agent);
  }
  
  return categories;
}

/**
 * Get all known agent IDs
 */
export function getAllAgentIds(): string[] {
  return Object.keys(AGENT_ZONE_MAP);
}

/**
 * Check if an agent ID is known
 */
export function isKnownAgent(agentId: string): boolean {
  return agentId in AGENT_ZONE_MAP;
}
