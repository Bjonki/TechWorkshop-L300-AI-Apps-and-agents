/**
 * Sprite Sheet Types
 * 
 * Type definitions for Aseprite-exported sprite sheets and animation data.
 * These types match the JSON output format from Aseprite's "Export Sprite Sheet" feature.
 */

// ============================================================
// ASEPRITE JSON FORMAT TYPES
// ============================================================

/**
 * Aseprite sprite sheet JSON format
 */
export interface AsepriteSpritesheetData {
  frames: AsepriteFrameMap | AsepriteFrame[];
  meta: AsepriteMeta;
}

/**
 * Frame map format (when "Array" is unchecked in Aseprite export)
 */
export interface AsepriteFrameMap {
  [frameName: string]: AsepriteFrameData;
}

/**
 * Individual frame in the sprite sheet
 */
export interface AsepriteFrame {
  filename: string;
  frame: AsepriteRect;
  rotated: boolean;
  trimmed: boolean;
  spriteSourceSize: AsepriteRect;
  sourceSize: AsepriteSize;
  duration: number;
}

/**
 * Frame data (used in map format)
 */
export interface AsepriteFrameData {
  frame: AsepriteRect;
  rotated: boolean;
  trimmed: boolean;
  spriteSourceSize: AsepriteRect;
  sourceSize: AsepriteSize;
  duration: number;
}

/**
 * Rectangle bounds
 */
export interface AsepriteRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Size dimensions
 */
export interface AsepriteSize {
  w: number;
  h: number;
}

/**
 * Sprite sheet metadata
 */
export interface AsepriteMeta {
  app: string;
  version: string;
  image: string;
  format: 'RGBA8888' | 'I8' | string;
  size: AsepriteSize;
  scale: string;
  frameTags?: AsepriteFrameTag[];
  layers?: AsepriteLayer[];
  slices?: AsepriteSlice[];
}

/**
 * Animation tag (named animation sequences)
 */
export interface AsepriteFrameTag {
  name: string;
  from: number;
  to: number;
  direction: 'forward' | 'reverse' | 'pingpong';
  color?: string;
}

/**
 * Layer information
 */
export interface AsepriteLayer {
  name: string;
  opacity: number;
  blendMode: string;
}

/**
 * Slice data (named regions)
 */
export interface AsepriteSlice {
  name: string;
  color: string;
  keys: AsepriteSliceKey[];
}

/**
 * Slice key frame
 */
export interface AsepriteSliceKey {
  frame: number;
  bounds: AsepriteRect;
  center?: AsepriteRect; // 9-slice center
  pivot?: { x: number; y: number };
}

// ============================================================
// INTERNAL SPRITE SHEET TYPES
// ============================================================

/**
 * Processed animation data for runtime use
 */
export interface SpriteAnimation {
  /** Animation name (e.g., "idle", "walk", "thinking") */
  name: string;
  
  /** Frame indices in the sprite sheet */
  frames: number[];
  
  /** Duration per frame in milliseconds */
  frameDurations: number[];
  
  /** Playback direction */
  direction: 'forward' | 'reverse' | 'pingpong';
  
  /** Whether animation loops */
  loop: boolean;
}

/**
 * Processed sprite sheet ready for rendering
 */
export interface ProcessedSpriteSheet {
  /** Path to the sprite sheet image */
  imagePath: string;
  
  /** Frame rectangles in order */
  frames: SpriteFrame[];
  
  /** Named animations */
  animations: Map<string, SpriteAnimation>;
  
  /** Sheet dimensions */
  width: number;
  height: number;
  
  /** Individual sprite dimensions */
  spriteWidth: number;
  spriteHeight: number;
}

/**
 * Individual frame data
 */
export interface SpriteFrame {
  /** Frame index */
  index: number;
  
  /** Source rectangle in the sprite sheet */
  source: AsepriteRect;
  
  /** Display offset (for trimmed sprites) */
  offset: { x: number; y: number };
  
  /** Original sprite size */
  originalSize: AsepriteSize;
  
  /** Frame duration in ms */
  duration: number;
}

// ============================================================
// AGENT-SPECIFIC SPRITE TYPES
// ============================================================

/**
 * Standard agent animation states
 */
export type AgentAnimationState = 
  | 'idle'
  | 'idle-blink'
  | 'thinking'
  | 'speaking'
  | 'working'
  | 'celebrating'
  | 'error'
  | 'offline';

/**
 * Direction facing (for 4-directional sprites)
 */
export type SpriteDirection = 'down' | 'up' | 'left' | 'right';

/**
 * Agent sprite configuration
 */
export interface AgentSpriteConfig {
  /** Agent ID (kebab-case) */
  agentId: string;
  
  /** Path to sprite sheet */
  sheetPath: string;
  
  /** Path to portrait sprite */
  portraitPath?: string;
  
  /** Sprite dimensions */
  spriteWidth: 32 | 64;
  spriteHeight: 48 | 64;
  
  /** Available animations */
  animations: AgentAnimationState[];
  
  /** Whether sprite has directional variants */
  hasDirections: boolean;
  
  /** Anchor point for positioning */
  anchor: { x: number; y: number };
}

// ============================================================
// TILE SPRITE TYPES
// ============================================================

/**
 * Tile types in the tileset
 */
export type TileType = 
  | 'ground'
  | 'grass'
  | 'stone'
  | 'water'
  | 'path'
  | 'wall'
  | 'decoration';

/**
 * Tileset configuration
 */
export interface TilesetConfig {
  /** Tileset name */
  name: string;
  
  /** Path to tileset image */
  imagePath: string;
  
  /** Tile size (always 32x32) */
  tileSize: 32;
  
  /** Number of columns in the tileset */
  columns: number;
  
  /** Number of rows in the tileset */
  rows: number;
  
  /** Tile definitions */
  tiles: TileDefinition[];
}

/**
 * Individual tile definition
 */
export interface TileDefinition {
  /** Tile ID (index in tileset) */
  id: number;
  
  /** Tile type for collision/logic */
  type: TileType;
  
  /** Whether tile is walkable */
  walkable: boolean;
  
  /** Optional animation frames (for animated tiles) */
  animation?: {
    frames: number[];
    duration: number;
  };
}

// ============================================================
// UI SPRITE TYPES
// ============================================================

/**
 * 9-slice configuration for scalable UI
 */
export interface NineSliceConfig {
  /** Path to sprite image */
  imagePath: string;
  
  /** Left border width */
  left: number;
  
  /** Right border width */
  right: number;
  
  /** Top border height */
  top: number;
  
  /** Bottom border height */
  bottom: number;
}

/**
 * UI element sprite configuration
 */
export interface UISpriteConfig {
  /** Element name */
  name: string;
  
  /** Path to sprite image */
  imagePath: string;
  
  /** Whether to use 9-slice scaling */
  nineSlice?: NineSliceConfig;
  
  /** Optional states (normal, hover, pressed) */
  states?: {
    normal: AsepriteRect;
    hover?: AsepriteRect;
    pressed?: AsepriteRect;
    disabled?: AsepriteRect;
  };
}
