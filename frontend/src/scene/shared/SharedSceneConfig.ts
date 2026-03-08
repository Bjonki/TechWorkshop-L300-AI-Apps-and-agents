/**
 * Shared Scene Infrastructure
 * 
 * Common infrastructure, configuration, and utilities shared across
 * all tactical pixel scenes (council, kingdom-world, etc.).
 * 
 * ## Architecture Goals
 * 
 * This module provides the foundational elements that allow multiple
 * scene types to:
 * - Share rendering approaches (scaling, asset handling)
 * - Share atmosphere effects
 * - Share entity definitions (agents appear in multiple contexts)
 * - Maintain visual consistency across the tactical pixel-world
 * 
 * ## Scene Evolution Path
 * 
 * Both kingdom-world and council scenes are evolving toward a unified
 * "tactical pixel-world shell" pattern:
 * 
 * ```
 * Phase 1 (Current): Separate scene implementations
 *   - KingdomSceneShell - tilemap-based world view
 *   - TacticalCouncilScene - chamber-based council view
 * 
 * Phase 2 (Alignment): Shared infrastructure
 *   - SharedSceneConfig - unified scaling/rendering rules
 *   - SharedAtmosphere - common particle/glow systems
 *   - SharedEntityTypes - agents work in both contexts
 * 
 * Phase 3 (Integration): Unified tactical shell
 *   - TacticalWorldShell - hosts any scene type
 *   - Scene zones/regions can transition seamlessly
 *   - Agents move between council and kingdom contexts
 * ```
 * 
 * @module shared-scene
 */

import { Container } from 'pixi.js';

// ============================================================
// SHARED SCALE & RENDERING CONFIGURATION
// ============================================================

/**
 * Pixel art scaling modes
 */
export type PixelScaleMode = 
  | 'integer'      // Integer scaling only (1x, 2x, 3x)
  | 'nearest'      // Nearest neighbor at any scale
  | 'mixed';       // Integer for sprites, smooth for effects

/**
 * Shared rendering configuration for pixel scenes
 */
export interface SharedRenderConfig {
  /** Base tile size in pixels */
  baseTileSize: number;
  
  /** Base sprite scale (sprites are designed at this scale) */
  baseScale: number;
  
  /** Pixel scaling mode */
  scaleMode: PixelScaleMode;
  
  /** Maximum scale factor */
  maxScale: number;
  
  /** Minimum scale factor */
  minScale: number;
  
  /** Render at device pixel ratio */
  useDevicePixelRatio: boolean;
  
  /** Anti-aliasing (generally off for pixel art) */
  antialias: boolean;
  
  /** Background color */
  backgroundColor: number;
}

/**
 * Default render config for tactical pixel scenes
 */
export const DEFAULT_RENDER_CONFIG: SharedRenderConfig = {
  baseTileSize: 32,
  baseScale: 1,
  scaleMode: 'nearest',
  maxScale: 4,
  minScale: 0.5,
  useDevicePixelRatio: true,
  antialias: false,
  backgroundColor: 0x0d0f1a,
};

/**
 * Kingdom-world specific render config
 */
export const KINGDOM_RENDER_CONFIG: SharedRenderConfig = {
  ...DEFAULT_RENDER_CONFIG,
  baseTileSize: 32,
  maxScale: 3,
  minScale: 0.25,
};

/**
 * Council-specific render config
 */
export const COUNCIL_RENDER_CONFIG: SharedRenderConfig = {
  ...DEFAULT_RENDER_CONFIG,
  baseTileSize: 64,  // Larger tiles for character details
  maxScale: 2,
  minScale: 1,
};

// ============================================================
// SHARED SCENE CONTEXT TYPES
// ============================================================

/**
 * Scene context that all tactical scenes provide
 */
export interface SharedSceneContext {
  /** Scene type identifier */
  sceneType: 'council' | 'kingdom' | 'custom';
  
  /** Current render scale */
  scale: number;
  
  /** Viewport dimensions */
  viewportWidth: number;
  viewportHeight: number;
  
  /** Is the scene ready? */
  isReady: boolean;
  
  /** Is the scene loading? */
  isLoading: boolean;
  
  /** Render config */
  renderConfig: SharedRenderConfig;
}

// ============================================================
// SHARED LAYER SYSTEM
// ============================================================

/**
 * Standard layer ordering for tactical scenes.
 * Lower numbers render first (behind higher numbers).
 */
export const STANDARD_LAYER_ORDER = {
  /** Background/sky layer */
  BACKGROUND: 0,
  /** Terrain/ground tiles */
  TERRAIN: 10,
  /** Ground decorations (grass, flowers) */
  GROUND_DECOR: 20,
  /** Structures, buildings */
  STRUCTURES: 30,
  /** Entity shadows */
  SHADOWS: 40,
  /** Entities (agents, NPCs) */
  ENTITIES: 50,
  /** Entity overlays (status icons) */
  ENTITY_OVERLAY: 60,
  /** Particles and effects */
  EFFECTS: 70,
  /** Atmosphere (glow, fog) */
  ATMOSPHERE: 80,
  /** UI anchors in world space */
  WORLD_UI: 90,
  /** Top-level overlays */
  OVERLAY: 100,
} as const;

/**
 * Creates a standard layer container set
 */
export function createStandardLayers(): Record<keyof typeof STANDARD_LAYER_ORDER, Container> {
  const layers: Partial<Record<keyof typeof STANDARD_LAYER_ORDER, Container>> = {};
  
  for (const [name, zIndex] of Object.entries(STANDARD_LAYER_ORDER)) {
    const container = new Container();
    container.label = `layer-${name.toLowerCase()}`;
    container.zIndex = zIndex;
    layers[name as keyof typeof STANDARD_LAYER_ORDER] = container;
  }
  
  return layers as Record<keyof typeof STANDARD_LAYER_ORDER, Container>;
}

// ============================================================
// SHARED COLOR PALETTE
// ============================================================

/**
 * Shared color palette for tactical pixel UI.
 * Colors are in hex number format for PixiJS.
 */
export const TACTICAL_COLORS = {
  // Base colors
  BACKGROUND_DARK: 0x0d0f1a,
  BACKGROUND_MID: 0x1a1f2e,
  BACKGROUND_LIGHT: 0x2a3142,
  
  // Text colors
  TEXT_PRIMARY: 0xffffff,
  TEXT_SECONDARY: 0xb0b8c8,
  TEXT_MUTED: 0x6b7280,
  
  // Accent colors
  ACCENT_CYAN: 0x00d4ff,
  ACCENT_GREEN: 0x4ade80,
  ACCENT_AMBER: 0xfbbf24,
  ACCENT_RED: 0xf87171,
  ACCENT_PURPLE: 0xa78bfa,
  
  // Agent role colors
  STRATEGIST: 0x60a5fa,    // Blue
  COORDINATOR: 0x4ade80,   // Green
  EXECUTOR: 0xfbbf24,      // Amber
  
  // State colors
  STATE_IDLE: 0x6b7280,
  STATE_THINKING: 0xa78bfa,
  STATE_SPEAKING: 0x4ade80,
  STATE_WORKING: 0xfbbf24,
  STATE_ERROR: 0xf87171,
  
  // Glow colors
  GLOW_CYAN: 0x00d4ff,
  GLOW_AMBIENT: 0x3b82f6,
  GLOW_WARM: 0xfbbf24,
} as const;

// ============================================================
// SHARED TIMING CONSTANTS
// ============================================================

/**
 * Shared animation timing constants (milliseconds)
 */
export const TIMING = {
  /** Fast transition (UI feedback) */
  FAST: 150,
  /** Standard transition */
  STANDARD: 300,
  /** Slow transition (state changes) */
  SLOW: 500,
  /** Very slow (dramatic reveals) */
  DRAMATIC: 1000,
  
  /** Particle spawn rate (particles per second) */
  PARTICLE_RATE_LOW: 2,
  PARTICLE_RATE_MEDIUM: 5,
  PARTICLE_RATE_HIGH: 10,
  
  /** Idle animation cycle time */
  IDLE_CYCLE: 2000,
  /** Thinking animation cycle time */
  THINKING_CYCLE: 800,
  /** Speaking animation cycle time */
  SPEAKING_CYCLE: 400,
} as const;

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

/**
 * Calculates integer scale factor for pixel-perfect rendering
 */
export function calculateIntegerScale(
  containerWidth: number,
  containerHeight: number,
  contentWidth: number,
  contentHeight: number,
  config: SharedRenderConfig = DEFAULT_RENDER_CONFIG
): number {
  const scaleX = containerWidth / contentWidth;
  const scaleY = containerHeight / contentHeight;
  const fitScale = Math.min(scaleX, scaleY);
  
  // For integer scaling, floor to nearest integer
  if (config.scaleMode === 'integer') {
    const intScale = Math.max(1, Math.floor(fitScale));
    return Math.min(Math.max(intScale, config.minScale), config.maxScale);
  }
  
  return Math.min(Math.max(fitScale, config.minScale), config.maxScale);
}

/**
 * Converts CSS hex color to PixiJS number format
 */
export function cssColorToHex(cssColor: string): number {
  if (cssColor.startsWith('#')) {
    return parseInt(cssColor.slice(1), 16);
  }
  return 0x000000;
}

/**
 * Converts PixiJS hex number to CSS color
 */
export function hexToCssColor(hex: number): string {
  return `#${hex.toString(16).padStart(6, '0')}`;
}

/**
 * Lerp between two colors
 */
export function lerpColor(color1: number, color2: number, t: number): number {
  const r1 = (color1 >> 16) & 0xff;
  const g1 = (color1 >> 8) & 0xff;
  const b1 = color1 & 0xff;
  
  const r2 = (color2 >> 16) & 0xff;
  const g2 = (color2 >> 8) & 0xff;
  const b2 = color2 & 0xff;
  
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  
  return (r << 16) | (g << 8) | b;
}
