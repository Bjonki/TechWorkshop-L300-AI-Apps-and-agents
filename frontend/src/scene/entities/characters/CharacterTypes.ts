/**
 * Character Types
 * 
 * Type definitions for JRPG-style tactical character rendering.
 */

import type { Container, Graphics } from 'pixi.js';

// ============================================================
// CHARACTER IDENTITY
// ============================================================

/**
 * Character archetype identifiers
 */
export type CharacterArchetype = 
  | 'strategist'    // Planner - robed scholar
  | 'coordinator'   // Orchestrator - regal leader  
  | 'builder';      // Engineer - craftsman

/**
 * Character animation states
 */
export type CharacterAnimationState =
  | 'idle'          // Default standing
  | 'speaking'      // Mouth moving, slight gestures
  | 'thinking'      // Looking up, thought indicators
  | 'active'        // Focused attention, ready
  | 'working'       // Busy, doing task
  | 'error';        // Problem state

/**
 * Frame variation within an animation state
 */
export interface FrameVariation {
  /** Body position offset Y */
  bodyOffsetY: number;
  /** Head tilt angle (radians) */
  headTilt: number;
  /** Eye state */
  eyeState: EyeState;
  /** Mouth state */
  mouthState: MouthState;
  /** Arm/hand position */
  armState: ArmState;
  /** Show state indicator */
  showIndicator: boolean;
  /** Indicator animation phase */
  indicatorPhase: number;
}

// ============================================================
// BODY PART STATES
// ============================================================

/**
 * Eye rendering state
 */
export type EyeState = 
  | 'open'          // Normal open eyes
  | 'half'          // Half-closed, relaxed
  | 'closed'        // Fully closed (blink)
  | 'wide'          // Surprised/alert
  | 'lookUp'        // Looking upward (thinking)
  | 'lookSide';     // Looking to side

/**
 * Mouth rendering state
 */
export type MouthState =
  | 'neutral'       // Closed, neutral expression
  | 'smile'         // Slight smile
  | 'open'          // Open (speaking)
  | 'wideOpen'      // Wide open (talking loudly)
  | 'frown';        // Concerned/error state

/**
 * Arm/hand position state
 */
export type ArmState =
  | 'down'          // Arms at sides
  | 'crossed'       // Arms crossed (thinking)
  | 'gesture'       // Gesturing (speaking)
  | 'raised'        // One arm raised
  | 'working';      // Hands busy

// ============================================================
// RENDER CONTEXT
// ============================================================

/**
 * Context passed to character drawing functions
 */
export interface CharacterRenderContext {
  /** Graphics object to draw on */
  graphics: Graphics;
  /** Frame width in pixels */
  frameWidth: number;
  /** Frame height in pixels */
  frameHeight: number;
  /** Current animation state */
  animState: CharacterAnimationState;
  /** Frame index within animation */
  frameIndex: number;
  /** Frame variation settings */
  variation: FrameVariation;
  /** Animation time elapsed (ms) */
  animTime: number;
}

/**
 * Character color palette (type-safe)
 */
export interface CharacterPalette {
  /** Primary clothing/robe color */
  primary: number;
  /** Lighter variant */
  light: number;
  /** Darker variant */
  dark: number;
  /** Shadow color */
  shadow: number;
  /** Accent/trim color */
  accent: number;
  /** Secondary accent */
  accentDark: number;
  /** Hair colors */
  hairLight: number;
  hairMid: number;
  hairDark: number;
  /** Role-specific accessory color */
  accessory: number;
}

// ============================================================
// GENERATED OUTPUT
// ============================================================

/**
 * A single generated character frame
 */
export interface CharacterFrame {
  /** Container holding all graphics */
  container: Container;
  /** Animation state this frame belongs to */
  state: CharacterAnimationState;
  /** Frame index within the state */
  frameIndex: number;
}

/**
 * Complete set of frames for a character
 */
export interface CharacterFrameSet {
  /** Character ID */
  characterId: string;
  /** Character archetype */
  archetype: CharacterArchetype;
  /** All frames organized by state */
  frames: Map<CharacterAnimationState, CharacterFrame[]>;
  /** Frame width */
  frameWidth: number;
  /** Frame height */
  frameHeight: number;
  /** Number of frames per state */
  framesPerState: number;
}

// ============================================================
// RENDERING INTERFACE
// ============================================================

/**
 * Interface for character renderers
 */
export interface ICharacterRenderer {
  /** Character archetype */
  readonly archetype: CharacterArchetype;
  /** Character ID */
  readonly characterId: string;
  /** Character display name */
  readonly displayName: string;
  
  /**
   * Generate all animation frames for this character
   */
  generateFrames(framesPerState: number): CharacterFrameSet;
  
  /**
   * Generate a single frame
   */
  generateFrame(
    state: CharacterAnimationState,
    frameIndex: number,
    framesPerState: number
  ): CharacterFrame;
}

// ============================================================
// FRAME VARIATION DEFAULTS
// ============================================================

/**
 * Default frame variation (idle, frame 0)
 */
export const DEFAULT_FRAME_VARIATION: FrameVariation = {
  bodyOffsetY: 0,
  headTilt: 0,
  eyeState: 'open',
  mouthState: 'neutral',
  armState: 'down',
  showIndicator: false,
  indicatorPhase: 0,
};

/**
 * Get frame variation for a specific animation state and frame
 */
export function getFrameVariation(
  state: CharacterAnimationState,
  frameIndex: number,
  totalFrames: number
): FrameVariation {
  const base = { ...DEFAULT_FRAME_VARIATION };
  const phase = frameIndex / Math.max(1, totalFrames - 1);
  
  switch (state) {
    case 'idle':
      // Subtle breathing animation
      base.bodyOffsetY = Math.sin(phase * Math.PI * 2) * 1;
      base.eyeState = frameIndex === Math.floor(totalFrames * 0.75) ? 'closed' : 'open';
      break;
      
    case 'speaking':
      // Mouth animation cycle and slight body movement  
      base.bodyOffsetY = Math.sin(phase * Math.PI * 4) * 0.5;
      base.mouthState = ['neutral', 'open', 'wideOpen', 'open'][frameIndex % 4] as MouthState;
      base.armState = frameIndex % 2 === 1 ? 'gesture' : 'down';
      break;
      
    case 'thinking':
      // Looking up with thought indicator
      base.eyeState = 'lookUp';
      base.headTilt = -0.1; // Slight upward tilt
      base.armState = 'crossed';
      base.showIndicator = true;
      base.indicatorPhase = phase;
      break;
      
    case 'active':
      // Alert and focused
      base.eyeState = frameIndex % 2 === 0 ? 'wide' : 'open';
      base.bodyOffsetY = -1; // Slight forward lean
      base.showIndicator = true;
      base.indicatorPhase = phase;
      break;
      
    case 'working':
      // Active movement
      base.bodyOffsetY = [0, -1, 0, 1][frameIndex % 4];
      base.armState = 'working';
      base.eyeState = 'half';
      base.showIndicator = true;
      base.indicatorPhase = phase;
      break;
      
    case 'error':
      // Alarmed state
      base.bodyOffsetY = frameIndex % 2 === 0 ? 0 : 1;
      base.eyeState = 'wide';
      base.mouthState = 'frown';
      base.showIndicator = true;
      base.indicatorPhase = phase;
      break;
  }
  
  return base;
}
