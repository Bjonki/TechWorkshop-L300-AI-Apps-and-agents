/**
 * World Entity Context
 * 
 * React context providing access to world entity state
 * (agent presences, tasks, system health).
 * 
 * Part of Phase 4.3 (Entity Layer).
 * 
 * Uses the WorldStateAdapter to fetch and subscribe to state updates.
 */

'use client';

import { createContext, useContext, useEffect, useState, useCallback, useRef, ReactNode } from 'react';
import { 
  WorldEntityState, 
  AgentDomainType, 
  AgentPresence, 
  DomainVisualState,
  WorldStatusState,
  WorldTaskMarker,
  AGENT_DOMAINS,
} from '@/lib/world-entity-types';
import { getWorldStateAdapter, WorldStateAdapter } from '@/lib/world-state-adapter';

// ============================================================
// CONTEXT TYPES
// ============================================================

interface WorldEntityContextValue {
  // State
  entityState: WorldEntityState | null;
  isLoading: boolean;
  error: string | null;
  
  // Accessors
  getPresence: (domainId: AgentDomainType) => AgentPresence | null;
  getVisual: (domainId: AgentDomainType) => DomainVisualState | null;
  getWorldStatus: () => WorldStatusState | null;
  getTasks: () => WorldTaskMarker[];
  getTasksForDomain: (domainId: AgentDomainType) => WorldTaskMarker[];
  
  // Actions
  refresh: () => Promise<void>;
}

// ============================================================
// CONTEXT
// ============================================================

const WorldEntityContext = createContext<WorldEntityContextValue | null>(null);

// ============================================================
// PROVIDER
// ============================================================

interface WorldEntityProviderProps {
  children: ReactNode;
  autoStart?: boolean;
}

export function WorldEntityProvider({ 
  children, 
  autoStart = true 
}: WorldEntityProviderProps) {
  const [entityState, setEntityState] = useState<WorldEntityState | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const adapterRef = useRef<WorldStateAdapter | null>(null);
  const unsubscribeRef = useRef<(() => void) | null>(null);
  
  // Initialize adapter
  useEffect(() => {
    if (!autoStart) {
      setIsLoading(false);
      return;
    }
    
    const adapter = getWorldStateAdapter();
    adapterRef.current = adapter;
    
    // Subscribe to updates
    unsubscribeRef.current = adapter.subscribe((newState) => {
      setEntityState(newState);
      setIsLoading(false);
      setError(null);
    });
    
    // Start the adapter
    adapter.start().catch((err) => {
      console.error('Failed to start world state adapter:', err);
      setError('Failed to connect to agent state');
      setIsLoading(false);
    });
    
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
      if (adapterRef.current) {
        adapterRef.current.stop();
        adapterRef.current = null;
      }
    };
  }, [autoStart]);
  
  // Accessor: get presence by domain
  const getPresence = useCallback((domainId: AgentDomainType): AgentPresence | null => {
    return entityState?.presences.get(domainId) ?? null;
  }, [entityState]);
  
  // Accessor: get visual state by domain
  const getVisual = useCallback((domainId: AgentDomainType): DomainVisualState | null => {
    return entityState?.visuals.get(domainId) ?? null;
  }, [entityState]);
  
  // Accessor: get world status
  const getWorldStatus = useCallback((): WorldStatusState | null => {
    return entityState?.worldStatus ?? null;
  }, [entityState]);
  
  // Accessor: get all tasks
  const getTasks = useCallback((): WorldTaskMarker[] => {
    return entityState?.tasks ?? [];
  }, [entityState]);
  
  // Accessor: get tasks for a domain
  const getTasksForDomain = useCallback((domainId: AgentDomainType): WorldTaskMarker[] => {
    if (!entityState) return [];
    return entityState.tasks.filter(
      t => t.targetDomain === domainId || t.sourceDomain === domainId
    );
  }, [entityState]);
  
  // Action: force refresh
  const refresh = useCallback(async () => {
    if (!adapterRef.current) return;
    setIsLoading(true);
    try {
      await adapterRef.current.refresh();
    } catch (err) {
      console.error('Failed to refresh world state:', err);
      setError('Failed to refresh agent state');
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  const value: WorldEntityContextValue = {
    entityState,
    isLoading,
    error,
    getPresence,
    getVisual,
    getWorldStatus,
    getTasks,
    getTasksForDomain,
    refresh,
  };
  
  return (
    <WorldEntityContext.Provider value={value}>
      {children}
    </WorldEntityContext.Provider>
  );
}

// ============================================================
// HOOKS
// ============================================================

/**
 * Access world entity context
 */
export function useWorldEntity(): WorldEntityContextValue {
  const ctx = useContext(WorldEntityContext);
  if (!ctx) {
    throw new Error('useWorldEntity must be used within WorldEntityProvider');
  }
  return ctx;
}

/**
 * Get presence for a specific domain
 */
export function useAgentPresence(domainId: AgentDomainType): AgentPresence | null {
  const { getPresence } = useWorldEntity();
  return getPresence(domainId);
}

/**
 * Get visual state for a specific domain
 */
export function useDomainVisual(domainId: AgentDomainType): DomainVisualState | null {
  const { getVisual } = useWorldEntity();
  return getVisual(domainId);
}

/**
 * Get world status
 */
export function useWorldStatus(): WorldStatusState | null {
  const { getWorldStatus } = useWorldEntity();
  return getWorldStatus();
}

/**
 * Get domain info by landmark ID
 * Useful for mapping world landmarks to agent domains
 */
export function useDomainByLandmark(landmarkId: string) {
  const { getPresence, getVisual } = useWorldEntity();
  
  // Find domain that matches this landmark
  for (const domain of Object.values(AGENT_DOMAINS)) {
    if (domain.landmarkId === landmarkId) {
      return {
        domain,
        presence: getPresence(domain.id),
        visual: getVisual(domain.id),
      };
    }
  }
  
  return null;
}
