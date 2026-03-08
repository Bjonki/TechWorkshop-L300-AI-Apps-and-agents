/**
 * Kingdom Tilemap Types
 * 
 * Type definitions for the top-down tilemap-based Kingdom view.
 * This is a strategic overview layer, not a game - it shows agent domains,
 * operational status, and spatial relationships.
 * 
 * Architectural principle: TOP-DOWN perspective (Zelda overworld style),
 * NOT side-view (Terraria-style) - see AGENT-KINGDOM-DESIGN-DOCTRINE.md
 */

// ============================================================
// TILE SYSTEM
// ============================================================

/** Tile IDs for the top-down kingdom map */
export const KINGDOM_TILES = {
  // Base terrain (0-15)
  VOID: 0,
  GRASS: 1,
  STONE: 2,
  WATER: 3,
  SAND: 4,
  DIRT: 5,
  
  // Roads (16-31)
  ROAD_STONE: 16,
  ROAD_BRICK: 17,
  ROAD_CROSSROADS: 18,
  ROAD_CORNER_NE: 19,
  ROAD_CORNER_NW: 20,
  ROAD_CORNER_SE: 21,
  ROAD_CORNER_SW: 22,
  ROAD_T_NORTH: 23,
  ROAD_T_SOUTH: 24,
  ROAD_T_EAST: 25,
  ROAD_T_WEST: 26,
  
  // Building foundations (32-47)
  FOUNDATION_PLANNER: 32,
  FOUNDATION_BUILDER: 33,
  FOUNDATION_WORKBENCH: 34,
  FOUNDATION_GENERIC: 35,
  
  // District ground (48-63)
  DISTRICT_PLANNER: 48,
  DISTRICT_BUILDER: 49,
  DISTRICT_WORKBENCH: 50,
  
  // Decorations (64-79)
  TREE_SMALL: 64,
  TREE_LARGE: 65,
  BUSH: 66,
  FOUNTAIN: 67,
  LAMP_POST: 68,
  FLAGPOLE: 69,
  
  // Status indicators (80-95)
  MARKER_TASK: 80,
  MARKER_QUEST: 81,
  MARKER_ALERT: 82,
  MARKER_ERROR: 83,
  MARKER_SUCCESS: 84,
} as const;

export type KingdomTileId = typeof KINGDOM_TILES[keyof typeof KINGDOM_TILES];

/** Tile color palette for procedural rendering */
export const KINGDOM_TILE_COLORS: Record<number, number> = {
  // Base terrain
  [KINGDOM_TILES.VOID]: 0x0d0f1a,
  [KINGDOM_TILES.GRASS]: 0x2d5a27,
  [KINGDOM_TILES.STONE]: 0x6b7280,
  [KINGDOM_TILES.WATER]: 0x1e40af,
  [KINGDOM_TILES.SAND]: 0xd4a76a,
  [KINGDOM_TILES.DIRT]: 0x8b5a2b,
  
  // Roads
  [KINGDOM_TILES.ROAD_STONE]: 0x4b5563,
  [KINGDOM_TILES.ROAD_BRICK]: 0x92400e,
  [KINGDOM_TILES.ROAD_CROSSROADS]: 0x374151,
  [KINGDOM_TILES.ROAD_CORNER_NE]: 0x4b5563,
  [KINGDOM_TILES.ROAD_CORNER_NW]: 0x4b5563,
  [KINGDOM_TILES.ROAD_CORNER_SE]: 0x4b5563,
  [KINGDOM_TILES.ROAD_CORNER_SW]: 0x4b5563,
  [KINGDOM_TILES.ROAD_T_NORTH]: 0x4b5563,
  [KINGDOM_TILES.ROAD_T_SOUTH]: 0x4b5563,
  [KINGDOM_TILES.ROAD_T_EAST]: 0x4b5563,
  [KINGDOM_TILES.ROAD_T_WEST]: 0x4b5563,
  
  // Foundations
  [KINGDOM_TILES.FOUNDATION_PLANNER]: 0x4c1d95,
  [KINGDOM_TILES.FOUNDATION_BUILDER]: 0x78350f,
  [KINGDOM_TILES.FOUNDATION_WORKBENCH]: 0x7f1d1d,
  [KINGDOM_TILES.FOUNDATION_GENERIC]: 0x374151,
  
  // Districts
  [KINGDOM_TILES.DISTRICT_PLANNER]: 0x1e1b4b,
  [KINGDOM_TILES.DISTRICT_BUILDER]: 0x451a03,
  [KINGDOM_TILES.DISTRICT_WORKBENCH]: 0x450a0a,
  
  // Decorations
  [KINGDOM_TILES.TREE_SMALL]: 0x166534,
  [KINGDOM_TILES.TREE_LARGE]: 0x14532d,
  [KINGDOM_TILES.BUSH]: 0x22c55e,
  [KINGDOM_TILES.FOUNTAIN]: 0x0ea5e9,
  [KINGDOM_TILES.LAMP_POST]: 0xfbbf24,
  [KINGDOM_TILES.FLAGPOLE]: 0x9ca3af,
  
  // Markers
  [KINGDOM_TILES.MARKER_TASK]: 0x3b82f6,
  [KINGDOM_TILES.MARKER_QUEST]: 0xf59e0b,
  [KINGDOM_TILES.MARKER_ALERT]: 0xf97316,
  [KINGDOM_TILES.MARKER_ERROR]: 0xef4444,
  [KINGDOM_TILES.MARKER_SUCCESS]: 0x22c55e,
};

// ============================================================
// DOMAIN TYPES
// ============================================================

export type AgentDomain = 'planner' | 'builder' | 'workbench' | 'neutral';

export const DOMAIN_COLORS: Record<AgentDomain, { primary: number; accent: number; glow: number }> = {
  planner: {
    primary: 0x7c3aed,   // Purple
    accent: 0xa78bfa,
    glow: 0x8b5cf6,
  },
  builder: {
    primary: 0xf59e0b,   // Amber
    accent: 0xfbbf24,
    glow: 0xf59e0b,
  },
  workbench: {
    primary: 0xef4444,   // Red
    accent: 0xf87171,
    glow: 0xef4444,
  },
  neutral: {
    primary: 0x6b7280,
    accent: 0x9ca3af,
    glow: 0x6b7280,
  },
};

// ============================================================
// LANDMARK TYPES
// ============================================================

export type HealthState = 'healthy' | 'degraded' | 'critical' | 'offline';
export type ActivityState = 'idle' | 'active' | 'busy' | 'processing';

export const HEALTH_COLORS: Record<HealthState, number> = {
  healthy: 0x22c55e,
  degraded: 0xf59e0b,
  critical: 0xef4444,
  offline: 0x6b7280,
};

export const ACTIVITY_COLORS: Record<ActivityState, number> = {
  idle: 0x6b7280,
  active: 0x22c55e,
  busy: 0xf59e0b,
  processing: 0x3b82f6,
};

export interface KingdomLandmark {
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
  icon: string;         // Emoji or icon identifier
  buildingColor: number;
  roofColor: number;
  
  // Operational state
  health: HealthState;
  activity: ActivityState;
  activeTaskCount: number;
  errorCount: number;
  
  // Metadata
  agents: string[];     // Agent IDs working here
  connections: string[]; // Connected landmark IDs
}

// ============================================================
// MAP TYPES
// ============================================================

export interface KingdomTileLayer {
  name: string;
  type: 'terrain' | 'roads' | 'districts' | 'decorations' | 'markers';
  data: number[];      // 1D array of tile IDs
  width: number;
  height: number;
}

export interface KingdomRoad {
  id: string;
  name: string;
  path: Array<{ x: number; y: number }>;  // Tile coordinates
  width: number;        // Road width in tiles
  style: 'stone' | 'brick';
}

export interface KingdomDistrict {
  id: string;
  name: string;
  domain: AgentDomain;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface KingdomMap {
  name: string;
  width: number;        // In tiles
  height: number;       // In tiles
  tileSize: number;     // Pixels per tile
  
  layers: KingdomTileLayer[];
  landmarks: KingdomLandmark[];
  roads: KingdomRoad[];
  districts: KingdomDistrict[];
}

// ============================================================
// INTERACTION TYPES
// ============================================================

export interface LandmarkInteraction {
  landmarkId: string | null;
  hoveredLandmark: KingdomLandmark | null;
  selectedLandmark: KingdomLandmark | null;
  screenPosition: { x: number; y: number } | null;
}

export interface MapViewState {
  centerX: number;
  centerY: number;
  zoom: number;
}

// ============================================================
// CONFIG
// ============================================================

export const KINGDOM_MAP_CONFIG = {
  // Map dimensions
  width: 64,            // tiles
  height: 48,           // tiles
  tileSize: 32,         // pixels
  
  // Camera config
  minZoom: 0.5,
  maxZoom: 2.0,
  defaultZoom: 1.0,
  
  // Colors
  backgroundColor: 0x0d0f1a,
  gridColor: 0x1e293b,
  gridAlpha: 0.3,
  
  // Animation
  pulseSpeed: 2.0,
  glowIntensity: 0.6,
};
