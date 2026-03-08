/**
 * Council Scene Choreography System
 * 
 * Maps council runtime state to tactical scene visual behavior.
 * This module provides the connection between real system state
 * and the pixel scene choreography.
 * 
 * ## Architecture Overview
 * 
 * Runtime State Flow:
 * ```
 * useCouncilChat() ─> isLoading, connectionStatus, messages
 *         │
 *         ▼
 * CouncilChoreographer (this module)
 *         │
 *         ├── SceneState (chamber-level state)
 *         ├── AgentChoreography (per-agent visual state)
 *         └── AttentionContext (focus/attention management)
 *         │
 *         ▼
 * TacticalCouncilScene / CouncilChamberRenderer
 * ```
 * 
 * ## State Mapping Summary
 * 
 * | Runtime Condition           | Scene State         | Agent Behavior              |
 * |-----------------------------|---------------------|-----------------------------|
 * | Initial / no messages       | intro               | All agents attentive        |
 * | User typing (not sent)      | awaiting_input      | Subtle ready animations     |
 * | Message just sent           | prompt_submitted    | Flash, all notice user      |
 * | isLoading=true, early       | thinking            | Thinking animations pulse   |
 * | isLoading=true, mid         | deliberating        | Inter-agent coordination    |
 * | Response streaming          | responding          | Primary speaker active      |
 * | Response complete           | advisory_reveal     | Reveal animation, settle    |
 * | Session idle                | idle                | Ambient idle behaviors      |
 * | connectionStatus=error      | error               | Error indicator, recovery   |
 * | connectionStatus=disconnected| disconnected       | Muted, reconnecting         |
 * 
 * ## Integration Points
 * 
 * ### Currently Implemented (v1 - Frontend Derived):
 * - State derived from useCouncilChat hook values
 * - Agent attribution from message parsing
 * - Timing-based state transitions (thinking → responding)
 * 
 * ### Future Integration (v2 - Backend Events):
 * - WebSocket/SSE events for real-time state
 * - Token streaming for live typing effect
 * - Agent coordination protocol visibility
 * - Tool call / function execution indicators
 * 
 * @module council-choreography
 */

// ============================================================
// TYPES - Scene State
// ============================================================

/**
 * High-level scene choreography states.
 * These represent the overall chamber mood/activity.
 */
export type SceneState = 
  | 'intro'              // Initial welcome state
  | 'awaiting_input'     // Waiting for user input
  | 'prompt_submitted'   // User just sent a message (flash moment)
  | 'thinking'           // Council processing - early phase
  | 'deliberating'       // Council processing - inter-agent phase
  | 'responding'         // Primary agent delivering response
  | 'advisory_reveal'    // Response complete, showing recommendation
  | 'idle'               // Session idle, ambient state
  | 'error'              // Error state
  | 'disconnected';      // Connection lost

/**
 * Per-agent choreography state.
 * More granular than SceneState for individual behavior.
 */
export type AgentChoreographyState = 
  | 'idle'               // Ambient idle animation
  | 'attentive'          // Alert, watching user/active speaker
  | 'thinking'           // Processing, thought bubble/gears
  | 'speaking'           // Currently delivering response
  | 'listening'          // Listening to another agent
  | 'reacting'           // Brief reaction to content
  | 'working'            // Executing a task
  | 'error'              // Agent-level error
  | 'offline';           // Agent unavailable

/**
 * Agent attention target - what/who an agent is looking at.
 */
export type AttentionTarget = 
  | { type: 'user' }                        // Looking at user/camera
  | { type: 'agent'; agentId: string }      // Looking at another agent
  | { type: 'content' }                     // Looking at work/content
  | { type: 'center' }                      // Looking at center/platform
  | { type: 'idle' };                       // Neutral/ambient gaze

/**
 * Complete choreography state for an agent.
 */
export interface AgentChoreography {
  id: string;
  state: AgentChoreographyState;
  attention: AttentionTarget;
  intensity: number;           // 0-1, animation intensity
  stateStartTime: number;      // When this state started (for timing)
  metadata?: {
    speakingProgress?: number; // 0-1 if speaking
    thinkingPhase?: number;    // 0-1 thinking progress
    errorCode?: string;
  };
}

/**
 * Complete scene choreography snapshot.
 */
export interface SceneChoreography {
  sceneState: SceneState;
  agents: Map<string, AgentChoreography>;
  focusedAgentId?: string;     // Primary attention target
  userAttentionPoint?: 'input' | 'response' | 'center';
  transitionPhase: number;     // 0-1 for state transitions
  timestamp: number;
}

// ============================================================
// TYPES - Runtime Input
// ============================================================

/**
 * Runtime state from useCouncilChat and related hooks.
 */
export interface CouncilRuntimeState {
  // Connection
  connectionStatus: 'connected' | 'disconnected' | 'error' | 'connecting';
  
  // Processing
  isLoading: boolean;
  loadingStartTime?: number;   // When loading started
  
  // Messages
  messageCount: number;
  lastMessageRole?: 'user' | 'council' | 'system';
  lastMessageTime?: number;
  
  // Agent attribution (from latest response)
  primaryResponder?: string;
  respondingMembers: string[];
  
  // Session
  hasSession: boolean;
  sessionAge?: number;         // Time since session start
}

/**
 * Additional user interaction state.
 */
export interface UserInteractionState {
  isTyping: boolean;
  hasFocus: boolean;
  lastInteractionTime?: number;
}

// ============================================================
// CONSTANTS
// ============================================================

/**
 * Timing thresholds for state transitions (milliseconds).
 */
export const CHOREOGRAPHY_TIMINGS = {
  /** Time before thinking transitions to deliberating */
  THINKING_TO_DELIBERATING: 1500,
  /** Minimum time to show prompt_submitted flash */
  PROMPT_FLASH_DURATION: 400,
  /** Time to show advisory_reveal before idle */
  ADVISORY_REVEAL_DURATION: 2000,
  /** Time before idle transitions to awaiting_input */
  IDLE_TO_AWAITING: 3000,
  /** Attention shift animation duration */
  ATTENTION_SHIFT_DURATION: 300,
  /** Agent reaction duration */
  REACTION_DURATION: 500,
} as const;

/**
 * Default agent configurations.
 */
export const DEFAULT_AGENT_CONFIGS = {
  'workbench-orchestrator': {
    role: 'coordinator',
    defaultAttention: { type: 'center' } as AttentionTarget,
    thinkingIntensity: 0.8,
  },
  'planner-agent': {
    role: 'strategist', 
    defaultAttention: { type: 'user' } as AttentionTarget,
    thinkingIntensity: 0.9,
  },
  'builder-agent': {
    role: 'executor',
    defaultAttention: { type: 'content' } as AttentionTarget,
    thinkingIntensity: 0.7,
  },
} as const;

// ============================================================
// STATE MAPPER
// ============================================================

/**
 * Derives the scene state from runtime conditions.
 * 
 * This is the core mapping function that translates runtime
 * signals into scene choreography state.
 * 
 * @param runtime - Current runtime state from hooks
 * @param interaction - User interaction state
 * @param previousState - Previous scene state for transitions
 * @returns Derived scene state
 */
export function deriveSceneState(
  runtime: CouncilRuntimeState,
  interaction: UserInteractionState,
  previousState?: SceneState
): SceneState {
  const now = Date.now();
  
  // Error states take priority
  if (runtime.connectionStatus === 'error') {
    return 'error';
  }
  
  if (runtime.connectionStatus === 'disconnected') {
    return 'disconnected';
  }
  
  // Loading states
  if (runtime.isLoading) {
    const loadingDuration = runtime.loadingStartTime 
      ? now - runtime.loadingStartTime 
      : 0;
    
    if (loadingDuration < CHOREOGRAPHY_TIMINGS.THINKING_TO_DELIBERATING) {
      return 'thinking';
    }
    return 'deliberating';
  }
  
  // Just sent a message (flash state)
  if (
    runtime.lastMessageRole === 'user' &&
    runtime.lastMessageTime &&
    now - runtime.lastMessageTime < CHOREOGRAPHY_TIMINGS.PROMPT_FLASH_DURATION
  ) {
    return 'prompt_submitted';
  }
  
  // Response just completed
  if (
    runtime.lastMessageRole === 'council' &&
    runtime.lastMessageTime &&
    now - runtime.lastMessageTime < CHOREOGRAPHY_TIMINGS.ADVISORY_REVEAL_DURATION
  ) {
    return 'advisory_reveal';
  }
  
  // No messages yet - intro state
  if (runtime.messageCount === 0) {
    return 'intro';
  }
  
  // User is typing or focused on input
  if (interaction.isTyping || interaction.hasFocus) {
    return 'awaiting_input';
  }
  
  // Default idle state
  return 'idle';
}

/**
 * Derives individual agent choreography from scene state.
 * 
 * @param agentId - The agent to derive state for
 * @param sceneState - Current scene state
 * @param runtime - Runtime state for context
 * @returns Agent choreography configuration
 */
export function deriveAgentChoreography(
  agentId: string,
  sceneState: SceneState,
  runtime: CouncilRuntimeState
): AgentChoreography {
  const now = Date.now();
  const config = DEFAULT_AGENT_CONFIGS[agentId as keyof typeof DEFAULT_AGENT_CONFIGS];
  const isResponding = runtime.respondingMembers.includes(agentId);
  const isPrimary = runtime.primaryResponder === agentId;
  
  // Base choreography
  const base: AgentChoreography = {
    id: agentId,
    state: 'idle',
    attention: config?.defaultAttention || { type: 'idle' },
    intensity: 0.5,
    stateStartTime: now,
  };
  
  // Derive state based on scene state and agent role
  switch (sceneState) {
    case 'intro':
      return {
        ...base,
        state: 'attentive',
        attention: { type: 'user' },
        intensity: 0.7,
      };
    
    case 'awaiting_input':
      return {
        ...base,
        state: 'attentive',
        attention: { type: 'user' },
        intensity: 0.6,
      };
    
    case 'prompt_submitted':
      return {
        ...base,
        state: 'reacting',
        attention: { type: 'user' },
        intensity: 1.0,
      };
    
    case 'thinking':
      if (isResponding) {
        return {
          ...base,
          state: 'thinking',
          attention: { type: 'content' },
          intensity: config?.thinkingIntensity || 0.8,
        };
      }
      return {
        ...base,
        state: 'attentive',
        attention: { type: 'center' },
        intensity: 0.6,
      };
    
    case 'deliberating':
      // During deliberation, agents look at each other
      if (isPrimary) {
        return {
          ...base,
          state: 'thinking',
          attention: { type: 'content' },
          intensity: 0.9,
        };
      }
      if (isResponding) {
        return {
          ...base,
          state: 'working',
          attention: runtime.primaryResponder 
            ? { type: 'agent', agentId: runtime.primaryResponder }
            : { type: 'center' },
          intensity: 0.7,
        };
      }
      return {
        ...base,
        state: 'listening',
        attention: { type: 'center' },
        intensity: 0.5,
      };
    
    case 'responding':
    case 'advisory_reveal':
      if (isPrimary) {
        return {
          ...base,
          state: 'speaking',
          attention: { type: 'user' },
          intensity: 1.0,
        };
      }
      return {
        ...base,
        state: 'listening',
        attention: runtime.primaryResponder
          ? { type: 'agent', agentId: runtime.primaryResponder }
          : { type: 'center' },
        intensity: 0.6,
      };
    
    case 'error':
      return {
        ...base,
        state: 'error',
        attention: { type: 'idle' },
        intensity: 0.3,
        metadata: { errorCode: 'connection' },
      };
    
    case 'disconnected':
      return {
        ...base,
        state: 'offline',
        attention: { type: 'idle' },
        intensity: 0.2,
      };
    
    case 'idle':
    default:
      return {
        ...base,
        state: 'idle',
        attention: config?.defaultAttention || { type: 'idle' },
        intensity: 0.4,
      };
  }
}

// ============================================================
// CHOREOGRAPHER CLASS
// ============================================================

/**
 * Council Choreographer
 * 
 * Manages the complete choreography state and provides
 * reactive updates as runtime state changes.
 */
export class CouncilChoreographer {
  private sceneState: SceneState = 'intro';
  private agents: Map<string, AgentChoreography> = new Map();
  private lastUpdate: number = 0;
  private loadingStartTime?: number;
  private listeners: Set<(choreography: SceneChoreography) => void> = new Set();
  
  constructor(agentIds: string[] = Object.keys(DEFAULT_AGENT_CONFIGS)) {
    for (const id of agentIds) {
      this.agents.set(id, {
        id,
        state: 'idle',
        attention: { type: 'idle' },
        intensity: 0.5,
        stateStartTime: Date.now(),
      });
    }
  }
  
  /**
   * Update choreography based on new runtime state.
   * Call this when useCouncilChat values change.
   */
  update(
    runtime: CouncilRuntimeState,
    interaction: UserInteractionState = { isTyping: false, hasFocus: false }
  ): SceneChoreography {
    const now = Date.now();
    
    // Track loading start time
    if (runtime.isLoading && !this.loadingStartTime) {
      this.loadingStartTime = now;
    } else if (!runtime.isLoading) {
      this.loadingStartTime = undefined;
    }
    
    // Add loading timing to runtime
    const enrichedRuntime: CouncilRuntimeState = {
      ...runtime,
      loadingStartTime: this.loadingStartTime,
    };
    
    // Derive new scene state
    const newSceneState = deriveSceneState(enrichedRuntime, interaction, this.sceneState);
    const stateChanged = newSceneState !== this.sceneState;
    this.sceneState = newSceneState;
    
    // Update agent choreographies
    Array.from(this.agents.keys()).forEach(id => {
      const newChoreography = deriveAgentChoreography(id, newSceneState, enrichedRuntime);
      const existing = this.agents.get(id);
      
      // Preserve stateStartTime if state hasn't changed
      if (existing && existing.state === newChoreography.state) {
        newChoreography.stateStartTime = existing.stateStartTime;
      }
      
      this.agents.set(id, newChoreography);
    });
    
    this.lastUpdate = now;
    
    // Build choreography snapshot
    const choreography: SceneChoreography = {
      sceneState: this.sceneState,
      agents: new Map(this.agents),
      focusedAgentId: runtime.primaryResponder,
      transitionPhase: stateChanged ? 0 : 1,
      timestamp: now,
    };
    
    // Notify listeners
    this.notifyListeners(choreography);
    
    return choreography;
  }
  
  /**
   * Subscribe to choreography updates.
   */
  subscribe(listener: (choreography: SceneChoreography) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  
  /**
   * Get current choreography snapshot.
   */
  getSnapshot(): SceneChoreography {
    return {
      sceneState: this.sceneState,
      agents: new Map(this.agents),
      focusedAgentId: undefined,
      transitionPhase: 1,
      timestamp: this.lastUpdate,
    };
  }
  
  private notifyListeners(choreography: SceneChoreography): void {
    Array.from(this.listeners).forEach(listener => {
      listener(choreography);
    });
  }
}

// ============================================================
// REACT HOOK
// ============================================================

import { useMemo, useEffect, useRef, useState } from 'react';

/**
 * React hook for council choreography.
 * 
 * @param runtime - Runtime state from useCouncilChat
 * @param interaction - User interaction state
 * @returns Current scene choreography
 * 
 * @example
 * ```tsx
 * const { isLoading, messages, connectionStatus } = useCouncilChat();
 * 
 * const choreography = useCouncilChoreography({
 *   connectionStatus,
 *   isLoading,
 *   messageCount: messages.length,
 *   lastMessageRole: messages[messages.length - 1]?.role,
 *   lastMessageTime: messages[messages.length - 1]?.timestamp?.getTime(),
 *   primaryResponder: messages[messages.length - 1]?.primaryResponder,
 *   respondingMembers: messages[messages.length - 1]?.respondingMembers || [],
 *   hasSession: !!sessionId,
 * }, {
 *   isTyping: inputHasFocus,
 *   hasFocus: inputHasFocus,
 * });
 * ```
 */
export function useCouncilChoreography(
  runtime: CouncilRuntimeState,
  interaction: UserInteractionState = { isTyping: false, hasFocus: false }
): SceneChoreography {
  const choreographerRef = useRef<CouncilChoreographer>();
  const [choreography, setChoreography] = useState<SceneChoreography>(() => ({
    sceneState: 'intro',
    agents: new Map(),
    transitionPhase: 1,
    timestamp: Date.now(),
  }));
  
  // Initialize choreographer
  if (!choreographerRef.current) {
    choreographerRef.current = new CouncilChoreographer();
  }
  
  // Update on runtime changes
  useEffect(() => {
    const newChoreography = choreographerRef.current!.update(runtime, interaction);
    setChoreography(newChoreography);
  }, [
    runtime.connectionStatus,
    runtime.isLoading,
    runtime.messageCount,
    runtime.lastMessageRole,
    runtime.lastMessageTime,
    runtime.primaryResponder,
    runtime.respondingMembers,
    runtime.hasSession,
    interaction.isTyping,
    interaction.hasFocus,
  ]);
  
  return choreography;
}

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

/**
 * Maps AgentChoreographyState to the legacy CouncilAgent state format.
 * Use this for compatibility with CouncilChamberRenderer.
 */
export function toLegacyAgentState(
  choreoState: AgentChoreographyState
): 'idle' | 'thinking' | 'speaking' | 'working' {
  switch (choreoState) {
    case 'speaking':
      return 'speaking';
    case 'thinking':
      return 'thinking';
    case 'working':
    case 'reacting':
      return 'working';
    case 'attentive':
    case 'listening':
    case 'idle':
    case 'error':
    case 'offline':
    default:
      return 'idle';
  }
}

/**
 * Maps SceneState to the legacy chamberState format.
 * Use this for compatibility with CouncilChamberRenderer.
 */
export function toLegacyChamberState(
  sceneState: SceneState
): 'idle' | 'deliberating' | 'responding' | 'complete' {
  switch (sceneState) {
    case 'thinking':
    case 'deliberating':
      return 'deliberating';
    case 'responding':
    case 'prompt_submitted':
      return 'responding';
    case 'advisory_reveal':
      return 'complete';
    case 'intro':
    case 'awaiting_input':
    case 'idle':
    case 'error':
    case 'disconnected':
    default:
      return 'idle';
  }
}

/**
 * Builds runtime state from useCouncilChat hook values.
 * Convenience function for common usage pattern.
 */
export function buildRuntimeState(
  chatState: {
    messages: Array<{ role: string; timestamp?: Date; primaryResponder?: string; respondingMembers?: string[] }>;
    isLoading: boolean;
    connectionStatus: string;
    sessionId?: string | null;
  }
): CouncilRuntimeState {
  const lastMessage = chatState.messages[chatState.messages.length - 1];
  
  return {
    connectionStatus: chatState.connectionStatus as CouncilRuntimeState['connectionStatus'],
    isLoading: chatState.isLoading,
    messageCount: chatState.messages.length,
    lastMessageRole: lastMessage?.role as 'user' | 'council' | 'system' | undefined,
    lastMessageTime: lastMessage?.timestamp?.getTime(),
    primaryResponder: lastMessage?.primaryResponder,
    respondingMembers: lastMessage?.respondingMembers || [],
    hasSession: !!chatState.sessionId,
  };
}
