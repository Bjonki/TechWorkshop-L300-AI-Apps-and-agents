/**
 * Sprite Sheet Loader
 * 
 * Utilities for loading and processing Aseprite-exported sprite sheets.
 */

import { Assets, Spritesheet, Texture, SpritesheetData } from 'pixi.js';
import type {
  AsepriteSpritesheetData,
  AsepriteFrame,
  AsepriteFrameMap,
  ProcessedSpriteSheet,
  SpriteFrame,
  SpriteAnimation,
} from './sprite-sheet-types';
import { applyPixelSettings } from './pixel-rendering';

// ============================================================
// SPRITE SHEET LOADING
// ============================================================

/**
 * Load and process an Aseprite sprite sheet
 */
export async function loadSpriteSheet(
  imagePath: string,
  jsonPath: string
): Promise<ProcessedSpriteSheet> {
  // Load the JSON data
  const response = await fetch(jsonPath);
  const data: AsepriteSpritesheetData = await response.json();
  
  // Load the texture
  const texture = await Assets.load<Texture>(imagePath);
  applyPixelSettings(texture);
  
  // Process frames
  const frames = processFrames(data.frames);
  
  // Process animations from frame tags
  const animations = processAnimations(data);
  
  // Get sprite dimensions from first frame
  const firstFrame = frames[0];
  
  return {
    imagePath,
    frames,
    animations,
    width: data.meta.size.w,
    height: data.meta.size.h,
    spriteWidth: firstFrame?.originalSize.w ?? 32,
    spriteHeight: firstFrame?.originalSize.h ?? 32,
  };
}

/**
 * Create a PixiJS Spritesheet from Aseprite data
 */
export async function createPixiSpritesheet(
  imagePath: string,
  jsonPath: string
): Promise<Spritesheet> {
  // Load the JSON data
  const response = await fetch(jsonPath);
  const asepriteData: AsepriteSpritesheetData = await response.json();
  
  // Load the base texture
  const texture = await Assets.load<Texture>(imagePath);
  applyPixelSettings(texture);
  
  // Convert Aseprite format to PixiJS Spritesheet format
  const pixiData = convertToPixiFormat(asepriteData);
  
  // Create and parse the spritesheet
  const spritesheet = new Spritesheet(texture, pixiData);
  await spritesheet.parse();
  
  return spritesheet;
}

// ============================================================
// FRAME PROCESSING
// ============================================================

/**
 * Process Aseprite frames into internal format
 */
function processFrames(
  frames: AsepriteFrameMap | AsepriteFrame[]
): SpriteFrame[] {
  const result: SpriteFrame[] = [];
  
  if (Array.isArray(frames)) {
    frames.forEach((frame, index) => {
      result.push({
        index,
        source: frame.frame,
        offset: {
          x: frame.spriteSourceSize.x,
          y: frame.spriteSourceSize.y,
        },
        originalSize: frame.sourceSize,
        duration: frame.duration,
      });
    });
  } else {
    // Object format - sort by filename
    const entries = Object.entries(frames);
    entries.sort((a, b) => a[0].localeCompare(b[0]));
    
    entries.forEach(([, frameData], index) => {
      result.push({
        index,
        source: frameData.frame,
        offset: {
          x: frameData.spriteSourceSize.x,
          y: frameData.spriteSourceSize.y,
        },
        originalSize: frameData.sourceSize,
        duration: frameData.duration,
      });
    });
  }
  
  return result;
}

/**
 * Process frame tags into animation data
 */
function processAnimations(
  data: AsepriteSpritesheetData
): Map<string, SpriteAnimation> {
  const animations = new Map<string, SpriteAnimation>();
  const frames = processFrames(data.frames);
  
  // If no frame tags, create a default animation
  if (!data.meta.frameTags || data.meta.frameTags.length === 0) {
    animations.set('default', {
      name: 'default',
      frames: frames.map((f) => f.index),
      frameDurations: frames.map((f) => f.duration),
      direction: 'forward',
      loop: true,
    });
    return animations;
  }
  
  // Process each frame tag
  for (const tag of data.meta.frameTags) {
    const frameIndices: number[] = [];
    const durations: number[] = [];
    
    for (let i = tag.from; i <= tag.to; i++) {
      frameIndices.push(i);
      durations.push(frames[i]?.duration ?? 100);
    }
    
    animations.set(tag.name, {
      name: tag.name,
      frames: frameIndices,
      frameDurations: durations,
      direction: tag.direction,
      loop: true, // Most animations loop
    });
  }
  
  return animations;
}

// ============================================================
// PIXI FORMAT CONVERSION
// ============================================================

/**
 * Convert Aseprite JSON to PixiJS Spritesheet format
 */
function convertToPixiFormat(data: AsepriteSpritesheetData): SpritesheetData {
  const frames: SpritesheetData['frames'] = {};
  
  // Convert frames
  if (Array.isArray(data.frames)) {
    data.frames.forEach((frame, index) => {
      const frameName = frame.filename || `frame_${index}`;
      frames[frameName] = {
        frame: frame.frame,
        rotated: frame.rotated,
        trimmed: frame.trimmed,
        spriteSourceSize: frame.spriteSourceSize,
        sourceSize: frame.sourceSize,
      };
    });
  } else {
    for (const [name, frameData] of Object.entries(data.frames)) {
      frames[name] = {
        frame: frameData.frame,
        rotated: frameData.rotated,
        trimmed: frameData.trimmed,
        spriteSourceSize: frameData.spriteSourceSize,
        sourceSize: frameData.sourceSize,
      };
    }
  }
  
  // Convert animations from frame tags
  const animations: Record<string, string[]> = {};
  
  if (data.meta.frameTags) {
    for (const tag of data.meta.frameTags) {
      const frameNames: string[] = [];
      
      for (let i = tag.from; i <= tag.to; i++) {
        // Find frame name by index
        if (Array.isArray(data.frames)) {
          frameNames.push(data.frames[i]?.filename || `frame_${i}`);
        } else {
          const entries = Object.entries(data.frames);
          const sorted = entries.sort((a, b) => a[0].localeCompare(b[0]));
          frameNames.push(sorted[i]?.[0] || `frame_${i}`);
        }
      }
      
      animations[tag.name] = frameNames;
    }
  }
  
  return {
    frames,
    meta: {
      scale: String(data.meta.scale || '1'),
    },
    animations,
  };
}

// ============================================================
// ANIMATION UTILITIES
// ============================================================

/**
 * Get current frame index for an animation at a given time
 */
export function getAnimationFrame(
  animation: SpriteAnimation,
  elapsedMs: number
): number {
  const totalDuration = animation.frameDurations.reduce((a, b) => a + b, 0);
  
  let time = elapsedMs;
  
  // Handle looping
  if (animation.loop && totalDuration > 0) {
    time = time % totalDuration;
  }
  
  // Handle direction
  let frames = animation.frames;
  let durations = animation.frameDurations;
  
  if (animation.direction === 'reverse') {
    frames = [...frames].reverse();
    durations = [...durations].reverse();
  } else if (animation.direction === 'pingpong') {
    frames = [...frames, ...frames.slice(1, -1).reverse()];
    durations = [...durations, ...durations.slice(1, -1).reverse()];
  }
  
  // Find current frame
  let accumulated = 0;
  for (let i = 0; i < frames.length; i++) {
    accumulated += durations[i] ?? 100;
    if (accumulated > time) {
      return frames[i];
    }
  }
  
  return frames[frames.length - 1];
}

// ============================================================
// CACHE
// ============================================================

const spriteSheetCache = new Map<string, ProcessedSpriteSheet>();

/**
 * Load a sprite sheet with caching
 */
export async function loadCachedSpriteSheet(
  imagePath: string,
  jsonPath: string
): Promise<ProcessedSpriteSheet> {
  const cacheKey = `${imagePath}|${jsonPath}`;
  
  if (spriteSheetCache.has(cacheKey)) {
    return spriteSheetCache.get(cacheKey)!;
  }
  
  const sheet = await loadSpriteSheet(imagePath, jsonPath);
  spriteSheetCache.set(cacheKey, sheet);
  
  return sheet;
}

/**
 * Clear the sprite sheet cache
 */
export function clearSpriteSheetCache(): void {
  spriteSheetCache.clear();
}
