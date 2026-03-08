/**
 * Kingdom State Mapper
 * 
 * Maps kingdom world state into scene-renderable format.
 * Used by the Kingdom World scene.
 */

import { SceneEntity } from '../types';
import {
  KingdomAgentData,
  KingdomLandmarkData,
  KingdomQuestData,
  KingdomSceneState,
  EntityMapper,
} from './mapper-types';

// ============================================================
// ENTITY MAPPERS
// ============================================================

/**
 * Map a kingdom landmark to a scene entity
 */
export const mapLandmarkToEntity: EntityMapper<KingdomLandmarkData> = (
  landmark,
  index
) => ({
  id: landmark.id,
  type: 'landmark',
  label: landmark.name,
  worldPosition: landmark.position,
  data: {
    landmarkType: landmark.type,
    status: landmark.status,
    agentCount: landmark.agentCount ?? 0,
    size: landmark.size,
    index,
  },
});

/**
 * Map a kingdom agent to a scene entity
 */
export const mapAgentToEntity: EntityMapper<KingdomAgentData> = (
  agent,
  index
) => ({
  id: agent.id,
  type: 'agent',
  label: agent.name,
  worldPosition: agent.position,
  data: {
    agentType: agent.type,
    status: agent.status,
    assignedLandmark: agent.assignedLandmark,
    index,
  },
});

/**
 * Map a quest to a scene entity
 */
export const mapQuestToEntity: EntityMapper<KingdomQuestData> = (
  quest,
  index
) => ({
  id: quest.id,
  type: 'quest',
  label: quest.name,
  worldPosition: quest.currentPosition,
  data: {
    status: quest.status,
    progress: quest.progress,
    route: quest.route,
    index,
  },
});

// ============================================================
// STATE MAPPER
// ============================================================

/**
 * Input shape from kingdom world state context
 */
interface KingdomWorldState {
  landmarks?: Array<{
    id: string;
    name: string;
    type: string;
    tileX: number;
    tileY: number;
    tileWidth: number;
    tileHeight: number;
    status?: string;
    agentCount?: number;
  }>;
  agents?: Array<{
    id: string;
    name: string;
    type: string;
    tileX: number;
    tileY: number;
    status?: string;
    assignedLandmark?: string;
  }>;
  quests?: Array<{
    id: string;
    name: string;
    status: string;
    progress: number;
    route?: Array<{ tileX: number; tileY: number }>;
    currentTileX?: number;
    currentTileY?: number;
  }>;
  weather?: {
    condition: string;
    intensity: number;
  };
  timeOfDay?: string;
}

/**
 * Tile size for position conversion
 */
const TILE_SIZE = 32;

/**
 * Convert tile coordinates to pixel coordinates
 */
function tileToPixel(tileX: number, tileY: number): { x: number; y: number } {
  return {
    x: tileX * TILE_SIZE,
    y: tileY * TILE_SIZE,
  };
}

/**
 * Map kingdom world state to scene state
 */
export function mapKingdomToSceneState(
  worldState: KingdomWorldState | undefined | null
): KingdomSceneState {
  if (!worldState) {
    return {
      entities: [],
      landmarks: [],
      agents: [],
      quests: [],
    };
  }
  
  // Map landmarks
  const landmarks: KingdomLandmarkData[] = (worldState.landmarks ?? []).map(lm => ({
    id: lm.id,
    name: lm.name,
    type: lm.type,
    position: tileToPixel(lm.tileX, lm.tileY),
    size: {
      width: lm.tileWidth * TILE_SIZE,
      height: lm.tileHeight * TILE_SIZE,
    },
    status: (lm.status as KingdomLandmarkData['status']) ?? 'normal',
    agentCount: lm.agentCount,
  }));
  
  // Map agents
  const agents: KingdomAgentData[] = (worldState.agents ?? []).map(agent => ({
    id: agent.id,
    name: agent.name,
    type: agent.type,
    position: tileToPixel(agent.tileX, agent.tileY),
    status: (agent.status as KingdomAgentData['status']) ?? 'idle',
    assignedLandmark: agent.assignedLandmark,
  }));
  
  // Map quests
  const quests: KingdomQuestData[] = (worldState.quests ?? []).map(quest => ({
    id: quest.id,
    name: quest.name,
    status: quest.status as KingdomQuestData['status'],
    progress: quest.progress,
    route: quest.route?.map(p => tileToPixel(p.tileX, p.tileY)),
    currentPosition: quest.currentTileX !== undefined && quest.currentTileY !== undefined
      ? tileToPixel(quest.currentTileX, quest.currentTileY)
      : undefined,
  }));
  
  // Build scene entities
  const entities: SceneEntity[] = [
    ...landmarks.map(mapLandmarkToEntity),
    ...agents.map(mapAgentToEntity),
    ...quests.map(mapQuestToEntity),
  ];
  
  return {
    entities,
    landmarks,
    agents,
    quests,
    weather: worldState.weather,
    timeOfDay: worldState.timeOfDay as KingdomSceneState['timeOfDay'],
    timestamp: Date.now(),
  };
}

/**
 * Create a state mapper function for kingdom scenes
 */
export function createKingdomStateMapper() {
  return (state: unknown): KingdomSceneState => {
    return mapKingdomToSceneState(state as KingdomWorldState);
  };
}

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

/**
 * Get landmarks by status
 */
export function getLandmarksByStatus(
  state: KingdomSceneState,
  status: KingdomLandmarkData['status']
): KingdomLandmarkData[] {
  return state.landmarks.filter(lm => lm.status === status);
}

/**
 * Get agents at a specific landmark
 */
export function getAgentsAtLandmark(
  state: KingdomSceneState,
  landmarkId: string
): KingdomAgentData[] {
  return state.agents.filter(a => a.assignedLandmark === landmarkId);
}

/**
 * Get active quests
 */
export function getActiveQuests(state: KingdomSceneState): KingdomQuestData[] {
  return state.quests.filter(q => q.status === 'active');
}

/**
 * Find entity by ID across all entity types
 */
export function findKingdomEntity(
  state: KingdomSceneState,
  entityId: string
): { type: 'landmark' | 'agent' | 'quest'; data: unknown } | null {
  const landmark = state.landmarks.find(lm => lm.id === entityId);
  if (landmark) return { type: 'landmark', data: landmark };
  
  const agent = state.agents.find(a => a.id === entityId);
  if (agent) return { type: 'agent', data: agent };
  
  const quest = state.quests.find(q => q.id === entityId);
  if (quest) return { type: 'quest', data: quest };
  
  return null;
}
