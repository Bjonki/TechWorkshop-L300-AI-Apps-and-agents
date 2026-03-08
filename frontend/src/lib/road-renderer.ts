/**
 * Road Renderer
 * 
 * PixiJS rendering for kingdom roads/pipeline paths.
 * Creates visible road graphics with support for active route highlighting
 * and quest traffic visualization.
 * 
 * Part of Phase 4.5 (Quest Movement Layer).
 * 
 * VISUAL DESIGN:
 * - Roads as semi-transparent paths connecting landmarks
 * - Road type styling (main pipeline, knowledge road, etc.)
 * - Active route highlighting when quests are using the route
 * - Subtle glow effects for active routes
 * - Direction indicators (subtle arrows)
 * 
 * USAGE:
 * Roads are rendered as a layer below quest entities but above terrain.
 * Call updateRoadLayer() each frame to update active state.
 */

import { Container, Graphics, Text, TextStyle } from 'pixi.js';
import {
  RoadRoute,
  KINGDOM_ROUTES,
  getRoadTypeStyle,
  getQuestsOnRoute,
} from './world-quest-system';

// ============================================================
// ROAD VISUAL CONFIG
// ============================================================

export interface RoadVisualConfig {
  /** Base road alpha (0-1) */
  baseAlpha: number;
  
  /** Active route alpha boost */
  activeAlphaBoost: number;
  
  /** Glow width multiplier when active */
  activeGlowMultiplier: number;
  
  /** Show direction arrows */
  showDirectionArrows: boolean;
  
  /** Arrow spacing (pixels) */
  arrowSpacing: number;
  
  /** Arrow size */
  arrowSize: number;
  
  /** Highlight pulse speed */
  pulseSpeed: number;
}

export const DEFAULT_ROAD_CONFIG: RoadVisualConfig = {
  baseAlpha: 0.35,
  activeAlphaBoost: 0.25,
  activeGlowMultiplier: 1.5,
  showDirectionArrows: true,
  arrowSpacing: 80,
  arrowSize: 6,
  pulseSpeed: 1.5,
};

// ============================================================
// ROAD RENDER STATE
// ============================================================

export interface RoadRenderState {
  id: string;
  route: RoadRoute;
  baseGraphics: Graphics;
  glowGraphics: Graphics;
  arrowsContainer: Container;
  isActive: boolean;
  questCount: number;
  pulsePhase: number;
}

export interface RoadLayerState {
  container: Container;
  roads: Map<string, RoadRenderState>;
  config: RoadVisualConfig;
}

// ============================================================
// ROAD DRAWING
// ============================================================

/**
 * Draw a road path through waypoints
 */
function drawRoadPath(
  g: Graphics,
  waypoints: Array<{ x: number; y: number }>,
  width: number,
  color: number,
  alpha: number,
  dashPattern: number[] | null
): void {
  if (waypoints.length < 2) return;
  
  if (dashPattern && dashPattern.length >= 2) {
    // Dashed line
    drawDashedPath(g, waypoints, width, color, alpha, dashPattern);
  } else {
    // Solid line
    g.moveTo(waypoints[0].x, waypoints[0].y);
    
    for (let i = 1; i < waypoints.length; i++) {
      g.lineTo(waypoints[i].x, waypoints[i].y);
    }
    
    g.stroke({ color, width, alpha, cap: 'round', join: 'round' });
  }
}

/**
 * Draw a dashed path
 */
function drawDashedPath(
  g: Graphics,
  waypoints: Array<{ x: number; y: number }>,
  width: number,
  color: number,
  alpha: number,
  dashPattern: number[]
): void {
  const [dashLength, gapLength] = dashPattern;
  let patternPos = 0;
  let isDash = true;
  
  for (let i = 1; i < waypoints.length; i++) {
    const from = waypoints[i - 1];
    const to = waypoints[i];
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const segmentLength = Math.sqrt(dx * dx + dy * dy);
    
    if (segmentLength === 0) continue;
    
    const dirX = dx / segmentLength;
    const dirY = dy / segmentLength;
    
    let pos = 0;
    let currentX = from.x;
    let currentY = from.y;
    
    while (pos < segmentLength) {
      const currentPattern = isDash ? dashLength : gapLength;
      const remaining = currentPattern - patternPos;
      const stepLength = Math.min(remaining, segmentLength - pos);
      
      const nextX = currentX + dirX * stepLength;
      const nextY = currentY + dirY * stepLength;
      
      if (isDash) {
        g.moveTo(currentX, currentY);
        g.lineTo(nextX, nextY);
        g.stroke({ color, width, alpha, cap: 'round' });
      }
      
      currentX = nextX;
      currentY = nextY;
      pos += stepLength;
      patternPos += stepLength;
      
      if (patternPos >= currentPattern) {
        patternPos = 0;
        isDash = !isDash;
      }
    }
  }
}

/**
 * Draw direction arrows along a path
 */
function drawDirectionArrows(
  container: Container,
  waypoints: Array<{ x: number; y: number }>,
  color: number,
  alpha: number,
  spacing: number,
  size: number
): void {
  // Clear existing arrows
  container.removeChildren();
  
  if (waypoints.length < 2) return;
  
  // Calculate total path length
  let totalLength = 0;
  const segments: Array<{ from: { x: number; y: number }; to: { x: number; y: number }; length: number; startLength: number }> = [];
  
  for (let i = 1; i < waypoints.length; i++) {
    const from = waypoints[i - 1];
    const to = waypoints[i];
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const length = Math.sqrt(dx * dx + dy * dy);
    
    segments.push({ from, to, length, startLength: totalLength });
    totalLength += length;
  }
  
  // Place arrows at regular intervals
  const numArrows = Math.floor(totalLength / spacing);
  
  for (let i = 1; i <= numArrows; i++) {
    const targetLength = i * spacing;
    
    // Find which segment this falls on
    for (const seg of segments) {
      if (targetLength >= seg.startLength && targetLength < seg.startLength + seg.length) {
        const segProgress = (targetLength - seg.startLength) / seg.length;
        const x = seg.from.x + (seg.to.x - seg.from.x) * segProgress;
        const y = seg.from.y + (seg.to.y - seg.from.y) * segProgress;
        
        // Calculate direction angle
        const angle = Math.atan2(seg.to.y - seg.from.y, seg.to.x - seg.from.x);
        
        // Create arrow
        const arrow = new Graphics();
        
        // Simple triangle arrow
        arrow.moveTo(size, 0);
        arrow.lineTo(-size * 0.6, -size * 0.5);
        arrow.lineTo(-size * 0.6, size * 0.5);
        arrow.closePath();
        arrow.fill({ color, alpha: alpha * 0.6 });
        
        arrow.position.set(x, y);
        arrow.rotation = angle;
        
        container.addChild(arrow);
        break;
      }
    }
  }
}

// ============================================================
// ROAD LAYER CREATION
// ============================================================

/**
 * Create graphics for a single road
 */
function createRoadGraphics(
  route: RoadRoute,
  config: RoadVisualConfig
): RoadRenderState {
  const style = getRoadTypeStyle(route.roadType);
  
  // Glow layer (behind road)
  const glowGraphics = new Graphics();
  drawRoadPath(
    glowGraphics,
    route.waypoints,
    style.width * 2.5,
    style.color,
    config.baseAlpha * style.glowIntensity,
    null
  );
  
  // Main road
  const baseGraphics = new Graphics();
  drawRoadPath(
    baseGraphics,
    route.waypoints,
    style.width,
    style.color,
    config.baseAlpha,
    style.dashPattern
  );
  
  // Direction arrows
  const arrowsContainer = new Container();
  if (config.showDirectionArrows) {
    drawDirectionArrows(
      arrowsContainer,
      route.waypoints,
      style.color,
      config.baseAlpha * 0.7,
      config.arrowSpacing,
      config.arrowSize
    );
  }
  
  return {
    id: route.id,
    route,
    baseGraphics,
    glowGraphics,
    arrowsContainer,
    isActive: false,
    questCount: 0,
    pulsePhase: Math.random() * Math.PI * 2,
  };
}

/**
 * Create the road layer containing all routes
 */
export function createRoadLayer(
  config: RoadVisualConfig = DEFAULT_ROAD_CONFIG
): RoadLayerState {
  const container = new Container();
  container.sortableChildren = true;
  
  const roads = new Map<string, RoadRenderState>();
  
  for (const route of KINGDOM_ROUTES) {
    const roadState = createRoadGraphics(route, config);
    
    // Layer order: glow behind, base in middle, arrows on top
    roadState.glowGraphics.zIndex = 0;
    roadState.baseGraphics.zIndex = 1;
    roadState.arrowsContainer.zIndex = 2;
    
    container.addChild(roadState.glowGraphics);
    container.addChild(roadState.baseGraphics);
    container.addChild(roadState.arrowsContainer);
    
    roads.set(route.id, roadState);
  }
  
  return { container, roads, config };
}

/**
 * Update road layer with active route highlighting
 */
export function updateRoadLayer(
  layerState: RoadLayerState,
  activeRouteIds: Set<string>,
  selectedRouteId: string | null,
  deltaTime: number
): void {
  const { roads, config } = layerState;
  
  Array.from(roads.entries()).forEach(([routeId, roadState]) => {
    const wasActive = roadState.isActive;
    roadState.isActive = activeRouteIds.has(routeId);
    roadState.questCount = getQuestsOnRoute(routeId).length;
    
    // Update pulse phase
    if (roadState.isActive) {
      roadState.pulsePhase += deltaTime * config.pulseSpeed * Math.PI * 2;
    }
    
    // Redraw if state changed or actively animating
    if (wasActive !== roadState.isActive || roadState.isActive || selectedRouteId === routeId) {
      redrawRoad(roadState, selectedRouteId === routeId, config);
    }
  });
}

/**
 * Redraw a road with current state
 */
function redrawRoad(
  roadState: RoadRenderState,
  isSelected: boolean,
  config: RoadVisualConfig
): void {
  const { route, baseGraphics, glowGraphics, arrowsContainer, isActive, pulsePhase } = roadState;
  const style = getRoadTypeStyle(route.roadType);
  
  // Calculate current alpha
  let alpha = config.baseAlpha;
  if (isActive) {
    alpha += config.activeAlphaBoost * (0.7 + Math.sin(pulsePhase) * 0.3);
  }
  if (isSelected) {
    alpha = Math.min(1, alpha + 0.3);
  }
  
  // Clear and redraw glow
  glowGraphics.clear();
  const glowWidth = style.width * (isActive ? config.activeGlowMultiplier * 2.5 : 2.5);
  const glowAlpha = alpha * style.glowIntensity * (isActive ? 1.5 : 1);
  drawRoadPath(
    glowGraphics,
    route.waypoints,
    glowWidth,
    isSelected ? 0xffd700 : style.color,
    glowAlpha,
    null
  );
  
  // Clear and redraw base road
  baseGraphics.clear();
  drawRoadPath(
    baseGraphics,
    route.waypoints,
    style.width,
    isSelected ? 0xffd700 : style.color,
    alpha,
    style.dashPattern
  );
  
  // Update arrows
  arrowsContainer.removeChildren();
  if (config.showDirectionArrows) {
    drawDirectionArrows(
      arrowsContainer,
      route.waypoints,
      isSelected ? 0xffd700 : style.color,
      alpha * 0.7,
      config.arrowSpacing,
      config.arrowSize
    );
  }
}

/**
 * Get route IDs that currently have quests
 */
export function getActiveRouteIds(): Set<string> {
  const activeIds = new Set<string>();
  
  for (const route of KINGDOM_ROUTES) {
    const quests = getQuestsOnRoute(route.id);
    if (quests.length > 0) {
      activeIds.add(route.id);
    }
  }
  
  return activeIds;
}

/**
 * Clean up road layer
 */
export function destroyRoadLayer(layerState: RoadLayerState): void {
  Array.from(layerState.roads.values()).forEach(roadState => {
    roadState.baseGraphics.destroy();
    roadState.glowGraphics.destroy();
    roadState.arrowsContainer.destroy();
  });
  layerState.roads.clear();
  layerState.container.destroy();
}
