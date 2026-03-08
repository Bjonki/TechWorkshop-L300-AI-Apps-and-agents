/**
 * Agent Spatial Staging System
 * 
 * Provides JRPG battle-style spatial positioning for the three council agents.
 * Positions are designed for dramatic role readability and composition:
 * 
 * - **V-Formation**: Classic JRPG party formation
 * - **Triangle**: Emphasizes the orchestrator as central authority
 * - **Hierarchy**: Depth-based positioning for command structure
 * 
 * ## Formation Layout (Plan View)
 * 
 * ```
 *           [Orchestrator]
 *                ▲
 *               /|\
 *              / | \
 *   [Planner] ←─┼─→ [Builder]
 * ```
 * 
 * ## Staging Principles
 * 
 * 1. **Command Position**: Orchestrator elevated, center-back
 * 2. **Flanking Advisors**: Planner and Builder on wings
 * 3. **Depth Hierarchy**: Further back = more authority (JRPG style)
 * 4. **Breathing Room**: Active agent gets composition space
 * 5. **Dynamic Shifts**: Positions adjust based on scene state
 */

import { Container } from 'pixi.js';
import { CHAMBER_CONFIG } from './TacticalChamberComposition';

// ============================================================
// TYPES
// ============================================================

/**
 * Agent role identifier
 */
export type AgentRole = 'orchestrator' | 'planner' | 'builder';

/**
 * Staging formation preset
 */
export type StagingFormation = 
  | 'triangle'     // Standard V-formation
  | 'deliberation' // Closer together, inward facing
  | 'presenting'   // Speaker forward, others back
  | 'dispersed'    // Spread for error/idle states
  | 'focused';     // All attention on one point

/**
 * Agent position in scene coordinates
 */
export interface AgentStagePosition {
  /** Scene X (0-640) */
  x: number;
  /** Scene Y (0-480) */
  y: number;
  /** Scale modifier */
  scale: number;
  /** Rotation angle (radians) */
  rotation: number;
  /** Z-index/depth (for layering) */
  depth: number;
  /** Facing direction (normalized vector) */
  facing: { x: number; y: number };
}

/**
 * Formation state
 */
export interface FormationState {
  formation: StagingFormation;
  /** Active/speaking agent (affects focus) */
  activeAgent?: AgentRole;
  /** Target agent positions */
  targets: Map<AgentRole, AgentStagePosition>;
  /** Current positions (for interpolation) */
  current: Map<AgentRole, AgentStagePosition>;
  /** Transition progress */
  transitionProgress: number;
  /** Formation start time */
  formationStartTime: number;
}

// ============================================================
// CONSTANTS
// ============================================================

/**
 * Base positions for each formation
 * Coordinates are in chamber space (640x480)
 */
export const FORMATION_POSITIONS: Record<StagingFormation, Record<AgentRole, AgentStagePosition>> = {
  triangle: {
    orchestrator: {
      x: 320, y: 260,
      scale: 1.1,
      rotation: 0,
      depth: 0.8,
      facing: { x: 0, y: 1 },
    },
    planner: {
      x: 160, y: 340,
      scale: 1.0,
      rotation: 0,
      depth: 0.4,
      facing: { x: 0.3, y: 0.95 },
    },
    builder: {
      x: 480, y: 340,
      scale: 1.0,
      rotation: 0,
      depth: 0.4,
      facing: { x: -0.3, y: 0.95 },
    },
  },
  
  deliberation: {
    orchestrator: {
      x: 320, y: 280,
      scale: 1.08,
      rotation: 0,
      depth: 0.7,
      facing: { x: 0, y: 1 },
    },
    planner: {
      x: 200, y: 320,
      scale: 1.0,
      rotation: 0.05,
      depth: 0.5,
      facing: { x: 0.6, y: 0.8 },
    },
    builder: {
      x: 440, y: 320,
      scale: 1.0,
      rotation: -0.05,
      depth: 0.5,
      facing: { x: -0.6, y: 0.8 },
    },
  },
  
  presenting: {
    orchestrator: {
      x: 320, y: 300,
      scale: 1.15,
      rotation: 0,
      depth: 0.9,
      facing: { x: 0, y: 1 },
    },
    planner: {
      x: 140, y: 320,
      scale: 0.95,
      rotation: 0.1,
      depth: 0.3,
      facing: { x: 0.2, y: 0.98 },
    },
    builder: {
      x: 500, y: 320,
      scale: 0.95,
      rotation: -0.1,
      depth: 0.3,
      facing: { x: -0.2, y: 0.98 },
    },
  },
  
  dispersed: {
    orchestrator: {
      x: 320, y: 240,
      scale: 1.0,
      rotation: 0,
      depth: 0.9,
      facing: { x: 0, y: 1 },
    },
    planner: {
      x: 120, y: 360,
      scale: 0.95,
      rotation: 0,
      depth: 0.2,
      facing: { x: 0, y: 1 },
    },
    builder: {
      x: 520, y: 360,
      scale: 0.95,
      rotation: 0,
      depth: 0.2,
      facing: { x: 0, y: 1 },
    },
  },
  
  focused: {
    orchestrator: {
      x: 320, y: 270,
      scale: 1.05,
      rotation: 0,
      depth: 0.85,
      facing: { x: 0, y: 0.5 },
    },
    planner: {
      x: 180, y: 330,
      scale: 1.0,
      rotation: 0.15,
      depth: 0.45,
      facing: { x: 0.5, y: 0.5 },
    },
    builder: {
      x: 460, y: 330,
      scale: 1.0,
      rotation: -0.15,
      depth: 0.45,
      facing: { x: -0.5, y: 0.5 },
    },
  },
};

/**
 * Active speaker position adjustments
 */
export const SPEAKER_ADJUSTMENTS: Record<AgentRole, Partial<AgentStagePosition>> = {
  orchestrator: {
    y: -15,
    scale: 1.12,
  },
  planner: {
    x: 20,
    y: -10,
    scale: 1.1,
    rotation: -0.05,
  },
  builder: {
    x: -20,
    y: -10,
    scale: 1.1,
    rotation: 0.05,
  },
};

/**
 * Transition timing
 */
export const STAGING_TIMING = {
  formationTransition: 600,
  speakerShift: 300,
  idleBreathing: 3000,
};

// ============================================================
// AGENT SPATIAL STAGING SYSTEM
// ============================================================

/**
 * Manages spatial positioning and formation of council agents
 */
export class AgentSpatialStaging {
  private state: FormationState;
  private animationTime: number = 0;
  
  constructor() {
    // Initialize with triangle formation
    const initialPositions = FORMATION_POSITIONS.triangle;
    
    this.state = {
      formation: 'triangle',
      targets: new Map(Object.entries(initialPositions) as [AgentRole, AgentStagePosition][]),
      current: new Map(Object.entries(initialPositions).map(([role, pos]) => [
        role as AgentRole,
        { ...pos },
      ])),
      transitionProgress: 1,
      formationStartTime: Date.now(),
    };
  }
  
  /**
   * Set the formation
   */
  setFormation(formation: StagingFormation, immediate: boolean = false): void {
    if (formation === this.state.formation && this.state.transitionProgress >= 1) {
      return;
    }
    
    const basePositions = FORMATION_POSITIONS[formation];
    
    // Set new targets
    for (const [role, pos] of Object.entries(basePositions)) {
      const target = { ...pos };
      
      // Apply speaker adjustment if there's an active agent
      if (this.state.activeAgent === role) {
        const adj = SPEAKER_ADJUSTMENTS[role as AgentRole];
        if (adj.x !== undefined) target.x += adj.x;
        if (adj.y !== undefined) target.y += adj.y;
        if (adj.scale !== undefined) target.scale *= adj.scale;
        if (adj.rotation !== undefined) target.rotation += adj.rotation;
      }
      
      this.state.targets.set(role as AgentRole, target);
    }
    
    this.state.formation = formation;
    this.state.formationStartTime = Date.now();
    this.state.transitionProgress = immediate ? 1 : 0;
    
    if (immediate) {
      // Snap to target
      Array.from(this.state.targets.entries()).forEach(([role, target]) => {
        this.state.current.set(role, { ...target });
      });
    }
  }
  
  /**
   * Set the active/speaking agent
   */
  setActiveAgent(agent: AgentRole | undefined): void {
    if (this.state.activeAgent === agent) return;
    
    this.state.activeAgent = agent;
    
    // Recalculate targets with speaker adjustments
    const basePositions = FORMATION_POSITIONS[this.state.formation];
    
    for (const [role, pos] of Object.entries(basePositions)) {
      const target = { ...pos };
      
      if (agent === role) {
        const adj = SPEAKER_ADJUSTMENTS[role as AgentRole];
        if (adj.x !== undefined) target.x += adj.x;
        if (adj.y !== undefined) target.y += adj.y;
        if (adj.scale !== undefined) target.scale *= adj.scale;
        if (adj.rotation !== undefined) target.rotation += adj.rotation;
      }
      
      this.state.targets.set(role as AgentRole, target);
    }
    
    // Force transition
    this.state.transitionProgress = 0;
    this.state.formationStartTime = Date.now();
  }
  
  /**
   * Update positions (call each frame)
   */
  update(deltaMs: number): void {
    this.animationTime += deltaMs;
    
    // Update transition progress
    if (this.state.transitionProgress < 1) {
      const elapsed = Date.now() - this.state.formationStartTime;
      const duration = this.state.activeAgent 
        ? STAGING_TIMING.speakerShift 
        : STAGING_TIMING.formationTransition;
      
      this.state.transitionProgress = Math.min(1, elapsed / duration);
      
      // Ease out
      const easedProgress = this.easeOutCubic(this.state.transitionProgress);
      
      // Interpolate positions
      for (const role of ['orchestrator', 'planner', 'builder'] as AgentRole[]) {
        const target = this.state.targets.get(role);
        const current = this.state.current.get(role);
        
        if (target && current) {
          current.x = this.lerp(current.x, target.x, easedProgress);
          current.y = this.lerp(current.y, target.y, easedProgress);
          current.scale = this.lerp(current.scale, target.scale, easedProgress);
          current.rotation = this.lerp(current.rotation, target.rotation, easedProgress);
          current.depth = this.lerp(current.depth, target.depth, easedProgress);
        }
      }
    }
    
    // Subtle idle breathing when stable
    if (this.state.transitionProgress >= 1 && !this.state.activeAgent) {
      this.applyIdleBreathing();
    }
  }
  
  private applyIdleBreathing(): void {
    const breathPhase = this.animationTime / STAGING_TIMING.idleBreathing * Math.PI * 2;
    
    for (const role of ['orchestrator', 'planner', 'builder'] as AgentRole[]) {
      const current = this.state.current.get(role);
      const target = this.state.targets.get(role);
      
      if (current && target) {
        // Gentle vertical bob
        const phaseOffset = role === 'orchestrator' ? 0 : role === 'planner' ? 0.5 : 1.0;
        const bob = Math.sin(breathPhase + phaseOffset) * 2;
        current.y = target.y + bob;
        
        // Subtle scale pulse
        const pulse = Math.sin(breathPhase + phaseOffset) * 0.015;
        current.scale = target.scale + pulse;
      }
    }
  }
  
  /**
   * Get current position for an agent
   */
  getPosition(agent: AgentRole): AgentStagePosition | undefined {
    return this.state.current.get(agent);
  }
  
  /**
   * Apply position to an agent container
   */
  applyToContainer(container: Container, agent: AgentRole, baseScale: number = 1): void {
    const pos = this.state.current.get(agent);
    if (!pos) return;
    
    container.x = pos.x;
    container.y = pos.y;
    container.scale.set(pos.scale * baseScale);
    container.rotation = pos.rotation;
    container.zIndex = Math.round(pos.depth * 100);
  }
  
  /**
   * Get all positions sorted by depth (for rendering order)
   */
  getPositionsByDepth(): Array<{ agent: AgentRole; position: AgentStagePosition }> {
    const positions: Array<{ agent: AgentRole; position: AgentStagePosition }> = [];
    
    for (const role of ['orchestrator', 'planner', 'builder'] as AgentRole[]) {
      const pos = this.state.current.get(role);
      if (pos) {
        positions.push({ agent: role, position: pos });
      }
    }
    
    // Sort by depth (lowest depth = further back = render first)
    return positions.sort((a, b) => a.position.depth - b.position.depth);
  }
  
  /**
   * Get current formation
   */
  getFormation(): StagingFormation {
    return this.state.formation;
  }
  
  /**
   * Check if transitioning
   */
  isTransitioning(): boolean {
    return this.state.transitionProgress < 1;
  }
  
  private lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
  }
  
  private easeOutCubic(t: number): number {
    return 1 - Math.pow(1 - t, 3);
  }
}

// ============================================================
// SCENE STATE TO FORMATION MAPPING
// ============================================================

/**
 * Map scene state to appropriate formation
 */
export function mapSceneStateToFormation(sceneState: string): StagingFormation {
  switch (sceneState) {
    case 'intro':
    case 'idle':
      return 'triangle';
    
    case 'awaiting_input':
      return 'triangle';
    
    case 'prompt_submitted':
      return 'focused';
    
    case 'thinking':
      return 'deliberation';
    
    case 'deliberating':
      return 'deliberation';
    
    case 'responding':
    case 'advisory_reveal':
      return 'presenting';
    
    case 'error':
    case 'disconnected':
      return 'dispersed';
    
    default:
      return 'triangle';
  }
}

/**
 * Map agent ID to role
 */
export function agentIdToRole(agentId: string): AgentRole | undefined {
  if (agentId.includes('orchestrator')) return 'orchestrator';
  if (agentId.includes('planner')) return 'planner';
  if (agentId.includes('builder')) return 'builder';
  return undefined;
}

export default AgentSpatialStaging;
