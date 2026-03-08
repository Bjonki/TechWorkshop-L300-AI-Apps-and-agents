/**
 * Pixel Assets Module
 * 
 * Entry point for all pixel art asset utilities, types, and configurations.
 */

// Configuration
export * from './asset-config';

// Types
export * from './sprite-sheet-types';

// Rendering utilities
export {
  configurePixelRendering,
  PIXEL_RENDER_CONFIG,
  loadPixelTexture,
  loadPixelTextures,
  applyPixelSettings,
  createPixelSprite,
  applyPixelSpriteSettings,
  snapToPixel,
  isValidPixelScale,
  getNearestPixelScale,
  clampPixelScale,
  PIXEL_CSS_PROPERTIES,
  PIXEL_CSS_CLASS,
  getPixelRenderStyles,
  injectPixelStyles,
  configureCanvasForPixels,
  getPixelAlignedCenter,
  initializePixelRendering,
  usePixelRendering,
} from './pixel-rendering';
export type { PixelScale } from './pixel-rendering';

// Sprite sheet loading
export {
  loadSpriteSheet,
  createPixiSpritesheet,
  getAnimationFrame,
  loadCachedSpriteSheet,
  clearSpriteSheetCache,
} from './sprite-sheet-loader';
