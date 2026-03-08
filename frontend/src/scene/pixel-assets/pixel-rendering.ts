/**
 * Pixel Rendering Utilities
 * 
 * Utilities and configuration for crisp pixel art rendering in the browser.
 * Ensures nearest-neighbor scaling and proper pixel alignment.
 */

import { TextureSource, Texture, Assets, Sprite, Container } from 'pixi.js';

// ============================================================
// GLOBAL CONFIGURATION
// ============================================================

/**
 * Configure PixiJS for pixel-perfect rendering.
 * Call this once at application startup.
 */
export function configurePixelRendering(): void {
  // Set default scale mode to nearest-neighbor for all textures
  TextureSource.defaultOptions.scaleMode = 'nearest';
}

/**
 * Rendering configuration constants
 */
export const PIXEL_RENDER_CONFIG = {
  /** Scale mode for all pixel textures */
  scaleMode: 'nearest' as const,
  
  /** Valid scale factors (avoid fractional scales) */
  validScales: [0.5, 1, 2, 3, 4] as const,
  
  /** Default scale for world view */
  defaultWorldScale: 1,
  
  /** Default scale for UI elements */
  defaultUIScale: 2,
  
  /** Anti-aliasing (should be false for pixel art) */
  antialias: false,
} as const;

// ============================================================
// TEXTURE UTILITIES
// ============================================================

/**
 * Load a texture with pixel-perfect settings
 */
export async function loadPixelTexture(path: string): Promise<Texture> {
  const texture = await Assets.load<Texture>(path);
  
  // Ensure nearest-neighbor scaling
  if (texture.source) {
    texture.source.scaleMode = 'nearest';
  }
  
  return texture;
}

/**
 * Load multiple textures with pixel-perfect settings
 */
export async function loadPixelTextures(
  paths: string[]
): Promise<Map<string, Texture>> {
  const textures = new Map<string, Texture>();
  
  await Promise.all(
    paths.map(async (path) => {
      const texture = await loadPixelTexture(path);
      textures.set(path, texture);
    })
  );
  
  return textures;
}

/**
 * Apply pixel-perfect settings to an existing texture
 */
export function applyPixelSettings(texture: Texture): Texture {
  if (texture.source) {
    texture.source.scaleMode = 'nearest';
  }
  return texture;
}

// ============================================================
// SPRITE UTILITIES
// ============================================================

/**
 * Create a pixel-perfect sprite from a texture path
 */
export async function createPixelSprite(path: string): Promise<Sprite> {
  const texture = await loadPixelTexture(path);
  const sprite = new Sprite(texture);
  
  // Ensure no smoothing
  sprite.roundPixels = true;
  
  return sprite;
}

/**
 * Apply pixel-perfect settings to a sprite
 */
export function applyPixelSpriteSettings(sprite: Sprite): Sprite {
  sprite.roundPixels = true;
  
  if (sprite.texture?.source) {
    sprite.texture.source.scaleMode = 'nearest';
  }
  
  return sprite;
}

/**
 * Snap a sprite's position to whole pixels
 */
export function snapToPixel(sprite: Sprite | Container): void {
  sprite.x = Math.round(sprite.x);
  sprite.y = Math.round(sprite.y);
}

// ============================================================
// SCALE UTILITIES
// ============================================================

/**
 * Valid scale factors for pixel art
 */
export type PixelScale = 0.5 | 1 | 2 | 3 | 4;

/**
 * Check if a scale factor is valid for pixel art
 */
export function isValidPixelScale(scale: number): scale is PixelScale {
  return PIXEL_RENDER_CONFIG.validScales.includes(scale as PixelScale);
}

/**
 * Get the nearest valid pixel scale
 */
export function getNearestPixelScale(scale: number): PixelScale {
  const valid: readonly PixelScale[] = PIXEL_RENDER_CONFIG.validScales;
  
  let nearest: PixelScale = valid[0];
  let minDiff = Math.abs(scale - nearest);
  
  for (const s of valid) {
    const diff = Math.abs(scale - s);
    if (diff < minDiff) {
      minDiff = diff;
      nearest = s;
    }
  }
  
  return nearest;
}

/**
 * Clamp a scale to valid pixel scales
 */
export function clampPixelScale(
  scale: number,
  min: PixelScale = 0.5,
  max: PixelScale = 4
): PixelScale {
  const clamped = Math.max(min, Math.min(max, scale));
  return getNearestPixelScale(clamped);
}

// ============================================================
// CSS UTILITIES
// ============================================================

/**
 * CSS properties for pixel-perfect image rendering
 */
export const PIXEL_CSS_PROPERTIES = {
  imageRendering: 'pixelated',
  WebkitImageRendering: 'pixelated',
  MozImageRendering: 'crisp-edges',
  msInterpolationMode: 'nearest-neighbor',
} as const;

/**
 * CSS class name for pixel elements
 */
export const PIXEL_CSS_CLASS = 'pixel-render';

/**
 * Generate inline styles for pixel-perfect rendering
 */
export function getPixelRenderStyles(): React.CSSProperties {
  return {
    imageRendering: 'pixelated',
  };
}

/**
 * Inject global pixel rendering styles
 * Call once at app initialization
 */
export function injectPixelStyles(): void {
  if (typeof document === 'undefined') return;
  
  const styleId = 'pixel-render-styles';
  if (document.getElementById(styleId)) return;
  
  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = `
    .${PIXEL_CSS_CLASS},
    .pixel-canvas,
    .pixel-image {
      image-rendering: pixelated;
      image-rendering: crisp-edges;
      -ms-interpolation-mode: nearest-neighbor;
    }
    
    .pixel-canvas canvas {
      image-rendering: pixelated;
      image-rendering: crisp-edges;
    }
  `;
  
  document.head.appendChild(style);
}

// ============================================================
// CANVAS UTILITIES
// ============================================================

/**
 * Configure a canvas context for pixel-perfect rendering
 */
export function configureCanvasForPixels(
  ctx: CanvasRenderingContext2D
): void {
  ctx.imageSmoothingEnabled = false;
  
  // Vendor prefixes for older browsers
  // @ts-expect-error - vendor prefix
  if (ctx.webkitImageSmoothingEnabled !== undefined) {
    // @ts-expect-error - vendor prefix
    ctx.webkitImageSmoothingEnabled = false;
  }
  // @ts-expect-error - vendor prefix
  if (ctx.mozImageSmoothingEnabled !== undefined) {
    // @ts-expect-error - vendor prefix
    ctx.mozImageSmoothingEnabled = false;
  }
}

/**
 * Calculate pixel-aligned position for centering
 */
export function getPixelAlignedCenter(
  containerWidth: number,
  containerHeight: number,
  elementWidth: number,
  elementHeight: number
): { x: number; y: number } {
  return {
    x: Math.floor((containerWidth - elementWidth) / 2),
    y: Math.floor((containerHeight - elementHeight) / 2),
  };
}

// ============================================================
// INITIALIZATION
// ============================================================

/**
 * Initialize all pixel rendering systems
 * Call once at application startup
 */
export function initializePixelRendering(): void {
  configurePixelRendering();
  injectPixelStyles();
}

// ============================================================
// REACT HOOK
// ============================================================

/**
 * Hook for pixel rendering initialization
 * Use in a top-level layout component
 */
export function usePixelRendering(): void {
  // This is a simple initialization hook
  // In a real implementation, you'd use useEffect
  if (typeof window !== 'undefined') {
    initializePixelRendering();
  }
}
