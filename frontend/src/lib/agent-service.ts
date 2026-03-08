/**
 * Agent Service - Dynamic agent loading from API
 * 
 * ARCHITECTURE: This service loads agents from the backend API.
 * Agents are NOT hardcoded - they are fetched dynamically.
 * 
 * The service merges runtime agent data with persona definitions
 * to create fully-realized Agent objects for the UI.
 */

import { 
  Agent, 
  AgentRuntime, 
  AgentPersona, 
  AgentsResponse,
  ZoneDefinition,
  ZonesResponse 
} from '@/types';
import { getPersonaById, getAllPersonas, DEFAULT_PERSONA } from './agent-personas';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || '';

/**
 * Fetch all agents from the API
 * Returns empty array on failure for graceful degradation
 */
export async function fetchAgents(): Promise<AgentRuntime[]> {
  try {
    const url = `${API_BASE}/api/agents`;
    console.log('[agent-service] Fetching agents from:', url);
    
    const response = await fetch(url);
    if (!response.ok) {
      console.warn(`[agent-service] API returned ${response.status} for /api/agents`);
      throw new Error(`Failed to fetch agents: ${response.status}`);
    }
    
    const data: AgentsResponse = await response.json();
    console.log(`[agent-service] Loaded ${data.agents.length} agents from API`);
    return data.agents;
  } catch (error) {
    // Distinguish CORS errors from other network errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      console.error(
        '[agent-service] Network/CORS error fetching agents. ' +
        'Ensure backend is running on port 8001 with CORS enabled for localhost:3000'
      );
    } else {
      console.error('[agent-service] Error fetching agents:', error);
    }
    throw error;
  }
}

/**
 * Fetch zone definitions from the API
 * Returns empty array on failure for graceful degradation
 */
export async function fetchZones(): Promise<ZoneDefinition[]> {
  try {
    const url = `${API_BASE}/api/zones`;
    console.log('[agent-service] Fetching zones from:', url);
    
    const response = await fetch(url);
    if (!response.ok) {
      console.warn(`[agent-service] API returned ${response.status} for /api/zones`);
      throw new Error(`Failed to fetch zones: ${response.status}`);
    }
    
    const data: ZonesResponse = await response.json();
    console.log(`[agent-service] Loaded ${data.zones.length} zones from API`);
    return data.zones;
  } catch (error) {
    if (error instanceof TypeError && error.message.includes('fetch')) {
      console.error(
        '[agent-service] Network/CORS error fetching zones. Using default zones.'
      );
    } else {
      console.error('[agent-service] Error fetching zones:', error);
    }
    throw error;
  }
}

/**
 * Merge runtime agent data with persona definition
 * Creates a complete Agent object for the UI
 */
export function mergeAgentWithPersona(
  runtime: AgentRuntime, 
  persona?: AgentPersona
): Agent {
  const p = persona || getPersonaById(runtime.id) || DEFAULT_PERSONA;
  
  return {
    // Runtime data takes precedence
    id: runtime.id,
    name: runtime.name || p.name,
    role: runtime.role,
    zone: runtime.zone || p.zone,
    status: runtime.status,
    currentTask: runtime.currentTask,
    capabilities: runtime.capabilities,
    stats: runtime.stats,
    metadata: runtime.metadata,
    
    // Persona data for presentation
    title: p.title,
    description: p.description,
    speechStyle: p.speechStyle,
    avatar: runtime.avatar || p.avatar,
    themeColor: p.themeColor,
    icon: p.icon,
  };
}

/**
 * Load and merge all agents with their personas
 */
export async function loadAgents(): Promise<Agent[]> {
  const runtimeAgents = await fetchAgents();
  const personas = getAllPersonas();
  
  return runtimeAgents.map(runtime => {
    const persona = personas.find(p => p.id === runtime.id);
    return mergeAgentWithPersona(runtime, persona);
  });
}

/**
 * Group agents by zone for layout rendering
 */
export function groupAgentsByZone(agents: Agent[]): Record<string, Agent[]> {
  const grouped: Record<string, Agent[]> = {};
  
  for (const agent of agents) {
    const zone = agent.zone || 'unknown';
    if (!grouped[zone]) {
      grouped[zone] = [];
    }
    grouped[zone].push(agent);
  }
  
  return grouped;
}

/**
 * Default zone definitions (used when API is unavailable)
 */
export const DEFAULT_ZONES: ZoneDefinition[] = [
  {
    id: 'castle',
    name: 'The Castle',
    description: 'Leadership and high-level architecture decisions',
    icon: '🏰',
    color: '#8b5cf6',
    order: 1,
  },
  {
    id: 'war-room',
    name: 'War Room',
    description: 'Strategic planning and task coordination',
    icon: '⚔️',
    color: '#3b82f6',
    order: 2,
  },
  {
    id: 'forge',
    name: 'The Forge',
    description: 'Code implementation and building',
    icon: '🔨',
    color: '#22c55e',
    order: 3,
  },
  {
    id: 'library',
    name: 'The Library',
    description: 'Documentation and knowledge management',
    icon: '📚',
    color: '#f59e0b',
    order: 4,
  },
  {
    id: 'watchtower',
    name: 'Watchtower',
    description: 'Code review and quality monitoring',
    icon: '🗼',
    color: '#ef4444',
    order: 5,
  },
  {
    id: 'marketplace',
    name: 'Marketplace',
    description: 'External integrations and APIs',
    icon: '🏪',
    color: '#06b6d4',
    order: 6,
  },
];

/**
 * Get zone definition by ID
 */
export function getZoneById(zoneId: string, zones: ZoneDefinition[] = DEFAULT_ZONES): ZoneDefinition | undefined {
  return zones.find(z => z.id === zoneId);
}

/**
 * Sort zones by order
 */
export function sortZones(zones: ZoneDefinition[]): ZoneDefinition[] {
  return [...zones].sort((a, b) => a.order - b.order);
}
