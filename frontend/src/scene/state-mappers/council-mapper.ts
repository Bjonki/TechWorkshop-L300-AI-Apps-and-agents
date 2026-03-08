/**
 * Council State Mapper
 * 
 * Maps council/chat state from the application into scene-renderable format.
 * Used by the Little Council scene.
 */

import { SceneEntity } from '../types';
import {
  CouncilAgentData,
  CouncilSceneState,
  EntityMapper,
} from './mapper-types';

// ============================================================
// CONSTANTS
// ============================================================

/**
 * Council seat position type
 */
type SeatPosition = { x: number; y: number };

/**
 * Default council chamber positions for agents
 */
export const COUNCIL_SEAT_POSITIONS: Record<string, SeatPosition> = {
  orchestrator: { x: 400, y: 200 },
  strategist: { x: 200, y: 350 },
  executor: { x: 600, y: 350 },
};

/**
 * Default position fallback
 */
const DEFAULT_POSITION: SeatPosition = { x: 400, y: 300 };

/**
 * Council agent role mappings
 */
export const COUNCIL_ROLE_MAP: Record<string, string> = {
  orchestron: 'orchestrator',
  strategus: 'strategist',
  fabricius: 'executor',
};

// ============================================================
// ENTITY MAPPERS
// ============================================================

/**
 * Map a council agent to a scene entity
 */
export const mapCouncilAgentToEntity: EntityMapper<CouncilAgentData> = (
  agent,
  index
) => ({
  id: agent.id,
  type: 'council-agent',
  label: agent.name,
  worldPosition: agent.position ?? (COUNCIL_SEAT_POSITIONS[COUNCIL_ROLE_MAP[agent.id.toLowerCase()]] ?? DEFAULT_POSITION),
  data: {
    role: agent.role,
    status: agent.status,
    avatarUrl: agent.avatarUrl,
    seatIndex: index,
  },
});

// ============================================================
// STATE MAPPER
// ============================================================

/**
 * Input shape from useCouncil hook (simplified)
 */
interface CouncilHookState {
  agents?: Array<{
    id: string;
    name: string;
    role?: string;
    status?: string;
    avatarUrl?: string;
  }>;
  currentSpeaker?: string | null;
  isLoading?: boolean;
  messages?: Array<unknown>;
}

/**
 * Map council hook state to scene state
 */
export function mapCouncilToSceneState(
  hookState: CouncilHookState | undefined | null
): CouncilSceneState {
  if (!hookState) {
    return {
      entities: [],
      agents: [],
      currentSpeaker: null,
      sessionPhase: 'waiting',
    };
  }
  
  // Map agents
  const agents: CouncilAgentData[] = (hookState.agents ?? []).map((agent, index) => ({
    id: agent.id,
    name: agent.name,
    role: agent.role ?? 'unknown',
    status: (agent.status as CouncilAgentData['status']) ?? 'idle',
    avatarUrl: agent.avatarUrl,
    position: COUNCIL_SEAT_POSITIONS[COUNCIL_ROLE_MAP[agent.id.toLowerCase()]] ?? DEFAULT_POSITION,
  }));
  
  // Map to scene entities
  const entities: SceneEntity[] = agents.map(mapCouncilAgentToEntity);
  
  // Determine session phase
  let sessionPhase: CouncilSceneState['sessionPhase'] = 'waiting';
  if (hookState.currentSpeaker) {
    sessionPhase = 'deliberating';
  } else if (hookState.messages && hookState.messages.length > 0) {
    sessionPhase = 'concluding';
  }
  
  return {
    entities,
    agents,
    currentSpeaker: hookState.currentSpeaker ?? null,
    sessionPhase,
    atmosphere: {
      intensity: sessionPhase === 'deliberating' ? 0.8 : 0.4,
      effects: sessionPhase === 'deliberating' ? ['glow', 'particles'] : ['ambient'],
    },
    timestamp: Date.now(),
  };
}

/**
 * Create a state mapper function for council scenes
 */
export function createCouncilStateMapper() {
  return (state: unknown): CouncilSceneState => {
    return mapCouncilToSceneState(state as CouncilHookState);
  };
}

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

/**
 * Get the active speaker agent
 */
export function getActiveSpeaker(
  state: CouncilSceneState
): CouncilAgentData | null {
  if (!state.currentSpeaker) return null;
  return state.agents.find(a => a.id === state.currentSpeaker) ?? null;
}

/**
 * Get agents by status
 */
export function getAgentsByStatus(
  state: CouncilSceneState,
  status: CouncilAgentData['status']
): CouncilAgentData[] {
  return state.agents.filter(a => a.status === status);
}
