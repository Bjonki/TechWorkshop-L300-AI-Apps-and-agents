'use client';

/**
 * Kingdom World State Context
 * 
 * React context provider for accessing the Kingdom world state.
 * Provides centralized access to agents, tasks, pipelines, landmarks, and failures.
 * 
 * Usage:
 * ```tsx
 * <KingdomWorldStateProvider>
 *   <YourComponent />
 * </KingdomWorldStateProvider>
 * 
 * // In your component:
 * const { worldState, agents, tasks, landmarks } = useKingdomWorldState();
 * ```
 * 
 * Source of Truth:
 * - docs/KINGDOM-WORLD-STATE-MODEL.md
 */

import React, { 
  createContext, 
  useContext, 
  useState, 
  useCallback, 
  useMemo, 
  useEffect,
  ReactNode 
} from 'react';
import {
  KingdomWorldState,
  AgentEntity,
  TaskQuest,
  PipelineRoute,
  Landmark,
  FailureThreat,
  SystemHealth,
  AgentStatus,
  TaskStatus,
} from './kingdom-world-state-types';
import {
  getMockWorldState,
  buildMockWorldState,
  UseKingdomWorldStateOptions,
} from './kingdom-world-state-provider';

// ============================================================
// CONTEXT TYPES
// ============================================================

interface KingdomWorldStateContextValue {
  // Full state
  worldState: KingdomWorldState;
  
  // Entity arrays (convenience access)
  agents: AgentEntity[];
  tasks: TaskQuest[];
  pipelines: PipelineRoute[];
  landmarks: Landmark[];
  failures: FailureThreat[];
  systemHealth: SystemHealth;
  
  // Loading/error state
  isLoading: boolean;
  error: Error | null;
  
  // Selectors
  getAgentById: (id: string) => AgentEntity | undefined;
  getTaskById: (id: string) => TaskQuest | undefined;
  getLandmarkById: (id: string) => Landmark | undefined;
  getPipelineById: (id: string) => PipelineRoute | undefined;
  getAgentsAtLandmark: (landmarkId: string) => AgentEntity[];
  getTasksAtLandmark: (landmarkId: string) => TaskQuest[];
  getAgentsByStatus: (status: AgentStatus) => AgentEntity[];
  getTasksByStatus: (status: TaskStatus) => TaskQuest[];
  getActiveFailures: () => FailureThreat[];
  
  // Actions (placeholder for future backend integration)
  refresh: () => void;
  
  // Statistics
  stats: KingdomWorldState['stats'];
}

// ============================================================
// CONTEXT
// ============================================================

const KingdomWorldStateContext = createContext<KingdomWorldStateContextValue | null>(null);

/**
 * Hook to access the Kingdom world state.
 */
export function useKingdomWorldState(): KingdomWorldStateContextValue {
  const context = useContext(KingdomWorldStateContext);
  if (!context) {
    throw new Error('useKingdomWorldState must be used within KingdomWorldStateProvider');
  }
  return context;
}

// ============================================================
// PROVIDER
// ============================================================

interface KingdomWorldStateProviderProps {
  children: ReactNode;
  options?: UseKingdomWorldStateOptions;
}

export function KingdomWorldStateProvider({ 
  children, 
  options = { mode: 'mock' } 
}: KingdomWorldStateProviderProps) {
  // State
  const [worldState, setWorldState] = useState<KingdomWorldState>(() => getMockWorldState());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  
  // Refresh function
  const refresh = useCallback(() => {
    if (options.mode === 'mock') {
      // Rebuild mock state
      setWorldState(buildMockWorldState());
    } else {
      // Future: fetch from backend
      // For now, just use mock
      setWorldState(buildMockWorldState());
    }
  }, [options.mode]);
  
  // Auto-refresh if interval is set
  useEffect(() => {
    if (options.refreshInterval && options.refreshInterval > 0) {
      const intervalId = setInterval(refresh, options.refreshInterval);
      return () => clearInterval(intervalId);
    }
  }, [options.refreshInterval, refresh]);
  
  // Selectors
  const getAgentById = useCallback(
    (id: string) => worldState.agentMap.get(id),
    [worldState.agentMap]
  );
  
  const getTaskById = useCallback(
    (id: string) => worldState.taskMap.get(id),
    [worldState.taskMap]
  );
  
  const getLandmarkById = useCallback(
    (id: string) => worldState.landmarkMap.get(id),
    [worldState.landmarkMap]
  );
  
  const getPipelineById = useCallback(
    (id: string) => worldState.pipelineMap.get(id),
    [worldState.pipelineMap]
  );
  
  const getAgentsAtLandmark = useCallback(
    (landmarkId: string) => worldState.agents.filter(a => a.locationId === landmarkId),
    [worldState.agents]
  );
  
  const getTasksAtLandmark = useCallback(
    (landmarkId: string) => worldState.tasks.filter(t => t.locationId === landmarkId),
    [worldState.tasks]
  );
  
  const getAgentsByStatus = useCallback(
    (status: AgentStatus) => worldState.agents.filter(a => a.status === status),
    [worldState.agents]
  );
  
  const getTasksByStatus = useCallback(
    (status: TaskStatus) => worldState.tasks.filter(t => t.status === status),
    [worldState.tasks]
  );
  
  const getActiveFailures = useCallback(
    () => worldState.failures.filter(f => !f.isResolved),
    [worldState.failures]
  );
  
  // Context value
  const value = useMemo<KingdomWorldStateContextValue>(() => ({
    worldState,
    agents: worldState.agents,
    tasks: worldState.tasks,
    pipelines: worldState.pipelines,
    landmarks: worldState.landmarks,
    failures: worldState.failures,
    systemHealth: worldState.systemHealth,
    isLoading,
    error,
    getAgentById,
    getTaskById,
    getLandmarkById,
    getPipelineById,
    getAgentsAtLandmark,
    getTasksAtLandmark,
    getAgentsByStatus,
    getTasksByStatus,
    getActiveFailures,
    refresh,
    stats: worldState.stats,
  }), [
    worldState,
    isLoading,
    error,
    getAgentById,
    getTaskById,
    getLandmarkById,
    getPipelineById,
    getAgentsAtLandmark,
    getTasksAtLandmark,
    getAgentsByStatus,
    getTasksByStatus,
    getActiveFailures,
    refresh,
  ]);
  
  return (
    <KingdomWorldStateContext.Provider value={value}>
      {children}
    </KingdomWorldStateContext.Provider>
  );
}

// ============================================================
// DERIVED HOOKS (convenience hooks for specific data)
// ============================================================

/**
 * Hook to get all agents.
 */
export function useAgents(): AgentEntity[] {
  const { agents } = useKingdomWorldState();
  return agents;
}

/**
 * Hook to get an agent by ID.
 */
export function useAgent(id: string): AgentEntity | undefined {
  const { getAgentById } = useKingdomWorldState();
  return getAgentById(id);
}

/**
 * Hook to get all tasks.
 */
export function useTasks(): TaskQuest[] {
  const { tasks } = useKingdomWorldState();
  return tasks;
}

/**
 * Hook to get a task by ID.
 */
export function useTask(id: string): TaskQuest | undefined {
  const { getTaskById } = useKingdomWorldState();
  return getTaskById(id);
}

/**
 * Hook to get all landmarks.
 */
export function useLandmarks(): Landmark[] {
  const { landmarks } = useKingdomWorldState();
  return landmarks;
}

/**
 * Hook to get a landmark by ID.
 */
export function useLandmark(id: string): Landmark | undefined {
  const { getLandmarkById } = useKingdomWorldState();
  return getLandmarkById(id);
}

/**
 * Hook to get system health.
 */
export function useSystemHealth(): SystemHealth {
  const { systemHealth } = useKingdomWorldState();
  return systemHealth;
}

/**
 * Hook to get world statistics.
 */
export function useWorldStats(): KingdomWorldState['stats'] {
  const { stats } = useKingdomWorldState();
  return stats;
}

/**
 * Hook to get active failures.
 */
export function useActiveFailures(): FailureThreat[] {
  const { getActiveFailures } = useKingdomWorldState();
  return getActiveFailures();
}
