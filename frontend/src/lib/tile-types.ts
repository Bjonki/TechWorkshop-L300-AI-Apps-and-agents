/**
 * Tile System Type Definitions
 * 
 * Core types for the tile-based world system.
 * Designed to be compatible with Tiled JSON exports.
 * 
 * Part of Phase 4.1 (Tile World Foundation).
 */

// ============================================================
// TILE TYPES
// ============================================================

/** Unique identifier for a tile type */
export type TileId = number;

/** Special tile IDs */
export const TILE_EMPTY = 0;
export const TILE_AIR = 0;

/** Base tile categories */
export type TileCategory = 
  | 'air'           // Empty/transparent
  | 'terrain'       // Ground, dirt, rock
  | 'surface'       // Grass, path, platform top
  | 'structure'     // Building blocks
  | 'decoration'    // Non-solid decorative
  | 'interactive';  // Doors, levers, etc.

/** Physical properties of a tile */
export interface TilePhysics {
  solid: boolean;
  platform: boolean;  // One-way platform (jump through from below)
  climbable: boolean;
}

/** Visual properties of a tile */
export interface TileVisual {
  spriteX: number;     // X position in tileset (tile units)
  spriteY: number;     // Y position in tileset (tile units)
  animated?: boolean;
  frameCount?: number;
  frameDelay?: number;
}

/** Complete tile definition */
export interface TileDefinition {
  id: TileId;
  name: string;
  category: TileCategory;
  color: number;          // Fallback color for procedural rendering
  physics: TilePhysics;
  visual?: TileVisual;    // Optional - not needed for procedural mode
}

// ============================================================
// LAYER TYPES
// ============================================================

/** Layer render order */
export type LayerType = 
  | 'background'    // Sky, distant mountains
  | 'back-terrain'  // Back wall, caves
  | 'terrain'       // Main ground layer
  | 'structures'    // Buildings, platforms
  | 'entities'      // Agents, NPCs
  | 'effects'       // Particles, glow
  | 'foreground'    // Foreground decoration
  | 'ui';           // Overlays, highlights

/** A single tile layer (2D grid of tile IDs) */
export interface TileLayer {
  name: string;
  type: LayerType;
  width: number;           // In tiles
  height: number;          // In tiles
  data: TileId[];          // Row-major flat array
  visible: boolean;
  opacity: number;         // 0-1
  offsetX?: number;        // Pixel offset
  offsetY?: number;
}

/** Object placed in an object layer */
export interface MapObject {
  id: string;
  name: string;
  type: string;            // 'landmark', 'spawn', 'trigger', etc.
  x: number;               // Pixel position
  y: number;
  width: number;
  height: number;
  rotation?: number;
  properties?: Record<string, unknown>;
}

/** Object layer for non-tile entities */
export interface ObjectLayer {
  name: string;
  type: 'objects';
  objects: MapObject[];
  visible: boolean;
}

// ============================================================
// WORLD MAP TYPES
// ============================================================

/** Reference to an external tileset */
export interface TilesetReference {
  name: string;
  firstGid: number;        // First global tile ID
  source?: string;         // Path to tileset image
  tileWidth: number;
  tileHeight: number;
  imageWidth?: number;
  imageHeight?: number;
  tileDefinitions: TileDefinition[];
}

/** Complete world map definition */
export interface WorldMap {
  name: string;
  version: string;
  
  // Dimensions
  width: number;           // In tiles
  height: number;          // In tiles
  tileWidth: number;       // Pixels per tile
  tileHeight: number;      // Pixels per tile
  
  // Layers
  tileLayers: TileLayer[];
  objectLayers: ObjectLayer[];
  
  // Tilesets
  tilesets: TilesetReference[];
  
  // Metadata
  properties?: Record<string, unknown>;
  backgroundColor?: number;
}

// ============================================================
// LANDMARK / STRUCTURE TYPES
// ============================================================

/** Domain a landmark belongs to */
export type LandmarkDomain = 
  | 'planner'       // Strategic planning, orchestration
  | 'builder'       // Creation, assembly, smithing
  | 'workbench'     // Testing, debugging, iteration
  | 'library'       // Knowledge, research, memory
  | 'watchtower'    // Monitoring, observation
  | 'marketplace';  // Exchange, communication

/** A landmark structure in the world */
export interface Landmark {
  id: string;
  name: string;
  domain: LandmarkDomain;
  
  // Position (in tiles)
  tileX: number;
  tileY: number;
  
  // Size (in tiles)
  tileWidth: number;
  tileHeight: number;
  
  // Visual style
  style: 'castle' | 'tower' | 'workshop' | 'library' | 'market' | 'forge';
  primaryColor: number;
  accentColor: number;
  
  // Interior layout hooks (for future room system)
  floors?: number;
  rooms?: RoomDefinition[];
  
  // Interaction points
  entrances?: AccessPoint[];
  
  // Metadata
  description?: string;
  properties?: Record<string, unknown>;
}

/** Room within a landmark (future use) */
export interface RoomDefinition {
  id: string;
  name: string;
  floor: number;
  localX: number;    // Relative to landmark
  localY: number;
  width: number;
  height: number;
  purpose?: string;
}

/** Access/entry point for a structure */
export interface AccessPoint {
  id: string;
  name: string;
  tileX: number;     // Relative to landmark
  tileY: number;
  direction: 'left' | 'right' | 'up' | 'down';
}

// ============================================================
// WORLD COORDINATES
// ============================================================

/** Position in tile coordinates */
export interface TilePosition {
  tileX: number;
  tileY: number;
}

/** Position in pixel coordinates */
export interface PixelPosition {
  x: number;
  y: number;
}

/** Convert tile position to pixel position */
export function tileToPixel(pos: TilePosition, tileSize: number): PixelPosition {
  return {
    x: pos.tileX * tileSize,
    y: pos.tileY * tileSize,
  };
}

/** Convert pixel position to tile position */
export function pixelToTile(pos: PixelPosition, tileSize: number): TilePosition {
  return {
    tileX: Math.floor(pos.x / tileSize),
    tileY: Math.floor(pos.y / tileSize),
  };
}

/** Get array index for tile coordinates in row-major layout */
export function getTileIndex(x: number, y: number, width: number): number {
  return y * width + x;
}

/** Get tile coordinates from array index */
export function getTileCoords(index: number, width: number): TilePosition {
  return {
    tileX: index % width,
    tileY: Math.floor(index / width),
  };
}

// ============================================================
// ASSET PIPELINE TYPES
// ============================================================

/** Asset loading state */
export type AssetLoadState = 'pending' | 'loading' | 'loaded' | 'error';

/** Tileset asset configuration */
export interface TilesetAsset {
  name: string;
  path: string;
  tileWidth: number;
  tileHeight: number;
  margin?: number;
  spacing?: number;
  loadState: AssetLoadState;
}

/** Sprite sheet asset configuration */
export interface SpriteSheetAsset {
  name: string;
  path: string;
  frameWidth: number;
  frameHeight: number;
  animations?: Record<string, number[]>;
  loadState: AssetLoadState;
}

/** Asset manifest for world resources */
export interface WorldAssetManifest {
  tilesets: TilesetAsset[];
  spriteSheets: SpriteSheetAsset[];
  sounds?: string[];
  fonts?: string[];
}
