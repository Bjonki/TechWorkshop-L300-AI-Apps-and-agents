/**
 * World Layer Constants
 * 
 * Configuration values for the PixiJS Agent Kingdom World.
 * Part of Phase 4 (World Visualization).
 */

/** World dimensions in pixels */
export const WORLD_WIDTH = 3200;
export const WORLD_HEIGHT = 1800;

/** Tile size for tilemap grid */
export const TILE_SIZE = 32;

/** Colors for each zone/building type */
export const ZONE_COLORS: Record<string, number> = {
  'castle': 0x7c3aed,      // Purple - Leadership
  'forge': 0xf59e0b,       // Amber - Creation
  'library': 0x3b82f6,     // Blue - Knowledge
  'war-room': 0xef4444,    // Red - Operations
  'watchtower': 0x22c55e,  // Green - Monitoring
  'marketplace': 0xd4a853, // Gold - Exchange
};

/** Colors for agent status indicators */
export const STATUS_COLORS: Record<string, number> = {
  'active': 0x22c55e,   // Green
  'idle': 0x6b7280,     // Gray
  'busy': 0xf59e0b,     // Amber
  'offline': 0x374151,  // Dark gray
};

/** Default positions for zone buildings */
export const ZONE_POSITIONS: Record<string, { x: number; y: number }> = {
  'castle': { x: 1600, y: 400 },
  'forge': { x: 2400, y: 600 },
  'library': { x: 800, y: 600 },
  'war-room': { x: 2000, y: 800 },
  'watchtower': { x: 400, y: 400 },
  'marketplace': { x: 1200, y: 800 },
};

/** Camera configuration */
export const CAMERA_CONFIG = {
  minZoom: 0.3,
  maxZoom: 2.0,
  defaultZoom: 1.0,
  initialCenterX: WORLD_WIDTH / 2,
  initialCenterY: WORLD_HEIGHT / 2,
};

/** Layer z-indices */
export const LAYER_ORDER = {
  background: 0,
  terrain: 1,
  buildings: 2,
  entities: 3,
  effects: 4,
  ui: 5,
};

/** Background colors */
export const WORLD_COLORS = {
  sky: 0x1a1a2e,
  skyGradientTop: 0x0d0f1a,
  skyGradientBottom: 0x1a1a2e,
  ground: 0x2d3748,
  groundTop: 0x4a5568,
};
