'use client';

/**
 * Kingdom Tilemap Canvas
 * 
 * PixiJS-based top-down tilemap renderer for the Kingdom view.
 * Uses pixi-viewport for camera pan/zoom controls.
 * 
 * Architectural principle: TOP-DOWN perspective (Zelda overworld style).
 * This is an overview layer showing agent domains, not a game.
 * 
 * Enhanced to render live agent data from adapter system.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Application, Container, Graphics } from 'pixi.js';
import { Viewport } from 'pixi-viewport';
import { useKingdomTilemap } from './KingdomTilemapContext';
import { kingdomDataAdapter } from '@/lib/kingdom-tilemap-data';
import { renderKingdomLayers } from '@/lib/kingdom-tilemap-renderer';
import { KINGDOM_MAP_CONFIG } from '@/lib/kingdom-tilemap-types';
import { renderAgentsFromViewModel, renderMarkersFromViewModel } from '@/lib/integration';

// ============================================================
// PROPS
// ============================================================

interface KingdomTilemapCanvasProps {
  onReady?: () => void;
  showGrid?: boolean;
}

// ============================================================
// COMPONENT
// ============================================================

export default function KingdomTilemapCanvas({ 
  onReady, 
  showGrid = false 
}: KingdomTilemapCanvasProps) {
  // Refs
  const canvasRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<Application | null>(null);
  const viewportRef = useRef<Viewport | null>(null);
  
  // State
  const [isReady, setIsReady] = useState(false);
  const [viewportVersion, setViewportVersion] = useState(0);
  
  // Context
  const {
    landmarks,
    viewModel,
    selectedLandmarkId,
    hoveredLandmarkId,
    selectedAgentId,
    hoveredAgentId,
    selectLandmark,
    hoverLandmark,
    selectAgent,
    hoverAgent,
    updateLandmarkScreenPosition,
    setViewportScale,
  } = useKingdomTilemap();
  
  // Get map data
  const map = kingdomDataAdapter.getMap();
  const worldWidth = map.width * map.tileSize;
  const worldHeight = map.height * map.tileSize;
  
  // Update screen positions for all landmarks
  const updateAllLandmarkPositions = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    
    for (const landmark of landmarks) {
      const worldX = landmark.tileX * map.tileSize;
      const worldY = landmark.tileY * map.tileSize;
      const worldW = landmark.tileWidth * map.tileSize;
      const worldH = landmark.tileHeight * map.tileSize;
      
      const screenTopLeft = viewport.toScreen(worldX, worldY);
      const screenBottomRight = viewport.toScreen(worldX + worldW, worldY + worldH);
      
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
    
    setViewportScale(viewport.scaled);
  }, [landmarks, map.tileSize, updateLandmarkScreenPosition, setViewportScale]);
  
  // Initialize PixiJS
  useEffect(() => {
    if (!canvasRef.current || appRef.current) return;
    
    const initPixi = async () => {
      try {
        console.log('[KingdomTilemap] Creating Application...');
        
        const app = new Application();
        
        await app.init({
          width: window.innerWidth,
          height: window.innerHeight,
          backgroundColor: KINGDOM_MAP_CONFIG.backgroundColor,
          resolution: window.devicePixelRatio || 1,
          autoDensity: true,
          antialias: true,
        });
        
        // Clear existing canvases
        while (canvasRef.current!.firstChild) {
          canvasRef.current!.removeChild(canvasRef.current!.firstChild);
        }
        
        canvasRef.current!.appendChild(app.canvas as HTMLCanvasElement);
        appRef.current = app;
        
        // Create viewport with pan/zoom
        const viewport = new Viewport({
          screenWidth: window.innerWidth,
          screenHeight: window.innerHeight,
          worldWidth,
          worldHeight,
          events: app.renderer.events,
        });
        
        // Enable viewport interactions
        viewport
          .drag()
          .pinch()
          .wheel({ smooth: 3 })
          .decelerate({ friction: 0.95 })
          .clampZoom({
            minScale: KINGDOM_MAP_CONFIG.minZoom,
            maxScale: KINGDOM_MAP_CONFIG.maxZoom,
          })
          .clamp({ direction: 'all' });
        
        // Center on Planner Tower
        const plannerTower = landmarks.find(l => l.id === 'planner-tower');
        if (plannerTower) {
          const centerX = (plannerTower.tileX + plannerTower.tileWidth / 2) * map.tileSize;
          const centerY = (plannerTower.tileY + plannerTower.tileHeight / 2) * map.tileSize;
          viewport.moveCenter(centerX, centerY);
        } else {
          viewport.moveCenter(worldWidth / 2, worldHeight / 2);
        }
        
        viewport.setZoom(KINGDOM_MAP_CONFIG.defaultZoom);
        
        app.stage.addChild(viewport);
        viewportRef.current = viewport;
        
        setIsReady(true);
        setViewportVersion(v => v + 1);
        onReady?.();
        
        console.log('[KingdomTilemap] Canvas ready');
      } catch (error) {
        console.error('[KingdomTilemap] Failed to initialize:', error);
      }
    };
    
    initPixi();
    
    return () => {
      if (appRef.current) {
        appRef.current.destroy(true);
        appRef.current = null;
        viewportRef.current = null;
      }
    };
  }, [onReady, landmarks, map.tileSize, worldWidth, worldHeight]);
  
  // Track viewport changes
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || !isReady) return;
    
    const handleViewportChange = () => {
      updateAllLandmarkPositions();
    };
    
    viewport.on('moved', handleViewportChange);
    viewport.on('zoomed', handleViewportChange);
    
    updateAllLandmarkPositions();
    
    return () => {
      viewport.off('moved', handleViewportChange);
      viewport.off('zoomed', handleViewportChange);
    };
  }, [isReady, updateAllLandmarkPositions]);
  
  // Render world content
  useEffect(() => {
    if (!isReady || !viewportRef.current) return;
    
    const viewport = viewportRef.current;
    
    // Clear previous content
    viewport.removeChildren();
    
    console.log('[KingdomTilemap] Rendering map...');
    
    // Render all layers
    const layers = renderKingdomLayers(
      map,
      selectedLandmarkId,
      hoveredLandmarkId,
      showGrid
    );
    
    // Add layers in order (back to front)
    viewport.addChild(layers.backgroundLayer);
    viewport.addChild(layers.terrainLayer);
    viewport.addChild(layers.districtsLayer);
    viewport.addChild(layers.roadsLayer);
    viewport.addChild(layers.decorationsLayer);
    viewport.addChild(layers.buildingsLayer);
    viewport.addChild(layers.markersLayer);
    
    // === Live Agent Layer (from adapter system) ===
    if (viewModel) {
      const agentLayer = renderAgentsFromViewModel(viewModel, {
        tileSize: map.tileSize,
        showAgents: true,
        showLabels: true,
        selectedAgentId,
        hoveredAgentId,
        zoomLevel: 1.0,
      });
      viewport.addChild(agentLayer);
      
      const liveMarkersLayer = renderMarkersFromViewModel(viewModel, {
        tileSize: map.tileSize,
        zoomLevel: 1.0,
      });
      viewport.addChild(liveMarkersLayer);
    }
    
    viewport.addChild(layers.labelsLayer);
    viewport.addChild(layers.highlightLayer);
    
    // === Interactive Landmark Hitboxes ===
    const hitboxLayer = new Container();
    
    for (const landmark of landmarks) {
      const hitbox = new Graphics();
      const x = landmark.tileX * map.tileSize;
      const y = landmark.tileY * map.tileSize;
      const w = landmark.tileWidth * map.tileSize;
      const h = landmark.tileHeight * map.tileSize;
      
      // Transparent hitbox
      hitbox.rect(x, y, w, h);
      hitbox.fill({ color: 0x000000, alpha: 0.001 });
      hitbox.eventMode = 'static';
      hitbox.cursor = 'pointer';
      
      hitbox.on('pointerover', () => hoverLandmark(landmark.id));
      hitbox.on('pointerout', () => hoverLandmark(null));
      hitbox.on('pointerdown', () => selectLandmark(landmark.id));
      
      hitboxLayer.addChild(hitbox);
    }
    
    viewport.addChild(hitboxLayer);
    
    console.log('[KingdomTilemap] Map rendered');
  }, [isReady, viewportVersion, map, landmarks, selectedLandmarkId, hoveredLandmarkId, selectedAgentId, hoveredAgentId, viewModel, showGrid, selectLandmark, hoverLandmark]);
  
  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (appRef.current && viewportRef.current) {
        appRef.current.renderer.resize(window.innerWidth, window.innerHeight);
        viewportRef.current.resize(window.innerWidth, window.innerHeight);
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
