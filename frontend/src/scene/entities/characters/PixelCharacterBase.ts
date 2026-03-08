/**
 * Pixel Character Base Renderer
 * 
 * Base class for JRPG-style tactical character rendering.
 * Contains shared drawing utilities for body parts, accessories, and effects.
 * 
 * Subclassed by character-specific renderers (Strategus, Orchestron, Fabricius).
 */

import { Container, Graphics } from 'pixi.js';
import {
  CHARACTER_DIMENSIONS,
  SHARED_COLORS,
  VISUAL_EFFECTS,
} from './CharacterConstants';
import {
  type CharacterArchetype,
  type CharacterAnimationState,
  type CharacterFrame,
  type CharacterFrameSet,
  type CharacterPalette,
  type CharacterRenderContext,
  type FrameVariation,
  type ICharacterRenderer,
  getFrameVariation,
} from './CharacterTypes';

// ============================================================
// ABSTRACT BASE CLASS
// ============================================================

export abstract class PixelCharacterBase implements ICharacterRenderer {
  /** Character archetype identifier */
  abstract readonly archetype: CharacterArchetype;
  /** Character unique ID */
  abstract readonly characterId: string;
  /** Display name */
  abstract readonly displayName: string;
  /** Color palette for this character */
  abstract readonly palette: CharacterPalette;
  
  // Dimensions
  protected readonly frameWidth = CHARACTER_DIMENSIONS.frameWidth;
  protected readonly frameHeight = CHARACTER_DIMENSIONS.frameHeight;
  
  // ============================================================
  // PUBLIC API
  // ============================================================
  
  /**
   * Generate complete frame set for all animation states
   */
  generateFrames(framesPerState: number = 4): CharacterFrameSet {
    const states: CharacterAnimationState[] = [
      'idle', 'speaking', 'thinking', 'active', 'working', 'error'
    ];
    
    const frames = new Map<CharacterAnimationState, CharacterFrame[]>();
    
    for (const state of states) {
      const stateFrames: CharacterFrame[] = [];
      for (let i = 0; i < framesPerState; i++) {
        stateFrames.push(this.generateFrame(state, i, framesPerState));
      }
      frames.set(state, stateFrames);
    }
    
    return {
      characterId: this.characterId,
      archetype: this.archetype,
      frames,
      frameWidth: this.frameWidth,
      frameHeight: this.frameHeight,
      framesPerState,
    };
  }
  
  /**
   * Generate a single animation frame
   */
  generateFrame(
    state: CharacterAnimationState,
    frameIndex: number,
    framesPerState: number
  ): CharacterFrame {
    const container = new Container();
    container.label = `${this.characterId}-${state}-${frameIndex}`;
    
    const graphics = new Graphics();
    container.addChild(graphics);
    
    const variation = getFrameVariation(state, frameIndex, framesPerState);
    
    const ctx: CharacterRenderContext = {
      graphics,
      frameWidth: this.frameWidth,
      frameHeight: this.frameHeight,
      animState: state,
      frameIndex,
      variation,
      animTime: 0,
    };
    
    // Draw in layer order (back to front)
    this.drawShadow(ctx);
    this.drawCharacter(ctx);
    
    // Draw state indicator if needed
    if (variation.showIndicator) {
      this.drawStateIndicator(ctx);
    }
    
    return {
      container,
      state,
      frameIndex,
    };
  }
  
  // ============================================================
  // ABSTRACT METHODS (Implement in subclasses)
  // ============================================================
  
  /**
   * Draw character-specific body (robes, armor, clothing)
   */
  protected abstract drawBody(ctx: CharacterRenderContext): void;
  
  /**
   * Draw character-specific head details (hair, accessories)
   */
  protected abstract drawHeadDetails(ctx: CharacterRenderContext): void;
  
  /**
   * Draw character-specific props/accessories
   */
  protected abstract drawAccessories(ctx: CharacterRenderContext): void;
  
  // ============================================================
  // SHARED DRAWING METHODS
  // ============================================================
  
  /**
   * Main character drawing orchestrator
   */
  protected drawCharacter(ctx: CharacterRenderContext): void {
    // Draw body first (back layer)
    this.drawBody(ctx);
    
    // Draw base head
    this.drawHeadBase(ctx);
    
    // Draw character-specific head details
    this.drawHeadDetails(ctx);
    
    // Draw face
    this.drawFace(ctx);
    
    // Draw accessories last (front layer)
    this.drawAccessories(ctx);
  }
  
  /**
   * Draw ground shadow under character
   */
  protected drawShadow(ctx: CharacterRenderContext): void {
    const { graphics, frameWidth, frameHeight, variation } = ctx;
    const centerX = frameWidth / 2;
    const shadowY = frameHeight * CHARACTER_DIMENSIONS.footY;
    const shadowWidth = frameWidth * VISUAL_EFFECTS.shadowWidth;
    const shadowHeight = frameHeight * VISUAL_EFFECTS.shadowHeight;
    
    // Shadow compresses slightly when character moves up
    const compression = 1 - Math.abs(variation.bodyOffsetY) * 0.05;
    
    graphics.ellipse(
      centerX,
      shadowY,
      shadowWidth * compression,
      shadowHeight
    );
    graphics.fill({ 
      color: SHARED_COLORS.shadowDark, 
      alpha: VISUAL_EFFECTS.shadowAlpha 
    });
  }
  
  /**
   * Draw base head shape (shared by all characters)
   */
  protected drawHeadBase(ctx: CharacterRenderContext): void {
    const { graphics, frameWidth, frameHeight, variation } = ctx;
    const centerX = frameWidth / 2;
    const headY = frameHeight * CHARACTER_DIMENSIONS.headY + variation.bodyOffsetY;
    const headRadius = frameWidth * CHARACTER_DIMENSIONS.headWidth / 2;
    
    // Head outline (slightly larger)
    graphics.circle(centerX, headY, headRadius + 1);
    graphics.fill({ color: SHARED_COLORS.outline });
    
    // Head fill
    graphics.circle(centerX, headY, headRadius);
    graphics.fill({ color: SHARED_COLORS.skinLight });
    
    // Head shading (right side highlight, left side shadow)
    graphics.ellipse(
      centerX - headRadius * 0.3,
      headY,
      headRadius * 0.4,
      headRadius * 0.8
    );
    graphics.fill({ color: SHARED_COLORS.skinDark, alpha: 0.3 });
    
    // Cheek highlight
    graphics.ellipse(
      centerX + headRadius * 0.3,
      headY + headRadius * 0.2,
      headRadius * 0.25,
      headRadius * 0.2
    );
    graphics.fill({ color: SHARED_COLORS.skinLight, alpha: 0.5 });
  }
  
  /**
   * Draw face (eyes and mouth)
   */
  protected drawFace(ctx: CharacterRenderContext): void {
    const { graphics, frameWidth, frameHeight, variation } = ctx;
    const centerX = frameWidth / 2;
    const headY = frameHeight * CHARACTER_DIMENSIONS.headY + variation.bodyOffsetY;
    const headRadius = frameWidth * CHARACTER_DIMENSIONS.headWidth / 2;
    
    // Eye positions
    const eyeSpacing = headRadius * 0.5;
    const eyeY = headY - headRadius * 0.1;
    const leftEyeX = centerX - eyeSpacing;
    const rightEyeX = centerX + eyeSpacing;
    
    // Draw eyes based on state
    this.drawEye(graphics, leftEyeX, eyeY, variation.eyeState, false);
    this.drawEye(graphics, rightEyeX, eyeY, variation.eyeState, true);
    
    // Draw mouth
    this.drawMouth(graphics, centerX, headY + headRadius * 0.4, variation.mouthState);
  }
  
  /**
   * Draw a single eye
   */
  protected drawEye(
    g: Graphics,
    x: number,
    y: number,
    state: FrameVariation['eyeState'],
    isRight: boolean
  ): void {
    switch (state) {
      case 'closed':
        // Closed eye line
        g.moveTo(x - 2, y);
        g.lineTo(x + 2, y);
        g.stroke({ width: 1.5, color: SHARED_COLORS.outline });
        break;
        
      case 'half':
        // Half-closed eye
        g.ellipse(x, y, 2, 1);
        g.fill({ color: SHARED_COLORS.eyePupil });
        break;
        
      case 'wide':
        // Wide alert eye
        g.circle(x, y, 3);
        g.fill({ color: SHARED_COLORS.eyeWhite });
        g.circle(x, y, 2);
        g.fill({ color: SHARED_COLORS.eyePupil });
        // Highlight
        g.circle(x + 1, y - 1, 1);
        g.fill({ color: SHARED_COLORS.eyeHighlight });
        break;
        
      case 'lookUp':
        // Eye looking upward
        g.ellipse(x, y - 1, 2, 2.5);
        g.fill({ color: SHARED_COLORS.eyeWhite });
        g.circle(x, y - 2, 1.5);
        g.fill({ color: SHARED_COLORS.eyePupil });
        break;
        
      case 'lookSide':
        // Eye looking to side
        const pupilOffset = isRight ? 1 : -1;
        g.ellipse(x, y, 2, 2);
        g.fill({ color: SHARED_COLORS.eyeWhite });
        g.circle(x + pupilOffset, y, 1.5);
        g.fill({ color: SHARED_COLORS.eyePupil });
        break;
        
      case 'open':
      default:
        // Normal open eye
        g.ellipse(x, y, 2, 2);
        g.fill({ color: SHARED_COLORS.eyePupil });
        // Tiny highlight
        g.circle(x + 0.5, y - 0.5, 0.5);
        g.fill({ color: SHARED_COLORS.eyeHighlight, alpha: 0.8 });
        break;
    }
  }
  
  /**
   * Draw mouth
   */
  protected drawMouth(
    g: Graphics,
    x: number,
    y: number,
    state: FrameVariation['mouthState']
  ): void {
    switch (state) {
      case 'smile':
        // Curved smile
        g.moveTo(x - 2, y);
        g.bezierCurveTo(x - 1, y + 2, x + 1, y + 2, x + 2, y);
        g.stroke({ width: 1, color: SHARED_COLORS.outline });
        break;
        
      case 'open':
        // Small open mouth
        g.ellipse(x, y, 2, 1.5);
        g.fill({ color: SHARED_COLORS.outline });
        break;
        
      case 'wideOpen':
        // Wide open mouth
        g.ellipse(x, y, 3, 2.5);
        g.fill({ color: SHARED_COLORS.outline });
        // Tongue hint
        g.ellipse(x, y + 1, 2, 1);
        g.fill({ color: 0xd63031, alpha: 0.6 });
        break;
        
      case 'frown':
        // Concerned frown
        g.moveTo(x - 2, y + 1);
        g.bezierCurveTo(x - 1, y - 1, x + 1, y - 1, x + 2, y + 1);
        g.stroke({ width: 1, color: SHARED_COLORS.outline });
        break;
        
      case 'neutral':
      default:
        // Simple line
        g.moveTo(x - 2, y);
        g.lineTo(x + 2, y);
        g.stroke({ width: 1, color: SHARED_COLORS.outline });
        break;
    }
  }
  
  /**
   * Draw state indicator above head
   */
  protected drawStateIndicator(ctx: CharacterRenderContext): void {
    const { graphics, frameWidth, frameHeight, animState, variation } = ctx;
    const centerX = frameWidth / 2;
    const indicatorY = VISUAL_EFFECTS.indicatorOffset;
    const phase = variation.indicatorPhase;
    
    switch (animState) {
      case 'thinking':
        // Thought bubble dots
        this.drawThinkingBubbles(graphics, centerX, indicatorY, phase);
        break;
        
      case 'active':
        // Attention indicator (exclamation-like)
        this.drawActiveIndicator(graphics, centerX, indicatorY, phase, this.palette.accent);
        break;
        
      case 'working':
        // Gear/activity indicator
        this.drawWorkingGear(graphics, centerX, indicatorY, phase, this.palette.primary);
        break;
        
      case 'error':
        // Warning indicator
        this.drawErrorWarning(graphics, centerX, indicatorY, phase);
        break;
    }
  }
  
  /**
   * Draw thinking thought bubbles
   */
  protected drawThinkingBubbles(
    g: Graphics,
    x: number,
    y: number,
    phase: number
  ): void {
    const bubbleCount = 3;
    const spacing = 5;
    const baseX = x - spacing;
    
    for (let i = 0; i < bubbleCount; i++) {
      const offset = Math.sin((phase + i * 0.3) * Math.PI * 2) * 2;
      const size = 2 - i * 0.3;
      const alpha = 1 - i * 0.2;
      
      g.circle(baseX + i * spacing, y + offset, size);
      g.fill({ color: SHARED_COLORS.goldBright, alpha });
    }
  }
  
  /**
   * Draw active/focused attention indicator
   */
  protected drawActiveIndicator(
    g: Graphics,
    x: number,
    y: number,
    phase: number,
    color: number
  ): void {
    const pulse = 0.8 + Math.sin(phase * Math.PI * 2) * 0.2;
    
    // Diamond shape
    g.moveTo(x, y - 5 * pulse);
    g.lineTo(x + 3 * pulse, y);
    g.lineTo(x, y + 5 * pulse);
    g.lineTo(x - 3 * pulse, y);
    g.closePath();
    g.fill({ color });
    
    // Inner highlight
    g.circle(x, y, 1.5);
    g.fill({ color: 0xffffff, alpha: 0.6 });
  }
  
  /**
   * Draw working gear indicator
   */
  protected drawWorkingGear(
    g: Graphics,
    x: number,
    y: number,
    phase: number,
    color: number
  ): void {
    const rotation = phase * Math.PI * 2;
    const gearRadius = 4;
    const toothCount = 6;
    
    // Gear circle
    g.circle(x, y, gearRadius);
    g.fill({ color });
    
    // Gear teeth
    for (let i = 0; i < toothCount; i++) {
      const angle = rotation + (i * Math.PI * 2) / toothCount;
      const toothX = x + Math.cos(angle) * (gearRadius + 1.5);
      const toothY = y + Math.sin(angle) * (gearRadius + 1.5);
      g.circle(toothX, toothY, 1.5);
      g.fill({ color });
    }
    
    // Center hole
    g.circle(x, y, 1.5);
    g.fill({ color: 0xffffff, alpha: 0.4 });
  }
  
  /**
   * Draw error warning triangle
   */
  protected drawErrorWarning(
    g: Graphics,
    x: number,
    y: number,
    phase: number
  ): void {
    const flash = phase % 0.5 < 0.25;
    const color = flash ? 0xff6b6b : 0xee5a5a;
    
    // Warning triangle
    g.moveTo(x, y - 6);
    g.lineTo(x + 5, y + 3);
    g.lineTo(x - 5, y + 3);
    g.closePath();
    g.fill({ color });
    g.stroke({ width: 1, color: 0xffffff });
    
    // Exclamation mark
    g.rect(x - 0.5, y - 3, 1, 3);
    g.fill({ color: 0xffffff });
    g.circle(x, y + 1, 0.75);
    g.fill({ color: 0xffffff });
  }
  
  // ============================================================
  // UTILITY DRAWING HELPERS
  // ============================================================
  
  /**
   * Draw a pixel-style rectangle with outline
   */
  protected drawPixelRect(
    g: Graphics,
    x: number,
    y: number,
    width: number,
    height: number,
    fillColor: number,
    outlineColor: number = SHARED_COLORS.outline
  ): void {
    // Outline
    g.rect(x - 1, y - 1, width + 2, height + 2);
    g.fill({ color: outlineColor });
    
    // Fill
    g.rect(x, y, width, height);
    g.fill({ color: fillColor });
  }
  
  /**
   * Draw pixel-style rounded rectangle
   */
  protected drawPixelRoundRect(
    g: Graphics,
    x: number,
    y: number,
    width: number,
    height: number,
    fillColor: number,
    radius: number = 2
  ): void {
    g.roundRect(x, y, width, height, radius);
    g.fill({ color: fillColor });
    g.stroke({ width: 1, color: SHARED_COLORS.outline });
  }
}
