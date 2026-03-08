/**
 * Agent Attention System
 * 
 * Manages coordinated attention/focus behavior for council agents.
 * Provides smooth attention transitions and gaze coordination.
 * 
 * ## Attention Hierarchy
 * 
 * 1. **Speaking Agent** - Always has primary attention
 * 2. **User Input** - When user is typing/focused
 * 3. **Active Agent** - Agent being addressed or working
 * 4. **Center** - Default neutral attention point
 * 
 * ## Attention Types
 * 
 * - **Direct**: Looking at user/camera
 * - **Peer**: Looking at another agent
 * - **Content**: Looking at work/document
 * - **Center**: Looking at central platform
 * - **Ambient**: Subtle idle gaze movement
 */

import type { AttentionTarget, AgentChoreography, SceneChoreography } from './CouncilChoreographer';

// ============================================================
// TYPES
// ============================================================

/**
 * Position for attention targeting (normalized 0-1 space).
 */
export interface AttentionPosition {
  x: number;
  y: number;
}

/**
 * Known attention anchor points in the scene.
 */
export const ATTENTION_ANCHORS: Record<string, AttentionPosition> = {
  user: { x: 0.5, y: 0.9 },        // Bottom center (camera/user)
  center: { x: 0.5, y: 0.5 },      // Center of chamber
  content: { x: 0.5, y: 0.4 },     // Hologram/content display area
  // Agent positions get added dynamically
};

/**
 * Configuration for attention behavior.
 */
export interface AttentionConfig {
  /** Speed of attention transitions (0-1 per frame) */
  transitionSpeed: number;
  /** Amount of subtle idle drift */
  idleDriftAmount: number;
  /** Delay before attention shifts */
  shiftDelay: number;
}

/**
 * Runtime attention state for an agent.
 */
export interface AgentAttentionState {
  agentId: string;
  currentTarget: AttentionTarget;
  currentPosition: AttentionPosition;
  targetPosition: AttentionPosition;
  transitionProgress: number;
  idleOffset: AttentionPosition;
}

// ============================================================
// DEFAULTS
// ============================================================

export const DEFAULT_ATTENTION_CONFIG: AttentionConfig = {
  transitionSpeed: 0.08,
  idleDriftAmount: 0.02,
  shiftDelay: 150,
};

/**
 * Default agent positions in normalized scene space.
 * These represent where each agent stands in the chamber.
 */
export const AGENT_POSITIONS: Record<string, AttentionPosition> = {
  'workbench-orchestrator': { x: 0.5, y: 0.35 },   // Top center
  'planner-agent': { x: 0.25, y: 0.55 },           // Left
  'builder-agent': { x: 0.75, y: 0.55 },           // Right
};

// ============================================================
// ATTENTION RESOLVER
// ============================================================

/**
 * Resolves an attention target to a scene position.
 */
export function resolveAttentionPosition(
  target: AttentionTarget,
  agentId: string,
  agentPositions: Record<string, AttentionPosition> = AGENT_POSITIONS
): AttentionPosition {
  switch (target.type) {
    case 'user':
      return ATTENTION_ANCHORS.user;
    
    case 'center':
      return ATTENTION_ANCHORS.center;
    
    case 'content':
      return ATTENTION_ANCHORS.content;
    
    case 'agent':
      // Look at another agent
      const targetPos = agentPositions[target.agentId];
      if (targetPos) {
        return targetPos;
      }
      // Fallback to center if agent not found
      return ATTENTION_ANCHORS.center;
    
    case 'idle':
    default:
      // For idle, return the agent's own position (looking forward)
      const ownPos = agentPositions[agentId];
      if (ownPos) {
        // Offset slightly toward user for natural idle
        return {
          x: ownPos.x + (0.5 - ownPos.x) * 0.3,
          y: ownPos.y + 0.2,
        };
      }
      return ATTENTION_ANCHORS.center;
  }
}

/**
 * Calculates idle drift offset based on time.
 */
export function calculateIdleDrift(
  time: number,
  agentId: string,
  amount: number = DEFAULT_ATTENTION_CONFIG.idleDriftAmount
): AttentionPosition {
  // Use agent id as seed for varied drift patterns
  const seed = agentId.charCodeAt(0) + (agentId.charCodeAt(agentId.length - 1) || 0);
  const phase = seed * 0.1;
  
  return {
    x: Math.sin(time * 0.001 + phase) * amount,
    y: Math.sin(time * 0.0007 + phase * 0.5) * amount * 0.5,
  };
}

// ============================================================
// ATTENTION COORDINATOR
// ============================================================

/**
 * Coordinates attention across all council agents.
 * 
 * Ensures realistic gaze behavior:
 * - Agents look at speaker when someone is speaking
 * - Agents look at user when user is active
 * - Smooth transitions between attention targets
 * - Subtle idle drift for natural feel
 */
export class AttentionCoordinator {
  private states: Map<string, AgentAttentionState> = new Map();
  private config: AttentionConfig;
  private lastUpdateTime: number = 0;
  private agentPositions: Record<string, AttentionPosition>;
  
  constructor(
    agentIds: string[] = Object.keys(AGENT_POSITIONS),
    config: Partial<AttentionConfig> = {},
    agentPositions: Record<string, AttentionPosition> = AGENT_POSITIONS
  ) {
    this.config = { ...DEFAULT_ATTENTION_CONFIG, ...config };
    this.agentPositions = agentPositions;
    
    // Initialize states
    for (const agentId of agentIds) {
      const defaultTarget: AttentionTarget = { type: 'idle' };
      const position = resolveAttentionPosition(defaultTarget, agentId, this.agentPositions);
      
      this.states.set(agentId, {
        agentId,
        currentTarget: defaultTarget,
        currentPosition: position,
        targetPosition: position,
        transitionProgress: 1,
        idleOffset: { x: 0, y: 0 },
      });
    }
  }
  
  /**
   * Updates attention states from choreography.
   */
  updateFromChoreography(choreography: SceneChoreography): void {
    const now = Date.now();
    const deltaTime = now - this.lastUpdateTime;
    this.lastUpdateTime = now;
    
    Array.from(choreography.agents.entries()).forEach(([agentId, agentChoreo]) => {
      const state = this.states.get(agentId);
      if (!state) return;
      
      // Check if target changed
      const targetChanged = this.hasTargetChanged(state.currentTarget, agentChoreo.attention);
      
      if (targetChanged) {
        // Update target
        state.currentTarget = agentChoreo.attention;
        state.targetPosition = resolveAttentionPosition(
          agentChoreo.attention, 
          agentId, 
          this.agentPositions
        );
        state.transitionProgress = 0;
      }
      
      // Animate transition
      if (state.transitionProgress < 1) {
        state.transitionProgress = Math.min(
          1,
          state.transitionProgress + this.config.transitionSpeed
        );
        
        // Lerp position
        state.currentPosition = {
          x: this.lerp(state.currentPosition.x, state.targetPosition.x, state.transitionProgress),
          y: this.lerp(state.currentPosition.y, state.targetPosition.y, state.transitionProgress),
        };
      }
      
      // Apply idle drift when idle or listening
      if (agentChoreo.state === 'idle' || agentChoreo.state === 'listening') {
        state.idleOffset = calculateIdleDrift(now, agentId, this.config.idleDriftAmount);
      } else {
        // Reduce drift when active
        state.idleOffset = {
          x: state.idleOffset.x * 0.9,
          y: state.idleOffset.y * 0.9,
        };
      }
    });
  }
  
  /**
   * Gets the current attention position for an agent.
   * Includes idle drift offset.
   */
  getAttentionPosition(agentId: string): AttentionPosition | null {
    const state = this.states.get(agentId);
    if (!state) return null;
    
    return {
      x: state.currentPosition.x + state.idleOffset.x,
      y: state.currentPosition.y + state.idleOffset.y,
    };
  }
  
  /**
   * Gets all attention states.
   */
  getAllStates(): Map<string, AgentAttentionState> {
    return new Map(this.states);
  }
  
  /**
   * Converts attention position to angle (for sprite rotation).
   * Returns angle in radians from agent's position.
   */
  getAttentionAngle(agentId: string): number | null {
    const position = this.getAttentionPosition(agentId);
    const agentPos = this.agentPositions[agentId];
    
    if (!position || !agentPos) return null;
    
    const dx = position.x - agentPos.x;
    const dy = position.y - agentPos.y;
    
    return Math.atan2(dy, dx);
  }
  
  private hasTargetChanged(current: AttentionTarget, next: AttentionTarget): boolean {
    if (current.type !== next.type) return true;
    if (current.type === 'agent' && next.type === 'agent') {
      return current.agentId !== next.agentId;
    }
    return false;
  }
  
  private lerp(a: number, b: number, t: number): number {
    // Ease-out lerp
    const eased = 1 - Math.pow(1 - t, 3);
    return a + (b - a) * eased;
  }
}

// ============================================================
// REACT HOOK
// ============================================================

import { useRef, useEffect, useState } from 'react';

/**
 * React hook for attention coordination.
 * 
 * @param choreography - Current scene choreography
 * @returns Map of agent positions for attention
 * 
 * @example
 * ```tsx
 * const choreography = useCouncilChoreography(runtime, interaction);
 * const attentionPositions = useAttentionCoordination(choreography);
 * 
 * // Use in renderer
 * agents.forEach(agent => {
 *   const attention = attentionPositions.get(agent.id);
 *   if (attention) {
 *     agent.lookAt(attention.x, attention.y);
 *   }
 * });
 * ```
 */
export function useAttentionCoordination(
  choreography: SceneChoreography,
  config?: Partial<AttentionConfig>
): Map<string, AttentionPosition> {
  const coordinatorRef = useRef<AttentionCoordinator>();
  const [positions, setPositions] = useState<Map<string, AttentionPosition>>(new Map());
  
  // Initialize coordinator
  useEffect(() => {
    const agentIds = Array.from(choreography.agents.keys());
    if (agentIds.length > 0 && !coordinatorRef.current) {
      coordinatorRef.current = new AttentionCoordinator(agentIds, config);
    }
  }, [choreography.agents.size]);
  
  // Update attention
  useEffect(() => {
    if (!coordinatorRef.current) return;
    
    coordinatorRef.current.updateFromChoreography(choreography);
    
    // Collect positions
    const newPositions = new Map<string, AttentionPosition>();
    Array.from(choreography.agents.keys()).forEach(agentId => {
      const pos = coordinatorRef.current!.getAttentionPosition(agentId);
      if (pos) {
        newPositions.set(agentId, pos);
      }
    });
    setPositions(newPositions);
  }, [choreography]);
  
  // Animation frame for smooth updates
  useEffect(() => {
    if (!coordinatorRef.current) return;
    
    let animationId: number;
    
    const animate = () => {
      coordinatorRef.current!.updateFromChoreography(choreography);
      
      const newPositions = new Map<string, AttentionPosition>();
      Array.from(choreography.agents.keys()).forEach(agentId => {
        const pos = coordinatorRef.current!.getAttentionPosition(agentId);
        if (pos) {
          newPositions.set(agentId, pos);
        }
      });
      setPositions(newPositions);
      
      animationId = requestAnimationFrame(animate);
    };
    
    animationId = requestAnimationFrame(animate);
    
    return () => cancelAnimationFrame(animationId);
  }, [choreography.timestamp]);
  
  return positions;
}
