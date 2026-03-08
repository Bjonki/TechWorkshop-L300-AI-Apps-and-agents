/**
 * Placeholder Sprite Generator
 * 
 * Generates procedural pixel-style agent sprites using PixiJS Graphics
 * when actual sprite sheet assets are not yet available.
 * 
 * These placeholders are designed to be visually appealing while clearly
 * indicating they are temporary until final art assets are created.
 * 
 * For council agents (Strategus, Orchestron, Fabricius), the enhanced
 * character renderers in ./characters/ are used for JRPG-style visuals.
 */

import { Container, Graphics, Texture, RenderTexture, type Renderer } from 'pixi.js';
import type { 
  AgentAnimationState, 
  AgentVisualConfig, 
  AgentSpriteConfig 
} from './agent-types';
import { 
  generateCharacterSpritesLegacy, 
  isCouncilCharacter,
  type LegacyCharacterSpriteSet,
} from './characters';

// ============================================================
// TYPES
// ============================================================

export interface PlaceholderSpriteOptions {
  /** Visual config for colors */
  visuals: AgentVisualConfig;
  /** Sprite dimensions */
  sprite: AgentSpriteConfig;
  /** Number of frames to generate per animation state */
  framesPerState?: number;
  /** Agent ID (for using enhanced character renderers) */
  agentId?: string;
}

export interface PlaceholderFrame {
  /** The graphics container for this frame */
  graphics: Container;
  /** Index of the frame */
  index: number;
  /** Animation state this frame belongs to */
  state: AgentAnimationState;
}

export interface PlaceholderSpriteSet {
  /** All generated frames organized by state */
  frames: Map<AgentAnimationState, PlaceholderFrame[]>;
  /** Width of each frame */
  frameWidth: number;
  /** Height of each frame */
  frameHeight: number;
}

// ============================================================
// FRAME DRAWING
// ============================================================

/**
 * Draw the base body shape for an agent
 */
function drawBody(
  g: Graphics,
  config: AgentVisualConfig,
  frameWidth: number,
  frameHeight: number,
  offsetY: number = 0
): void {
  const centerX = frameWidth / 2;
  const bodyTop = frameHeight * 0.35 + offsetY;
  const bodyWidth = frameWidth * 0.5;
  const bodyHeight = frameHeight * 0.55;
  
  // Shadow under body
  g.ellipse(centerX, frameHeight - 4, bodyWidth * 0.6, 4);
  g.fill({ color: 0x000000, alpha: 0.3 });
  
  // Body (rounded rectangle)
  g.roundRect(
    centerX - bodyWidth / 2,
    bodyTop,
    bodyWidth,
    bodyHeight,
    4
  );
  g.fill({ color: config.primaryColor });
  g.stroke({ width: 1, color: config.accentColor, alpha: 0.6 });
  
  // Inner body detail
  g.roundRect(
    centerX - bodyWidth / 2 + 2,
    bodyTop + 4,
    bodyWidth - 4,
    bodyHeight * 0.3,
    2
  );
  g.fill({ color: config.accentColor, alpha: 0.3 });
}

/**
 * Draw the head of an agent
 */
function drawHead(
  g: Graphics,
  config: AgentVisualConfig,
  frameWidth: number,
  frameHeight: number,
  offsetY: number = 0,
  eyeState: 'normal' | 'closed' | 'wide' = 'normal'
): void {
  const centerX = frameWidth / 2;
  const headY = frameHeight * 0.25 + offsetY;
  const headRadius = frameWidth * 0.25;
  
  // Head circle
  g.circle(centerX, headY, headRadius);
  g.fill({ color: 0xffeaa7 }); // Skin tone
  g.stroke({ width: 1, color: 0xe5c896, alpha: 0.6 });
  
  // Eyes
  const eyeSpacing = headRadius * 0.4;
  const eyeY = headY - headRadius * 0.1;
  
  if (eyeState === 'closed') {
    // Closed eyes (lines)
    g.moveTo(centerX - eyeSpacing - 2, eyeY);
    g.lineTo(centerX - eyeSpacing + 2, eyeY);
    g.moveTo(centerX + eyeSpacing - 2, eyeY);
    g.lineTo(centerX + eyeSpacing + 2, eyeY);
    g.stroke({ width: 2, color: config.eyeColor });
  } else {
    const eyeSize = eyeState === 'wide' ? 3 : 2;
    g.circle(centerX - eyeSpacing, eyeY, eyeSize);
    g.circle(centerX + eyeSpacing, eyeY, eyeSize);
    g.fill({ color: config.eyeColor });
    
    // Eye highlights
    if (eyeState === 'wide') {
      g.circle(centerX - eyeSpacing + 1, eyeY - 1, 1);
      g.circle(centerX + eyeSpacing + 1, eyeY - 1, 1);
      g.fill({ color: 0xffffff });
    }
  }
  
  // Feature (hat/hair) on top
  g.roundRect(
    centerX - headRadius * 0.8,
    headY - headRadius - 3,
    headRadius * 1.6,
    6,
    2
  );
  g.fill({ color: config.featureColor });
}

/**
 * Draw the speaking mouth animation
 */
function drawMouth(
  g: Graphics,
  frameWidth: number,
  frameHeight: number,
  offsetY: number,
  mouthState: 'closed' | 'small' | 'large' = 'closed'
): void {
  const centerX = frameWidth / 2;
  const headY = frameHeight * 0.25 + offsetY;
  const mouthY = headY + frameWidth * 0.1;
  
  if (mouthState === 'closed') {
    g.moveTo(centerX - 2, mouthY);
    g.lineTo(centerX + 2, mouthY);
    g.stroke({ width: 1, color: 0x2d3436 });
  } else {
    const mouthSize = mouthState === 'large' ? 4 : 2;
    g.ellipse(centerX, mouthY, 3, mouthSize);
    g.fill({ color: 0x2d3436 });
  }
}

/**
 * Draw thinking indicator (floating dots)
 */
function drawThinkingIndicator(
  g: Graphics,
  frameWidth: number,
  frameHeight: number,
  frame: number
): void {
  const dotY = frameHeight * 0.08;
  const dotSpacing = 6;
  const baseX = frameWidth / 2 - dotSpacing;
  
  for (let i = 0; i < 3; i++) {
    const phase = (frame + i) % 4;
    const offsetY = phase < 2 ? -phase * 2 : (phase - 4) * 2;
    const alpha = phase < 2 ? 1 : 0.5;
    
    g.circle(baseX + i * dotSpacing, dotY + offsetY, 2);
    g.fill({ color: 0xffd700, alpha });
  }
}

/**
 * Draw working indicator (gear rotation effect)
 */
function drawWorkingIndicator(
  g: Graphics,
  frameWidth: number,
  frameHeight: number,
  frame: number,
  color: number
): void {
  const centerX = frameWidth / 2;
  const gearY = frameHeight * 0.08;
  const gearRadius = 5;
  const rotation = (frame * Math.PI) / 4;
  
  // Gear circle
  g.circle(centerX, gearY, gearRadius);
  g.fill({ color });
  
  // Gear teeth
  for (let i = 0; i < 6; i++) {
    const angle = rotation + (i * Math.PI) / 3;
    const x = centerX + Math.cos(angle) * (gearRadius + 2);
    const y = gearY + Math.sin(angle) * (gearRadius + 2);
    g.circle(x, y, 1.5);
    g.fill({ color });
  }
  
  // Center hole
  g.circle(centerX, gearY, 2);
  g.fill({ color: 0xffffff, alpha: 0.3 });
}

/**
 * Draw error indicator (warning symbol)
 */
function drawErrorIndicator(
  g: Graphics,
  frameWidth: number,
  frameHeight: number,
  frame: number
): void {
  const centerX = frameWidth / 2;
  const indicatorY = frameHeight * 0.08;
  const flash = frame % 2 === 0;
  
  // Warning triangle
  g.moveTo(centerX, indicatorY - 5);
  g.lineTo(centerX - 5, indicatorY + 4);
  g.lineTo(centerX + 5, indicatorY + 4);
  g.closePath();
  g.fill({ color: flash ? 0xff6b6b : 0xcc5555 });
  g.stroke({ width: 1, color: 0xffffff });
  
  // Exclamation mark
  g.rect(centerX - 0.5, indicatorY - 2, 1, 3);
  g.fill({ color: 0xffffff });
  g.circle(centerX, indicatorY + 2, 0.5);
  g.fill({ color: 0xffffff });
}

// ============================================================
// FRAME GENERATION
// ============================================================

/**
 * Generate a single placeholder frame
 */
function generateFrame(
  state: AgentAnimationState,
  frameIndex: number,
  config: AgentVisualConfig,
  frameWidth: number,
  frameHeight: number
): Container {
  const container = new Container();
  const g = new Graphics();
  container.addChild(g);
  
  // Animation-based modifiers
  let bodyOffset = 0;
  let eyeState: 'normal' | 'closed' | 'wide' = 'normal';
  let mouthState: 'closed' | 'small' | 'large' = 'closed';
  
  // State-specific variations
  switch (state) {
    case 'idle':
      // Subtle breathing animation
      bodyOffset = frameIndex === 0 ? 0 : 1;
      eyeState = frameIndex === 1 ? 'closed' : 'normal';
      break;
      
    case 'thinking':
      // Slight upward look
      bodyOffset = 0;
      eyeState = frameIndex % 2 === 0 ? 'normal' : 'closed';
      break;
      
    case 'speaking':
      // Mouth animation
      bodyOffset = frameIndex % 2 === 0 ? 0 : -1;
      mouthState = ['closed', 'small', 'large', 'small'][frameIndex % 4] as typeof mouthState;
      break;
      
    case 'working':
      // Active movement
      bodyOffset = [0, -1, 0, 1][frameIndex % 4];
      eyeState = 'wide';
      break;
      
    case 'error':
      // Alarmed state
      bodyOffset = frameIndex % 2 === 0 ? 0 : 1;
      eyeState = 'wide';
      break;
  }
  
  // Draw body and head
  drawBody(g, config, frameWidth, frameHeight, bodyOffset);
  drawHead(g, config, frameWidth, frameHeight, bodyOffset, eyeState);
  drawMouth(g, frameWidth, frameHeight, bodyOffset, mouthState);
  
  // State-specific indicators
  switch (state) {
    case 'thinking':
      drawThinkingIndicator(g, frameWidth, frameHeight, frameIndex);
      break;
    case 'working':
      drawWorkingIndicator(g, frameWidth, frameHeight, frameIndex, config.primaryColor);
      break;
    case 'error':
      drawErrorIndicator(g, frameWidth, frameHeight, frameIndex);
      break;
  }
  
  return container;
}

// ============================================================
// PUBLIC API
// ============================================================

/**
 * Generate a complete set of placeholder frames for all animation states.
 * For council agents (Strategus, Orchestron, Fabricius), uses enhanced
 * JRPG-style character renderers.
 */
export function generatePlaceholderSprites(
  options: PlaceholderSpriteOptions
): PlaceholderSpriteSet {
  const { visuals, sprite, agentId } = options;
  const framesPerState = options.framesPerState ?? 4;
  const frameWidth = sprite.frameWidth;
  const frameHeight = sprite.frameHeight;
  
  // Use enhanced character renderer for council agents
  if (agentId && isCouncilCharacter(agentId)) {
    const characterSprites = generateCharacterSpritesLegacy(agentId, framesPerState);
    if (characterSprites) {
      // Convert to PlaceholderSpriteSet format
      return {
        frames: characterSprites.frames as Map<AgentAnimationState, PlaceholderFrame[]>,
        frameWidth: characterSprites.frameWidth,
        frameHeight: characterSprites.frameHeight,
      };
    }
  }
  
  // Fallback to basic placeholder generation for non-council agents
  const frames = new Map<AgentAnimationState, PlaceholderFrame[]>();
  
  const states: AgentAnimationState[] = ['idle', 'thinking', 'speaking', 'working', 'error'];
  
  for (const state of states) {
    const stateFrames: PlaceholderFrame[] = [];
    
    for (let i = 0; i < framesPerState; i++) {
      const graphics = generateFrame(state, i, visuals, frameWidth, frameHeight);
      stateFrames.push({
        graphics,
        index: i,
        state,
      });
    }
    
    frames.set(state, stateFrames);
  }
  
  return {
    frames,
    frameWidth,
    frameHeight,
  };
}

/**
 * Generate a texture from a graphics container (requires renderer)
 */
export function generatePlaceholderTexture(
  renderer: Renderer,
  graphics: Container,
  width: number,
  height: number
): RenderTexture {
  const renderTexture = RenderTexture.create({
    width,
    height,
    resolution: 1,
  });
  
  // Apply nearest-neighbor scaling
  if (renderTexture.source) {
    renderTexture.source.scaleMode = 'nearest';
  }
  
  renderer.render({
    container: graphics,
    target: renderTexture,
  });
  
  return renderTexture;
}

/**
 * Check if an agent uses placeholder sprites
 */
export function usesPlaceholder(spriteConfig: AgentSpriteConfig): boolean {
  return !spriteConfig.imagePath || !spriteConfig.jsonPath;
}
