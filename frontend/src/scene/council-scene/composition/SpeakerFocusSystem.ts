/**
 * Speaker Focus System
 * 
 * Provides JRPG battle-style speaker emphasis for the tactical council.
 * When an agent is speaking or active, they receive enhanced visual treatment:
 * 
 * - **Focus Highlight**: Glowing ring/spotlight effect
 * - **Brightness Emphasis**: Non-speakers dim slightly
 * - **Stance Changes**: Subtle scale/position shifts
 * - **Indicator Effects**: Speaking bubbles, thought icons
 * 
 * ## Inspiration
 * 
 * - Chrono Trigger: Character highlight during dialogue
 * - Final Fantasy: Active turn indicator glow
 * - Persona: Speaker portrait emphasis
 * 
 * ## Usage
 * 
 * ```typescript
 * const focusSystem = new SpeakerFocusSystem();
 * focusSystem.setActiveSpeaker('planner-agent', 'speaking');
 * 
 * // Each frame:
 * focusSystem.update(deltaMs);
 * focusSystem.applyToAgent(agentContainer, agentId, agentRole);
 * ```
 */

import { Container, Graphics, BlurFilter, ColorMatrixFilter } from 'pixi.js';
import { CHAMBER_PALETTE } from './TacticalChamberComposition';

// ============================================================
// TYPES
// ============================================================

/**
 * Focus state for an agent
 */
export type FocusState = 
  | 'none'        // No special focus
  | 'attentive'   // Listening, engaged
  | 'thinking'    // Processing
  | 'speaking'    // Active speaker
  | 'reacting'    // Brief reaction
  | 'working'     // Executing task
  | 'dimmed';     // Background, de-emphasized

/**
 * Focus treatment configuration
 */
export interface FocusTreatment {
  /** Scale multiplier */
  scale: number;
  /** Alpha/opacity */
  alpha: number;
  /** Brightness adjustment (-1 to 1) */
  brightness: number;
  /** Vertical offset (for forward step) */
  yOffset: number;
  /** Glow intensity (0-1) */
  glowIntensity: number;
  /** Glow color */
  glowColor: number;
  /** Animation speed multiplier */
  animationSpeed: number;
}

/**
 * Agent focus state
 */
export interface AgentFocusState {
  agentId: string;
  state: FocusState;
  role: 'strategist' | 'coordinator' | 'executor';
  stateStartTime: number;
  targetTreatment: FocusTreatment;
  currentTreatment: FocusTreatment;
}

// ============================================================
// CONSTANTS
// ============================================================

/**
 * Role-specific glow colors
 */
export const ROLE_GLOW_COLORS: Record<string, number> = {
  strategist: 0x3b82f6,   // Blue
  coordinator: 0x8b5cf6,  // Purple
  executor: 0x10b981,     // Green
};

/**
 * Focus state treatment presets
 */
export const FOCUS_TREATMENTS: Record<FocusState, FocusTreatment> = {
  none: {
    scale: 1.0,
    alpha: 1.0,
    brightness: 0,
    yOffset: 0,
    glowIntensity: 0,
    glowColor: 0xffffff,
    animationSpeed: 1.0,
  },
  attentive: {
    scale: 1.0,
    alpha: 1.0,
    brightness: 0.05,
    yOffset: 0,
    glowIntensity: 0.15,
    glowColor: 0xffffff,
    animationSpeed: 1.0,
  },
  thinking: {
    scale: 1.02,
    alpha: 1.0,
    brightness: 0.1,
    yOffset: -2,
    glowIntensity: 0.3,
    glowColor: 0xffd700, // Gold for thinking
    animationSpeed: 1.5,
  },
  speaking: {
    scale: 1.08,
    alpha: 1.0,
    brightness: 0.2,
    yOffset: -4,
    glowIntensity: 0.6,
    glowColor: 0xffffff, // Will be overridden by role color
    animationSpeed: 1.2,
  },
  reacting: {
    scale: 1.05,
    alpha: 1.0,
    brightness: 0.15,
    yOffset: -3,
    glowIntensity: 0.5,
    glowColor: 0xffa500, // Orange flash
    animationSpeed: 2.0,
  },
  working: {
    scale: 1.03,
    alpha: 1.0,
    brightness: 0.08,
    yOffset: -1,
    glowIntensity: 0.25,
    glowColor: 0x10b981, // Green for working
    animationSpeed: 1.3,
  },
  dimmed: {
    scale: 0.98,
    alpha: 0.55,
    brightness: -0.15,
    yOffset: 0,
    glowIntensity: 0,
    glowColor: 0x000000,
    animationSpeed: 0.7,
  },
};

/**
 * Transition timing
 */
export const FOCUS_TIMING = {
  /** Standard transition duration (ms) */
  transitionDuration: 250,
  /** Quick reaction transition */
  reactionDuration: 100,
  /** Slow dim transition */
  dimDuration: 400,
  /** Glow pulse period (ms) */
  glowPulsePeriod: 1500,
};

// ============================================================
// SPEAKER FOCUS SYSTEM
// ============================================================

/**
 * Manages focus state and visual treatment for all council agents
 */
export class SpeakerFocusSystem {
  private agents: Map<string, AgentFocusState> = new Map();
  private activeSpeakerId?: string;
  private animationTime: number = 0;
  private glowGraphics: Map<string, Graphics> = new Map();
  
  constructor() {}
  
  /**
   * Initialize an agent in the system
   */
  registerAgent(agentId: string, role: 'strategist' | 'coordinator' | 'executor'): void {
    const baseTreatment = { ...FOCUS_TREATMENTS.none };
    this.agents.set(agentId, {
      agentId,
      state: 'none',
      role,
      stateStartTime: Date.now(),
      targetTreatment: baseTreatment,
      currentTreatment: { ...baseTreatment },
    });
  }
  
  /**
   * Set the active speaker (other agents will be dimmed)
   */
  setActiveSpeaker(agentId: string | undefined, state: FocusState = 'speaking'): void {
    this.activeSpeakerId = agentId;
    
    this.agents.forEach((agentState, id) => {
      if (id === agentId) {
        this.setAgentState(id, state);
      } else if (agentId !== undefined) {
        // Dim other agents when someone is speaking
        this.setAgentState(id, 'dimmed');
      } else {
        // No speaker - everyone returns to attentive
        this.setAgentState(id, 'attentive');
      }
    });
  }
  
  /**
   * Set focus state for a specific agent
   */
  setAgentState(agentId: string, state: FocusState): void {
    const agent = this.agents.get(agentId);
    if (!agent) return;
    
    if (agent.state === state) return; // No change
    
    agent.state = state;
    agent.stateStartTime = Date.now();
    
    // Build target treatment
    const baseTreatment = { ...FOCUS_TREATMENTS[state] };
    
    // Apply role-specific glow color for speaking/thinking
    if (state === 'speaking' || state === 'thinking' || state === 'working') {
      baseTreatment.glowColor = ROLE_GLOW_COLORS[agent.role] || 0xffffff;
    }
    
    agent.targetTreatment = baseTreatment;
  }
  
  /**
   * Update all agents (call each frame)
   */
  update(deltaMs: number): void {
    this.animationTime += deltaMs;
    
    this.agents.forEach(agent => {
      this.updateAgentTreatment(agent, deltaMs);
    });
  }
  
  private updateAgentTreatment(agent: AgentFocusState, deltaMs: number): void {
    const elapsedSinceStateChange = Date.now() - agent.stateStartTime;
    
    // Determine transition duration based on state
    let transitionDuration = FOCUS_TIMING.transitionDuration;
    if (agent.state === 'reacting') {
      transitionDuration = FOCUS_TIMING.reactionDuration;
    } else if (agent.state === 'dimmed') {
      transitionDuration = FOCUS_TIMING.dimDuration;
    }
    
    // Calculate transition progress
    const progress = Math.min(1, elapsedSinceStateChange / transitionDuration);
    const easedProgress = this.easeOutCubic(progress);
    
    // Interpolate treatment values
    const target = agent.targetTreatment;
    const current = agent.currentTreatment;
    
    current.scale = this.lerp(current.scale, target.scale, easedProgress);
    current.alpha = this.lerp(current.alpha, target.alpha, easedProgress);
    current.brightness = this.lerp(current.brightness, target.brightness, easedProgress);
    current.yOffset = this.lerp(current.yOffset, target.yOffset, easedProgress);
    current.glowIntensity = this.lerp(current.glowIntensity, target.glowIntensity, easedProgress);
    current.glowColor = target.glowColor;
    current.animationSpeed = target.animationSpeed;
    
    // Add glow pulse for active states
    if (agent.state === 'speaking' || agent.state === 'thinking') {
      const pulse = Math.sin(this.animationTime * 0.003 * current.animationSpeed) * 0.15;
      current.glowIntensity = target.glowIntensity + pulse;
    }
  }
  
  /**
   * Apply focus treatment to an agent container
   */
  applyToAgent(
    container: Container,
    agentId: string,
    baseScale: number = 1.0,
    baseY: number = 0
  ): void {
    const agent = this.agents.get(agentId);
    if (!agent) return;
    
    const treatment = agent.currentTreatment;
    
    // Apply scale
    const finalScale = baseScale * treatment.scale;
    container.scale.set(finalScale);
    
    // Apply alpha
    container.alpha = treatment.alpha;
    
    // Apply Y offset (forward step)
    container.y = baseY + treatment.yOffset;
    
    // Apply brightness filter
    this.applyBrightnessFilter(container, treatment.brightness);
  }
  
  /**
   * Create or update glow effect for an agent
   */
  createGlowEffect(agentId: string, width: number, height: number): Graphics {
    let glow = this.glowGraphics.get(agentId);
    const agent = this.agents.get(agentId);
    
    if (!glow) {
      glow = new Graphics();
      glow.label = `glow-${agentId}`;
      this.glowGraphics.set(agentId, glow);
    }
    
    if (!agent) return glow;
    
    const treatment = agent.currentTreatment;
    
    // Clear and redraw
    glow.clear();
    
    if (treatment.glowIntensity > 0.01) {
      // Outer glow ring
      const glowRadius = Math.max(width, height) * 0.7;
      
      // Draw multiple rings for gradient effect
      for (let i = 3; i >= 0; i--) {
        const ringRadius = glowRadius + i * 4;
        const ringAlpha = treatment.glowIntensity * (0.15 - i * 0.03);
        
        glow.circle(0, -height * 0.3, ringRadius);
        glow.fill({ color: treatment.glowColor, alpha: Math.max(0, ringAlpha) });
      }
      
      // Ground glow (ellipse at feet)
      glow.ellipse(0, 10, width * 0.6, 8);
      glow.fill({ color: treatment.glowColor, alpha: treatment.glowIntensity * 0.25 });
    }
    
    return glow;
  }
  
  /**
   * Get current treatment for an agent
   */
  getTreatment(agentId: string): FocusTreatment | undefined {
    return this.agents.get(agentId)?.currentTreatment;
  }
  
  /**
   * Get current state for an agent
   */
  getState(agentId: string): FocusState | undefined {
    return this.agents.get(agentId)?.state;
  }
  
  /**
   * Check if an agent is the active speaker
   */
  isActiveSpeaker(agentId: string): boolean {
    return this.activeSpeakerId === agentId;
  }
  
  /**
   * Cleanup
   */
  destroy(): void {
    this.agents.clear();
    this.glowGraphics.forEach(glow => glow.destroy());
    this.glowGraphics.clear();
  }
  
  private applyBrightnessFilter(container: Container, brightness: number): void {
    // Simple brightness via alpha manipulation
    // For more sophisticated brightness, use ColorMatrixFilter
    // This is a lightweight approximation
    if (Math.abs(brightness) < 0.01) return;
    
    // Future enhancement: Use ColorMatrixFilter for proper brightness
    // For now, we handle this via alpha (dimming) in currentTreatment
  }
  
  private lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
  }
  
  private easeOutCubic(t: number): number {
    return 1 - Math.pow(1 - t, 3);
  }
}

// ============================================================
// SPEAKING INDICATOR FACTORY
// ============================================================

/**
 * Creates speaking/thinking indicator graphics
 */
export function createSpeakingIndicator(
  state: FocusState,
  color: number = 0xffffff
): Graphics {
  const indicator = new Graphics();
  
  if (state === 'speaking') {
    // Speech lines emanating outward
    for (let i = 0; i < 3; i++) {
      const angle = (-30 + i * 30) * (Math.PI / 180);
      const length = 12 + i * 2;
      const startX = 16;
      const startY = -8 + i * 8;
      
      indicator.moveTo(startX, startY);
      indicator.lineTo(startX + Math.cos(angle) * length, startY + Math.sin(angle) * length);
    }
    indicator.stroke({ width: 2, color: color, alpha: 0.8 });
    
  } else if (state === 'thinking') {
    // Thinking dots animation (draw all 3, animate via alpha later)
    for (let i = 0; i < 3; i++) {
      indicator.circle(-10 + i * 10, 0, 4);
    }
    indicator.fill({ color: 0xffd700, alpha: 0.9 });
    
  } else if (state === 'working') {
    // Gear/cog shape
    indicator.circle(0, 0, 8);
    indicator.fill({ color: color, alpha: 0.8 });
    
    // Gear teeth
    for (let i = 0; i < 6; i++) {
      const angle = (i * 60) * (Math.PI / 180);
      indicator.rect(
        Math.cos(angle) * 10 - 2,
        Math.sin(angle) * 10 - 2,
        4, 4
      );
    }
    indicator.fill({ color: color, alpha: 0.8 });
    
  } else if (state === 'attentive') {
    // Subtle attention mark (small dot)
    indicator.circle(0, 0, 3);
    indicator.fill({ color: 0xffffff, alpha: 0.5 });
  }
  
  return indicator;
}

// ============================================================
// CHOREOGRAPHY STATE MAPPING
// ============================================================

/**
 * Maps choreography state to focus state
 */
export function mapChoreographyToFocusState(
  choreographyState: string,
  isActiveSpeaker: boolean
): FocusState {
  // If this agent is not the active one and someone is speaking
  if (!isActiveSpeaker && choreographyState === 'listening') {
    return 'dimmed';
  }
  
  switch (choreographyState) {
    case 'speaking':
      return 'speaking';
    case 'thinking':
      return 'thinking';
    case 'working':
      return 'working';
    case 'reacting':
      return 'reacting';
    case 'attentive':
    case 'listening':
      return 'attentive';
    case 'idle':
    case 'offline':
    case 'error':
    default:
      return 'none';
  }
}

export default SpeakerFocusSystem;
