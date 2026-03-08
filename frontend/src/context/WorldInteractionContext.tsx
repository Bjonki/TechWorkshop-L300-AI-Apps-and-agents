/**
 * World Interaction Context
 * 
 * Manages interaction state for the world canvas:
 * - Selected/hovered landmark IDs
 * - Selected/hovered agent entity IDs
 * - Selected/hovered incident IDs
 * - Screen-space positions for UI overlays
 * - Scene-to-UI communication
 * 
 * Part of Phase 4.2 (Interaction Layer).
 * Extended in Phase 4.4 for agent entity interactions.
 * Extended in Phase 4.7 for incident interactions.
 * 
 * ARCHITECTURE NOTE:
 * This context bridges PixiJS canvas events with React overlay components.
 * It does NOT contain backend/chat logic - that stays in separate adapters.
 */

'use client';

import React, { createContext, useContext, useState, useCallback, useMemo, ReactNode } from 'react';
import { Landmark } from '@/lib/tile-types';
import { KINGDOM_LANDMARKS } from '@/lib/kingdom-world-data';
import { 
  WorldAgentEntity, 
  getWorldAgentEntities, 
  getWorldAgentById 
} from '@/lib/world-agent-entities';
import {
  WorldQuest,
  getWorldQuestById,
  getRouteById,
  QUEST_PRIORITY_COLORS,
  QUEST_STATUS_COLORS,
} from '@/lib/world-quest-system';
import {
  WorldIncident,
  getIncidentById,
  INCIDENT_TYPE_DEFINITIONS,
  SEVERITY_DEFINITIONS,
  STATUS_DEFINITIONS,
} from '@/lib/world-incident-system';

// ============================================================
// TYPES
// ============================================================

/** Screen position for UI anchoring */
export interface ScreenPosition {
  x: number;
  y: number;
}

/** Extended landmark info with agent representation */
export interface LandmarkInfo {
  landmark: Landmark;
  agentName: string;
  agentRole: string;
  status: 'active' | 'idle' | 'processing' | 'offline';
  // Future: actions, metrics, etc.
}

/** Interaction state for a landmark */
export interface LandmarkInteractionState {
  id: string;
  screenPosition: ScreenPosition;
  boundingRect: {
    left: number;
    top: number;
    right: number;
    bottom: number;
    width: number;
    height: number;
  };
}

/** Interaction state for an agent entity */
export interface AgentEntityInteractionState {
  id: string;
  screenPosition: ScreenPosition;
  boundingRect: {
    left: number;
    top: number;
    right: number;
    bottom: number;
    width: number;
    height: number;
  };
}

/** Agent entity info for UI display */
export interface AgentEntityInfo {
  agent: WorldAgentEntity;
  roleLabel: string;
  statusLabel: string;
}

/** Quest interaction state */
export interface QuestInteractionState {
  id: string;
  screenPosition: ScreenPosition;
  boundingRect: {
    left: number;
    top: number;
    right: number;
    bottom: number;
    width: number;
    height: number;
  };
}

/** Quest info for UI display */
export interface QuestInfo {
  quest: WorldQuest;
  routeName: string;
  sourceLandmarkName: string;
  destinationLandmarkName: string;
  priorityLabel: string;
  statusLabel: string;
}

/** Incident interaction state */
export interface IncidentInteractionState {
  id: string;
  screenPosition: ScreenPosition;
  boundingRect: {
    left: number;
    top: number;
    right: number;
    bottom: number;
    width: number;
    height: number;
  };
}

/** Incident info for UI display */
export interface IncidentInfo {
  incident: WorldIncident;
  typeLabel: string;
  typeDescription: string;
  severityLabel: string;
  severityColor: number;
  statusLabel: string;
  statusColor: number;
  affectedLandmarkName: string | null;
  affectedRouteName: string | null;
}

/** Chamber view state for domain-focused experiences */
export type DomainChamberType = 'planner' | 'builder' | 'workbench' | 'library' | 'watchtower' | 'marketplace';

export interface ChamberState {
  isOpen: boolean;
  domain: DomainChamberType | null;
  landmarkId: string | null;
}

interface WorldInteractionContextValue {
  // Landmark selection state
  selectedLandmarkId: string | null;
  hoveredLandmarkId: string | null;
  
  // Agent entity selection state
  selectedAgentEntityId: string | null;
  hoveredAgentEntityId: string | null;
  
  // Chamber state (for domain-focused view transitions)
  chamberState: ChamberState;
  enterChamber: (domain: DomainChamberType, landmarkId: string) => void;
  exitChamber: () => void;
  
  // Screen positions for overlays
  selectedLandmarkState: LandmarkInteractionState | null;
  hoveredLandmarkState: LandmarkInteractionState | null;
  landmarkScreenPositions: Map<string, ScreenPosition>;
  
  // Agent entity screen positions
  selectedAgentEntityState: AgentEntityInteractionState | null;
  hoveredAgentEntityState: AgentEntityInteractionState | null;
  agentEntityScreenPositions: Map<string, ScreenPosition>;
  
  // Landmark actions
  selectLandmark: (id: string | null) => void;
  hoverLandmark: (id: string | null) => void;
  
  // Agent entity actions
  selectAgentEntity: (id: string | null) => void;
  hoverAgentEntity: (id: string | null) => void;
  
  // Update screen positions (called by canvas)
  updateLandmarkScreenPosition: (
    id: string,
    screenPosition: ScreenPosition,
    boundingRect: LandmarkInteractionState['boundingRect']
  ) => void;
  
  // Update agent entity screen positions (called by canvas)
  updateAgentEntityScreenPosition: (
    id: string,
    screenPosition: ScreenPosition,
    boundingRect: AgentEntityInteractionState['boundingRect']
  ) => void;
  
  // Get landmark info
  getLandmarkInfo: (id: string) => LandmarkInfo | null;
  getSelectedLandmarkInfo: () => LandmarkInfo | null;
  getHoveredLandmarkInfo: () => LandmarkInfo | null;
  
  // Get agent entity info
  getAgentEntityInfo: (id: string) => AgentEntityInfo | null;
  getSelectedAgentEntityInfo: () => AgentEntityInfo | null;
  getHoveredAgentEntityInfo: () => AgentEntityInfo | null;
  
  // Quest selection state
  selectedQuestId: string | null;
  hoveredQuestId: string | null;
  
  // Quest screen positions
  selectedQuestState: QuestInteractionState | null;
  hoveredQuestState: QuestInteractionState | null;
  questScreenPositions: Map<string, ScreenPosition>;
  
  // Quest actions
  selectQuest: (id: string | null) => void;
  hoverQuest: (id: string | null) => void;
  
  // Update quest screen positions (called by canvas)
  updateQuestScreenPosition: (
    id: string,
    screenPosition: ScreenPosition,
    boundingRect: QuestInteractionState['boundingRect']
  ) => void;
  
  // Get quest info
  getQuestInfo: (id: string) => QuestInfo | null;
  getSelectedQuestInfo: () => QuestInfo | null;
  getHoveredQuestInfo: () => QuestInfo | null;
  
  // Incident selection state
  selectedIncidentId: string | null;
  hoveredIncidentId: string | null;
  
  // Incident screen positions
  selectedIncidentState: IncidentInteractionState | null;
  hoveredIncidentState: IncidentInteractionState | null;
  incidentScreenPositions: Map<string, ScreenPosition>;
  
  // Incident actions
  selectIncident: (id: string | null) => void;
  hoverIncident: (id: string | null) => void;
  
  // Update incident screen positions (called by canvas)
  updateIncidentScreenPosition: (
    id: string,
    screenPosition: ScreenPosition,
    boundingRect: IncidentInteractionState['boundingRect']
  ) => void;
  
  // Get incident info
  getIncidentInfo: (id: string) => IncidentInfo | null;
  getSelectedIncidentInfo: () => IncidentInfo | null;
  getHoveredIncidentInfo: () => IncidentInfo | null;
  
  // Camera/viewport state
  viewportScale: number;
  setViewportScale: (scale: number) => void;
  
  // Clear all selections
  clearSelection: () => void;
}

// ============================================================
// MOCK AGENT DATA
// ============================================================

/** Map landmarks to their representative agents (mock data) */
const LANDMARK_AGENTS: Record<string, { name: string; role: string; status: LandmarkInfo['status'] }> = {
  'planner-castle': {
    name: 'Lord Strategist',
    role: 'Orchestrates kingdom operations and routes tasks to appropriate domains.',
    status: 'active',
  },
  'builder-forge': {
    name: 'Master Builder',
    role: 'Constructs solutions from requirements using tools and knowledge.',
    status: 'active',
  },
  'workbench-grounds': {
    name: 'Chief Tester',
    role: 'Validates creations through rigorous testing and quality checks.',
    status: 'idle',
  },
  'library-archives': {
    name: 'Keeper of Records',
    role: 'Maintains knowledge repository and retrieval patterns.',
    status: 'active',
  },
  'watchtower': {
    name: 'The Watcher',
    role: 'Monitors system health and alerts on anomalies.',
    status: 'processing',
  },
  'marketplace': {
    name: 'Trade Master',
    role: 'Manages external integrations and data exchange.',
    status: 'idle',
  },
};

// ============================================================
// CONTEXT
// ============================================================

const WorldInteractionContext = createContext<WorldInteractionContextValue | null>(null);

export function useWorldInteraction(): WorldInteractionContextValue {
  const context = useContext(WorldInteractionContext);
  if (!context) {
    throw new Error('useWorldInteraction must be used within WorldInteractionProvider');
  }
  return context;
}

// ============================================================
// PROVIDER
// ============================================================

interface WorldInteractionProviderProps {
  children: ReactNode;
}

export function WorldInteractionProvider({ children }: WorldInteractionProviderProps) {
  // Landmark selection state
  const [selectedLandmarkId, setSelectedLandmarkId] = useState<string | null>(null);
  const [hoveredLandmarkId, setHoveredLandmarkId] = useState<string | null>(null);
  
  // Agent entity selection state
  const [selectedAgentEntityId, setSelectedAgentEntityId] = useState<string | null>(null);
  const [hoveredAgentEntityId, setHoveredAgentEntityId] = useState<string | null>(null);
  
  // Chamber state (for domain-focused transitions)
  const [chamberState, setChamberState] = useState<ChamberState>({
    isOpen: false,
    domain: null,
    landmarkId: null,
  });
  
  // Screen position tracking for landmarks
  const [landmarkPositions, setLandmarkPositions] = useState<Map<string, LandmarkInteractionState>>(new Map());
  
  // Screen position tracking for agent entities
  const [agentEntityPositions, setAgentEntityPositions] = useState<Map<string, AgentEntityInteractionState>>(new Map());
  
  // Quest selection state
  const [selectedQuestId, setSelectedQuestId] = useState<string | null>(null);
  const [hoveredQuestId, setHoveredQuestId] = useState<string | null>(null);
  
  // Screen position tracking for quests
  const [questPositions, setQuestPositions] = useState<Map<string, QuestInteractionState>>(new Map());
  
  // Incident selection state
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);
  const [hoveredIncidentId, setHoveredIncidentId] = useState<string | null>(null);
  
  // Screen position tracking for incidents
  const [incidentPositions, setIncidentPositions] = useState<Map<string, IncidentInteractionState>>(new Map());
  
  // Viewport state
  const [viewportScale, setViewportScale] = useState(1);
  
  // Chamber actions
  const enterChamber = useCallback((domain: DomainChamberType, landmarkId: string) => {
    setChamberState({
      isOpen: true,
      domain,
      landmarkId,
    });
  }, []);
  
  const exitChamber = useCallback(() => {
    setChamberState({
      isOpen: false,
      domain: null,
      landmarkId: null,
    });
  }, []);
  
  // Actions
  const selectLandmark = useCallback((id: string | null) => {
    setSelectedLandmarkId(id);
    // Clear other selections when selecting a landmark
    if (id) {
      setSelectedAgentEntityId(null);
      setSelectedQuestId(null);
      setSelectedIncidentId(null);
    }
  }, []);
  
  const hoverLandmark = useCallback((id: string | null) => {
    setHoveredLandmarkId(id);
  }, []);
  
  // Agent entity actions
  const selectAgentEntity = useCallback((id: string | null) => {
    setSelectedAgentEntityId(id);
    // Clear other selections when selecting an agent
    if (id) {
      setSelectedLandmarkId(null);
      setSelectedQuestId(null);
      setSelectedIncidentId(null);
    }
  }, []);
  
  const hoverAgentEntity = useCallback((id: string | null) => {
    setHoveredAgentEntityId(id);
  }, []);
  
  // Quest actions
  const selectQuest = useCallback((id: string | null) => {
    setSelectedQuestId(id);
    // Clear other selections when selecting a quest
    if (id) {
      setSelectedLandmarkId(null);
      setSelectedAgentEntityId(null);
      setSelectedIncidentId(null);
    }
  }, []);
  
  const hoverQuest = useCallback((id: string | null) => {
    setHoveredQuestId(id);
  }, []);
  
  // Incident actions
  const selectIncident = useCallback((id: string | null) => {
    setSelectedIncidentId(id);
    // Clear other selections when selecting an incident
    if (id) {
      setSelectedLandmarkId(null);
      setSelectedAgentEntityId(null);
      setSelectedQuestId(null);
    }
  }, []);
  
  const hoverIncident = useCallback((id: string | null) => {
    setHoveredIncidentId(id);
  }, []);
  
  const updateLandmarkScreenPosition = useCallback((
    id: string,
    screenPosition: ScreenPosition,
    boundingRect: LandmarkInteractionState['boundingRect']
  ) => {
    setLandmarkPositions(prev => {
      const next = new Map(prev);
      next.set(id, { id, screenPosition, boundingRect });
      return next;
    });
  }, []);
  
  // Update agent entity screen position (called by canvas)
  const updateAgentEntityScreenPosition = useCallback((
    id: string,
    screenPosition: ScreenPosition,
    boundingRect: AgentEntityInteractionState['boundingRect']
  ) => {
    setAgentEntityPositions(prev => {
      const next = new Map(prev);
      next.set(id, { id, screenPosition, boundingRect });
      return next;
    });
  }, []);
  
  // Update quest screen position (called by canvas)
  const updateQuestScreenPosition = useCallback((
    id: string,
    screenPosition: ScreenPosition,
    boundingRect: QuestInteractionState['boundingRect']
  ) => {
    setQuestPositions(prev => {
      const next = new Map(prev);
      next.set(id, { id, screenPosition, boundingRect });
      return next;
    });
  }, []);
  
  // Update incident screen position (called by canvas)
  const updateIncidentScreenPosition = useCallback((
    id: string,
    screenPosition: ScreenPosition,
    boundingRect: IncidentInteractionState['boundingRect']
  ) => {
    setIncidentPositions(prev => {
      const next = new Map(prev);
      next.set(id, { id, screenPosition, boundingRect });
      return next;
    });
  }, []);
  
  const clearSelection = useCallback(() => {
    setSelectedLandmarkId(null);
    setHoveredLandmarkId(null);
    setSelectedAgentEntityId(null);
    setHoveredAgentEntityId(null);
    setSelectedQuestId(null);
    setHoveredQuestId(null);
    setSelectedIncidentId(null);
    setHoveredIncidentId(null);
  }, []);
  
  // Get landmark info
  const getLandmarkInfo = useCallback((id: string): LandmarkInfo | null => {
    const landmark = KINGDOM_LANDMARKS.find(l => l.id === id);
    if (!landmark) return null;
    
    const agentData = LANDMARK_AGENTS[id] || {
      name: 'Unknown Agent',
      role: 'No role assigned.',
      status: 'offline' as const,
    };
    
    return {
      landmark,
      agentName: agentData.name,
      agentRole: agentData.role,
      status: agentData.status,
    };
  }, []);
  
  const getSelectedLandmarkInfo = useCallback(() => {
    return selectedLandmarkId ? getLandmarkInfo(selectedLandmarkId) : null;
  }, [selectedLandmarkId, getLandmarkInfo]);
  
  const getHoveredLandmarkInfo = useCallback(() => {
    return hoveredLandmarkId ? getLandmarkInfo(hoveredLandmarkId) : null;
  }, [hoveredLandmarkId, getLandmarkInfo]);
  
  // Get agent entity info
  const getAgentEntityInfo = useCallback((id: string): AgentEntityInfo | null => {
    const agent = getWorldAgentById(id);
    if (!agent) return null;
    
    // Create human-readable labels
    const roleLabels: Record<string, string> = {
      sage: 'Sage',
      knight: 'Knight',
      engineer: 'Engineer',
      scholar: 'Scholar',
      sentinel: 'Sentinel',
      merchant: 'Merchant',
    };
    
    const statusLabels: Record<string, string> = {
      active: 'Active',
      idle: 'Idle',
      processing: 'Processing',
      offline: 'Offline',
      error: 'Error',
    };
    
    return {
      agent,
      roleLabel: roleLabels[agent.role] || agent.role,
      statusLabel: statusLabels[agent.status] || agent.status,
    };
  }, []);
  
  const getSelectedAgentEntityInfo = useCallback(() => {
    return selectedAgentEntityId ? getAgentEntityInfo(selectedAgentEntityId) : null;
  }, [selectedAgentEntityId, getAgentEntityInfo]);
  
  const getHoveredAgentEntityInfo = useCallback(() => {
    return hoveredAgentEntityId ? getAgentEntityInfo(hoveredAgentEntityId) : null;
  }, [hoveredAgentEntityId, getAgentEntityInfo]);
  
  // Get quest info
  const getQuestInfo = useCallback((id: string): QuestInfo | null => {
    const quest = getWorldQuestById(id);
    if (!quest) return null;
    
    const route = getRouteById(quest.routeId);
    const sourceLandmark = KINGDOM_LANDMARKS.find(l => l.id === quest.sourceLandmarkId);
    const destLandmark = KINGDOM_LANDMARKS.find(l => l.id === quest.destinationLandmarkId);
    
    const priorityLabels: Record<string, string> = {
      low: 'Low',
      normal: 'Normal',
      high: 'High',
      critical: 'Critical',
    };
    
    const statusLabels: Record<string, string> = {
      'pending': 'Pending',
      'in-transit': 'In Transit',
      'processing': 'Processing',
      'completed': 'Completed',
      'failed': 'Failed',
      'paused': 'Paused',
    };
    
    return {
      quest,
      routeName: route?.name || 'Unknown route',
      sourceLandmarkName: sourceLandmark?.name || 'Unknown',
      destinationLandmarkName: destLandmark?.name || 'Unknown',
      priorityLabel: priorityLabels[quest.priority] || quest.priority,
      statusLabel: statusLabels[quest.status] || quest.status,
    };
  }, []);
  
  const getSelectedQuestInfo = useCallback(() => {
    return selectedQuestId ? getQuestInfo(selectedQuestId) : null;
  }, [selectedQuestId, getQuestInfo]);
  
  const getHoveredQuestInfo = useCallback(() => {
    return hoveredQuestId ? getQuestInfo(hoveredQuestId) : null;
  }, [hoveredQuestId, getQuestInfo]);
  
  // Get incident info
  const getIncidentInfo = useCallback((id: string): IncidentInfo | null => {
    const incident = getIncidentById(id);
    if (!incident) return null;
    
    const typeDef = INCIDENT_TYPE_DEFINITIONS[incident.type];
    const severityDef = SEVERITY_DEFINITIONS[incident.severity];
    const statusDef = STATUS_DEFINITIONS[incident.status];
    
    // Get affected landmark name if applicable
    let affectedLandmarkName: string | null = null;
    if (incident.anchor.type === 'landmark' && incident.anchor.landmarkId) {
      const landmark = KINGDOM_LANDMARKS.find(l => l.id === incident.anchor.landmarkId);
      affectedLandmarkName = landmark?.name || null;
    }
    
    // Get affected route name if applicable
    let affectedRouteName: string | null = null;
    if (incident.anchor.type === 'route' && incident.anchor.routeId) {
      const route = getRouteById(incident.anchor.routeId);
      affectedRouteName = route?.name || null;
    }
    
    return {
      incident,
      typeLabel: typeDef.label,
      typeDescription: typeDef.description,
      severityLabel: severityDef.label,
      severityColor: severityDef.color,
      statusLabel: statusDef.label,
      statusColor: statusDef.color,
      affectedLandmarkName,
      affectedRouteName,
    };
  }, []);
  
  const getSelectedIncidentInfo = useCallback(() => {
    return selectedIncidentId ? getIncidentInfo(selectedIncidentId) : null;
  }, [selectedIncidentId, getIncidentInfo]);
  
  const getHoveredIncidentInfo = useCallback(() => {
    return hoveredIncidentId ? getIncidentInfo(hoveredIncidentId) : null;
  }, [hoveredIncidentId, getIncidentInfo]);
  
  // Derived landmark state
  const selectedLandmarkState = selectedLandmarkId 
    ? landmarkPositions.get(selectedLandmarkId) || null 
    : null;
    
  const hoveredLandmarkState = hoveredLandmarkId 
    ? landmarkPositions.get(hoveredLandmarkId) || null 
    : null;
  
  // Derived agent entity state
  const selectedAgentEntityState = selectedAgentEntityId
    ? agentEntityPositions.get(selectedAgentEntityId) || null
    : null;
    
  const hoveredAgentEntityState = hoveredAgentEntityId
    ? agentEntityPositions.get(hoveredAgentEntityId) || null
    : null;
  
  // Compute screen positions map for landmark overlays
  const landmarkScreenPositions = useMemo(() => {
    const positions = new Map<string, ScreenPosition>();
    landmarkPositions.forEach((state, id) => {
      positions.set(id, state.screenPosition);
    });
    return positions;
  }, [landmarkPositions]);
  
  // Compute screen positions map for agent entity overlays
  const agentEntityScreenPositions = useMemo(() => {
    const positions = new Map<string, ScreenPosition>();
    agentEntityPositions.forEach((state, id) => {
      positions.set(id, state.screenPosition);
    });
    return positions;
  }, [agentEntityPositions]);
  
  // Derived quest state
  const selectedQuestState = selectedQuestId
    ? questPositions.get(selectedQuestId) || null
    : null;
    
  const hoveredQuestState = hoveredQuestId
    ? questPositions.get(hoveredQuestId) || null
    : null;
  
  // Compute screen positions map for quest overlays
  const questScreenPositions = useMemo(() => {
    const positions = new Map<string, ScreenPosition>();
    questPositions.forEach((state, id) => {
      positions.set(id, state.screenPosition);
    });
    return positions;
  }, [questPositions]);
  
  // Derived incident state
  const selectedIncidentState = selectedIncidentId
    ? incidentPositions.get(selectedIncidentId) || null
    : null;
    
  const hoveredIncidentState = hoveredIncidentId
    ? incidentPositions.get(hoveredIncidentId) || null
    : null;
  
  // Compute screen positions map for incident overlays
  const incidentScreenPositions = useMemo(() => {
    const positions = new Map<string, ScreenPosition>();
    incidentPositions.forEach((state, id) => {
      positions.set(id, state.screenPosition);
    });
    return positions;
  }, [incidentPositions]);
  
  const value: WorldInteractionContextValue = {
    // Landmark state
    selectedLandmarkId,
    hoveredLandmarkId,
    selectedLandmarkState,
    hoveredLandmarkState,
    landmarkScreenPositions,
    selectLandmark,
    hoverLandmark,
    updateLandmarkScreenPosition,
    getLandmarkInfo,
    getSelectedLandmarkInfo,
    getHoveredLandmarkInfo,
    
    // Agent entity state
    selectedAgentEntityId,
    hoveredAgentEntityId,
    selectedAgentEntityState,
    hoveredAgentEntityState,
    agentEntityScreenPositions,
    selectAgentEntity,
    hoverAgentEntity,
    updateAgentEntityScreenPosition,
    getAgentEntityInfo,
    getSelectedAgentEntityInfo,
    getHoveredAgentEntityInfo,
    
    // Quest state
    selectedQuestId,
    hoveredQuestId,
    selectedQuestState,
    hoveredQuestState,
    questScreenPositions,
    selectQuest,
    hoverQuest,
    updateQuestScreenPosition,
    getQuestInfo,
    getSelectedQuestInfo,
    getHoveredQuestInfo,
    
    // Incident state
    selectedIncidentId,
    hoveredIncidentId,
    selectedIncidentState,
    hoveredIncidentState,
    incidentScreenPositions,
    selectIncident,
    hoverIncident,
    updateIncidentScreenPosition,
    getIncidentInfo,
    getSelectedIncidentInfo,
    getHoveredIncidentInfo,
    
    // Chamber state
    chamberState,
    enterChamber,
    exitChamber,
    
    // Viewport state
    viewportScale,
    setViewportScale,
    clearSelection,
  };
  
  return (
    <WorldInteractionContext.Provider value={value}>
      {children}
    </WorldInteractionContext.Provider>
  );
}
