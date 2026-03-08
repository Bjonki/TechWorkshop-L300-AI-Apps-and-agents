/**
 * World Data Adapter
 * 
 * Provides world state data. Currently uses mock data.
 * Future: Will fetch from /api/world/state or similar.
 * 
 * Part of Phase 4 (World Visualization).
 */

import { WorldState, WorldZone, WorldAgent } from './world-types';
import { ZONE_COLORS, ZONE_POSITIONS } from './world-constants';

/**
 * Mock zone data representing the Agent Kingdom buildings
 */
export const MOCK_ZONES: WorldZone[] = [
  {
    id: 'castle',
    name: 'The Castle',
    ...ZONE_POSITIONS['castle'],
    width: 320,
    height: 280,
    buildingType: 'castle',
    color: ZONE_COLORS['castle'],
  },
  {
    id: 'forge',
    name: 'The Forge',
    ...ZONE_POSITIONS['forge'],
    width: 280,
    height: 240,
    buildingType: 'forge',
    color: ZONE_COLORS['forge'],
  },
  {
    id: 'library',
    name: 'The Library',
    ...ZONE_POSITIONS['library'],
    width: 260,
    height: 220,
    buildingType: 'library',
    color: ZONE_COLORS['library'],
  },
  {
    id: 'war-room',
    name: 'War Room',
    ...ZONE_POSITIONS['war-room'],
    width: 300,
    height: 260,
    buildingType: 'war-room',
    color: ZONE_COLORS['war-room'],
  },
  {
    id: 'watchtower',
    name: 'Watchtower',
    ...ZONE_POSITIONS['watchtower'],
    width: 160,
    height: 300,
    buildingType: 'watchtower',
    color: ZONE_COLORS['watchtower'],
  },
  {
    id: 'marketplace',
    name: 'Marketplace',
    ...ZONE_POSITIONS['marketplace'],
    width: 340,
    height: 200,
    buildingType: 'marketplace',
    color: ZONE_COLORS['marketplace'],
  },
];

/**
 * Mock agent data positioned within zones
 */
export const MOCK_AGENTS: WorldAgent[] = [
  { 
    id: 'agent-strategist', 
    name: 'Lord Strategist', 
    zone: 'castle', 
    x: 1650, 
    y: 450, 
    status: 'active' 
  },
  { 
    id: 'agent-warrior', 
    name: 'Sir Executor', 
    zone: 'war-room', 
    x: 2050, 
    y: 850, 
    status: 'busy' 
  },
  { 
    id: 'agent-smith', 
    name: 'Master Builder', 
    zone: 'forge', 
    x: 2450, 
    y: 650, 
    status: 'active' 
  },
  { 
    id: 'agent-scholar', 
    name: 'Grand Scholar', 
    zone: 'library', 
    x: 850, 
    y: 650, 
    status: 'idle' 
  },
  { 
    id: 'agent-sentinel', 
    name: 'The Watcher', 
    zone: 'watchtower', 
    x: 450, 
    y: 450, 
    status: 'active' 
  },
  { 
    id: 'agent-merchant', 
    name: 'Trade Master', 
    zone: 'marketplace', 
    x: 1300, 
    y: 850, 
    status: 'idle' 
  },
];

/**
 * Complete mock world state
 */
export const MOCK_WORLD_STATE: WorldState = {
  zones: MOCK_ZONES,
  agents: MOCK_AGENTS,
};

/**
 * Fetch world state (async for future API compatibility)
 * 
 * Currently returns mock data synchronously.
 * In future phases, this will call the API.
 */
export async function fetchWorldState(): Promise<WorldState> {
  // Phase 1: Return mock data immediately
  // Future: Fetch from /api/world/state
  return MOCK_WORLD_STATE;
}

/**
 * Get mock world state (synchronous)
 */
export function getMockWorldState(): WorldState {
  return MOCK_WORLD_STATE;
}
