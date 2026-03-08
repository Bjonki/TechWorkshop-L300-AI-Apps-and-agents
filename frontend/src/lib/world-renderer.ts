/**
 * World Render Layers
 * 
 * Modular rendering system for each world layer.
 * Supports both procedural (tile colors) and asset (sprite sheets) modes.
 * 
 * Part of Phase 4.1 (Tile World Foundation).
 * 
 * ASSET PIPELINE INTEGRATION:
 * - Each renderer can be extended to use sprite textures
 * - TilemapRenderer will use @pixi/tilemap for efficient batch rendering
 * - EntityRenderer will use sprite sheets for characters
 * - EffectsRenderer will use particle systems
 */

import { Container, Graphics, Text, TextStyle } from 'pixi.js';
import { TileLayer, WorldMap, Landmark, getTileIndex } from './tile-types';
import { getTileColor, TILES, TILE_DEFINITIONS } from './tile-palette';
import { KINGDOM_LANDMARKS, KINGDOM_CONFIG } from './kingdom-world-data';

// ============================================================
// RENDER MODES
// ============================================================

export type RenderMode = 'procedural' | 'sprites';

/** Current render mode (procedural until assets are loaded) */
let currentRenderMode: RenderMode = 'procedural';

export function setRenderMode(mode: RenderMode): void {
  currentRenderMode = mode;
}

export function getRenderMode(): RenderMode {
  return currentRenderMode;
}

// ============================================================
// BASE LAYER RENDERER
// ============================================================

export interface LayerRenderOptions {
  tileSize: number;
  offsetX?: number;
  offsetY?: number;
  opacity?: number;
}

// ============================================================
// BACKGROUND LAYER RENDERER
// ============================================================

/**
 * Render the background/sky layer
 * Enhanced with richer gradient and subtle atmospheric depth
 * 
 * ASSET INTEGRATION POINT:
 * - Replace solid colors with parallax background images
 * - Add distant mountains, clouds, etc.
 */
export function renderBackgroundLayer(
  map: WorldMap,
  options: LayerRenderOptions
): Container {
  const container = new Container();
  const { tileSize } = options;
  const { width, height } = map;
  
  const graphics = new Graphics();
  
  // Find sky layer
  const skyLayer = map.tileLayers.find(l => l.type === 'background');
  
  if (skyLayer) {
    // Render tiles
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = getTileIndex(x, y, width);
        const tileId = skyLayer.data[idx];
        
        if (tileId !== TILES.AIR) {
          const color = getTileColor(tileId);
          // PixiJS v8 chained syntax
          graphics.rect(x * tileSize, y * tileSize, tileSize, tileSize).fill(color);
        }
      }
    }
  } else {
    // Enhanced fallback gradient
    const pixelWidth = width * tileSize;
    const pixelHeight = height * tileSize;
    
    // Multi-step gradient for richer sky
    const gradientSteps = 40;
    const stepHeight = pixelHeight / gradientSteps;
    
    // Color stops for dusk sky
    const colorStops = [
      { pos: 0.0, color: 0x0a0a15 },    // Near black at top
      { pos: 0.15, color: 0x0d1025 },   // Deep navy
      { pos: 0.35, color: 0x152238 },   // Dark blue
      { pos: 0.55, color: 0x1e3a5f },   // Medium blue
      { pos: 0.75, color: 0x2d4a6f },   // Lighter blue
      { pos: 1.0, color: 0x3d5a7f },    // Horizon blue
    ];
    
    for (let i = 0; i < gradientSteps; i++) {
      const t = i / gradientSteps;
      
      // Find surrounding color stops
      let c1 = colorStops[0];
      let c2 = colorStops[colorStops.length - 1];
      
      for (let j = 0; j < colorStops.length - 1; j++) {
        if (t >= colorStops[j].pos && t <= colorStops[j + 1].pos) {
          c1 = colorStops[j];
          c2 = colorStops[j + 1];
          break;
        }
      }
      
      // Interpolate between stops
      const localT = (t - c1.pos) / (c2.pos - c1.pos);
      const color = lerpColor(c1.color, c2.color, localT);
      
      // PixiJS v8 chained syntax
      graphics.rect(0, i * stepHeight, pixelWidth, stepHeight + 1).fill(color);
    }
  }
  
  container.addChild(graphics);
  return container;
}

// ============================================================
// TERRAIN LAYER RENDERER
// ============================================================

/**
 * Render the terrain layer (ground, cliffs)
 * 
 * ASSET INTEGRATION POINT:
 * - Replace procedural tiles with tilemap sprites
 * - Use @pixi/tilemap for efficient batched rendering
 * - Load terrain tileset from /world/tilesets/terrain.png
 */
export function renderTerrainLayer(
  map: WorldMap,
  options: LayerRenderOptions
): Container {
  const container = new Container();
  const { tileSize } = options;
  const { width, height } = map;
  
  const terrainLayer = map.tileLayers.find(l => l.type === 'terrain');
  if (!terrainLayer) {
    console.warn('[Renderer] No terrain layer found');
    return container;
  }
  
  const graphics = new Graphics();
  let tilesRendered = 0;
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = getTileIndex(x, y, width);
      const tileId = terrainLayer.data[idx];
      
      if (tileId !== TILES.AIR) {
        const color = getTileColor(tileId);
        const px = x * tileSize;
        const py = y * tileSize;
        
        // Draw tile - PixiJS v8 style
        graphics.rect(px, py, tileSize, tileSize).fill(color);
        tilesRendered++;
        
        // Add subtle edge highlight/shadow for depth
        const def = TILE_DEFINITIONS[tileId];
        if (def?.physics.solid) {
          // Top edge highlight
          graphics.rect(px, py, tileSize, 2).fill(lightenColor(color, 0.1));
          
          // Left edge highlight  
          graphics.rect(px, py, 2, tileSize).fill(lightenColor(color, 0.05));
        }
      }
    }
  }
  
  console.log('[Renderer] Terrain tiles rendered:', tilesRendered);
  container.addChild(graphics);
  return container;
}

// ============================================================
// STRUCTURES LAYER RENDERER
// ============================================================

/**
 * Render the structures layer (buildings)
 * Also renders landmark overlays with domain styling
 * Enhanced with visual hierarchy - outlines, depth, and domain colors
 * 
 * ASSET INTEGRATION POINT:
 * - Replace procedural buildings with sprite-based structures
 * - Load building tilesets from /world/tilesets/buildings.png
 * - Support animated elements (torches, banners)
 */
export function renderStructuresLayer(
  map: WorldMap,
  options: LayerRenderOptions
): Container {
  const container = new Container();
  const { tileSize } = options;
  const { width, height } = map;
  
  const structuresLayer = map.tileLayers.find(l => l.type === 'structures');
  if (!structuresLayer) return container;
  
  const graphics = new Graphics();
  
  // Render structure tiles with enhanced visual hierarchy
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = getTileIndex(x, y, width);
      const tileId = structuresLayer.data[idx];
      
      if (tileId !== TILES.AIR) {
        const color = getTileColor(tileId);
        const px = x * tileSize;
        const py = y * tileSize;
        const def = TILE_DEFINITIONS[tileId];
        
        // Base tile
        graphics.rect(px, py, tileSize, tileSize);
        graphics.fill(color);
        
        // Add depth/shading based on tile type
        if (def?.category === 'structure') {
          // Highlight on top/left edges (light source from top-left)
          graphics.rect(px, py, tileSize, 2);
          graphics.fill({ color: lightenColor(color, 0.15), alpha: 1 });
          graphics.rect(px, py, 2, tileSize);
          graphics.fill({ color: lightenColor(color, 0.1), alpha: 1 });
          
          // Shadow on bottom/right edges
          graphics.rect(px, py + tileSize - 2, tileSize, 2);
          graphics.fill({ color: darkenColor(color, 0.15), alpha: 1 });
          graphics.rect(px + tileSize - 2, py, 2, tileSize);
          graphics.fill({ color: darkenColor(color, 0.1), alpha: 1 });
        }
        
        // Special rendering for interactive elements
        if (def?.category === 'interactive') {
          // Glow effect for doors/markers
          graphics.rect(px - 1, py - 1, tileSize + 2, tileSize + 2);
          graphics.stroke({ color: lightenColor(color, 0.3), width: 1, alpha: 0.5 });
        }
        
        // Window glow
        if (tileId === TILES.WINDOW) {
          // Inner glow
          graphics.rect(px + 4, py + 4, tileSize - 8, tileSize - 8);
          graphics.fill({ color: 0xcfe8ff, alpha: 0.8 });
        }
        
        // Torch glow effect
        if (tileId === TILES.TORCH) {
          // Flame core
          graphics.circle(px + tileSize / 2, py + tileSize / 3, 4);
          graphics.fill({ color: 0xffdd00, alpha: 0.9 });
          // Outer glow
          graphics.circle(px + tileSize / 2, py + tileSize / 3, 8);
          graphics.fill({ color: 0xff8800, alpha: 0.3 });
        }
      }
    }
  }
  
  container.addChild(graphics);
  
  // Render landmark boundary outlines with domain colors
  const outlineGraphics = new Graphics();
  
  for (const landmark of KINGDOM_LANDMARKS) {
    const x = landmark.tileX * tileSize;
    const y = landmark.tileY * tileSize;
    const w = landmark.tileWidth * tileSize;
    const h = landmark.tileHeight * tileSize;
    
    // Subtle domain-colored outline
    outlineGraphics.rect(x - 1, y - 1, w + 2, h + 2);
    outlineGraphics.stroke({ color: landmark.primaryColor, width: 2, alpha: 0.4 });
    
    // Foundation accent line
    outlineGraphics.moveTo(x, y + h);
    outlineGraphics.lineTo(x + w, y + h);
    outlineGraphics.stroke({ color: darkenColor(landmark.primaryColor, 0.3), width: 3, alpha: 0.6 });
  }
  
  container.addChild(outlineGraphics);
  
  // Render landmark labels
  const labelsContainer = new Container();
  
  for (const landmark of KINGDOM_LANDMARKS) {
    const labelContainer = renderLandmarkLabel(landmark, tileSize);
    labelsContainer.addChild(labelContainer);
  }
  
  container.addChild(labelsContainer);
  
  return container;
}

/**
 * Render a label for a landmark
 */
function renderLandmarkLabel(
  landmark: Landmark,
  tileSize: number
): Container {
  const container = new Container();
  
  const centerX = (landmark.tileX + landmark.tileWidth / 2) * tileSize;
  const topY = landmark.tileY * tileSize - 30;
  
  // Domain color accent
  const accentGraphics = new Graphics();
  accentGraphics.circle(centerX, topY, 8);
  accentGraphics.fill(landmark.primaryColor);
  accentGraphics.stroke({ color: 0xffffff, width: 2 });
  container.addChild(accentGraphics);
  
  // Name label
  const labelStyle = new TextStyle({
    fontSize: 14,
    fontFamily: 'Arial',
    fontWeight: 'bold',
    fill: 0xffffff,
    dropShadow: {
      color: 0x000000,
      blur: 4,
      distance: 2,
      alpha: 0.8,
    },
  });
  
  const nameLabel = new Text({ text: landmark.name, style: labelStyle });
  nameLabel.anchor.set(0.5, 1);
  nameLabel.position.set(centerX, topY - 15);
  container.addChild(nameLabel);
  
  // Domain label
  const domainStyle = new TextStyle({
    fontSize: 10,
    fontFamily: 'Arial',
    fill: landmark.accentColor,
    dropShadow: {
      color: 0x000000,
      blur: 3,
      distance: 1,
      alpha: 0.6,
    },
  });
  
  const domainLabel = new Text({ 
    text: landmark.domain.toUpperCase(), 
    style: domainStyle 
  });
  domainLabel.anchor.set(0.5, 1);
  domainLabel.position.set(centerX, topY - 30);
  container.addChild(domainLabel);
  
  return container;
}

// ============================================================
// DECORATION LAYER RENDERER
// ============================================================

/**
 * Render the decoration layer (grass, flowers, trees)
 * 
 * ASSET INTEGRATION POINT:
 * - Replace colored rectangles with sprite sheets
 * - Support animated decorations (swaying grass)
 * - Load from /world/tilesets/decorations.png
 */
export function renderDecorationLayer(
  map: WorldMap,
  options: LayerRenderOptions
): Container {
  const container = new Container();
  const { tileSize } = options;
  const { width, height } = map;
  
  const decoLayer = map.tileLayers.find(l => l.type === 'foreground');
  if (!decoLayer) return container;
  
  const graphics = new Graphics();
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = getTileIndex(x, y, width);
      const tileId = decoLayer.data[idx];
      
      if (tileId !== TILES.AIR) {
        const color = getTileColor(tileId);
        const px = x * tileSize;
        const py = y * tileSize;
        
        // Different shapes for different decoration types
        if (tileId === TILES.GRASS_TUFT) {
          // Small grass sprouts
          graphics.moveTo(px + tileSize * 0.3, py + tileSize);
          graphics.lineTo(px + tileSize * 0.3, py + tileSize * 0.6);
          graphics.moveTo(px + tileSize * 0.5, py + tileSize);
          graphics.lineTo(px + tileSize * 0.5, py + tileSize * 0.4);
          graphics.moveTo(px + tileSize * 0.7, py + tileSize);
          graphics.lineTo(px + tileSize * 0.7, py + tileSize * 0.7);
          graphics.stroke({ color, width: 2 });
        } else if (tileId === TILES.FLOWER) {
          // Simple flower
          graphics.circle(px + tileSize / 2, py + tileSize * 0.4, 4);
          graphics.fill(color);
          graphics.moveTo(px + tileSize / 2, py + tileSize * 0.5);
          graphics.lineTo(px + tileSize / 2, py + tileSize);
          graphics.stroke({ color: 0x228b22, width: 2 });
        } else if (tileId === TILES.TREE_TRUNK) {
          // Tree trunk
          graphics.rect(px + tileSize * 0.35, py, tileSize * 0.3, tileSize);
          graphics.fill(color);
        } else if (tileId === TILES.TREE_LEAVES) {
          // Tree leaves (circular blob)
          graphics.circle(px + tileSize / 2, py + tileSize / 2, tileSize * 0.5);
          graphics.fill(color);
        } else {
          // Default square
          graphics.rect(px, py, tileSize, tileSize);
          graphics.fill(color);
        }
      }
    }
  }
  
  container.addChild(graphics);
  return container;
}

// ============================================================
// ENTITY LAYER RENDERER (STUB)
// ============================================================

/**
 * Render the entity layer (agents, NPCs)
 * 
 * ASSET INTEGRATION POINT:
 * - Load character sprite sheets from /world/entities/
 * - Support walk/idle/action animations
 * - Integrate with WorldStateContext for live agent positions
 */
export function renderEntityLayer(
  _map: WorldMap,
  _options: LayerRenderOptions
): Container {
  const container = new Container();
  
  // Entities are rendered separately via existing agent system
  // This layer is a placeholder for future sprite-based entities
  
  return container;
}

// ============================================================
// INTERACTION HIGHLIGHT LAYER
// ============================================================

/**
 * Render interaction highlights for selected/hovered elements
 * 
 * ASSET INTEGRATION POINT:
 * - Add selection frame sprites
 * - Add highlight particles/glow effects
 */
export function renderHighlightLayer(
  selectedLandmarkId: string | null,
  hoveredLandmarkId: string | null,
  tileSize: number
): Container {
  const container = new Container();
  const graphics = new Graphics();
  
  // Highlight selected landmark
  if (selectedLandmarkId) {
    const landmark = KINGDOM_LANDMARKS.find(l => l.id === selectedLandmarkId);
    if (landmark) {
      const x = landmark.tileX * tileSize;
      const y = landmark.tileY * tileSize;
      const w = landmark.tileWidth * tileSize;
      const h = landmark.tileHeight * tileSize;
      
      // Selection border
      graphics.rect(x - 4, y - 4, w + 8, h + 8);
      graphics.stroke({ color: 0xffd700, width: 3 });
      
      // Corner accents
      const cornerSize = 12;
      graphics.moveTo(x - 4, y - 4 + cornerSize);
      graphics.lineTo(x - 4, y - 4);
      graphics.lineTo(x - 4 + cornerSize, y - 4);
      graphics.moveTo(x + w + 4 - cornerSize, y - 4);
      graphics.lineTo(x + w + 4, y - 4);
      graphics.lineTo(x + w + 4, y - 4 + cornerSize);
      graphics.stroke({ color: 0xffd700, width: 4 });
    }
  }
  
  // Highlight hovered landmark
  if (hoveredLandmarkId && hoveredLandmarkId !== selectedLandmarkId) {
    const landmark = KINGDOM_LANDMARKS.find(l => l.id === hoveredLandmarkId);
    if (landmark) {
      const x = landmark.tileX * tileSize;
      const y = landmark.tileY * tileSize;
      const w = landmark.tileWidth * tileSize;
      const h = landmark.tileHeight * tileSize;
      
      // Hover border
      graphics.rect(x - 2, y - 2, w + 4, h + 4);
      graphics.stroke({ color: 0xffffff, width: 2, alpha: 0.5 });
    }
  }
  
  container.addChild(graphics);
  return container;
}

// ============================================================
// COMPLETE WORLD RENDERER
// ============================================================

export interface WorldRenderResult {
  backgroundLayer: Container;
  terrainLayer: Container;
  structuresLayer: Container;
  decorationLayer: Container;
  entityLayer: Container;
  highlightLayer: Container;
}

/**
 * Render all world layers
 */
export function renderWorldLayers(
  map: WorldMap,
  selectedLandmarkId: string | null = null,
  hoveredLandmarkId: string | null = null
): WorldRenderResult {
  const options: LayerRenderOptions = {
    tileSize: map.tileWidth,
  };
  
  return {
    backgroundLayer: renderBackgroundLayer(map, options),
    terrainLayer: renderTerrainLayer(map, options),
    structuresLayer: renderStructuresLayer(map, options),
    decorationLayer: renderDecorationLayer(map, options),
    entityLayer: renderEntityLayer(map, options),
    highlightLayer: renderHighlightLayer(selectedLandmarkId, hoveredLandmarkId, map.tileWidth),
  };
}

// ============================================================
// COLOR UTILITIES
// ============================================================

function lerpColor(c1: number, c2: number, t: number): number {
  const r1 = (c1 >> 16) & 0xff;
  const g1 = (c1 >> 8) & 0xff;
  const b1 = c1 & 0xff;
  
  const r2 = (c2 >> 16) & 0xff;
  const g2 = (c2 >> 8) & 0xff;
  const b2 = c2 & 0xff;
  
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  
  return (r << 16) | (g << 8) | b;
}

function lightenColor(color: number, amount: number): number {
  const r = Math.min(255, ((color >> 16) & 0xff) + Math.round(255 * amount));
  const g = Math.min(255, ((color >> 8) & 0xff) + Math.round(255 * amount));
  const b = Math.min(255, (color & 0xff) + Math.round(255 * amount));
  return (r << 16) | (g << 8) | b;
}

function darkenColor(color: number, amount: number): number {
  const r = Math.max(0, ((color >> 16) & 0xff) - Math.round(255 * amount));
  const g = Math.max(0, ((color >> 8) & 0xff) - Math.round(255 * amount));
  const b = Math.max(0, (color & 0xff) - Math.round(255 * amount));
  return (r << 16) | (g << 8) | b;
}
