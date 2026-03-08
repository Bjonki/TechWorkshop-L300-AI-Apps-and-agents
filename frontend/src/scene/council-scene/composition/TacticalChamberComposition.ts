/**
 * Tactical Chamber Composition
 * 
 * Defines the layered structure for the SNES/Chrono-style tactical council chamber.
 * This composition creates a spatially enclosed battle-scene aesthetic with clear
 * depth planes and proper grounding for agent sprites.
 * 
 * ## Layer Hierarchy (back to front)
 * 
 * 1. **Background Wall** - Stone wall with torches/banners
 * 2. **Architecture Depth** - Pillars, arches, shadows
 * 3. **Floor Plane** - Tactical tile grid with platform
 * 4. **Entity Plane** - Agents and interactive objects
 * 5. **Effects Layer** - Particles, glows, overlays
 * 6. **Foreground** - Frame elements, HUD anchors
 * 
 * ## Design Philosophy
 * 
 * Inspired by classic SNES tactical RPGs:
 * - Chrono Trigger senate/trial scenes
 * - Final Fantasy VI war room
 * - Tactics Ogre council chambers
 * 
 * Uses placeholder graphics that can be replaced with pixel art assets.
 */

import { Container } from 'pixi.js';
import { TACTICAL_COLORS } from '../../shared';

// ============================================================
// CONFIGURATION
// ============================================================

/**
 * Chamber dimensions and layout constants
 */
export const CHAMBER_CONFIG = {
  // Base dimensions (design at 1x, scale up)
  width: 640,
  height: 480,
  
  // Perspective and depth
  horizonY: 120,        // Where walls meet floor
  floorTop: 200,        // Top of the floor plane
  floorBottom: 420,     // Bottom visible floor
  
  // Platform placement
  platformCenterX: 320,
  platformCenterY: 340,
  platformWidth: 400,
  platformDepth: 100,
  
  // Architecture
  pillarCount: 4,
  pillarWidth: 48,
  archHeight: 160,
  
  // Tile grid
  tileSize: 32,
  
  // Seat positions (relative to platform center)
  seatPositions: {
    left: { x: -120, y: 8, z: 0 },
    center: { x: 0, y: -16, z: 0.5 },
    right: { x: 120, y: 8, z: 0 },
  },
} as const;

/**
 * Color palette for the tactical chamber
 * Extended SNES-style palette with rich darks and accent highlights
 */
export const CHAMBER_PALETTE = {
  // Walls
  wallDark: 0x1a1425,
  wallMid: 0x252035,
  wallLight: 0x352f45,
  wallAccent: 0x453f55,
  
  // Stone/Architecture
  stoneDark: 0x2a2535,
  stoneMid: 0x3d3650,
  stoneLight: 0x504868,
  stoneHighlight: 0x6b6080,
  
  // Floor tiles
  floorDark: 0x1e1a28,
  floorMid: 0x2a2438,
  floorLight: 0x363048,
  floorAccent: 0x45405a,
  
  // Platform/Throne area
  platformBase: 0x252040,
  platformTop: 0x353050,
  platformBorder: 0xd4a853,
  platformGlow: 0x8b5cf6,
  
  // Lighting
  torchGlow: 0xffa040,
  torchCore: 0xffe4a0,
  ambientGlow: 0x8b5cf6,
  goldHighlight: 0xd4a853,
  
  // Shadows
  shadowDeep: 0x0a0812,
  shadowMid: 0x120f1a,
  shadowLight: 0x1a1625,
  
  // Accents
  bannerPurple: 0x6b4090,
  bannerGold: 0xd4a040,
  metalBronze: 0x8b7040,
  metalGold: 0xc4a050,
} as const;

// ============================================================
// LAYER TYPES
// ============================================================

/**
 * Layer depth indices for z-ordering
 */
export enum ChamberLayer {
  BACKGROUND_WALL = 0,
  ARCHITECTURE_BACK = 1,
  FLOOR_SHADOW = 2,
  FLOOR_TILES = 3,
  PLATFORM_SHADOW = 4,
  PLATFORM = 5,
  ENTITY_BACK = 6,
  ENTITY_MAIN = 7,
  ENTITY_FRONT = 8,
  EFFECTS = 9,
  FOREGROUND = 10,
}

/**
 * Layer container structure
 */
export interface ChamberLayerContainers {
  backgroundWall: Container;
  architectureBack: Container;
  floorShadow: Container;
  floorTiles: Container;
  platformShadow: Container;
  platform: Container;
  entityBack: Container;
  entityMain: Container;
  entityFront: Container;
  effects: Container;
  foreground: Container;
}

// ============================================================
// COMPOSITION CLASS
// ============================================================

/**
 * Creates and manages the layered container structure for the tactical chamber
 */
export class TacticalChamberComposition {
  private root: Container;
  private layers: ChamberLayerContainers;
  
  constructor() {
    this.root = new Container();
    this.root.label = 'tactical-chamber-composition';
    // CRITICAL: Enable sortable children so zIndex values are respected
    this.root.sortableChildren = true;
    
    // Create all layer containers
    this.layers = {
      backgroundWall: this.createLayer('background-wall', ChamberLayer.BACKGROUND_WALL),
      architectureBack: this.createLayer('architecture-back', ChamberLayer.ARCHITECTURE_BACK),
      floorShadow: this.createLayer('floor-shadow', ChamberLayer.FLOOR_SHADOW),
      floorTiles: this.createLayer('floor-tiles', ChamberLayer.FLOOR_TILES),
      platformShadow: this.createLayer('platform-shadow', ChamberLayer.PLATFORM_SHADOW),
      platform: this.createLayer('platform', ChamberLayer.PLATFORM),
      entityBack: this.createLayer('entity-back', ChamberLayer.ENTITY_BACK),
      entityMain: this.createLayer('entity-main', ChamberLayer.ENTITY_MAIN),
      entityFront: this.createLayer('entity-front', ChamberLayer.ENTITY_FRONT),
      effects: this.createLayer('effects', ChamberLayer.EFFECTS),
      foreground: this.createLayer('foreground', ChamberLayer.FOREGROUND),
    };
  }
  
  private createLayer(label: string, index: number): Container {
    const container = new Container();
    container.label = label;
    container.zIndex = index;
    this.root.addChild(container);
    return container;
  }
  
  /**
   * Get the root container for adding to the scene
   */
  getRoot(): Container {
    return this.root;
  }
  
  /**
   * Get a specific layer container
   */
  getLayer(layer: keyof ChamberLayerContainers): Container {
    return this.layers[layer];
  }
  
  /**
   * Get all layer containers
   */
  getLayers(): ChamberLayerContainers {
    return this.layers;
  }
  
  /**
   * Clear all layers
   */
  clearAll(): void {
    Object.values(this.layers).forEach(layer => {
      layer.removeChildren();
    });
  }
  
  /**
   * Destroy the composition and all layers
   */
  destroy(): void {
    this.root.destroy({ children: true });
  }
}

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

/**
 * Calculate isometric-style Y offset for depth
 */
export function calculateDepthY(baseY: number, depth: number): number {
  return baseY + depth * 0.3;
}

/**
 * Calculate perspective scale for depth
 * Objects further away (lower depth) appear smaller
 */
export function calculateDepthScale(depth: number): number {
  // depth 0 = back of room (scale 0.7), depth 1 = front (scale 1.0)
  return 0.7 + depth * 0.3;
}

/**
 * Get seat position in world coordinates
 */
export function getSeatWorldPosition(position: 'left' | 'center' | 'right'): { x: number; y: number; scale: number } {
  const seat = CHAMBER_CONFIG.seatPositions[position];
  const scale = calculateDepthScale(seat.z);
  
  return {
    x: CHAMBER_CONFIG.platformCenterX + seat.x * scale,
    y: CHAMBER_CONFIG.platformCenterY + seat.y,
    scale,
  };
}

export default TacticalChamberComposition;
