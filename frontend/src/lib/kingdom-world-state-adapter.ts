/**
 * Kingdom World State Adapter
 * 
 * Adapts the world state model to the existing rendering system.
 * This bridge layer ensures backward compatibility while introducing
 * the new state-driven architecture.
 * 
 * Source of Truth:
 * - docs/KINGDOM-WORLD-STATE-MODEL.md
 */

import { Container, Graphics, Text, TextStyle } from 'pixi.js';
import {
  KingdomWorldState,
  AgentEntity,
  TaskQuest,
  PipelineRoute,
  Landmark,
  FailureThreat,
  SystemHealth,
} from './kingdom-world-state-types';
import { getMockWorldState } from './kingdom-world-state-provider';
import {
  KingdomLandmark,
  KingdomMap,
  KingdomRoad,
  DOMAIN_COLORS,
  HEALTH_COLORS,
  ACTIVITY_COLORS,
  KINGDOM_MAP_CONFIG,
} from './kingdom-tilemap-types';

// ============================================================
// ADAPTER TYPES
// ============================================================

export interface WorldStateRenderOptions {
  tileSize: number;
  showAgents: boolean;
  showTasks: boolean;
  showPipelines: boolean;
  selectedLandmarkId: string | null;
  hoveredLandmarkId: string | null;
  selectedAgentId: string | null;
  hoveredAgentId: string | null;
  zoomLevel: number;
}

// ============================================================
// STATE TO LANDMARK ADAPTER
// ============================================================

/**
 * Convert world state landmarks to the existing KingdomLandmark format.
 */
export function adaptLandmarksFromState(state: KingdomWorldState): KingdomLandmark[] {
  return state.landmarks.map(landmark => ({
    id: landmark.id,
    name: landmark.name,
    domain: landmark.domain,
    description: landmark.description,
    tileX: landmark.tileX,
    tileY: landmark.tileY,
    tileWidth: landmark.tileWidth,
    tileHeight: landmark.tileHeight,
    icon: landmark.icon,
    buildingColor: landmark.buildingColor,
    roofColor: landmark.roofColor,
    health: landmark.health,
    activity: landmark.activity,
    activeTaskCount: landmark.activeTaskCount,
    errorCount: landmark.errorCount,
    agents: landmark.agentIds,
    connections: landmark.connectionIds,
  }));
}

/**
 * Convert world state pipelines to the existing KingdomRoad format.
 */
export function adaptRoadsFromState(state: KingdomWorldState): KingdomRoad[] {
  return state.pipelines.map(pipeline => ({
    id: pipeline.id,
    name: pipeline.name,
    path: pipeline.path,
    width: pipeline.width,
    style: pipeline.style === 'main' || pipeline.style === 'secondary' ? 'stone' : 'brick',
  }));
}

// ============================================================
// AGENT RENDERING FROM STATE
// ============================================================

/**
 * Render agents from world state.
 */
export function renderAgentsFromState(
  state: KingdomWorldState,
  options: WorldStateRenderOptions
): Container {
  const container = new Container();
  
  if (!options.showAgents) return container;
  
  for (const agent of state.agents) {
    // Get the landmark where agent is located
    const landmark = state.landmarkMap.get(agent.locationId);
    if (!landmark) continue;
    
    // Calculate position within the landmark
    const baseX = (landmark.tileX + landmark.tileWidth / 2) * options.tileSize;
    const baseY = (landmark.tileY + landmark.tileHeight / 2) * options.tileSize;
    
    // Offset agents within the building
    const agentIndex = landmark.agents.findIndex(a => a.id === agent.id);
    const offsetX = (agentIndex % 3 - 1) * 24;
    const offsetY = Math.floor(agentIndex / 3) * 24;
    
    const x = baseX + offsetX;
    const y = baseY + offsetY;
    
    // Create agent marker
    const graphics = new Graphics();
    const isSelected = agent.id === options.selectedAgentId;
    const isHovered = agent.id === options.hoveredAgentId;
    
    // Agent circle
    const radius = isSelected ? 14 : isHovered ? 12 : 10;
    const domainColor = DOMAIN_COLORS[agent.domain];
    
    // Glow for selected/hovered
    if (isSelected || isHovered) {
      graphics.circle(0, 0, radius + 4);
      graphics.fill({ color: domainColor.glow, alpha: 0.4 });
    }
    
    // Main circle
    graphics.circle(0, 0, radius);
    graphics.fill(domainColor.primary);
    
    // Status indicator
    const statusColor = agent.status === 'working' ? 0x22c55e :
                        agent.status === 'waiting' ? 0xf59e0b :
                        agent.status === 'blocked' ? 0xef4444 :
                        agent.status === 'offline' ? 0x6b7280 : 0x9ca3af;
    graphics.circle(radius - 2, -radius + 2, 4);
    graphics.fill(statusColor);
    
    graphics.position.set(x, y);
    container.addChild(graphics);
    
    // Agent label (show on hover or zoom)
    if ((isHovered || options.zoomLevel >= 1.0) && options.zoomLevel >= 0.7) {
      const label = new Text({
        text: agent.name,
        style: new TextStyle({
          fontFamily: 'sans-serif',
          fontSize: Math.max(10, 12 / options.zoomLevel),
          fill: 0xffffff,
          fontWeight: isSelected ? 'bold' : 'normal',
        }),
      });
      label.anchor.set(0.5, 0);
      label.position.set(x, y + radius + 4);
      container.addChild(label);
    }
  }
  
  return container;
}

// ============================================================
// TASK/QUEST RENDERING FROM STATE
// ============================================================

const MARKER_COLORS = {
  task: 0x3b82f6,
  quest: 0xf59e0b,
  alert: 0xf97316,
  error: 0xef4444,
  success: 0x22c55e,
};

const MARKER_ICONS = {
  task: '●',
  quest: '★',
  alert: '⚠',
  error: '✕',
  success: '✓',
};

/**
 * Render task/quest markers from world state.
 */
export function renderTasksFromState(
  state: KingdomWorldState,
  options: WorldStateRenderOptions
): Container {
  const container = new Container();
  
  if (!options.showTasks) return container;
  
  for (const task of state.tasks) {
    // Get the landmark where task is located
    const landmark = state.landmarkMap.get(task.locationId);
    if (!landmark) continue;
    
    // Position at top of building
    const x = (landmark.tileX + landmark.tileWidth / 2) * options.tileSize;
    const y = landmark.tileY * options.tileSize - 16;
    
    // Calculate offset for multiple tasks
    const taskIndex = landmark.tasks.findIndex(t => t.id === task.id);
    const offsetX = (taskIndex % 5 - 2) * 20;
    
    const markerColor = MARKER_COLORS[task.markerType];
    const markerIcon = MARKER_ICONS[task.markerType];
    
    // Marker background
    const graphics = new Graphics();
    graphics.roundRect(-12, -12, 24, 24, 4);
    graphics.fill({ color: 0x1f2937, alpha: 0.9 });
    graphics.stroke({ color: markerColor, width: 2 });
    
    // Priority indicator
    if (task.priority === 'high' || task.priority === 'critical') {
      graphics.rect(-14, -14, 4, 4);
      graphics.fill(task.priority === 'critical' ? 0xef4444 : 0xf59e0b);
    }
    
    graphics.position.set(x + offsetX, y);
    container.addChild(graphics);
    
    // Marker icon
    const icon = new Text({
      text: markerIcon,
      style: new TextStyle({
        fontFamily: 'sans-serif',
        fontSize: 14,
        fill: markerColor,
        fontWeight: 'bold',
      }),
    });
    icon.anchor.set(0.5, 0.5);
    icon.position.set(x + offsetX, y);
    container.addChild(icon);
    
    // Progress bar for in-progress tasks
    if (task.progress > 0 && task.progress < 100) {
      const progressBg = new Graphics();
      progressBg.rect(-10, 10, 20, 3);
      progressBg.fill({ color: 0x374151, alpha: 0.8 });
      
      const progressFill = new Graphics();
      progressFill.rect(-10, 10, 20 * (task.progress / 100), 3);
      progressFill.fill(markerColor);
      
      progressBg.position.set(x + offsetX, y);
      progressFill.position.set(x + offsetX, y);
      container.addChild(progressBg);
      container.addChild(progressFill);
    }
  }
  
  return container;
}

// ============================================================
// PIPELINE RENDERING FROM STATE
// ============================================================

/**
 * Render pipelines from world state with traffic indication.
 */
export function renderPipelinesFromState(
  state: KingdomWorldState,
  options: WorldStateRenderOptions
): Container {
  const container = new Container();
  
  if (!options.showPipelines) return container;
  
  for (const pipeline of state.pipelines) {
    if (pipeline.path.length < 2) continue;
    
    const graphics = new Graphics();
    
    // Base color
    const baseColor = pipeline.color;
    const statusAlpha = pipeline.status === 'active' ? 0.8 :
                        pipeline.status === 'idle' ? 0.4 :
                        pipeline.status === 'congested' ? 0.9 :
                        0.3;
    
    // Draw road path
    const points = pipeline.path.map(p => ({
      x: p.x * options.tileSize + options.tileSize / 2,
      y: p.y * options.tileSize + options.tileSize / 2,
    }));
    
    // Road bed
    graphics.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      graphics.lineTo(points[i].x, points[i].y);
    }
    graphics.stroke({
      color: 0x374151,
      width: pipeline.width * options.tileSize + 4,
      cap: 'round',
      join: 'round',
    });
    
    // Road surface
    graphics.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      graphics.lineTo(points[i].x, points[i].y);
    }
    graphics.stroke({
      color: baseColor,
      width: pipeline.width * options.tileSize,
      cap: 'round',
      join: 'round',
      alpha: statusAlpha,
    });
    
    // Traffic indicators for active pipelines
    if (pipeline.status === 'active' && pipeline.activeTaskCount > 0) {
      const midIndex = Math.floor(points.length / 2);
      const midPoint = points[midIndex];
      
      const trafficIndicator = new Graphics();
      trafficIndicator.circle(midPoint.x, midPoint.y, 6);
      trafficIndicator.fill(0x22c55e);
      
      const countLabel = new Text({
        text: String(pipeline.activeTaskCount),
        style: new TextStyle({
          fontFamily: 'sans-serif',
          fontSize: 8,
          fill: 0xffffff,
          fontWeight: 'bold',
        }),
      });
      countLabel.anchor.set(0.5, 0.5);
      countLabel.position.set(midPoint.x, midPoint.y);
      
      container.addChild(trafficIndicator);
      container.addChild(countLabel);
    }
    
    container.addChild(graphics);
  }
  
  return container;
}

// ============================================================
// FAILURE RENDERING FROM STATE
// ============================================================

/**
 * Render failure markers from world state.
 */
export function renderFailuresFromState(
  state: KingdomWorldState,
  options: WorldStateRenderOptions
): Container {
  const container = new Container();
  
  const activeFailures = state.failures.filter(f => !f.isResolved);
  
  for (const failure of activeFailures) {
    const landmark = state.landmarkMap.get(failure.locationId);
    if (!landmark) continue;
    
    // Position at corner of building
    const x = (landmark.tileX + landmark.tileWidth) * options.tileSize - 8;
    const y = landmark.tileY * options.tileSize + 8;
    
    const graphics = new Graphics();
    
    // Severity-based styling
    const color = failure.severity === 'fatal' ? 0x7f1d1d :
                  failure.severity === 'critical' ? 0xef4444 :
                  failure.severity === 'error' ? 0xf97316 :
                  0xfbbf24;
    
    // Alert circle
    graphics.circle(0, 0, 10);
    graphics.fill(color);
    
    // Pulse animation would go here in future
    
    graphics.position.set(x, y);
    container.addChild(graphics);
    
    // Icon
    const icon = new Text({
      text: '!',
      style: new TextStyle({
        fontFamily: 'sans-serif',
        fontSize: 14,
        fill: 0xffffff,
        fontWeight: 'bold',
      }),
    });
    icon.anchor.set(0.5, 0.5);
    icon.position.set(x, y);
    container.addChild(icon);
  }
  
  return container;
}

// ============================================================
// COMPOSITE STATE RENDERER
// ============================================================

export interface StateRenderLayers {
  agentsLayer: Container;
  tasksLayer: Container;
  pipelinesLayer: Container;
  failuresLayer: Container;
}

/**
 * Render all state-driven layers.
 */
export function renderWorldStateLayers(
  state: KingdomWorldState,
  options: WorldStateRenderOptions
): StateRenderLayers {
  return {
    agentsLayer: renderAgentsFromState(state, options),
    tasksLayer: renderTasksFromState(state, options),
    pipelinesLayer: renderPipelinesFromState(state, options),
    failuresLayer: renderFailuresFromState(state, options),
  };
}

// ============================================================
// DATA ADAPTER (singleton access)
// ============================================================

/**
 * Adapter for accessing world state data in rendering context.
 */
export const worldStateAdapter = {
  /**
   * Get the current world state.
   */
  getState(): KingdomWorldState {
    return getMockWorldState();
  },
  
  /**
   * Get landmarks from state.
   */
  getLandmarks(): Landmark[] {
    return this.getState().landmarks;
  },
  
  /**
   * Get a landmark by ID.
   */
  getLandmark(id: string): Landmark | undefined {
    return this.getState().landmarkMap.get(id);
  },
  
  /**
   * Get agents from state.
   */
  getAgents(): AgentEntity[] {
    return this.getState().agents;
  },
  
  /**
   * Get tasks from state.
   */
  getTasks(): TaskQuest[] {
    return this.getState().tasks;
  },
  
  /**
   * Get pipelines from state.
   */
  getPipelines(): PipelineRoute[] {
    return this.getState().pipelines;
  },
  
  /**
   * Get system health.
   */
  getSystemHealth(): SystemHealth {
    return this.getState().systemHealth;
  },
  
  /**
   * Get adapted landmarks in existing format.
   */
  getAdaptedLandmarks(): KingdomLandmark[] {
    return adaptLandmarksFromState(this.getState());
  },
  
  /**
   * Get adapted roads in existing format.
   */
  getAdaptedRoads(): KingdomRoad[] {
    return adaptRoadsFromState(this.getState());
  },
};
