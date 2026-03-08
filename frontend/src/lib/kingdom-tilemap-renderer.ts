/**
 * Kingdom Tilemap Renderer
 * 
 * Renders the top-down tilemap for the Kingdom view.
 * Uses procedural graphics (PixiJS Graphics) until sprite assets are available.
 * 
 * Architectural principle: TOP-DOWN perspective, readable at overview zoom.
 */

import { Container, Graphics, Text, TextStyle, BlurFilter, ColorMatrixFilter } from 'pixi.js';
import {
  KingdomMap,
  KingdomTileLayer,
  KingdomLandmark,
  KINGDOM_TILES,
  KINGDOM_TILE_COLORS,
  DOMAIN_COLORS,
  HEALTH_COLORS,
  ACTIVITY_COLORS,
  KINGDOM_MAP_CONFIG,
} from './kingdom-tilemap-types';

// ============================================================
// RENDER RESULT
// ============================================================

export interface KingdomRenderLayers {
  backgroundLayer: Container;
  terrainLayer: Container;
  districtsLayer: Container;
  roadsLayer: Container;
  buildingsLayer: Container;
  decorationsLayer: Container;
  markersLayer: Container;
  highlightLayer: Container;
  labelsLayer: Container;
}

// ============================================================
// TILE RENDERERS
// ============================================================

/**
 * Render a single tile layer
 */
function renderTileLayer(
  layer: KingdomTileLayer,
  tileSize: number,
  opacity: number = 1.0
): Container {
  const container = new Container();
  const graphics = new Graphics();
  
  for (let y = 0; y < layer.height; y++) {
    for (let x = 0; x < layer.width; x++) {
      const tileId = layer.data[y * layer.width + x];
      
      if (tileId !== KINGDOM_TILES.VOID) {
        const color = KINGDOM_TILE_COLORS[tileId] ?? 0xff00ff;
        const px = x * tileSize;
        const py = y * tileSize;
        
        graphics.rect(px, py, tileSize, tileSize);
        graphics.fill({ color, alpha: opacity });
      }
    }
  }
  
  container.addChild(graphics);
  return container;
}

/**
 * Render decorations with visual variety
 */
function renderDecorations(
  layer: KingdomTileLayer,
  tileSize: number
): Container {
  const container = new Container();
  
  for (let y = 0; y < layer.height; y++) {
    for (let x = 0; x < layer.width; x++) {
      const tileId = layer.data[y * layer.width + x];
      
      if (tileId === KINGDOM_TILES.VOID) continue;
      
      const px = x * tileSize + tileSize / 2;
      const py = y * tileSize + tileSize / 2;
      
      const graphics = new Graphics();
      
      switch (tileId) {
        case KINGDOM_TILES.TREE_LARGE:
          // Large tree (circle with smaller circle on top)
          graphics.circle(0, 4, 12);
          graphics.fill(0x166534);
          graphics.circle(-4, 0, 8);
          graphics.fill(0x15803d);
          graphics.circle(4, 2, 6);
          graphics.fill(0x22c55e);
          break;
          
        case KINGDOM_TILES.TREE_SMALL:
          graphics.circle(0, 0, 8);
          graphics.fill(0x22c55e);
          break;
          
        case KINGDOM_TILES.BUSH:
          graphics.ellipse(0, 0, 10, 6);
          graphics.fill(0x4ade80);
          break;
          
        case KINGDOM_TILES.FOUNTAIN:
          // Fountain base
          graphics.circle(0, 0, 14);
          graphics.fill(0x64748b);
          graphics.circle(0, 0, 10);
          graphics.fill(0x0ea5e9);
          // Water spout
          graphics.circle(0, -4, 4);
          graphics.fill(0x38bdf8);
          break;
          
        case KINGDOM_TILES.LAMP_POST:
          // Post
          graphics.rect(-2, -6, 4, 12);
          graphics.fill(0x6b7280);
          // Light
          graphics.circle(0, -8, 5);
          graphics.fill(0xfbbf24);
          break;
          
        case KINGDOM_TILES.FLAGPOLE:
          graphics.rect(-1, -12, 2, 24);
          graphics.fill(0x9ca3af);
          // Flag
          graphics.rect(1, -12, 10, 6);
          graphics.fill(0x7c3aed);
          break;
      }
      
      graphics.position.set(px, py);
      container.addChild(graphics);
    }
  }
  
  return container;
}

/**
 * Render status markers
 */
function renderMarkers(
  layer: KingdomTileLayer,
  tileSize: number
): Container {
  const container = new Container();
  
  for (let y = 0; y < layer.height; y++) {
    for (let x = 0; x < layer.width; x++) {
      const tileId = layer.data[y * layer.width + x];
      
      if (tileId === KINGDOM_TILES.VOID) continue;
      
      const px = x * tileSize + tileSize / 2;
      const py = y * tileSize + tileSize / 2;
      
      let color = 0xffffff;
      let symbol = '?';
      
      switch (tileId) {
        case KINGDOM_TILES.MARKER_TASK:
          color = 0x3b82f6;
          symbol = '⚙';
          break;
        case KINGDOM_TILES.MARKER_QUEST:
          color = 0xf59e0b;
          symbol = '!';
          break;
        case KINGDOM_TILES.MARKER_ALERT:
          color = 0xf97316;
          symbol = '⚠';
          break;
        case KINGDOM_TILES.MARKER_ERROR:
          color = 0xef4444;
          symbol = '✕';
          break;
        case KINGDOM_TILES.MARKER_SUCCESS:
          color = 0x22c55e;
          symbol = '✓';
          break;
      }
      
      const graphics = new Graphics();
      graphics.circle(0, 0, 10);
      graphics.fill(color);
      graphics.stroke({ color: 0xffffff, width: 2 });
      graphics.position.set(px, py);
      
      const label = new Text({
        text: symbol,
        style: new TextStyle({
          fontSize: 12,
          fill: 0xffffff,
          fontWeight: 'bold',
        }),
      });
      label.anchor.set(0.5);
      label.position.set(px, py);
      
      container.addChild(graphics);
      container.addChild(label);
    }
  }
  
  return container;
}

// ============================================================
// BUILDING RENDERER
// ============================================================

/**
 * Render a single landmark building
 */
function renderLandmarkBuilding(
  landmark: KingdomLandmark,
  tileSize: number,
  isSelected: boolean,
  isHovered: boolean
): Container {
  const container = new Container();
  
  const x = landmark.tileX * tileSize;
  const y = landmark.tileY * tileSize;
  const w = landmark.tileWidth * tileSize;
  const h = landmark.tileHeight * tileSize;
  
  const domainColors = DOMAIN_COLORS[landmark.domain];
  const healthColor = HEALTH_COLORS[landmark.health];
  const activityColor = ACTIVITY_COLORS[landmark.activity];
  
  // === Building Shadow ===
  const shadow = new Graphics();
  shadow.roundRect(4, 4, w, h, 8);
  shadow.fill({ color: 0x000000, alpha: 0.3 });
  shadow.position.set(x, y);
  container.addChild(shadow);
  
  // === Building Base ===
  const building = new Graphics();
  
  // Foundation
  building.roundRect(0, 0, w, h, 6);
  building.fill(landmark.buildingColor);
  
  // Roof/top area
  building.roundRect(4, 4, w - 8, h * 0.4, 4);
  building.fill(landmark.roofColor);
  
  // Border
  building.roundRect(0, 0, w, h, 6);
  building.stroke({ color: domainColors.accent, width: 2 });
  
  building.position.set(x, y);
  container.addChild(building);
  
  // === Health Indicator Bar ===
  const healthBar = new Graphics();
  const healthBarWidth = w - 16;
  const healthBarHeight = 6;
  const healthBarX = x + 8;
  const healthBarY = y + h - 14;
  
  // Background
  healthBar.roundRect(healthBarX, healthBarY, healthBarWidth, healthBarHeight, 2);
  healthBar.fill(0x1f2937);
  
  // Health fill
  const healthPercent = landmark.health === 'healthy' ? 1.0 :
                        landmark.health === 'degraded' ? 0.6 :
                        landmark.health === 'critical' ? 0.3 : 0;
  healthBar.roundRect(healthBarX, healthBarY, healthBarWidth * healthPercent, healthBarHeight, 2);
  healthBar.fill(healthColor);
  
  container.addChild(healthBar);
  
  // === Activity Indicator ===
  if (landmark.activity !== 'idle') {
    const activityPulse = new Graphics();
    activityPulse.circle(x + w - 12, y + 12, 6);
    activityPulse.fill(activityColor);
    activityPulse.stroke({ color: 0xffffff, width: 1 });
    container.addChild(activityPulse);
  }
  
  // === Error Badge ===
  if (landmark.errorCount > 0) {
    const errorBadge = new Graphics();
    errorBadge.circle(x + 12, y + 12, 10);
    errorBadge.fill(0xef4444);
    errorBadge.stroke({ color: 0xffffff, width: 2 });
    
    const errorText = new Text({
      text: landmark.errorCount.toString(),
      style: new TextStyle({
        fontSize: 10,
        fill: 0xffffff,
        fontWeight: 'bold',
      }),
    });
    errorText.anchor.set(0.5);
    errorText.position.set(x + 12, y + 12);
    
    container.addChild(errorBadge);
    container.addChild(errorText);
  }
  
  // === Icon ===
  const iconText = new Text({
    text: landmark.icon,
    style: new TextStyle({
      fontSize: Math.min(w, h) * 0.4,
    }),
  });
  iconText.anchor.set(0.5);
  iconText.position.set(x + w / 2, y + h * 0.35);
  container.addChild(iconText);
  
  // === Selection/Hover Highlight ===
  if (isSelected || isHovered) {
    const highlight = new Graphics();
    highlight.roundRect(x - 4, y - 4, w + 8, h + 8, 10);
    highlight.stroke({
      color: isSelected ? 0xffd700 : domainColors.glow,
      width: isSelected ? 4 : 2,
      alpha: isHovered ? 0.8 : 1.0,
    });
    
    // Add glow effect for selected
    if (isSelected) {
      const glow = new Graphics();
      glow.roundRect(x - 8, y - 8, w + 16, h + 16, 12);
      glow.fill({ color: 0xffd700, alpha: 0.15 });
      container.addChildAt(glow, 0);
    }
    
    container.addChild(highlight);
  }
  
  return container;
}

/**
 * Render all landmark buildings
 */
function renderBuildings(
  landmarks: KingdomLandmark[],
  tileSize: number,
  selectedId: string | null,
  hoveredId: string | null
): Container {
  const container = new Container();
  
  for (const landmark of landmarks) {
    const isSelected = landmark.id === selectedId;
    const isHovered = landmark.id === hoveredId;
    const buildingContainer = renderLandmarkBuilding(landmark, tileSize, isSelected, isHovered);
    container.addChild(buildingContainer);
  }
  
  return container;
}

// ============================================================
// LABEL RENDERER
// ============================================================

function renderLabels(
  landmarks: KingdomLandmark[],
  tileSize: number
): Container {
  const container = new Container();
  
  const labelStyle = new TextStyle({
    fontSize: 14,
    fill: 0xffffff,
    fontWeight: 'bold',
    dropShadow: {
      color: 0x000000,
      blur: 4,
      distance: 2,
      alpha: 0.8,
    },
  });
  
  for (const landmark of landmarks) {
    const x = landmark.tileX * tileSize + (landmark.tileWidth * tileSize) / 2;
    const y = (landmark.tileY + landmark.tileHeight) * tileSize + 8;
    
    const label = new Text({
      text: landmark.name,
      style: labelStyle,
    });
    label.anchor.set(0.5, 0);
    label.position.set(x, y);
    
    container.addChild(label);
  }
  
  return container;
}

// ============================================================
// GRID OVERLAY
// ============================================================

function renderGrid(
  width: number,
  height: number,
  tileSize: number
): Container {
  const container = new Container();
  const graphics = new Graphics();
  
  graphics.setStrokeStyle({
    color: KINGDOM_MAP_CONFIG.gridColor,
    width: 1,
    alpha: KINGDOM_MAP_CONFIG.gridAlpha,
  });
  
  // Vertical lines
  for (let x = 0; x <= width; x++) {
    graphics.moveTo(x * tileSize, 0);
    graphics.lineTo(x * tileSize, height * tileSize);
    graphics.stroke();
  }
  
  // Horizontal lines
  for (let y = 0; y <= height; y++) {
    graphics.moveTo(0, y * tileSize);
    graphics.lineTo(width * tileSize, y * tileSize);
    graphics.stroke();
  }
  
  container.addChild(graphics);
  return container;
}

// ============================================================
// BACKGROUND
// ============================================================

function renderBackground(
  width: number,
  height: number,
  tileSize: number
): Container {
  const container = new Container();
  const graphics = new Graphics();
  
  const pixelWidth = width * tileSize;
  const pixelHeight = height * tileSize;
  
  // Solid background
  graphics.rect(0, 0, pixelWidth, pixelHeight);
  graphics.fill(KINGDOM_MAP_CONFIG.backgroundColor);
  
  container.addChild(graphics);
  return container;
}

// ============================================================
// MAIN RENDER FUNCTION
// ============================================================

/**
 * Render all Kingdom map layers
 */
export function renderKingdomLayers(
  map: KingdomMap,
  selectedLandmarkId: string | null = null,
  hoveredLandmarkId: string | null = null,
  showGrid: boolean = false
): KingdomRenderLayers {
  const { tileSize, width, height } = map;
  
  // Find layers by type
  const terrainLayerData = map.layers.find(l => l.type === 'terrain');
  const districtsLayerData = map.layers.find(l => l.type === 'districts');
  const roadsLayerData = map.layers.find(l => l.type === 'roads');
  const decorationsLayerData = map.layers.find(l => l.type === 'decorations');
  const markersLayerData = map.layers.find(l => l.type === 'markers');
  
  // Render each layer
  const layers: KingdomRenderLayers = {
    backgroundLayer: renderBackground(width, height, tileSize),
    terrainLayer: terrainLayerData ? renderTileLayer(terrainLayerData, tileSize) : new Container(),
    districtsLayer: districtsLayerData ? renderTileLayer(districtsLayerData, tileSize, 0.3) : new Container(),
    roadsLayer: roadsLayerData ? renderTileLayer(roadsLayerData, tileSize) : new Container(),
    buildingsLayer: renderBuildings(map.landmarks, tileSize, selectedLandmarkId, hoveredLandmarkId),
    decorationsLayer: decorationsLayerData ? renderDecorations(decorationsLayerData, tileSize) : new Container(),
    markersLayer: markersLayerData ? renderMarkers(markersLayerData, tileSize) : new Container(),
    highlightLayer: new Container(),
    labelsLayer: renderLabels(map.landmarks, tileSize),
  };
  
  // Add grid if requested
  if (showGrid) {
    const gridLayer = renderGrid(width, height, tileSize);
    layers.highlightLayer.addChild(gridLayer);
  }
  
  return layers;
}
