/**
 * Council Avatar Types
 * 
 * Type definitions for animated pixel avatars in The Little Council.
 * Supports Aseprite-exported sprite sheets with multiple animation states.
 */

// ============================================================
// ANIMATION STATES
// ============================================================

/**
 * Valid animation states for council member avatars.
 * Maps to agent runtime states and visual feedback.
 */
export type AvatarAnimationState = 
  | 'idle'      // Default standing/resting
  | 'thinking'  // Processing, analyzing (pulse effect)
  | 'speaking'  // Actively responding (mouth animation)
  | 'working'   // Executing tasks (tool/build animation)
  | 'error';    // Error state (red flash, shake)

/**
 * Council member IDs - the three council seats
 */
export type CouncilAgentId = 
  | 'workbench-orchestrator'  // Orchestron - center
  | 'planner-agent'           // Strategus - left
  | 'builder-agent';          // Fabricius - right

// ============================================================
// SPRITE SHEET CONFIGURATION
// ============================================================

/**
 * Single animation definition within a sprite sheet
 */
export interface SpriteAnimation {
  /** Name of the animation (matches state) */
  name: AvatarAnimationState;
  /** Starting frame index in the sprite sheet */
  startFrame: number;
  /** Number of frames in this animation */
  frameCount: number;
  /** Animation speed in frames per second */
  fps: number;
  /** Whether the animation loops */
  loop: boolean;
}

/**
 * Complete sprite sheet configuration for an agent avatar
 */
export interface AvatarSpriteSheet {
  /** Agent ID this sprite sheet belongs to */
  agentId: CouncilAgentId;
  /** Path to the sprite sheet image (relative to /public) */
  imagePath: string;
  /** Path to the JSON metadata (Aseprite export) */
  jsonPath: string;
  /** Frame dimensions */
  frameWidth: number;
  frameHeight: number;
  /** Animation definitions */
  animations: SpriteAnimation[];
}

/**
 * Loaded sprite sheet with PixiJS textures
 */
export interface LoadedAvatarSheet {
  agentId: CouncilAgentId;
  /** Map of animation state to frame textures */
  animations: Map<AvatarAnimationState, import('pixi.js').Texture[]>;
  /** Whether loading was successful */
  loaded: boolean;
  /** Fallback mode (procedural rendering if assets missing) */
  fallback: boolean;
}

// ============================================================
// AVATAR COMPONENT PROPS
// ============================================================

/**
 * Props for the CouncilAgentAvatar component
 */
export interface CouncilAgentAvatarProps {
  /** The council agent to render */
  agentId: CouncilAgentId;
  /** Current animation state */
  animationState: AvatarAnimationState;
  /** Display size (pixels) */
  size: number;
  /** Theme color for glow effects */
  themeColor?: string;
  /** Whether avatar is highlighted (center position) */
  isHighlighted?: boolean;
  /** Whether avatar is currently responding */
  isResponding?: boolean;
  /** Optional CSS class */
  className?: string;
  /** Show pedestal beneath avatar */
  showPedestal?: boolean;
  /** Show ambient particle effects */
  showParticles?: boolean;
}

// ============================================================
// SPRITE SHEET MANIFEST
// ============================================================

/**
 * Default animation configuration shared across all council avatars
 */
export const DEFAULT_ANIMATION_CONFIG: SpriteAnimation[] = [
  { name: 'idle', startFrame: 0, frameCount: 4, fps: 4, loop: true },
  { name: 'thinking', startFrame: 4, frameCount: 6, fps: 8, loop: true },
  { name: 'speaking', startFrame: 10, frameCount: 4, fps: 10, loop: true },
  { name: 'working', startFrame: 14, frameCount: 8, fps: 12, loop: true },
  { name: 'error', startFrame: 22, frameCount: 2, fps: 6, loop: true },
];

/**
 * Sprite sheet configurations for each council member.
 * Using 32x48 pixel sprites (common RPG character size).
 */
export const COUNCIL_AVATAR_SHEETS: Record<CouncilAgentId, AvatarSpriteSheet> = {
  'workbench-orchestrator': {
    agentId: 'workbench-orchestrator',
    imagePath: '/council/avatars/orchestron-spritesheet.png',
    jsonPath: '/council/avatars/orchestron-spritesheet.json',
    frameWidth: 32,
    frameHeight: 48,
    animations: DEFAULT_ANIMATION_CONFIG,
  },
  'planner-agent': {
    agentId: 'planner-agent',
    imagePath: '/council/avatars/strategus-spritesheet.png',
    jsonPath: '/council/avatars/strategus-spritesheet.json',
    frameWidth: 32,
    frameHeight: 48,
    animations: DEFAULT_ANIMATION_CONFIG,
  },
  'builder-agent': {
    agentId: 'builder-agent',
    imagePath: '/council/avatars/fabricius-spritesheet.png',
    jsonPath: '/council/avatars/fabricius-spritesheet.json',
    frameWidth: 32,
    frameHeight: 48,
    animations: DEFAULT_ANIMATION_CONFIG,
  },
};

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

/**
 * Get the sprite sheet config for a council agent
 */
export function getAvatarSheet(agentId: CouncilAgentId): AvatarSpriteSheet {
  return COUNCIL_AVATAR_SHEETS[agentId];
}

/**
 * Map agent status to animation state
 */
export function statusToAnimationState(
  status: string,
  isResponding: boolean = false
): AvatarAnimationState {
  if (isResponding) return 'speaking';
  
  switch (status) {
    case 'active': return 'idle';
    case 'busy': return 'working';
    case 'thinking': return 'thinking';
    case 'error': return 'error';
    default: return 'idle';
  }
}

/**
 * Get animation speed multiplier based on state intensity
 */
export function getAnimationSpeedMultiplier(state: AvatarAnimationState): number {
  switch (state) {
    case 'thinking': return 1.2;
    case 'speaking': return 1.0;
    case 'working': return 1.5;
    case 'error': return 2.0;
    default: return 1.0;
  }
}
