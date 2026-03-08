'use client';

/**
 * PixiJS World Canvas
 * 
 * Main canvas component that initializes PixiJS and renders the 2D tile-based world.
 * Uses pixi-viewport for pan/zoom controls.
 * 
 * Part of Phase 4 (World Visualization) - Now using tile-based rendering.
 * Extended in Phase 4.4 for visible agent entities.
 * Extended in Phase 4.5 for quest movement and road visualization.
 * 
 * INTERACTION LAYER:
 * - Uses WorldInteractionContext for hover/selection state
 * - Computes screen positions for overlay anchoring
 * - Communicates via context, not callbacks
 * 
 * AGENT ENTITY LAYER:
 * - Renders visible agent tokens tied to world state
 * - Supports hover/select interactions
 * - Animated presence effects
 * 
 * QUEST/ROAD LAYER (Phase 4.5):
 * - Renders roads between landmarks
 * - Renders moving quest markers
 * - Animated quest movement along routes
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Application, Container, Graphics, Text, TextStyle } from 'pixi.js';
import { Viewport } from 'pixi-viewport';
import { useWorldState } from '@/context/WorldStateContext';
import { useWorldInteraction } from '@/context/WorldInteractionContext';
import { 
  CAMERA_CONFIG,
  STATUS_COLORS,
} from '@/lib/world-constants';
import { WorldAgent } from '@/lib/world-types';

// Tile-based world system
import { getKingdomWorldMap, KINGDOM_CONFIG, KINGDOM_LANDMARKS } from '@/lib/kingdom-world-data';
import { renderWorldLayers } from '@/lib/world-renderer';
import { tileToPixel } from '@/lib/tile-types';

// Visual effects system
import { 
  createEffectsLayer, 
  updateEffectsLayer, 
  EffectsLayerState,
  DEFAULT_EFFECT_CONFIG 
} from '@/lib/world-visual-effects';

// Agent entity system (Phase 4.4)
import { 
  getWorldAgentEntities,
  getAgentWorldPosition,
  DEFAULT_AGENT_VISUAL_CONFIG,
} from '@/lib/world-agent-entities';
import {
  createAgentEntityLayer,
  updateAgentEntityLayer,
  AgentEntityLayerState,
} from '@/lib/agent-entity-renderer';

// Quest and road system (Phase 4.5)
import {
  getWorldQuests,
  getQuestWorldPosition,
  updateAllQuests,
  DEFAULT_QUEST_VISUAL_CONFIG,
} from '@/lib/world-quest-system';
import {
  createQuestLayer,
  updateQuestLayer,
  QuestLayerState,
} from '@/lib/quest-entity-renderer';
import {
  createRoadLayer,
  updateRoadLayer,
  getActiveRouteIds,
  RoadLayerState,
  DEFAULT_ROAD_CONFIG,
} from '@/lib/road-renderer';

// Weather layer system (Phase 4.6)
import {
  createWeatherLayer,
  updateWeatherLayer,
  createScreenWeatherOverlay,
  updateScreenWeatherOverlay,
  resizeScreenWeatherOverlay,
  WeatherLayerState,
  ScreenWeatherOverlayState,
} from '@/lib/weather-layer-renderer';
import {
  getInterpolatedVisuals,
  startDemoWeatherCycle,
} from '@/lib/world-health-weather';

// Incident layer system (Phase 4.7)
import {
  createIncidentLayer,
  updateIncidentLayer,
  setupIncidentInteraction,
  updateIncidentInteraction,
  IncidentLayerState,
  DEFAULT_INCIDENT_CONFIG,
} from '@/lib/incident-layer-renderer';
import {
  getWorldIncidents,
  getIncidentWorldPosition,
  startDemoIncidentCycle,
} from '@/lib/world-incident-system';

interface PixiWorldCanvasProps {
  onReady?: () => void;
}

// World dimensions from tile config
const WORLD_WIDTH = KINGDOM_CONFIG.width * KINGDOM_CONFIG.tileSize;
const WORLD_HEIGHT = KINGDOM_CONFIG.height * KINGDOM_CONFIG.tileSize;

export default function PixiWorldCanvas({ onReady }: PixiWorldCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<Application | null>(null);
  const viewportRef = useRef<Viewport | null>(null);
  const effectsRef = useRef<EffectsLayerState | null>(null);
  const agentEntityLayerRef = useRef<AgentEntityLayerState | null>(null);
  const roadLayerRef = useRef<RoadLayerState | null>(null);
  const questLayerRef = useRef<QuestLayerState | null>(null);
  const weatherLayerRef = useRef<WeatherLayerState | null>(null);
  const screenWeatherRef = useRef<ScreenWeatherOverlayState | null>(null);
  const incidentLayerRef = useRef<IncidentLayerState | null>(null);
  const [isReady, setIsReady] = useState(false);
  // Counter to force re-render when viewport is set (fixes React Strict Mode race condition)
  const [viewportVersion, setViewportVersion] = useState(0);
  
  // Use WorldInteractionContext for landmark and agent entity state
  const { 
    selectedLandmarkId,
    hoveredLandmarkId,
    selectLandmark,
    hoverLandmark,
    updateLandmarkScreenPosition,
    setViewportScale,
    // Agent entity interactions
    selectedAgentEntityId,
    hoveredAgentEntityId,
    selectAgentEntity,
    hoverAgentEntity,
    updateAgentEntityScreenPosition,
    // Quest interactions
    selectedQuestId,
    hoveredQuestId,
    selectQuest,
    hoverQuest,
    updateQuestScreenPosition,
    // Incident interactions
    selectedIncidentId,
    hoveredIncidentId,
    selectIncident,
    hoverIncident,
    updateIncidentScreenPosition,
  } = useWorldInteraction();
  
  const { 
    state, 
    loadingState, 
    selectAgent, 
    selectZone,
    selectedAgentId,
    selectedZoneId 
  } = useWorldState();
  
  // Get world agent entities
  const worldAgentEntities = getWorldAgentEntities();
  
  // Update screen positions for all agent entities
  const updateAllAgentEntityPositions = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    
    const config = DEFAULT_AGENT_VISUAL_CONFIG;
    
    for (const agent of worldAgentEntities) {
      const worldPos = getAgentWorldPosition(agent);
      const radius = config.tokenRadius + config.haloOffset;
      
      // Convert to screen space
      const screenCenter = viewport.toScreen(worldPos.x, worldPos.y);
      const screenTopLeft = viewport.toScreen(worldPos.x - radius, worldPos.y - radius);
      const screenBottomRight = viewport.toScreen(worldPos.x + radius, worldPos.y + radius);
      
      updateAgentEntityScreenPosition(agent.id, 
        { x: screenCenter.x, y: screenCenter.y }, 
        {
          left: screenTopLeft.x,
          top: screenTopLeft.y,
          right: screenBottomRight.x,
          bottom: screenBottomRight.y,
          width: screenBottomRight.x - screenTopLeft.x,
          height: screenBottomRight.y - screenTopLeft.y,
        }
      );
    }
  }, [worldAgentEntities, updateAgentEntityScreenPosition]);
  
  // Get world quests for position updates
  const worldQuests = getWorldQuests();
  
  // Update screen positions for all quests
  const updateAllQuestPositions = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    
    const config = DEFAULT_QUEST_VISUAL_CONFIG;
    
    for (const quest of worldQuests) {
      const worldPos = getQuestWorldPosition(quest);
      if (!worldPos) continue; // Skip quests without valid position
      
      const radius = config.scrollWidth; // Use scroll width as approximate radius
      
      // Convert to screen space
      const screenCenter = viewport.toScreen(worldPos.x, worldPos.y);
      const screenTopLeft = viewport.toScreen(worldPos.x - radius, worldPos.y - radius);
      const screenBottomRight = viewport.toScreen(worldPos.x + radius, worldPos.y + radius);
      
      updateQuestScreenPosition(quest.id, 
        { x: screenCenter.x, y: screenCenter.y }, 
        {
          left: screenTopLeft.x,
          top: screenTopLeft.y,
          right: screenBottomRight.x,
          bottom: screenBottomRight.y,
          width: screenBottomRight.x - screenTopLeft.x,
          height: screenBottomRight.y - screenTopLeft.y,
        }
      );
    }
  }, [worldQuests, updateQuestScreenPosition]);
  
  // Get world incidents for position updates (Phase 4.7)
  const worldIncidents = getWorldIncidents();
  
  // Update screen positions for all incidents (Phase 4.7)
  const updateAllIncidentPositions = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    
    const config = DEFAULT_INCIDENT_CONFIG;
    
    for (const incident of worldIncidents) {
      const worldPos = getIncidentWorldPosition(incident);
      if (!worldPos) continue; // Skip incidents without valid position
      
      const radius = config.markerSize;
      
      // Convert to screen space
      const screenCenter = viewport.toScreen(worldPos.x, worldPos.y);
      const screenTopLeft = viewport.toScreen(worldPos.x - radius, worldPos.y - radius);
      const screenBottomRight = viewport.toScreen(worldPos.x + radius, worldPos.y + radius);
      
      updateIncidentScreenPosition(incident.id, 
        { x: screenCenter.x, y: screenCenter.y }, 
        {
          left: screenTopLeft.x,
          top: screenTopLeft.y,
          right: screenBottomRight.x,
          bottom: screenBottomRight.y,
          width: screenBottomRight.x - screenTopLeft.x,
          height: screenBottomRight.y - screenTopLeft.y,
        }
      );
    }
  }, [worldIncidents, updateIncidentScreenPosition]);
  
  // Update screen positions for all landmarks
  const updateAllLandmarkPositions = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    
    for (const landmark of KINGDOM_LANDMARKS) {
      // Get world-space bounds
      const worldX = landmark.tileX * KINGDOM_CONFIG.tileSize;
      const worldY = landmark.tileY * KINGDOM_CONFIG.tileSize;
      const worldW = landmark.tileWidth * KINGDOM_CONFIG.tileSize;
      const worldH = landmark.tileHeight * KINGDOM_CONFIG.tileSize;
      
      // Convert to screen space
      const screenTopLeft = viewport.toScreen(worldX, worldY);
      const screenBottomRight = viewport.toScreen(worldX + worldW, worldY + worldH);
      
      // Center point for overlay positioning
      const centerX = (screenTopLeft.x + screenBottomRight.x) / 2;
      const centerY = (screenTopLeft.y + screenBottomRight.y) / 2;
      
      updateLandmarkScreenPosition(landmark.id, { x: centerX, y: centerY }, {
        left: screenTopLeft.x,
        top: screenTopLeft.y,
        right: screenBottomRight.x,
        bottom: screenBottomRight.y,
        width: screenBottomRight.x - screenTopLeft.x,
        height: screenBottomRight.y - screenTopLeft.y,
      });
    }
    
    // Update viewport scale for context
    setViewportScale(viewport.scaled);
    
    // Also update agent entity positions
    updateAllAgentEntityPositions();
    
    // Also update quest positions
    updateAllQuestPositions();
    
    // Also update incident positions (Phase 4.7)
    updateAllIncidentPositions();
  }, [updateLandmarkScreenPosition, setViewportScale, updateAllAgentEntityPositions, updateAllQuestPositions, updateAllIncidentPositions]);

  // Initialize PixiJS application
  useEffect(() => {
    console.log('[PixiWorld] Init effect - canvasRef:', !!canvasRef.current, ', appRef:', !!appRef.current);
    if (!canvasRef.current || appRef.current) return;

    const initPixi = async () => {
      try {
        console.log('[PixiWorld] Creating Application...');
        // Create PixiJS application
        const app = new Application();
        
        await app.init({
          width: window.innerWidth,
          height: window.innerHeight,
          backgroundColor: KINGDOM_CONFIG.skyGradientTop,
          resolution: window.devicePixelRatio || 1,
          autoDensity: true,
          antialias: true,
        });

        console.log('[PixiWorld] App initialized, appending canvas...');
        // Clear any existing canvases (React Strict Mode creates duplicates)
        while (canvasRef.current!.firstChild) {
          canvasRef.current!.removeChild(canvasRef.current!.firstChild);
        }
        // Append canvas to DOM
        canvasRef.current!.appendChild(app.canvas as HTMLCanvasElement);
        console.log('[PixiWorld] Canvas element appended to DOM');
        appRef.current = app;

        // Create viewport with pan/zoom
        const viewport = new Viewport({
          screenWidth: window.innerWidth,
          screenHeight: window.innerHeight,
          worldWidth: WORLD_WIDTH,
          worldHeight: WORLD_HEIGHT,
          events: app.renderer.events,
        });

        // Enable viewport interactions
        viewport
          .drag()
          .pinch()
          .wheel({ smooth: 3 })
          .decelerate({ friction: 0.95 })
          .clampZoom({ 
            minScale: CAMERA_CONFIG.minZoom, 
            maxScale: CAMERA_CONFIG.maxZoom 
          })
          .clamp({ direction: 'all' });

        // Center viewport on the main landmark (Strategium)
        const mainLandmark = KINGDOM_LANDMARKS.find(l => l.domain === 'planner');
        if (mainLandmark) {
          const centerTileX = mainLandmark.tileX + mainLandmark.tileWidth / 2;
          const centerTileY = mainLandmark.tileY + mainLandmark.tileHeight / 2;
          const centerPixel = tileToPixel({ tileX: centerTileX, tileY: centerTileY }, KINGDOM_CONFIG.tileSize);
          console.log('[PixiWorld] Centering on landmark:', mainLandmark.name, 'at pixel:', centerPixel);
          viewport.moveCenter(centerPixel.x, centerPixel.y);
        } else {
          console.log('[PixiWorld] No planner landmark, centering on world center');
          viewport.moveCenter(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);
        }
        
        // Set initial scale to see more of the world
        viewport.setZoom(0.8);
        console.log('[PixiWorld] Viewport center:', viewport.center, 'scale:', viewport.scale.x);

        app.stage.addChild(viewport);
        viewportRef.current = viewport;
        console.log('[PixiWorld] Viewport set, viewportRef.current:', !!viewportRef.current);
        
        // === Screen-Space Weather Overlay (Phase 4.6) ===
        const screenWeather = createScreenWeatherOverlay(window.innerWidth, window.innerHeight);
        screenWeatherRef.current = screenWeather;
        app.stage.addChild(screenWeather.container);
        console.log('[PixiWorld] Screen weather overlay added');
        
        // Start demo weather cycle for visual demonstration
        startDemoWeatherCycle(10000); // Cycle every 10 seconds

        setIsReady(true);
        // Increment version to force render effect to re-run
        setViewportVersion(v => v + 1);
        console.log('[PixiWorld] setIsReady(true) and viewportVersion incremented');
        onReady?.();
      } catch (error) {
        console.error('[PixiWorld] Failed to initialize PixiJS:', error);
      }
    };

    initPixi();

    // Cleanup on unmount
    return () => {
      if (appRef.current) {
        appRef.current.destroy(true);
        appRef.current = null;
        viewportRef.current = null;
      }
    };
  }, [onReady]);

  // Track viewport changes to update screen positions
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || !isReady) return;
    
    const handleViewportChange = () => {
      updateAllLandmarkPositions();
    };
    
    // Listen to viewport events
    viewport.on('moved', handleViewportChange);
    viewport.on('zoomed', handleViewportChange);
    
    // Initial position update
    updateAllLandmarkPositions();
    
    return () => {
      viewport.off('moved', handleViewportChange);
      viewport.off('zoomed', handleViewportChange);
    };
  }, [isReady, updateAllLandmarkPositions]);

  // Render world content when state changes
  useEffect(() => {
    console.log('[PixiWorld] Render check - isReady:', isReady, ', hasViewport:', !!viewportRef.current, ', loadingState:', loadingState);
    
    if (!isReady || !viewportRef.current || loadingState !== 'ready') {
      console.log('[PixiWorld] Skipping render - isReady:', isReady, ', hasViewport:', !!viewportRef.current, ', loadingState:', loadingState);
      return;
    }

    const viewport = viewportRef.current;
    const app = appRef.current;
    
    // Clear previous content
    viewport.removeChildren();
    
    console.log('[PixiWorld] Generating world map...');

    // Generate tile-based world map
    const worldMap = getKingdomWorldMap();
    
    console.log('[PixiWorld] World map generated:', { 
      width: worldMap.width, 
      height: worldMap.height,
      layers: worldMap.tileLayers.length 
    });
    
    // Render all tile layers using the new system
    const layers = renderWorldLayers(worldMap, selectedLandmarkId, hoveredLandmarkId);
    
    console.log('[PixiWorld] Layers rendered:', {
      bg: layers.backgroundLayer.children.length,
      terrain: layers.terrainLayer.children.length,
      structures: layers.structuresLayer.children.length,
    });
    
    // Add layers in order (back to front)
    viewport.addChild(layers.backgroundLayer);
    
    // === Weather Layer (Phase 4.6 - System Health Atmosphere) ===
    const weatherState = createWeatherLayer(WORLD_WIDTH, WORLD_HEIGHT);
    weatherLayerRef.current = weatherState;
    viewport.addChild(weatherState.container);
    console.log('[PixiWorld] Weather layer added');
    
    viewport.addChild(layers.terrainLayer);
    viewport.addChild(layers.structuresLayer);
    viewport.addChild(layers.decorationLayer);
    
    // === Interactive Landmark Hitboxes ===
    const landmarkHitboxLayer = new Container();
    
    for (const landmark of KINGDOM_LANDMARKS) {
      const hitbox = new Graphics();
      const x = landmark.tileX * KINGDOM_CONFIG.tileSize;
      const y = landmark.tileY * KINGDOM_CONFIG.tileSize;
      const w = landmark.tileWidth * KINGDOM_CONFIG.tileSize;
      const h = landmark.tileHeight * KINGDOM_CONFIG.tileSize;
      
      // Transparent hitbox
      hitbox.rect(x, y, w, h);
      hitbox.fill({ color: 0x000000, alpha: 0.001 });
      hitbox.eventMode = 'static';
      hitbox.cursor = 'pointer';
      
      hitbox.on('pointerover', () => hoverLandmark(landmark.id));
      hitbox.on('pointerout', () => hoverLandmark(null));
      hitbox.on('pointerdown', () => {
        selectLandmark(landmark.id);
        // Also update the zone selection for HUD compatibility
        selectZone(landmark.id);
      });
      
      landmarkHitboxLayer.addChild(hitbox);
    }
    
    viewport.addChild(landmarkHitboxLayer);
    
    // === Entity Layer (Agents from state - legacy) ===
    const entityLayer = new Container();
    
    state.agents.forEach(agent => {
      const agentSprite = createAgentGraphics(agent, selectedAgentId === agent.id);
      agentSprite.eventMode = 'static';
      agentSprite.cursor = 'pointer';
      agentSprite.on('pointerdown', () => selectAgent(agent.id));
      entityLayer.addChild(agentSprite);
    });
    
    viewport.addChild(entityLayer);
    
    // === World Agent Entity Layer (Phase 4.4 - Visible Kingdom Agents) ===
    const agentEntityLayerState = createAgentEntityLayer(worldAgentEntities);
    agentEntityLayerRef.current = agentEntityLayerState;
    
    // Set up interactions for each agent entity
    worldAgentEntities.forEach(agent => {
      const renderState = agentEntityLayerState.agents.get(agent.id);
      if (!renderState) return;
      
      // Make interactive
      renderState.container.eventMode = 'static';
      renderState.container.cursor = 'pointer';
      
      // Hover interactions
      renderState.container.on('pointerover', () => {
        hoverAgentEntity(agent.id);
      });
      
      renderState.container.on('pointerout', () => {
        hoverAgentEntity(null);
      });
      
      // Click to select
      renderState.container.on('pointerdown', () => {
        selectAgentEntity(agent.id);
      });
    });
    
    viewport.addChild(agentEntityLayerState.container);
    console.log('[PixiWorld] Agent entity layer added with', worldAgentEntities.length, 'agents');
    
    // === Road Layer (Phase 4.5 - Visible Roads/Routes) ===
    const roadLayerState = createRoadLayer();
    roadLayerRef.current = roadLayerState;
    // Insert road layer below agent entities for proper z-order
    const agentEntityIndex = viewport.getChildIndex(agentEntityLayerState.container);
    viewport.addChildAt(roadLayerState.container, agentEntityIndex);
    console.log('[PixiWorld] Road layer added');
    
    // === Quest Layer (Phase 4.5 - Moving Quest Entities) ===
    const questLayerState = createQuestLayer(worldQuests);
    questLayerRef.current = questLayerState;
    
    // Set up interactions for each quest
    worldQuests.forEach(quest => {
      const renderState = questLayerState.quests.get(quest.id);
      if (!renderState) return;
      
      // Make interactive
      renderState.container.eventMode = 'static';
      renderState.container.cursor = 'pointer';
      
      // Hover interactions
      renderState.container.on('pointerover', () => {
        hoverQuest(quest.id);
      });
      
      renderState.container.on('pointerout', () => {
        hoverQuest(null);
      });
      
      // Click to select
      renderState.container.on('pointerdown', () => {
        selectQuest(quest.id);
      });
    });
    
    viewport.addChild(questLayerState.container);
    console.log('[PixiWorld] Quest layer added with', worldQuests.length, 'quests');
    
    // === Incident Layer (Phase 4.7 - Failure/Incident Overlays) ===
    const incidentLayerState = createIncidentLayer();
    incidentLayerRef.current = incidentLayerState;
    
    // Set up incident layer interactions
    setupIncidentInteraction(
      incidentLayerState,
      (incidentId) => hoverIncident(incidentId),
      (incidentId) => selectIncident(incidentId)
    );
    
    viewport.addChild(incidentLayerState.container);
    console.log('[PixiWorld] Incident layer added');
    
    // Start demo incident cycle for testing (Phase 4.7)
    const stopIncidentDemo = startDemoIncidentCycle();
    
    // === Effects Layer (ambient lights, glows) ===
    const effectsState = createEffectsLayer();
    effectsRef.current = effectsState;
    viewport.addChild(effectsState.container);
    
    // === Highlight Layer (on top) ===
    viewport.addChild(layers.highlightLayer);
    
    // === Animation Loop for Effects, Agent Entities, Quests and Roads ===
    if (app) {
      // Add update function to ticker using arrow function
      const updateEffects = (): void => {
        const deltaTime = app.ticker.deltaMS / 1000;
        
        // Update visual effects
        if (effectsRef.current) {
          updateEffectsLayer(effectsRef.current, deltaTime, DEFAULT_EFFECT_CONFIG);
        }
        
        // Update agent entity animations
        if (agentEntityLayerRef.current) {
          updateAgentEntityLayer(
            agentEntityLayerRef.current,
            worldAgentEntities,
            hoveredAgentEntityId,
            selectedAgentEntityId,
            deltaTime
          );
        }
        
        // Update quest positions and progress (Phase 4.5)
        const updatedQuests = updateAllQuests(deltaTime);
        
        // Update quest layer rendering
        if (questLayerRef.current) {
          updateQuestLayer(
            questLayerRef.current,
            updatedQuests,
            hoveredQuestId,
            selectedQuestId,
            deltaTime
          );
        }
        
        // Update incident layer rendering (Phase 4.7)
        if (incidentLayerRef.current) {
          updateIncidentLayer(
            incidentLayerRef.current,
            deltaTime
          );
          // Re-register interactions for any new incidents
          updateIncidentInteraction(incidentLayerRef.current);
        }
        
        // Update road layer with active routes
        if (roadLayerRef.current) {
          const activeRouteIds = getActiveRouteIds();
          updateRoadLayer(
            roadLayerRef.current,
            activeRouteIds,
            selectedQuestId,
            deltaTime
          );
        }
        
        // Update weather layer (Phase 4.6)
        if (weatherLayerRef.current) {
          updateWeatherLayer(weatherLayerRef.current, deltaTime);
        }
        
        // Update screen-space weather overlay
        if (screenWeatherRef.current) {
          const weatherConfig = getInterpolatedVisuals();
          updateScreenWeatherOverlay(screenWeatherRef.current, weatherConfig);
        }
      };
      
      app.ticker.add(updateEffects);
      console.log('[PixiWorld] Effects, agent entity, quest, road, weather, and incident animation loop started');
    }

  }, [isReady, viewportVersion, state, loadingState, selectAgent, selectZone, selectedAgentId, selectedZoneId, selectedLandmarkId, hoveredLandmarkId, selectLandmark, hoverLandmark, worldAgentEntities, selectAgentEntity, hoverAgentEntity, selectedAgentEntityId, hoveredAgentEntityId, worldQuests, selectQuest, hoverQuest, selectedQuestId, hoveredQuestId, worldIncidents, selectIncident, hoverIncident, selectedIncidentId, hoveredIncidentId]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (appRef.current && viewportRef.current) {
        appRef.current.renderer.resize(window.innerWidth, window.innerHeight);
        viewportRef.current.resize(window.innerWidth, window.innerHeight);
        
        // Resize screen weather overlay (Phase 4.6)
        if (screenWeatherRef.current) {
          resizeScreenWeatherOverlay(screenWeatherRef.current, window.innerWidth, window.innerHeight);
        }
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div 
      ref={canvasRef} 
      className="fixed inset-0 w-full h-full"
      style={{ touchAction: 'none', zIndex: 1 }}
    />
  );
}

// createBuildingGraphics removed - buildings now rendered via tile-based world-renderer.ts

/**
 * Create graphics for an agent
 */
function createAgentGraphics(agent: WorldAgent, isSelected: boolean): Container {
  const container = new Container();
  container.position.set(agent.x, agent.y);

  const graphics = new Graphics();
  const radius = 16;
  const statusColor = STATUS_COLORS[agent.status] || 0x6b7280;

  // Selection ring
  if (isSelected) {
    graphics.circle(0, 0, radius + 8);
    graphics.stroke({ color: 0xffd700, width: 3 });
  }

  // Agent body (circle)
  graphics.circle(0, 0, radius);
  graphics.fill(statusColor);
  graphics.stroke({ color: 0xffffff, width: 2 });

  // Status indicator dot
  graphics.circle(12, -12, 5);
  graphics.fill(statusColor);
  graphics.stroke({ color: 0xffffff, width: 1 });

  container.addChild(graphics);

  // Agent name label
  const labelStyle = new TextStyle({
    fontSize: 11,
    fill: 0xffffff,
    dropShadow: {
      color: 0x000000,
      blur: 3,
      distance: 1,
      alpha: 0.8,
    },
  });
  
  const label = new Text({ text: agent.name, style: labelStyle });
  label.anchor.set(0.5, 0);
  label.position.set(0, radius + 8);
  container.addChild(label);

  return container;
}

// Building drawing functions removed - now handled by tile-based world-renderer.ts
