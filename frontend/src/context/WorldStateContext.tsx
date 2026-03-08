'use client';

/**
 * World State Context
 * 
 * Provides global state management for the PixiJS world layer.
 * Includes zones, agents, selection state, and camera controls.
 * 
 * Part of Phase 4 (World Visualization).
 */

import React, { 
  createContext, 
  useContext, 
  useState, 
  useCallback, 
  useEffect, 
  ReactNode 
} from 'react';
import { 
  WorldState, 
  WorldAgent, 
  WorldZone, 
  CameraState,
  WorldLoadingState 
} from '@/lib/world-types';
import { fetchWorldState } from '@/lib/world-adapter';
import { CAMERA_CONFIG } from '@/lib/world-constants';

interface WorldStateContextValue {
  // State
  state: WorldState;
  selectedAgentId: string | null;
  selectedZoneId: string | null;
  camera: CameraState;
  loadingState: WorldLoadingState;
  error: string | null;
  
  // Actions
  selectAgent: (id: string | null) => void;
  selectZone: (id: string | null) => void;
  setCamera: (camera: Partial<CameraState>) => void;
  refreshState: () => Promise<void>;
  
  // Helpers
  getAgent: (id: string) => WorldAgent | undefined;
  getZone: (id: string) => WorldZone | undefined;
  getSelectedAgent: () => WorldAgent | undefined;
  getSelectedZone: () => WorldZone | undefined;
}

const WorldStateContext = createContext<WorldStateContextValue | null>(null);

interface WorldStateProviderProps {
  children: ReactNode;
}

export function WorldStateProvider({ children }: WorldStateProviderProps) {
  // Core state
  const [state, setState] = useState<WorldState>({ zones: [], agents: [] });
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const [camera, setCameraState] = useState<CameraState>({ 
    x: CAMERA_CONFIG.initialCenterX, 
    y: CAMERA_CONFIG.initialCenterY, 
    zoom: CAMERA_CONFIG.defaultZoom 
  });
  const [loadingState, setLoadingState] = useState<WorldLoadingState>('loading');
  const [error, setError] = useState<string | null>(null);

  // Refresh world state from data source
  const refreshState = useCallback(async () => {
    console.log('[WorldState] Starting refresh...');
    setLoadingState('loading');
    setError(null);
    try {
      const data = await fetchWorldState();
      console.log('[WorldState] Data fetched, agents:', data.agents.length, 'zones:', data.zones.length);
      setState(data);
      setLoadingState('ready');
      console.log('[WorldState] State set to ready');
    } catch (e) {
      console.error('[WorldState] Error fetching:', e);
      setError(e instanceof Error ? e.message : 'Failed to load world state');
      setLoadingState('error');
    }
  }, []);

  // Load initial state
  useEffect(() => {
    refreshState();
  }, [refreshState]);

  // Selection actions
  const selectAgent = useCallback((id: string | null) => {
    setSelectedAgentId(id);
    if (id) setSelectedZoneId(null); // Clear zone selection when selecting agent
  }, []);

  const selectZone = useCallback((id: string | null) => {
    setSelectedZoneId(id);
    if (id) setSelectedAgentId(null); // Clear agent selection when selecting zone
  }, []);

  // Camera controls
  const setCamera = useCallback((partial: Partial<CameraState>) => {
    setCameraState(prev => ({ ...prev, ...partial }));
  }, []);

  // Helper functions
  const getAgent = useCallback((id: string) => {
    return state.agents.find(a => a.id === id);
  }, [state.agents]);

  const getZone = useCallback((id: string) => {
    return state.zones.find(z => z.id === id);
  }, [state.zones]);

  const getSelectedAgent = useCallback(() => {
    return selectedAgentId ? getAgent(selectedAgentId) : undefined;
  }, [selectedAgentId, getAgent]);

  const getSelectedZone = useCallback(() => {
    return selectedZoneId ? getZone(selectedZoneId) : undefined;
  }, [selectedZoneId, getZone]);

  const value: WorldStateContextValue = {
    state,
    selectedAgentId,
    selectedZoneId,
    camera,
    loadingState,
    error,
    selectAgent,
    selectZone,
    setCamera,
    refreshState,
    getAgent,
    getZone,
    getSelectedAgent,
    getSelectedZone,
  };

  return (
    <WorldStateContext.Provider value={value}>
      {children}
    </WorldStateContext.Provider>
  );
}

/**
 * Hook to access world state context
 * Must be used within WorldStateProvider
 */
export function useWorldState() {
  const context = useContext(WorldStateContext);
  if (!context) {
    throw new Error('useWorldState must be used within WorldStateProvider');
  }
  return context;
}
