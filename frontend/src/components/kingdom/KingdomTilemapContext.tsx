'use client';

/**
 * Kingdom Tilemap Context
 * 
 * Manages state for the top-down Kingdom tilemap view.
 * Handles landmark selection, hover, and viewport state.
 * 
 * Enhanced with adapter system for live agent/system data.
 */

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { KingdomLandmark, MapViewState, KINGDOM_MAP_CONFIG } from '@/lib/kingdom-tilemap-types';
import { kingdomDataAdapter } from '@/lib/kingdom-tilemap-data';
import { useKingdomViewModel } from '@/lib/adapters';
import type { KingdomViewModel, KingdomAgent } from '@/lib/adapters/view-models';

// ============================================================
// CONTEXT TYPES
// ============================================================

interface ScreenPosition {
  x: number;
  y: number;
}

interface ScreenBounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

interface LandmarkScreenInfo {
  position: ScreenPosition;
  bounds: ScreenBounds;
}

interface KingdomTilemapContextValue {
  // Map data (static)
  landmarks: KingdomLandmark[];
  getLandmark: (id: string) => KingdomLandmark | undefined;
  
  // Live system data (from adapters)
  viewModel: KingdomViewModel | null;
  liveAgents: KingdomAgent[];
  globalWeather: KingdomViewModel['globalWeather'];
  systemHealth: KingdomViewModel['systemHealth'];
  
  // Selection state
  selectedLandmarkId: string | null;
  hoveredLandmarkId: string | null;
  selectedAgentId: string | null;
  hoveredAgentId: string | null;
  selectLandmark: (id: string | null) => void;
  hoverLandmark: (id: string | null) => void;
  selectAgent: (id: string | null) => void;
  hoverAgent: (id: string | null) => void;
  
  // Screen position tracking (for overlays)
  landmarkScreenPositions: Map<string, LandmarkScreenInfo>;
  updateLandmarkScreenPosition: (id: string, position: ScreenPosition, bounds: ScreenBounds) => void;
  
  // Viewport state
  viewportScale: number;
  setViewportScale: (scale: number) => void;
  
  // Derived state
  selectedLandmark: KingdomLandmark | null;
  hoveredLandmark: KingdomLandmark | null;
  selectedAgent: KingdomAgent | null;
  hoveredAgent: KingdomAgent | null;
}

// ============================================================
// CONTEXT
// ============================================================

const KingdomTilemapContext = createContext<KingdomTilemapContextValue | null>(null);

export function useKingdomTilemap(): KingdomTilemapContextValue {
  const context = useContext(KingdomTilemapContext);
  if (!context) {
    throw new Error('useKingdomTilemap must be used within KingdomTilemapProvider');
  }
  return context;
}

// ============================================================
// PROVIDER
// ============================================================

interface KingdomTilemapProviderProps {
  children: ReactNode;
}

export function KingdomTilemapProvider({ children }: KingdomTilemapProviderProps) {
  // Static map data
  const landmarks = kingdomDataAdapter.getLandmarks();
  
  // Live system data from adapter (use 'mock' mode for development)
  const { viewModel, isConnected, error } = useKingdomViewModel({ mode: 'mock' });
  const liveAgents = viewModel?.agents ?? [];
  const globalWeather = viewModel?.globalWeather ?? 'clear';
  const systemHealth = viewModel?.systemHealth ?? 'healthy';
  
  // Landmark selection state
  const [selectedLandmarkId, setSelectedLandmarkId] = useState<string | null>(null);
  const [hoveredLandmarkId, setHoveredLandmarkId] = useState<string | null>(null);
  
  // Agent selection state
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [hoveredAgentId, setHoveredAgentId] = useState<string | null>(null);
  
  // Screen position tracking
  const [landmarkScreenPositions, setLandmarkScreenPositions] = useState<Map<string, LandmarkScreenInfo>>(new Map());
  
  // Viewport state
  const [viewportScale, setViewportScale] = useState(KINGDOM_MAP_CONFIG.defaultZoom);
  
  // Landmark callbacks
  const getLandmark = useCallback((id: string) => {
    return kingdomDataAdapter.getLandmark(id);
  }, []);
  
  const selectLandmark = useCallback((id: string | null) => {
    setSelectedLandmarkId(id);
  }, []);
  
  const hoverLandmark = useCallback((id: string | null) => {
    setHoveredLandmarkId(id);
  }, []);
  
  // Agent callbacks
  const selectAgent = useCallback((id: string | null) => {
    setSelectedAgentId(id);
  }, []);
  
  const hoverAgent = useCallback((id: string | null) => {
    setHoveredAgentId(id);
  }, []);
  
  const updateLandmarkScreenPosition = useCallback(
    (id: string, position: ScreenPosition, bounds: ScreenBounds) => {
      setLandmarkScreenPositions(prev => {
        const next = new Map(prev);
        next.set(id, { position, bounds });
        return next;
      });
    },
    []
  );
  
  // Derived state - Landmarks
  const selectedLandmark = selectedLandmarkId ? getLandmark(selectedLandmarkId) ?? null : null;
  const hoveredLandmark = hoveredLandmarkId ? getLandmark(hoveredLandmarkId) ?? null : null;
  
  // Derived state - Agents
  const selectedAgent = selectedAgentId 
    ? liveAgents.find(a => a.id === selectedAgentId) ?? null 
    : null;
  const hoveredAgent = hoveredAgentId 
    ? liveAgents.find(a => a.id === hoveredAgentId) ?? null 
    : null;
  
  const value: KingdomTilemapContextValue = {
    // Static data
    landmarks,
    getLandmark,
    // Live data
    viewModel,
    liveAgents,
    globalWeather,
    systemHealth,
    // Landmark selection
    selectedLandmarkId,
    hoveredLandmarkId,
    selectLandmark,
    hoverLandmark,
    // Agent selection
    selectedAgentId,
    hoveredAgentId,
    selectAgent,
    hoverAgent,
    // Screen positions
    landmarkScreenPositions,
    updateLandmarkScreenPosition,
    // Viewport
    viewportScale,
    setViewportScale,
    // Derived
    selectedLandmark,
    hoveredLandmark,
    selectedAgent,
    hoveredAgent,
  };
  
  return (
    <KingdomTilemapContext.Provider value={value}>
      {children}
    </KingdomTilemapContext.Provider>
  );
}
