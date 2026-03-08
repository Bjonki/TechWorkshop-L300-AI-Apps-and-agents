/**
 * Scene Context
 * 
 * React context for scene state management.
 * Provides scene state and dispatch to child components (HUD, overlays).
 */

'use client';

import React, { createContext, useContext, useReducer, useCallback, ReactNode } from 'react';
import {
  SceneState,
  ScenePhase,
  SceneConfig,
  SceneAction,
  SceneEntity,
  SceneEvent,
  SceneEventType,
} from '../types';

// ============================================================
// STATE & ACTIONS
// ============================================================

type SceneStateAction =
  | { type: 'SET_PHASE'; phase: ScenePhase }
  | { type: 'SET_CONFIG'; config: SceneConfig }
  | { type: 'UPDATE_VIEWPORT'; viewport: SceneState['viewport'] }
  | { type: 'SET_ENTITIES'; entities: SceneEntity[] }
  | { type: 'SELECT_ENTITY'; entityId: string | null }
  | { type: 'HOVER_ENTITY'; entityId: string | null }
  | { type: 'SET_ERROR'; error: Error | null }
  | { type: 'RESET' };

function sceneStateReducer(state: SceneState, action: SceneStateAction): SceneState {
  switch (action.type) {
    case 'SET_PHASE':
      return { ...state, phase: action.phase };
    case 'SET_CONFIG':
      return { ...state, config: action.config };
    case 'UPDATE_VIEWPORT':
      return { ...state, viewport: action.viewport };
    case 'SET_ENTITIES':
      return { ...state, entities: action.entities };
    case 'SELECT_ENTITY':
      return { ...state, selectedEntityId: action.entityId };
    case 'HOVER_ENTITY':
      return { ...state, hoveredEntityId: action.entityId };
    case 'SET_ERROR':
      return { ...state, error: action.error };
    case 'RESET':
      return createInitialState(state.config);
    default:
      return state;
  }
}

function createInitialState(config: SceneConfig): SceneState {
  return {
    phase: 'initializing',
    config,
    entities: [],
    selectedEntityId: null,
    hoveredEntityId: null,
    error: null,
  };
}

// ============================================================
// CONTEXT
// ============================================================

interface SceneContextValue {
  state: SceneState;
  dispatch: React.Dispatch<SceneStateAction>;
  
  // Convenience methods
  setPhase: (phase: ScenePhase) => void;
  selectEntity: (entityId: string | null) => void;
  hoverEntity: (entityId: string | null) => void;
  updateViewport: (viewport: SceneState['viewport']) => void;
  setEntities: (entities: SceneEntity[]) => void;
  
  // Event emission
  emitEvent: (type: SceneEventType, payload?: unknown) => void;
  
  // Action handling (for HUD components)
  handleAction: (action: SceneAction) => void;
}

const SceneContext = createContext<SceneContextValue | null>(null);

// ============================================================
// PROVIDER
// ============================================================

interface SceneContextProviderProps {
  config: SceneConfig;
  onSceneEvent?: (event: SceneEvent) => void;
  onAction?: (action: SceneAction) => void;
  children: ReactNode;
}

export function SceneContextProvider({
  config,
  onSceneEvent,
  onAction,
  children,
}: SceneContextProviderProps) {
  const [state, dispatch] = useReducer(
    sceneStateReducer,
    config,
    createInitialState
  );
  
  // Convenience dispatchers
  const setPhase = useCallback((phase: ScenePhase) => {
    dispatch({ type: 'SET_PHASE', phase });
  }, []);
  
  const selectEntity = useCallback((entityId: string | null) => {
    dispatch({ type: 'SELECT_ENTITY', entityId });
  }, []);
  
  const hoverEntity = useCallback((entityId: string | null) => {
    dispatch({ type: 'HOVER_ENTITY', entityId });
  }, []);
  
  const updateViewport = useCallback((viewport: SceneState['viewport']) => {
    dispatch({ type: 'UPDATE_VIEWPORT', viewport });
  }, []);
  
  const setEntities = useCallback((entities: SceneEntity[]) => {
    dispatch({ type: 'SET_ENTITIES', entities });
  }, []);
  
  // Event emission
  const emitEvent = useCallback((type: SceneEventType, payload?: unknown) => {
    if (onSceneEvent) {
      onSceneEvent({
        type,
        payload,
        timestamp: Date.now(),
      });
    }
  }, [onSceneEvent]);
  
  // Action handling
  const handleAction = useCallback((action: SceneAction) => {
    if (onAction) {
      onAction(action);
    }
  }, [onAction]);
  
  const value: SceneContextValue = {
    state,
    dispatch,
    setPhase,
    selectEntity,
    hoverEntity,
    updateViewport,
    setEntities,
    emitEvent,
    handleAction,
  };
  
  return (
    <SceneContext.Provider value={value}>
      {children}
    </SceneContext.Provider>
  );
}

// ============================================================
// HOOKS
// ============================================================

/**
 * Access full scene context
 */
export function useSceneContext(): SceneContextValue {
  const context = useContext(SceneContext);
  if (!context) {
    throw new Error('useSceneContext must be used within a SceneContextProvider');
  }
  return context;
}

/**
 * Access only scene state (read-only, optimized for HUD components)
 */
export function useSceneState(): SceneState {
  const { state } = useSceneContext();
  return state;
}

/**
 * Access scene phase
 */
export function useScenePhase(): ScenePhase {
  const { state } = useSceneContext();
  return state.phase;
}

/**
 * Access viewport state
 */
export function useSceneViewport(): SceneState['viewport'] | undefined {
  const { state } = useSceneContext();
  return state.viewport;
}

/**
 * Access selected/hovered entity
 */
export function useSceneSelection(): {
  selectedId: string | null;
  hoveredId: string | null;
  select: (id: string | null) => void;
  hover: (id: string | null) => void;
} {
  const { state, selectEntity, hoverEntity } = useSceneContext();
  return {
    selectedId: state.selectedEntityId ?? null,
    hoveredId: state.hoveredEntityId ?? null,
    select: selectEntity,
    hover: hoverEntity,
  };
}

/**
 * Access entities with optional filter
 */
export function useSceneEntities(typeFilter?: string): SceneEntity[] {
  const { state } = useSceneContext();
  const entities = state.entities ?? [];
  
  if (!typeFilter) return entities;
  return entities.filter(e => e.type === typeFilter);
}

/**
 * Get a specific entity by ID
 */
export function useSceneEntity(entityId: string | null): SceneEntity | null {
  const { state } = useSceneContext();
  if (!entityId || !state.entities) return null;
  return state.entities.find(e => e.id === entityId) ?? null;
}
