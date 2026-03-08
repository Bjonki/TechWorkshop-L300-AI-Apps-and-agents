/**
 * Choreography Integration Hook
 * 
 * Bridges useCouncilChat to the choreography system and provides
 * pre-built state for CouncilChamberRenderer.
 * 
 * This is the primary integration point for TacticalLittleCouncilScreen.
 * 
 * @example
 * ```tsx
 * // In TacticalLittleCouncilScreen.tsx
 * import { useChoreographyIntegration } from '@/scene/council-scene/choreography/useChoreographyIntegration';
 * 
 * function TacticalLittleCouncilScreen() {
 *   const { messages, isLoading, connectionStatus, sessionId, sendMessage } = useCouncilChat('little-council');
 *   const { members } = useCouncil('little-council');
 *   
 *   const [inputFocused, setInputFocused] = useState(false);
 *   const [userTyping, setUserTyping] = useState(false);
 *   
 *   // Get full choreography integration
 *   const choreography = useChoreographyIntegration({
 *     messages,
 *     isLoading,
 *     connectionStatus,
 *     sessionId,
 *     members,
 *     inputFocused,
 *     userTyping,
 *   });
 *   
 *   // Use in renderer
 *   return (
 *     <TacticalCouncilScene
 *       chamberState={choreography.chamberState}
 *       agents={choreography.agents}
 *       sceneState={choreography.sceneState}
 *       attentionPositions={choreography.attentionPositions}
 *     />
 *   );
 * }
 * ```
 */

import { useMemo, useState, useEffect, useCallback } from 'react';
import {
  useCouncilChoreography,
  buildRuntimeState,
  toLegacyAgentState,
  toLegacyChamberState,
  type SceneState,
  type SceneChoreography,
  type CouncilRuntimeState,
} from './CouncilChoreographer';
import {
  useAttentionCoordination,
  type AttentionPosition,
} from './AttentionSystem';

// ============================================================
// TYPES
// ============================================================

/**
 * Message structure expected from useCouncilChat.
 */
export interface CouncilMessage {
  id: string;
  role: 'user' | 'council' | 'system';
  content: string;
  timestamp?: Date;
  primaryResponder?: string;
  respondingMembers?: string[];
  metadata?: Record<string, unknown>;
}

/**
 * Council member structure.
 */
export interface CouncilMember {
  id: string;
  name: string;
  role?: string;
  themeColor?: string;
}

/**
 * Input props for the integration hook.
 */
export interface ChoreographyIntegrationInput {
  // From useCouncilChat
  messages: CouncilMessage[];
  isLoading: boolean;
  connectionStatus: 'connected' | 'disconnected' | 'error' | 'connecting';
  sessionId?: string | null;
  
  // From useCouncil
  members?: CouncilMember[];
  
  // User interaction state
  inputFocused?: boolean;
  userTyping?: boolean;
  lastInputTime?: number;
}

/**
 * Legacy agent state for CouncilChamberRenderer.
 */
export interface LegacyCouncilAgent {
  id: string;
  name: string;
  role: 'strategist' | 'coordinator' | 'executor';
  position: { x: number; y: number };
  state: 'idle' | 'thinking' | 'speaking' | 'working';
  themeColor: string;
}

/**
 * Legacy chamber state for CouncilChamberRenderer.
 */
export interface LegacyChamberState {
  agents: LegacyCouncilAgent[];
  activeAgentId?: string;
  isProcessing: boolean;
  chamberState: 'idle' | 'deliberating' | 'responding' | 'complete';
}

/**
 * Complete output from the integration hook.
 */
export interface ChoreographyIntegrationOutput {
  // Scene state
  sceneState: SceneState;
  
  // Legacy compatible states
  chamberState: LegacyChamberState;
  agents: LegacyCouncilAgent[];
  
  // New choreography data
  choreography: SceneChoreography;
  attentionPositions: Map<string, AttentionPosition>;
  
  // Derived values
  activeSpeakerId?: string;
  primaryResponderId?: string;
  isThinking: boolean;
  isResponding: boolean;
  isError: boolean;
  isDisconnected: boolean;
  
  // Animation helpers
  getAgentIntensity: (agentId: string) => number;
  getAgentState: (agentId: string) => 'idle' | 'thinking' | 'speaking' | 'working';
}

// ============================================================
// DEFAULTS
// ============================================================

/**
 * Default agent visual configurations.
 */
const DEFAULT_AGENT_VISUALS: Record<string, { 
  role: 'strategist' | 'coordinator' | 'executor';
  position: { x: number; y: number };
  themeColor: string;
}> = {
  'workbench-orchestrator': {
    role: 'coordinator',
    position: { x: 0.5, y: 0.35 },
    themeColor: '#4CAF50',
  },
  'planner-agent': {
    role: 'strategist',
    position: { x: 0.25, y: 0.55 },
    themeColor: '#2196F3',
  },
  'builder-agent': {
    role: 'executor',
    position: { x: 0.75, y: 0.55 },
    themeColor: '#FF9800',
  },
};

// ============================================================
// HELPER FUNCTIONS
// ============================================================

/**
 * Extracts responder info from the latest council message.
 */
function extractResponderInfo(messages: CouncilMessage[]): {
  primaryResponder?: string;
  respondingMembers: string[];
} {
  // Find the last council message
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    if (msg.role === 'council') {
      return {
        primaryResponder: msg.primaryResponder,
        respondingMembers: msg.respondingMembers || [],
      };
    }
  }
  return { respondingMembers: [] };
}

/**
 * Gets the role of the last message.
 */
function getLastMessageRole(messages: CouncilMessage[]): 'user' | 'council' | 'system' | undefined {
  const lastMsg = messages[messages.length - 1];
  return lastMsg?.role;
}

/**
 * Gets the timestamp of the last message.
 */
function getLastMessageTime(messages: CouncilMessage[]): number | undefined {
  const lastMsg = messages[messages.length - 1];
  return lastMsg?.timestamp?.getTime();
}

// ============================================================
// MAIN HOOK
// ============================================================

/**
 * Integration hook that connects useCouncilChat to the choreography system.
 * 
 * Provides both new choreography data and legacy-compatible state
 * for gradual migration.
 */
export function useChoreographyIntegration(
  input: ChoreographyIntegrationInput
): ChoreographyIntegrationOutput {
  const {
    messages,
    isLoading,
    connectionStatus,
    sessionId,
    members = [],
    inputFocused = false,
    userTyping = false,
    lastInputTime,
  } = input;
  
  // Track message timing
  const [loadingStartTime, setLoadingStartTime] = useState<number | undefined>();
  
  useEffect(() => {
    if (isLoading && !loadingStartTime) {
      setLoadingStartTime(Date.now());
    } else if (!isLoading) {
      setLoadingStartTime(undefined);
    }
  }, [isLoading]);
  
  // Extract responder information
  const responderInfo = useMemo(
    () => extractResponderInfo(messages),
    [messages]
  );
  
  // Build runtime state
  const runtime: CouncilRuntimeState = useMemo(() => ({
    connectionStatus,
    isLoading,
    loadingStartTime,
    messageCount: messages.length,
    lastMessageRole: getLastMessageRole(messages),
    lastMessageTime: getLastMessageTime(messages),
    primaryResponder: responderInfo.primaryResponder,
    respondingMembers: responderInfo.respondingMembers,
    hasSession: !!sessionId,
  }), [
    connectionStatus,
    isLoading,
    loadingStartTime,
    messages,
    responderInfo,
    sessionId,
  ]);
  
  // User interaction state
  const interaction = useMemo(() => ({
    isTyping: userTyping,
    hasFocus: inputFocused,
    lastInteractionTime: lastInputTime,
  }), [userTyping, inputFocused, lastInputTime]);
  
  // Get choreography
  const choreography = useCouncilChoreography(runtime, interaction);
  
  // Get attention positions
  const attentionPositions = useAttentionCoordination(choreography);
  
  // Build legacy agents array
  const agents: LegacyCouncilAgent[] = useMemo(() => {
    const agentIds = members.length > 0
      ? members.map(m => m.id)
      : Object.keys(DEFAULT_AGENT_VISUALS);
    
    return agentIds.map(id => {
      const member = members.find(m => m.id === id);
      const defaults = DEFAULT_AGENT_VISUALS[id] || {
        role: 'executor' as const,
        position: { x: 0.5, y: 0.5 },
        themeColor: '#9E9E9E',
      };
      const agentChoreo = choreography.agents.get(id);
      
      return {
        id,
        name: member?.name || id,
        role: defaults.role,
        position: defaults.position,
        state: agentChoreo 
          ? toLegacyAgentState(agentChoreo.state)
          : 'idle',
        themeColor: member?.themeColor || defaults.themeColor,
      };
    });
  }, [members, choreography.agents]);
  
  // Build legacy chamber state
  const chamberState: LegacyChamberState = useMemo(() => ({
    agents,
    activeAgentId: choreography.focusedAgentId,
    isProcessing: isLoading,
    chamberState: toLegacyChamberState(choreography.sceneState),
  }), [agents, choreography.focusedAgentId, isLoading, choreography.sceneState]);
  
  // Helper: get agent intensity
  const getAgentIntensity = useCallback((agentId: string): number => {
    const agentChoreo = choreography.agents.get(agentId);
    return agentChoreo?.intensity ?? 0.5;
  }, [choreography.agents]);
  
  // Helper: get agent state
  const getAgentState = useCallback((agentId: string): 'idle' | 'thinking' | 'speaking' | 'working' => {
    const agentChoreo = choreography.agents.get(agentId);
    return agentChoreo 
      ? toLegacyAgentState(agentChoreo.state)
      : 'idle';
  }, [choreography.agents]);
  
  // Derived boolean states
  const isThinking = choreography.sceneState === 'thinking' || 
                     choreography.sceneState === 'deliberating';
  const isResponding = choreography.sceneState === 'responding' || 
                       choreography.sceneState === 'advisory_reveal';
  const isError = choreography.sceneState === 'error';
  const isDisconnected = choreography.sceneState === 'disconnected';
  
  return {
    // Scene state
    sceneState: choreography.sceneState,
    
    // Legacy compatible
    chamberState,
    agents,
    
    // New choreography
    choreography,
    attentionPositions,
    
    // Derived
    activeSpeakerId: responderInfo.primaryResponder,
    primaryResponderId: responderInfo.primaryResponder,
    isThinking,
    isResponding,
    isError,
    isDisconnected,
    
    // Helpers
    getAgentIntensity,
    getAgentState,
  };
}

// ============================================================
// RE-EXPORTS
// ============================================================

export { 
  type SceneState,
  type SceneChoreography,
  type AgentChoreography,
  type AgentChoreographyState,
} from './CouncilChoreographer';

export {
  type AttentionPosition,
} from './AttentionSystem';
