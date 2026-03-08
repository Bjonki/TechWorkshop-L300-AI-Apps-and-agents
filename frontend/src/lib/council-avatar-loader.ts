/**
 * Council Avatar Loader
 * 
 * Sprite sheet loading utility for council member avatars.
 * Handles Aseprite-exported sprite sheets with fallback to procedural rendering.
 * 
 * Uses PixiJS Assets API for efficient texture loading and caching.
 */

import { Assets, Texture, Rectangle, Spritesheet, SCALE_MODES } from 'pixi.js';
import {
  CouncilAgentId,
  AvatarAnimationState,
  AvatarSpriteSheet,
  LoadedAvatarSheet,
  SpriteAnimation,
  COUNCIL_AVATAR_SHEETS,
  DEFAULT_ANIMATION_CONFIG,
} from './council-avatar-types';

// ============================================================
// CACHE
// ============================================================

/** Cache of loaded sprite sheets */
const loadedSheets = new Map<CouncilAgentId, LoadedAvatarSheet>();

/** Loading promises to prevent duplicate loads */
const loadingPromises = new Map<CouncilAgentId, Promise<LoadedAvatarSheet>>();

// ============================================================
// ASEPRITE JSON FORMAT
// ============================================================

/**
 * Aseprite JSON export format (Array mode)
 */
interface AsepriteFrame {
  frame: { x: number; y: number; w: number; h: number };
  rotated: boolean;
  trimmed: boolean;
  spriteSourceSize: { x: number; y: number; w: number; h: number };
  sourceSize: { w: number; h: number };
  duration: number;
}

interface AsepriteJSON {
  frames: Record<string, AsepriteFrame> | AsepriteFrame[];
  meta: {
    app: string;
    version: string;
    image: string;
    format: string;
    size: { w: number; h: number };
    scale: string;
    frameTags?: Array<{
      name: string;
      from: number;
      to: number;
      direction: string;
    }>;
  };
}

// ============================================================
// LOADER FUNCTIONS
// ============================================================

/**
 * Load a council avatar sprite sheet
 * Returns cached version if already loaded
 */
export async function loadAvatarSheet(agentId: CouncilAgentId): Promise<LoadedAvatarSheet> {
  // Return cached
  if (loadedSheets.has(agentId)) {
    return loadedSheets.get(agentId)!;
  }

  // Return in-progress promise
  if (loadingPromises.has(agentId)) {
    return loadingPromises.get(agentId)!;
  }

  // Start loading
  const loadPromise = doLoadAvatarSheet(agentId);
  loadingPromises.set(agentId, loadPromise);

  try {
    const result = await loadPromise;
    loadedSheets.set(agentId, result);
    return result;
  } finally {
    loadingPromises.delete(agentId);
  }
}

/**
 * Internal loading logic
 */
async function doLoadAvatarSheet(agentId: CouncilAgentId): Promise<LoadedAvatarSheet> {
  const config = COUNCIL_AVATAR_SHEETS[agentId];
  
  try {
    // Try to load the sprite sheet image
    const texture = await Assets.load<Texture>(config.imagePath);
    
    // PixiJS v8: Check texture exists and has valid source
    if (!texture || !texture.source || texture.width === 0) {
      throw new Error('Invalid texture');
    }

    // Apply nearest-neighbor scaling for crisp pixels
    texture.source.scaleMode = 'nearest';

    // Try to load JSON metadata
    let asepriteData: AsepriteJSON | null = null;
    try {
      asepriteData = await Assets.load<AsepriteJSON>(config.jsonPath);
    } catch {
      console.warn(`[AvatarLoader] No JSON metadata for ${agentId}, using grid-based extraction`);
    }

    // Extract animation frames
    const animations = asepriteData
      ? extractFromAseprite(texture, asepriteData, config)
      : extractFromGrid(texture, config);

    return {
      agentId,
      animations,
      loaded: true,
      fallback: false,
    };
  } catch (error) {
    console.warn(`[AvatarLoader] Failed to load ${agentId} sprites, using fallback:`, error);
    return createFallbackSheet(agentId);
  }
}

/**
 * Extract frames from Aseprite JSON metadata
 */
function extractFromAseprite(
  texture: Texture,
  data: AsepriteJSON,
  config: AvatarSpriteSheet
): Map<AvatarAnimationState, Texture[]> {
  const animations = new Map<AvatarAnimationState, Texture[]>();
  const baseTexture = texture.source;

  // Use frame tags if available (Aseprite animation tags)
  if (data.meta.frameTags && data.meta.frameTags.length > 0) {
    const framesArray = Array.isArray(data.frames) 
      ? data.frames 
      : Object.values(data.frames);

    for (const tag of data.meta.frameTags) {
      const stateName = tag.name.toLowerCase() as AvatarAnimationState;
      if (!isValidAnimationState(stateName)) continue;

      const frames: Texture[] = [];
      for (let i = tag.from; i <= tag.to; i++) {
        const frameData = framesArray[i];
        if (frameData) {
          const rect = new Rectangle(
            frameData.frame.x,
            frameData.frame.y,
            frameData.frame.w,
            frameData.frame.h
          );
          const frameTexture = new Texture({ source: baseTexture, frame: rect });
          frameTexture.source.scaleMode = 'nearest';
          frames.push(frameTexture);
        }
      }
      animations.set(stateName, frames);
    }
  }

  // Fill in missing animations with defaults
  for (const state of ['idle', 'thinking', 'speaking', 'working', 'error'] as AvatarAnimationState[]) {
    if (!animations.has(state)) {
      // Use idle as fallback
      animations.set(state, animations.get('idle') || [texture]);
    }
  }

  return animations;
}

/**
 * Extract frames from a grid-based sprite sheet (no JSON)
 */
function extractFromGrid(
  texture: Texture,
  config: AvatarSpriteSheet
): Map<AvatarAnimationState, Texture[]> {
  const animations = new Map<AvatarAnimationState, Texture[]>();
  const baseTexture = texture.source;
  const { frameWidth, frameHeight } = config;

  // Calculate columns from texture width
  const cols = Math.floor(texture.width / frameWidth);

  for (const anim of config.animations) {
    const frames: Texture[] = [];
    
    for (let i = 0; i < anim.frameCount; i++) {
      const frameIndex = anim.startFrame + i;
      const col = frameIndex % cols;
      const row = Math.floor(frameIndex / cols);
      
      const rect = new Rectangle(
        col * frameWidth,
        row * frameHeight,
        frameWidth,
        frameHeight
      );
      
      const frameTexture = new Texture({ source: baseTexture, frame: rect });
      frameTexture.source.scaleMode = 'nearest';
      frames.push(frameTexture);
    }
    
    animations.set(anim.name, frames);
  }

  return animations;
}

/**
 * Create a fallback sheet with procedural textures
 */
function createFallbackSheet(agentId: CouncilAgentId): LoadedAvatarSheet {
  // For fallback, we'll signal that procedural rendering should be used
  // The component will render an emoji/icon instead
  return {
    agentId,
    animations: new Map(),
    loaded: false,
    fallback: true,
  };
}

/**
 * Check if a string is a valid animation state
 */
function isValidAnimationState(state: string): state is AvatarAnimationState {
  return ['idle', 'thinking', 'speaking', 'working', 'error'].includes(state);
}

// ============================================================
// PRELOADER
// ============================================================

/**
 * Preload all council avatar sprite sheets
 */
export async function preloadAllAvatars(): Promise<void> {
  const agents: CouncilAgentId[] = [
    'workbench-orchestrator',
    'planner-agent',
    'builder-agent',
  ];

  await Promise.all(agents.map(loadAvatarSheet));
}

/**
 * Check if an avatar sheet is loaded
 */
export function isAvatarLoaded(agentId: CouncilAgentId): boolean {
  const sheet = loadedSheets.get(agentId);
  return sheet?.loaded ?? false;
}

/**
 * Get a loaded avatar sheet (returns undefined if not loaded)
 */
export function getLoadedAvatarSheet(agentId: CouncilAgentId): LoadedAvatarSheet | undefined {
  return loadedSheets.get(agentId);
}

/**
 * Clear the avatar cache (useful for hot reload)
 */
export function clearAvatarCache(): void {
  loadedSheets.clear();
  loadingPromises.clear();
}

// ============================================================
// ANIMATION HELPERS
// ============================================================

/**
 * Get animation FPS for a specific state
 */
export function getAnimationFPS(state: AvatarAnimationState): number {
  const anim = DEFAULT_ANIMATION_CONFIG.find(a => a.name === state);
  return anim?.fps ?? 4;
}

/**
 * Check if animation should loop
 */
export function shouldAnimationLoop(state: AvatarAnimationState): boolean {
  const anim = DEFAULT_ANIMATION_CONFIG.find(a => a.name === state);
  return anim?.loop ?? true;
}
