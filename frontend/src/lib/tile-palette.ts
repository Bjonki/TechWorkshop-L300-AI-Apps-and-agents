/**
 * Tile Palette - Tile Definitions
 * 
 * Defines all available tile types with their properties.
 * In procedural mode, uses colors. In asset mode, uses sprite coordinates.
 * 
 * Part of Phase 4.1 (Tile World Foundation).
 */

import { TileDefinition, TileId, TILE_EMPTY } from './tile-types';

// ============================================================
// TILE IDS - Constants for referencing tiles
// ============================================================

export const TILES = {
  // Air / Empty
  AIR: 0,
  
  // Sky variants
  SKY_LIGHT: 1,
  SKY_MID: 2,
  SKY_DARK: 3,
  
  // Terrain - Earth
  DIRT: 10,
  DIRT_GRASS: 11,
  GRASS_TOP: 12,
  
  // Terrain - Stone
  STONE: 20,
  STONE_DARK: 21,
  STONE_MOSSY: 22,
  STONE_BRICK: 23,
  
  // Terrain - Platform
  PLATFORM_WOOD: 30,
  PLATFORM_STONE: 31,
  PLATFORM_METAL: 32,
  
  // Structure - Foundation
  FOUNDATION_STONE: 40,
  FOUNDATION_BRICK: 41,
  
  // Structure - Walls
  WALL_STONE: 50,
  WALL_BRICK: 51,
  WALL_WOOD: 52,
  WALL_METAL: 53,
  
  // Structure - Floors
  FLOOR_WOOD: 60,
  FLOOR_STONE: 61,
  FLOOR_CARPET: 62,
  
  // Structure - Roof
  ROOF_TILE: 70,
  ROOF_SHINGLE: 71,
  ROOF_METAL: 72,
  
  // Decoration - Interior
  WINDOW: 80,
  DOOR: 81,
  BANNER: 82,
  TORCH: 83,
  
  // Decoration - Exterior
  GRASS_TUFT: 90,
  FLOWER: 91,
  BUSH: 92,
  TREE_TRUNK: 93,
  TREE_LEAVES: 94,
  
  // Special - Domain markers
  MARKER_PLANNER: 100,
  MARKER_BUILDER: 101,
  MARKER_WORKBENCH: 102,
  MARKER_LIBRARY: 103,
  MARKER_WATCHTOWER: 104,
  MARKER_MARKETPLACE: 105,
} as const;

// ============================================================
// TILE DEFINITIONS
// ============================================================

const NO_PHYSICS = { solid: false, platform: false, climbable: false };
const SOLID = { solid: true, platform: false, climbable: false };
const PLATFORM = { solid: false, platform: true, climbable: false };
const CLIMBABLE = { solid: false, platform: false, climbable: true };

export const TILE_DEFINITIONS: Record<TileId, TileDefinition> = {
  // === AIR ===
  [TILES.AIR]: {
    id: TILES.AIR,
    name: 'Air',
    category: 'air',
    color: 0x000000,
    physics: NO_PHYSICS,
  },
  
  // === SKY ===
  [TILES.SKY_LIGHT]: {
    id: TILES.SKY_LIGHT,
    name: 'Sky Light',
    category: 'air',
    color: 0x1e3a5f,
    physics: NO_PHYSICS,
  },
  [TILES.SKY_MID]: {
    id: TILES.SKY_MID,
    name: 'Sky Mid',
    category: 'air',
    color: 0x152238,
    physics: NO_PHYSICS,
  },
  [TILES.SKY_DARK]: {
    id: TILES.SKY_DARK,
    name: 'Sky Dark',
    category: 'air',
    color: 0x0d1520,
    physics: NO_PHYSICS,
  },
  
  // === DIRT ===
  [TILES.DIRT]: {
    id: TILES.DIRT,
    name: 'Dirt',
    category: 'terrain',
    color: 0x5c4033,
    physics: SOLID,
  },
  [TILES.DIRT_GRASS]: {
    id: TILES.DIRT_GRASS,
    name: 'Dirt with Grass',
    category: 'terrain',
    color: 0x4a6741,
    physics: SOLID,
  },
  [TILES.GRASS_TOP]: {
    id: TILES.GRASS_TOP,
    name: 'Grass Top',
    category: 'surface',
    color: 0x228b22,
    physics: SOLID,
  },
  
  // === STONE ===
  [TILES.STONE]: {
    id: TILES.STONE,
    name: 'Stone',
    category: 'terrain',
    color: 0x696969,
    physics: SOLID,
  },
  [TILES.STONE_DARK]: {
    id: TILES.STONE_DARK,
    name: 'Dark Stone',
    category: 'terrain',
    color: 0x4a4a4a,
    physics: SOLID,
  },
  [TILES.STONE_MOSSY]: {
    id: TILES.STONE_MOSSY,
    name: 'Mossy Stone',
    category: 'terrain',
    color: 0x4a5d4a,
    physics: SOLID,
  },
  [TILES.STONE_BRICK]: {
    id: TILES.STONE_BRICK,
    name: 'Stone Brick',
    category: 'structure',
    color: 0x808080,
    physics: SOLID,
  },
  
  // === PLATFORMS ===
  [TILES.PLATFORM_WOOD]: {
    id: TILES.PLATFORM_WOOD,
    name: 'Wood Platform',
    category: 'structure',
    color: 0x8b4513,
    physics: PLATFORM,
  },
  [TILES.PLATFORM_STONE]: {
    id: TILES.PLATFORM_STONE,
    name: 'Stone Platform',
    category: 'structure',
    color: 0x708090,
    physics: PLATFORM,
  },
  [TILES.PLATFORM_METAL]: {
    id: TILES.PLATFORM_METAL,
    name: 'Metal Platform',
    category: 'structure',
    color: 0x71797e,
    physics: PLATFORM,
  },
  
  // === FOUNDATION ===
  [TILES.FOUNDATION_STONE]: {
    id: TILES.FOUNDATION_STONE,
    name: 'Stone Foundation',
    category: 'structure',
    color: 0x505050,
    physics: SOLID,
  },
  [TILES.FOUNDATION_BRICK]: {
    id: TILES.FOUNDATION_BRICK,
    name: 'Brick Foundation',
    category: 'structure',
    color: 0x8b4513,
    physics: SOLID,
  },
  
  // === WALLS ===
  [TILES.WALL_STONE]: {
    id: TILES.WALL_STONE,
    name: 'Stone Wall',
    category: 'structure',
    color: 0x606060,
    physics: SOLID,
  },
  [TILES.WALL_BRICK]: {
    id: TILES.WALL_BRICK,
    name: 'Brick Wall',
    category: 'structure',
    color: 0xa0522d,
    physics: SOLID,
  },
  [TILES.WALL_WOOD]: {
    id: TILES.WALL_WOOD,
    name: 'Wood Wall',
    category: 'structure',
    color: 0x8b7355,
    physics: SOLID,
  },
  [TILES.WALL_METAL]: {
    id: TILES.WALL_METAL,
    name: 'Metal Wall',
    category: 'structure',
    color: 0x5a5a6e,
    physics: SOLID,
  },
  
  // === FLOORS ===
  [TILES.FLOOR_WOOD]: {
    id: TILES.FLOOR_WOOD,
    name: 'Wood Floor',
    category: 'structure',
    color: 0xdeb887,
    physics: PLATFORM,
  },
  [TILES.FLOOR_STONE]: {
    id: TILES.FLOOR_STONE,
    name: 'Stone Floor',
    category: 'structure',
    color: 0x778899,
    physics: PLATFORM,
  },
  [TILES.FLOOR_CARPET]: {
    id: TILES.FLOOR_CARPET,
    name: 'Carpet',
    category: 'decoration',
    color: 0x8b0000,
    physics: NO_PHYSICS,
  },
  
  // === ROOF ===
  [TILES.ROOF_TILE]: {
    id: TILES.ROOF_TILE,
    name: 'Roof Tile',
    category: 'structure',
    color: 0x8b0000,
    physics: SOLID,
  },
  [TILES.ROOF_SHINGLE]: {
    id: TILES.ROOF_SHINGLE,
    name: 'Roof Shingle',
    category: 'structure',
    color: 0x654321,
    physics: SOLID,
  },
  [TILES.ROOF_METAL]: {
    id: TILES.ROOF_METAL,
    name: 'Metal Roof',
    category: 'structure',
    color: 0x4a5568,
    physics: SOLID,
  },
  
  // === DECORATION INTERIOR ===
  [TILES.WINDOW]: {
    id: TILES.WINDOW,
    name: 'Window',
    category: 'decoration',
    color: 0x87ceeb,
    physics: NO_PHYSICS,
  },
  [TILES.DOOR]: {
    id: TILES.DOOR,
    name: 'Door',
    category: 'interactive',
    color: 0x654321,
    physics: NO_PHYSICS,
  },
  [TILES.BANNER]: {
    id: TILES.BANNER,
    name: 'Banner',
    category: 'decoration',
    color: 0x8b0000,
    physics: NO_PHYSICS,
  },
  [TILES.TORCH]: {
    id: TILES.TORCH,
    name: 'Torch',
    category: 'decoration',
    color: 0xffa500,
    physics: NO_PHYSICS,
  },
  
  // === DECORATION EXTERIOR ===
  [TILES.GRASS_TUFT]: {
    id: TILES.GRASS_TUFT,
    name: 'Grass Tuft',
    category: 'decoration',
    color: 0x32cd32,
    physics: NO_PHYSICS,
  },
  [TILES.FLOWER]: {
    id: TILES.FLOWER,
    name: 'Flower',
    category: 'decoration',
    color: 0xff69b4,
    physics: NO_PHYSICS,
  },
  [TILES.BUSH]: {
    id: TILES.BUSH,
    name: 'Bush',
    category: 'decoration',
    color: 0x228b22,
    physics: NO_PHYSICS,
  },
  [TILES.TREE_TRUNK]: {
    id: TILES.TREE_TRUNK,
    name: 'Tree Trunk',
    category: 'decoration',
    color: 0x8b4513,
    physics: NO_PHYSICS,
  },
  [TILES.TREE_LEAVES]: {
    id: TILES.TREE_LEAVES,
    name: 'Tree Leaves',
    category: 'decoration',
    color: 0x228b22,
    physics: NO_PHYSICS,
  },
  
  // === DOMAIN MARKERS ===
  [TILES.MARKER_PLANNER]: {
    id: TILES.MARKER_PLANNER,
    name: 'Planner Marker',
    category: 'interactive',
    color: 0x7c3aed,  // Purple
    physics: NO_PHYSICS,
  },
  [TILES.MARKER_BUILDER]: {
    id: TILES.MARKER_BUILDER,
    name: 'Builder Marker',
    category: 'interactive',
    color: 0xf59e0b,  // Amber
    physics: NO_PHYSICS,
  },
  [TILES.MARKER_WORKBENCH]: {
    id: TILES.MARKER_WORKBENCH,
    name: 'Workbench Marker',
    category: 'interactive',
    color: 0xef4444,  // Red
    physics: NO_PHYSICS,
  },
  [TILES.MARKER_LIBRARY]: {
    id: TILES.MARKER_LIBRARY,
    name: 'Library Marker',
    category: 'interactive',
    color: 0x3b82f6,  // Blue
    physics: NO_PHYSICS,
  },
  [TILES.MARKER_WATCHTOWER]: {
    id: TILES.MARKER_WATCHTOWER,
    name: 'Watchtower Marker',
    category: 'interactive',
    color: 0x22c55e,  // Green
    physics: NO_PHYSICS,
  },
  [TILES.MARKER_MARKETPLACE]: {
    id: TILES.MARKER_MARKETPLACE,
    name: 'Marketplace Marker',
    category: 'interactive',
    color: 0xd4a853,  // Gold
    physics: NO_PHYSICS,
  },
};

/**
 * Get a tile definition by ID
 */
export function getTileDefinition(id: TileId): TileDefinition | undefined {
  return TILE_DEFINITIONS[id];
}

/**
 * Get tile color for procedural rendering
 */
export function getTileColor(id: TileId): number {
  const def = TILE_DEFINITIONS[id];
  return def?.color ?? 0xff00ff; // Magenta for missing tiles
}

/**
 * Check if a tile is solid (blocks movement)
 */
export function isTileSolid(id: TileId): boolean {
  const def = TILE_DEFINITIONS[id];
  return def?.physics.solid ?? false;
}

/**
 * Get all tiles by category
 */
export function getTilesByCategory(category: string): TileDefinition[] {
  return Object.values(TILE_DEFINITIONS).filter(t => t.category === category);
}
