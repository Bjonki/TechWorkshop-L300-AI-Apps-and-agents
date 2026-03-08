/**
 * Agent Entity Types
 * 
 * Type definitions for pixel agent entities, animation states,
 * and sprite sheet configuration.
 * 
 * Note: We re-export AgentAnimationState from pixel-assets for compatibility.
 */

// Import shared types from pixel-assets
import type { AgentAnimationState as BaseAgentAnimationState } from '../pixel-assets/sprite-sheet-types';

// ============================================================
// ANIMATION STATES
// ============================================================

/**
 * Core animation states for agent entities.
 * This is a subset of the full AgentAnimationState from pixel-assets
 * that we actively support in PixelAgentEntity.
 */
export type AgentAnimationState = 
  | 'idle'
  | 'thinking'
  | 'speaking'
  | 'working'
  | 'error';

/**
 * Animation configuration for a single state
 */
export interface AnimationStateConfig {
  /** Frames in this animation (indices into spritesheet) */
  frames: number[];
  /** Duration per frame in milliseconds */
  frameDuration: number;
  /** Whether the animation loops */
  loop: boolean;
  /** Optional ping-pong (reverse after forward) */
  pingPong?: boolean;
}

/**
 * Full animation map for an agent
 */
export type AgentAnimationMap = Record<AgentAnimationState, AnimationStateConfig>;

// ============================================================
// AGENT DEFINITION
// ============================================================

/**
 * Role of the agent in the system
 */
export type AgentRole = 
  | 'strategist'   // Planner - thinks ahead, creates plans
  | 'coordinator'  // Orchestrator - manages workflow
  | 'executor';    // Builder - implements and executes

/**
 * Configuration for an agent's visual appearance
 */
export interface AgentVisualConfig {
  /** Primary theme color */
  primaryColor: number;
  /** Secondary/accent color */
  accentColor: number;
  /** Eye color */
  eyeColor: number;
  /** Hair/hat color (if applicable) */
  featureColor: number;
}

/**
 * Sprite sheet reference for an agent
 */
export interface AgentSpriteConfig {
  /** Path to sprite sheet image (null to use placeholder) */
  imagePath: string | null;
  /** Path to sprite sheet JSON (null to use placeholder) */
  jsonPath: string | null;
  /** Width of each sprite frame in pixels */
  frameWidth: number;
  /** Height of each sprite frame in pixels */
  frameHeight: number;
}

/**
 * Complete agent definition
 */
export interface AgentDefinition {
  /** Unique identifier */
  id: string;
  /** Display name */
  name: string;
  /** Agent role */
  role: AgentRole;
  /** Visual configuration */
  visuals: AgentVisualConfig;
  /** Sprite configuration */
  sprite: AgentSpriteConfig;
  /** Animation state map (optional - uses defaults if not provided) */
  animations?: Partial<AgentAnimationMap>;
}

// ============================================================
// AGENT ENTITY STATE
// ============================================================

/**
 * Runtime state for an agent entity
 */
export interface AgentEntityState {
  /** Current animation state */
  animationState: AgentAnimationState;
  /** Whether agent is focused/highlighted */
  isFocused: boolean;
  /** Whether agent is the active speaker */
  isActiveSpeaker: boolean;
  /** Whether agent is dimmed (non-active during speaking) */
  isDimmed: boolean;
  /** Custom label text (optional) */
  label?: string;
  /** Visibility */
  visible: boolean;
}

// ============================================================
// POSITION & LAYOUT
// ============================================================

/**
 * Position seat for council layout
 */
export type SeatPosition = 'left' | 'center' | 'right';

/**
 * Spatial positioning for an agent
 */
export interface AgentPosition {
  x: number;
  y: number;
  seat?: SeatPosition;
}

// ============================================================
// DEFAULT CONFIGURATIONS
// ============================================================

/**
 * Default animation configurations
 */
export const DEFAULT_ANIMATIONS: AgentAnimationMap = {
  idle: {
    frames: [0, 1],
    frameDuration: 800,
    loop: true,
  },
  thinking: {
    frames: [2, 3, 4, 3],
    frameDuration: 300,
    loop: true,
  },
  speaking: {
    frames: [5, 6, 7, 6],
    frameDuration: 150,
    loop: true,
  },
  working: {
    frames: [8, 9, 10, 11],
    frameDuration: 200,
    loop: true,
  },
  error: {
    frames: [12, 13],
    frameDuration: 400,
    loop: true,
    pingPong: true,
  },
};

/**
 * Default sprite configuration (for placeholder generation)
 */
export const DEFAULT_SPRITE_CONFIG: AgentSpriteConfig = {
  imagePath: null,
  jsonPath: null,
  frameWidth: 32,
  frameHeight: 48,
};

/**
 * Get animation config for a state, falling back to defaults
 */
export function getAnimationConfig(
  state: AgentAnimationState,
  customAnimations?: Partial<AgentAnimationMap>
): AnimationStateConfig {
  if (customAnimations?.[state]) {
    return customAnimations[state]!;
  }
  return DEFAULT_ANIMATIONS[state];
}
