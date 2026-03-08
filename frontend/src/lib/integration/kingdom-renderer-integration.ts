/**
 * Kingdom Renderer Integration
 * 
 * Bridges the adapter system with the Kingdom tilemap renderer.
 * Provides functions to render Kingdom view models using the visual helpers.
 * 
 * This module connects:
 * - Adapter data (KingdomViewModel from view-models.ts)
 * - Visual rendering (functions from kingdom-visual-helpers.ts)
 * - Tilemap structure (KingdomMap from kingdom-tilemap-types.ts)
 */

import { Container, Graphics, Text, TextStyle } from 'pixi.js';
import type { KingdomViewModel, KingdomAgent, KingdomRoad, KingdomDistrict } from '../adapters/view-models';
import type { AgentState } from '../adapters/adapter-interfaces';
import type { KingdomMap, KingdomLandmark, AgentDomain } from '../kingdom-tilemap-types';
import { DOMAIN_COLORS as TILE_DOMAIN_COLORS } from '../kingdom-tilemap-types';
import {
  renderRoadPath,
  renderDistrictZone,
  renderMarker,
  renderAgentPresence,
  renderWeatherOverlay,
  renderQuestMarker,
} from '../kingdom-visual-helpers';
import {
  DOMAIN_THEMES,
  HEALTH_STATUS_STYLES,
  WEATHER_OVERLAYS,
  DISTRICT_COLORS,
} from '../visual-theme';

// ============================================================
// TYPES
// ============================================================

export interface KingdomRenderOptions {
  tileSize: number;
  showGrid?: boolean;
  showLabels?: boolean;
  showWeather?: boolean;
  showAgents?: boolean;
  showRoads?: boolean;
  showDistricts?: boolean;
  selectedAgentId?: string | null;
  hoveredAgentId?: string | null;
  zoomLevel?: number;
}

export interface KingdomRenderResult {
  weatherLayer: Container;
  districtsLayer: Container;
  roadsLayer: Container;
  agentLayer: Container;
  markersLayer: Container;
}

// ============================================================
// HELPER: Map domain names to visual theme domains
// ============================================================

type DistrictKey = keyof typeof DISTRICT_COLORS;
type HealthStatus = keyof typeof HEALTH_STATUS_STYLES;
type WeatherKey = keyof typeof WEATHER_OVERLAYS;

function mapAgentDomainToDistrict(domain: AgentState['domain']): DistrictKey {
  const mapping: Record<AgentState['domain'], DistrictKey> = {
    planner: 'planner' as DistrictKey,
    builder: 'builder' as DistrictKey,
    workbench: 'workbench' as DistrictKey,
    neutral: 'neutral' as DistrictKey,
  };
  return mapping[domain] ?? 'neutral';
}

function mapAgentDomainToAgentStyle(domain: AgentState['domain']): AgentDomain {
  const mapping: Record<AgentState['domain'], AgentDomain> = {
    planner: 'planner',
    builder: 'builder',
    workbench: 'workbench',
    neutral: 'neutral',
  };
  return mapping[domain] ?? 'neutral';
}

function mapHealthToStatus(health: AgentState['health']): HealthStatus {
  const mapping: Record<AgentState['health'], HealthStatus> = {
    healthy: 'healthy',
    degraded: 'degraded',
    critical: 'critical',
    offline: 'offline',
  };
  return mapping[health] ?? 'offline';
}

function mapViewModelWeather(weather: KingdomViewModel['globalWeather']): WeatherKey {
  return weather as WeatherKey;
}

// ============================================================
// DISTRICT RENDERING
// ============================================================

/**
 * Render district zones from Kingdom view model
 */
export function renderDistrictsFromViewModel(
  viewModel: KingdomViewModel,
  options: KingdomRenderOptions
): Container {
  const container = new Container();
  
  if (!options.showDistricts) return container;
  
  const zoom = options.zoomLevel ?? 1.0;
  
  for (const district of viewModel.districts) {
    const districtKey = mapAgentDomainToDistrict(district.domain);
    
    // Render district zone with proper function signature
    renderDistrictZone(
      container,
      district.bounds.x,
      district.bounds.y,
      district.bounds.width,
      district.bounds.height,
      districtKey,
      options.tileSize,
      zoom
    );
  }
  
  return container;
}

// ============================================================
// ROAD RENDERING
// ============================================================

/**
 * Convert road status to road style key
 */
function roadStatusToStyle(road: KingdomRoad): 'primary' | 'secondary' | 'connection' | 'data_flow' {
  if (road.status === 'blocked') return 'connection';  // Arcane/unusual styling for blocked
  if (road.trafficLevel > 0.6) return 'primary';       // High-traffic = main road
  return 'secondary';                                   // Normal traffic = dirt path
}

/**
 * Render roads from Kingdom view model
 */
export function renderRoadsFromViewModel(
  viewModel: KingdomViewModel,
  options: KingdomRenderOptions
): Container {
  const container = new Container();
  
  if (!options.showRoads) return container;
  
  const zoom = options.zoomLevel ?? 1.0;
  
  for (const road of viewModel.roads) {
    // Build path array from road points (these are already in tile coordinates)
    const path = [
      { x: road.from.x, y: road.from.y },
      ...(road.via ?? []),
      { x: road.to.x, y: road.to.y },
    ];
    
    const styleKey = roadStatusToStyle(road);
    
    renderRoadPath(
      container,
      path,
      options.tileSize,
      styleKey,
      zoom
    );
  }
  
  return container;
}

// ============================================================
// AGENT RENDERING
// ============================================================

/**
 * Render agents from Kingdom view model
 */
export function renderAgentsFromViewModel(
  viewModel: KingdomViewModel,
  options: KingdomRenderOptions
): Container {
  const container = new Container();
  
  if (!options.showAgents) return container;
  
  const zoom = options.zoomLevel ?? 1.0;
  
  for (const agent of viewModel.agents) {
    const isSelected = agent.id === options.selectedAgentId;
    const isHovered = agent.id === options.hoveredAgentId;
    
    // Convert tile position to pixel position (centered in tile)
    const pixelX = agent.position.x * options.tileSize + options.tileSize / 2;
    const pixelY = agent.position.y * options.tileSize + options.tileSize / 2;
    
    const domainKey = mapAgentDomainToAgentStyle(agent.domain);
    const isActive = agent.status === 'active' || agent.status === 'busy';
    
    // Render agent presence
    renderAgentPresence(
      container,
      pixelX,
      pixelY,
      domainKey,
      isActive,
      zoom
    );
    
    // Add selection highlight
    if (isSelected || isHovered) {
      const highlight = new Graphics();
      const highlightSize = options.tileSize / 2;
      highlight.circle(pixelX, pixelY, highlightSize);
      highlight.stroke({
        color: isSelected ? 0xffd700 : 0xffffff,
        width: isSelected ? 3 : 2,
        alpha: 0.8,
      });
      container.addChild(highlight);
    }
    
    // Add name label when selected/hovered
    if ((isSelected || isHovered) && options.showLabels !== false) {
      const labelStyle = new TextStyle({
        fontSize: 10,
        fill: 0xffffff,
        fontWeight: 'bold',
        dropShadow: {
          color: 0x000000,
          blur: 2,
          distance: 1,
          alpha: 0.8,
        },
      });
      const label = new Text({
        text: agent.name,
        style: labelStyle,
      });
      label.anchor.set(0.5, 0);
      label.position.set(pixelX, pixelY + options.tileSize / 2 + 4);
      container.addChild(label);
    }
  }
  
  return container;
}

// ============================================================
// WEATHER OVERLAY
// ============================================================

/**
 * Render weather overlay
 */
export function renderWeatherFromViewModel(
  viewModel: KingdomViewModel,
  width: number,
  height: number,
  options: KingdomRenderOptions
): Container {
  const container = new Container();
  
  if (options.showWeather === false) return container;
  
  const weatherKey = mapViewModelWeather(viewModel.globalWeather);
  renderWeatherOverlay(container, width, height, weatherKey);
  
  return container;
}

// ============================================================
// MARKERS RENDERING
// ============================================================

/**
 * Render status markers from threats and task states
 */
export function renderMarkersFromViewModel(
  viewModel: KingdomViewModel,
  options: KingdomRenderOptions
): Container {
  const container = new Container();
  
  const zoom = options.zoomLevel ?? 1.0;
  
  // Add markers for agents with issues
  for (const agent of viewModel.agents) {
    const pixelX = agent.position.x * options.tileSize + options.tileSize / 2;
    const pixelY = agent.position.y * options.tileSize;
    
    if (agent.health === 'critical') {
      renderMarker(container, pixelX, pixelY - 10, 'error', zoom);
    } else if (agent.health === 'offline') {
      renderMarker(container, pixelX, pixelY - 10, 'alert', zoom);  // Alert for offline
    } else if (agent.health === 'degraded') {
      renderMarker(container, pixelX, pixelY - 10, 'alert', zoom);  // Alert for degraded
    }
    
    // Quest marker for active tasks
    if (agent.currentTask && agent.status === 'active') {
      const questX = pixelX + options.tileSize / 2;
      const questY = pixelY + options.tileSize / 2;
      
      renderQuestMarker(
        container,
        questX,
        questY,
        'normal', // Default priority for tasks
        agent.currentTask.progress ?? 0,
        zoom
      );
    }
  }
  
  return container;
}

// ============================================================
// MAIN INTEGRATION FUNCTION
// ============================================================

/**
 * Render complete Kingdom visualization from view model
 * 
 * This function takes adapter data (KingdomViewModel) and produces
 * PixiJS containers ready to be added to the stage.
 */
export function renderKingdomFromViewModel(
  viewModel: KingdomViewModel,
  mapWidth: number,
  mapHeight: number,
  options: KingdomRenderOptions
): KingdomRenderResult {
  const fullOptions: Required<KingdomRenderOptions> = {
    tileSize: options.tileSize,
    showGrid: options.showGrid ?? false,
    showLabels: options.showLabels ?? true,
    showWeather: options.showWeather ?? true,
    showAgents: options.showAgents ?? true,
    showRoads: options.showRoads ?? true,
    showDistricts: options.showDistricts ?? true,
    selectedAgentId: options.selectedAgentId ?? null,
    hoveredAgentId: options.hoveredAgentId ?? null,
    zoomLevel: options.zoomLevel ?? 1.0,
  };
  
  return {
    weatherLayer: renderWeatherFromViewModel(viewModel, mapWidth, mapHeight, fullOptions),
    districtsLayer: renderDistrictsFromViewModel(viewModel, fullOptions),
    roadsLayer: renderRoadsFromViewModel(viewModel, fullOptions),
    agentLayer: renderAgentsFromViewModel(viewModel, fullOptions),
    markersLayer: renderMarkersFromViewModel(viewModel, fullOptions),
  };
}

// ============================================================
// LEGACY BRIDGE: Convert existing KingdomMap to use visual helpers
// ============================================================

/**
 * Enhance existing renderKingdomLayers with visual-helper-based elements
 * 
 * This allows gradual migration from the original tilemap renderer
 * to the new view-model-based rendering.
 */
export function enhanceKingdomLayers(
  existingLayers: {
    backgroundLayer: Container;
    terrainLayer: Container;
    districtsLayer: Container;
    roadsLayer: Container;
    buildingsLayer: Container;
    decorationsLayer: Container;
    markersLayer: Container;
    highlightLayer: Container;
    labelsLayer: Container;
  },
  weatherType: 'clear' | 'cloudy' | 'stormy' | 'corrupted',
  mapWidth: number,
  mapHeight: number
): void {
  // Add weather overlay to highlight layer
  renderWeatherOverlay(
    existingLayers.highlightLayer,
    mapWidth,
    mapHeight,
    weatherType as WeatherKey
  );
}
