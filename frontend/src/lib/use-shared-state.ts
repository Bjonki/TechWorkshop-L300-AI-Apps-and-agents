/**
 * Shared Semantic State Hook
 * 
 * React hook for consuming shared semantic state in components.
 * Provides automatic subscription management and view-specific projections.
 */

'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { sharedSemanticAdapter, SharedSemanticState, WorkbenchInspectionTarget } from './shared-adapter';
import {
  projectKingdomState,
  projectCouncilState,
  projectWorkbenchState,
  KingdomProjection,
  CouncilProjection,
  WorkbenchProjection,
} from './shared-projections';

// ============================================================
// BASE HOOK - Raw State Access
// ============================================================

export function useSharedSemanticState(): SharedSemanticState {
  const [state, setState] = useState<SharedSemanticState>(() => sharedSemanticAdapter.getState());
  
  useEffect(() => {
    const unsubscribe = sharedSemanticAdapter.subscribe(setState);
    return unsubscribe;
  }, []);
  
  return state;
}

// ============================================================
// KINGDOM HOOK - Spatial State
// ============================================================

export function useKingdomProjection(): KingdomProjection {
  const state = useSharedSemanticState();
  
  return useMemo(() => projectKingdomState(state), [state]);
}

// ============================================================
// COUNCIL HOOK - Decision Context
// ============================================================

export function useCouncilProjection(): CouncilProjection {
  const state = useSharedSemanticState();
  
  return useMemo(() => projectCouncilState(state), [state]);
}

// ============================================================
// WORKBENCH HOOK - Technical Detail
// ============================================================

export function useWorkbenchProjection(): WorkbenchProjection {
  const state = useSharedSemanticState();
  
  return useMemo(() => projectWorkbenchState(state), [state]);
}

// ============================================================
// INSPECTION HOOK - Cross-View Drill-Down
// ============================================================

export interface InspectionActions {
  inspectAgent(agentId: string, source: 'kingdom' | 'council' | 'workbench'): void;
  inspectQuest(questId: string, source: 'kingdom' | 'council' | 'workbench'): void;
  inspectRoute(routeId: string, source: 'kingdom' | 'council' | 'workbench'): void;
  inspectThreat(threatId: string, source: 'kingdom' | 'council' | 'workbench'): void;
  clearInspection(): void;
}

export function useInspection(): {
  target: WorkbenchInspectionTarget | undefined;
  actions: InspectionActions;
} {
  const state = useSharedSemanticState();
  
  const inspectAgent = useCallback((agentId: string, source: 'kingdom' | 'council' | 'workbench') => {
    const domain = sharedSemanticAdapter.getDomain(agentId);
    const quests = sharedSemanticAdapter.getQuestsByAgent(agentId);
    const routes = sharedSemanticAdapter.getRoutesByAgent(agentId);
    
    sharedSemanticAdapter.setInspectionTarget({
      type: 'agent',
      id: agentId,
      label: domain?.name || agentId,
      source,
      relatedIds: {
        agentIds: [agentId],
        questIds: quests.map(q => q.id),
        routeIds: routes.map(r => r.id),
      },
      inspectionDepth: 'detailed',
      timestamp: new Date(),
    });
  }, []);
  
  const inspectQuest = useCallback((questId: string, source: 'kingdom' | 'council' | 'workbench') => {
    const quest = sharedSemanticAdapter.getQuest(questId);
    
    sharedSemanticAdapter.setInspectionTarget({
      type: 'quest',
      id: questId,
      label: quest?.title || questId,
      source,
      relatedIds: {
        agentIds: quest?.assignedAgentIds,
        questIds: [questId, ...(quest?.childQuestIds || [])],
      },
      inspectionDepth: 'detailed',
      timestamp: new Date(),
    });
  }, []);
  
  const inspectRoute = useCallback((routeId: string, source: 'kingdom' | 'council' | 'workbench') => {
    const route = sharedSemanticAdapter.getRoute(routeId);
    
    sharedSemanticAdapter.setInspectionTarget({
      type: 'route',
      id: routeId,
      label: route?.name || routeId,
      source,
      relatedIds: {
        agentIds: route ? [route.fromAgentId, route.toAgentId] : [],
        routeIds: [routeId],
      },
      inspectionDepth: 'detailed',
      timestamp: new Date(),
    });
  }, []);
  
  const inspectThreat = useCallback((threatId: string, source: 'kingdom' | 'council' | 'workbench') => {
    const threat = sharedSemanticAdapter.getThreat(threatId);
    
    sharedSemanticAdapter.setInspectionTarget({
      type: 'threat',
      id: threatId,
      label: threat?.title || threatId,
      source,
      relatedIds: {
        agentIds: threat?.sourceAgentId ? [threat.sourceAgentId] : [],
        questIds: threat?.affectedQuestIds,
        routeIds: threat?.affectedRouteIds,
        threatIds: [threatId],
      },
      inspectionDepth: 'detailed',
      timestamp: new Date(),
    });
  }, []);
  
  const clearInspection = useCallback(() => {
    sharedSemanticAdapter.setInspectionTarget(undefined);
  }, []);
  
  return {
    target: state.inspectionTarget,
    actions: {
      inspectAgent,
      inspectQuest,
      inspectRoute,
      inspectThreat,
      clearInspection,
    },
  };
}

// ============================================================
// SIMULATION HOOK - For Demo Purposes
// ============================================================

export function useSimulation(): {
  isRunning: boolean;
  start: () => void;
  stop: () => void;
  toggle: () => void;
} {
  const [isRunning, setIsRunning] = useState(false);
  
  const start = useCallback(() => {
    sharedSemanticAdapter.startSimulation();
    setIsRunning(true);
  }, []);
  
  const stop = useCallback(() => {
    sharedSemanticAdapter.stopSimulation();
    setIsRunning(false);
  }, []);
  
  const toggle = useCallback(() => {
    if (isRunning) {
      stop();
    } else {
      start();
    }
  }, [isRunning, start, stop]);
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      sharedSemanticAdapter.stopSimulation();
    };
  }, []);
  
  return { isRunning, start, stop, toggle };
}

// ============================================================
// ENTITY HOOKS - Direct Entity Access
// ============================================================

export function useAgent(agentId: string) {
  const state = useSharedSemanticState();
  
  return useMemo(() => ({
    domain: state.domains.get(agentId),
    presence: state.presences.get(agentId),
    quests: Array.from(state.quests.values()).filter(q => q.assignedAgentIds.includes(agentId)),
    routes: Array.from(state.routes.values()).filter(r => r.fromAgentId === agentId || r.toAgentId === agentId),
  }), [state, agentId]);
}

export function useQuest(questId: string) {
  const state = useSharedSemanticState();
  
  return useMemo(() => {
    const quest = state.quests.get(questId);
    if (!quest) return undefined;
    
    return {
      quest,
      assignedAgents: quest.assignedAgentIds.map(id => ({
        domain: state.domains.get(id),
        presence: state.presences.get(id),
      })),
    };
  }, [state, questId]);
}

export function useWeather() {
  const state = useSharedSemanticState();
  return state.weather;
}

export function useActiveThreats() {
  const state = useSharedSemanticState();
  
  return useMemo(() => 
    Array.from(state.threats.values()).filter(t => !t.isResolved),
    [state]
  );
}
