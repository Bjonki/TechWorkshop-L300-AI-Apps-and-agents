/**
 * Fabricius Character Renderer
 * 
 * The Builder/Engineer archetype - a craftsman with artisan motifs.
 * Visual inspiration: JRPG blacksmith/engineer characters (Chrono Trigger, Final Fantasy)
 * 
 * Key visual elements:
 * - Green work clothes with leather apron
 * - Tool belt with implements
 * - Work gloves
 * - Warm brown hair (energetic style)
 * - Hammer or wrench prop
 * - Practical, sturdy stance
 */

import { type Graphics } from 'pixi.js';
import { PixelCharacterBase } from './PixelCharacterBase';
import { 
  CHARACTER_DIMENSIONS, 
  SHARED_COLORS, 
  FABRICIUS_PALETTE 
} from './CharacterConstants';
import type { 
  CharacterArchetype, 
  CharacterPalette,
  CharacterRenderContext,
} from './CharacterTypes';

// ============================================================
// FABRICIUS PALETTE
// ============================================================

const PALETTE: CharacterPalette = {
  primary: FABRICIUS_PALETTE.clothPrimary,
  light: FABRICIUS_PALETTE.clothLight,
  dark: FABRICIUS_PALETTE.clothDark,
  shadow: FABRICIUS_PALETTE.clothShadow,
  accent: FABRICIUS_PALETTE.leatherPrimary,
  accentDark: FABRICIUS_PALETTE.leatherDark,
  hairLight: FABRICIUS_PALETTE.hairLight,
  hairMid: FABRICIUS_PALETTE.hairMid,
  hairDark: FABRICIUS_PALETTE.hairDark,
  accessory: FABRICIUS_PALETTE.toolMetal,
};

// ============================================================
// FABRICIUS CHARACTER
// ============================================================

export class FabriciusCharacter extends PixelCharacterBase {
  readonly archetype: CharacterArchetype = 'builder';
  readonly characterId = 'fabricius';
  readonly displayName = 'Fabricius';
  readonly palette = PALETTE;
  
  // ============================================================
  // BODY RENDERING
  // ============================================================
  
  protected drawBody(ctx: CharacterRenderContext): void {
    const { graphics, frameWidth, frameHeight, variation } = ctx;
    const { bodyOffsetY, armState } = variation;
    
    const centerX = frameWidth / 2;
    const bodyTopY = frameHeight * CHARACTER_DIMENSIONS.bodyTopY + bodyOffsetY;
    const waistY = frameHeight * CHARACTER_DIMENSIONS.waistY + bodyOffsetY;
    const footY = frameHeight * CHARACTER_DIMENSIONS.footY + bodyOffsetY;
    
    // Draw main work clothes
    this.drawWorkClothes(graphics, centerX, bodyTopY, waistY, footY);
    
    // Draw leather apron over clothes
    this.drawApron(graphics, centerX, bodyTopY, waistY, footY);
    
    // Draw arms
    this.drawArms(graphics, centerX, bodyTopY, waistY, armState, bodyOffsetY);
    
    // Draw tool belt
    this.drawToolBelt(graphics, centerX, waistY);
  }
  
  /**
   * Draw work clothes (tunic and pants) - stockier builder build
   */
  private drawWorkClothes(
    g: Graphics,
    centerX: number,
    topY: number,
    waistY: number,
    footY: number
  ): void {
    const bodyWidth = 16; // Wider torso for stockier build
    const shoulderWidth = 18; // Broader shoulders
    
    // Upper body (work tunic) - stockier proportions
    // Broad shoulders
    g.roundRect(
      centerX - shoulderWidth / 2,
      topY - 1,
      shoulderWidth,
      7,
      2
    );
    g.fill({ color: this.palette.primary });
    g.stroke({ width: 1, color: SHARED_COLORS.outline });
    
    // Main torso (wider)
    g.roundRect(
      centerX - bodyWidth / 2,
      topY + 4,
      bodyWidth,
      waistY - topY - 2,
      2
    );
    g.fill({ color: this.palette.primary });
    g.stroke({ width: 1, color: SHARED_COLORS.outline });
    
    // Muscle/bulk shading for stocky appearance
    g.rect(centerX - bodyWidth / 2, topY + 4, 4, waistY - topY - 4);
    g.fill({ color: this.palette.dark, alpha: 0.3 });
    
    // Tunic highlight
    g.rect(centerX - 1, topY + 4, 4, 10);
    g.fill({ color: this.palette.light, alpha: 0.35 });
    
    // Reinforced collar (worker style)
    g.roundRect(centerX - 5, topY - 2, 10, 4, 1);
    g.fill({ color: this.palette.dark });
    g.stroke({ width: 0.5, color: SHARED_COLORS.outline });
    
    // Lower body (work pants) - sturdier legs
    const pantsWidth = 14; // Wider pants
    const legSpacing = 2;
    
    // Left leg (stockier)
    g.roundRect(
      centerX - pantsWidth / 2,
      waistY,
      pantsWidth / 2 - legSpacing / 2,
      footY - waistY,
      1
    );
    g.fill({ color: this.palette.dark });
    g.stroke({ width: 0.5, color: SHARED_COLORS.outline });
    
    // Right leg (stockier)
    g.roundRect(
      centerX + legSpacing / 2,
      waistY,
      pantsWidth / 2 - legSpacing / 2,
      footY - waistY,
      1
    );
    g.fill({ color: this.palette.dark });
    g.stroke({ width: 0.5, color: SHARED_COLORS.outline });
    
    // Heavy work boots (wider, more grounded)
    g.roundRect(centerX - pantsWidth / 2 - 1, footY - 6, 7, 6, 1);
    g.fill({ color: this.palette.accentDark });
    g.stroke({ width: 0.5, color: SHARED_COLORS.outline });
    
    g.roundRect(centerX + legSpacing / 2 - 1, footY - 6, 7, 6, 1);
    g.fill({ color: this.palette.accentDark });
    g.stroke({ width: 0.5, color: SHARED_COLORS.outline });
    
    // Boot details (metallic toe caps for safety boots)
    g.roundRect(centerX - pantsWidth / 2, footY - 4, 5, 3, 1);
    g.fill({ color: this.palette.accessory, alpha: 0.4 });
    
    g.roundRect(centerX + legSpacing / 2, footY - 4, 5, 3, 1);
    g.fill({ color: this.palette.accessory, alpha: 0.4 });
    
    // Boot laces hint
    g.rect(centerX - pantsWidth / 2 + 2, footY - 5, 2, 1);
    g.fill({ color: FABRICIUS_PALETTE.leatherLight, alpha: 0.6 });
    
    g.rect(centerX + legSpacing / 2 + 2, footY - 5, 2, 1);
    g.fill({ color: FABRICIUS_PALETTE.leatherLight, alpha: 0.6 });
  }
  
  /**
   * Draw leather work apron
   */
  private drawApron(
    g: Graphics,
    centerX: number,
    topY: number,
    waistY: number,
    footY: number
  ): void {
    const apronTop = topY + 8;
    const apronWidth = 10;
    const apronBottom = footY - 8;
    
    // Apron outline
    g.rect(
      centerX - apronWidth / 2 - 1,
      apronTop - 1,
      apronWidth + 2,
      apronBottom - apronTop + 2
    );
    g.fill({ color: SHARED_COLORS.outline });
    
    // Apron main
    g.rect(
      centerX - apronWidth / 2,
      apronTop,
      apronWidth,
      apronBottom - apronTop
    );
    g.fill({ color: FABRICIUS_PALETTE.apronPrimary });
    
    // Apron shading
    g.rect(
      centerX - apronWidth / 2,
      apronTop,
      3,
      apronBottom - apronTop
    );
    g.fill({ color: this.palette.accentDark, alpha: 0.4 });
    
    // Apron pocket
    g.rect(centerX - 3, apronTop + 10, 6, 5);
    g.fill({ color: FABRICIUS_PALETTE.leatherLight, alpha: 0.3 });
    g.stroke({ width: 0.5, color: this.palette.accentDark });
    
    // Apron straps (going to shoulders)
    g.moveTo(centerX - apronWidth / 2, apronTop);
    g.lineTo(centerX - 5, topY + 2);
    g.lineTo(centerX - 4, topY + 2);
    g.lineTo(centerX - apronWidth / 2 + 1, apronTop);
    g.closePath();
    g.fill({ color: this.palette.accent });
    
    g.moveTo(centerX + apronWidth / 2, apronTop);
    g.lineTo(centerX + 5, topY + 2);
    g.lineTo(centerX + 4, topY + 2);
    g.lineTo(centerX + apronWidth / 2 - 1, apronTop);
    g.closePath();
    g.fill({ color: this.palette.accent });
  }
  
  /**
   * Draw tool belt with implement silhouettes
   */
  private drawToolBelt(g: Graphics, centerX: number, waistY: number): void {
    const beltWidth = 16;
    
    // Belt
    g.rect(centerX - beltWidth / 2, waistY - 2, beltWidth, 4);
    g.fill({ color: this.palette.accent });
    g.stroke({ width: 0.5, color: this.palette.accentDark });
    
    // Belt buckle
    g.roundRect(centerX - 2, waistY - 2.5, 4, 5, 1);
    g.fill({ color: FABRICIUS_PALETTE.beltBuckle });
    g.stroke({ width: 0.5, color: SHARED_COLORS.goldDark });
    
    // Tool loop - left (wrench silhouette)
    g.rect(centerX - beltWidth / 2 + 1, waistY + 1, 3, 6);
    g.fill({ color: this.palette.accentDark });
    g.rect(centerX - beltWidth / 2 + 1.5, waistY + 2, 2, 4);
    g.fill({ color: this.palette.accessory }); // Tool metal
    
    // Tool loop - right (hammer silhouette)
    g.rect(centerX + beltWidth / 2 - 4, waistY + 1, 3, 6);
    g.fill({ color: this.palette.accentDark });
    g.rect(centerX + beltWidth / 2 - 3.5, waistY + 2, 2, 5);
    g.fill({ color: FABRICIUS_PALETTE.toolHandle }); // Wood handle
  }
  
  /**
   * Draw arms with work gloves
   */
  private drawArms(
    g: Graphics,
    centerX: number,
    bodyTop: number,
    waistY: number,
    armState: CharacterRenderContext['variation']['armState'],
    offsetY: number
  ): void {
    const armWidth = 5;
    const armLength = 10;
    
    switch (armState) {
      case 'working':
        // Both arms actively working
        this.drawWorkingArm(g, centerX - 10, bodyTop + 6 + offsetY, armWidth, armLength, true);
        this.drawWorkingArm(g, centerX + 5, bodyTop + 8 + offsetY, armWidth, armLength, false);
        break;
        
      case 'gesture':
        // Showing/explaining
        this.drawGesturingArm(g, centerX + 8, bodyTop + 5 + offsetY, armWidth, armLength);
        this.drawRestingArm(g, centerX - 10, bodyTop + 6 + offsetY, armWidth, armLength);
        break;
        
      case 'raised':
        // Holding something up
        this.drawRaisedArm(g, centerX + 9, bodyTop + 2 + offsetY, armWidth, armLength);
        this.drawRestingArm(g, centerX - 10, bodyTop + 6 + offsetY, armWidth, armLength);
        break;
        
      case 'crossed':
        // Confident stance
        this.drawCrossedArms(g, centerX, bodyTop + 12 + offsetY, armWidth);
        break;
        
      case 'down':
      default:
        // Ready stance
        this.drawRestingArm(g, centerX - 10, bodyTop + 6 + offsetY, armWidth, armLength);
        this.drawRestingArm(g, centerX + 5, bodyTop + 6 + offsetY, armWidth, armLength);
        break;
    }
  }
  
  private drawWorkingArm(g: Graphics, x: number, y: number, w: number, h: number, isLeft: boolean): void {
    // Arm bent at work
    g.roundRect(x, y, w, h * 0.7, 2);
    g.fill({ color: this.palette.primary });
    g.stroke({ width: 0.5, color: SHARED_COLORS.outline });
    
    // Work glove
    const gloveX = isLeft ? x - 1 : x + w - 2;
    g.roundRect(gloveX, y + h * 0.5, w + 1, 5, 2);
    g.fill({ color: this.palette.accent });
    g.stroke({ width: 0.5, color: this.palette.accentDark });
  }
  
  private drawGesturingArm(g: Graphics, x: number, y: number, w: number, h: number): void {
    // Arm extended outward
    g.roundRect(x - w / 2, y, w, h * 0.6, 2);
    g.fill({ color: this.palette.primary });
    g.stroke({ width: 0.5, color: SHARED_COLORS.outline });
    
    // Work glove - open hand
    g.roundRect(x, y - 2, w + 2, 5, 2);
    g.fill({ color: this.palette.accent });
    
    // Fingers hint
    for (let i = 0; i < 3; i++) {
      g.rect(x + 2 + i * 1.5, y - 3, 1, 2);
      g.fill({ color: this.palette.accent });
    }
  }
  
  private drawRaisedArm(g: Graphics, x: number, y: number, w: number, h: number): void {
    // Arm raised up
    g.roundRect(x - w / 2, y - h * 0.3, w, h * 0.5, 2);
    g.fill({ color: this.palette.primary });
    g.stroke({ width: 0.5, color: SHARED_COLORS.outline });
    
    // Gloved hand holding something
    g.roundRect(x - w / 2 - 1, y - h * 0.4, w + 2, 5, 2);
    g.fill({ color: this.palette.accent });
  }
  
  private drawRestingArm(g: Graphics, x: number, y: number, w: number, h: number): void {
    // Arm at side
    g.roundRect(x, y, w, h, 2);
    g.fill({ color: this.palette.primary });
    g.stroke({ width: 0.5, color: SHARED_COLORS.outline });
    
    // Sleeve cuff
    g.rect(x, y + h - 2, w, 2);
    g.fill({ color: this.palette.dark });
    
    // Work glove at bottom
    g.roundRect(x - 0.5, y + h, w + 1, 4, 2);
    g.fill({ color: this.palette.accent });
  }
  
  private drawCrossedArms(g: Graphics, centerX: number, y: number, armWidth: number): void {
    // Crossed forearms
    g.roundRect(centerX - armWidth - 2, y, armWidth * 2 + 4, armWidth + 3, 2);
    g.fill({ color: this.palette.primary });
    g.stroke({ width: 0.5, color: SHARED_COLORS.outline });
    
    // Work gloves visible
    g.roundRect(centerX - 6, y + 1, 4, 4, 1);
    g.fill({ color: this.palette.accent });
    
    g.roundRect(centerX + 2, y + 1, 4, 4, 1);
    g.fill({ color: this.palette.accent });
  }
  
  // ============================================================
  // HEAD DETAILS
  // ============================================================
  
  protected drawHeadDetails(ctx: CharacterRenderContext): void {
    const { graphics, frameWidth, frameHeight, variation } = ctx;
    const { bodyOffsetY } = variation;
    
    const centerX = frameWidth / 2;
    const headY = frameHeight * CHARACTER_DIMENSIONS.headY + bodyOffsetY;
    const headRadius = frameWidth * CHARACTER_DIMENSIONS.headWidth / 2;
    
    // Draw energetic, spiky hair
    this.drawHair(graphics, centerX, headY, headRadius);
    
    // Draw work goggles on forehead
    this.drawGoggles(graphics, centerX, headY, headRadius);
  }
  
  private drawHair(g: Graphics, centerX: number, headY: number, headRadius: number): void {
    const hairTop = headY - headRadius - 2;
    
    // Base hair volume
    g.ellipse(centerX, headY - headRadius * 0.5, headRadius + 2, 6);
    g.fill({ color: this.palette.hairMid });
    
    // Spiky hair tufts (energetic style)
    // Center spike
    g.moveTo(centerX - 3, hairTop + 4);
    g.lineTo(centerX, hairTop - 3);
    g.lineTo(centerX + 3, hairTop + 4);
    g.closePath();
    g.fill({ color: this.palette.hairMid });
    
    // Left spikes
    g.moveTo(centerX - 6, hairTop + 5);
    g.lineTo(centerX - 5, hairTop);
    g.lineTo(centerX - 2, hairTop + 5);
    g.closePath();
    g.fill({ color: this.palette.hairDark });
    
    g.moveTo(centerX - 9, hairTop + 7);
    g.lineTo(centerX - 7, hairTop + 2);
    g.lineTo(centerX - 5, hairTop + 7);
    g.closePath();
    g.fill({ color: this.palette.hairDark });
    
    // Right spikes
    g.moveTo(centerX + 2, hairTop + 5);
    g.lineTo(centerX + 5, hairTop);
    g.lineTo(centerX + 6, hairTop + 5);
    g.closePath();
    g.fill({ color: this.palette.hairLight });
    
    g.moveTo(centerX + 5, hairTop + 7);
    g.lineTo(centerX + 7, hairTop + 2);
    g.lineTo(centerX + 9, hairTop + 7);
    g.closePath();
    g.fill({ color: this.palette.hairMid });
    
    // Hair outline
    g.moveTo(centerX - 10, headY - headRadius * 0.3);
    g.lineTo(centerX - 7, hairTop + 2);
    g.lineTo(centerX - 5, hairTop);
    g.lineTo(centerX, hairTop - 3);
    g.lineTo(centerX + 5, hairTop);
    g.lineTo(centerX + 7, hairTop + 2);
    g.lineTo(centerX + 10, headY - headRadius * 0.3);
    g.stroke({ width: 1, color: SHARED_COLORS.outline });
    
    // Side hair
    g.ellipse(centerX - headRadius - 1, headY, 3, 5);
    g.fill({ color: this.palette.hairDark });
    
    g.ellipse(centerX + headRadius + 1, headY, 3, 5);
    g.fill({ color: this.palette.hairMid });
  }
  
  private drawGoggles(g: Graphics, centerX: number, headY: number, headRadius: number): void {
    const goggleY = headY - headRadius * 0.6;
    const goggleWidth = 6;
    const goggleHeight = 4;
    const spacing = 2;
    
    // Goggle strap (behind head)
    g.rect(centerX - headRadius - 1, goggleY, headRadius * 2 + 2, 2);
    g.fill({ color: this.palette.accentDark });
    
    // Left lens frame
    g.roundRect(
      centerX - spacing / 2 - goggleWidth,
      goggleY - goggleHeight / 2,
      goggleWidth,
      goggleHeight,
      1
    );
    g.fill({ color: this.palette.accent });
    g.stroke({ width: 0.5, color: this.palette.accentDark });
    
    // Left lens
    g.roundRect(
      centerX - spacing / 2 - goggleWidth + 1,
      goggleY - goggleHeight / 2 + 1,
      goggleWidth - 2,
      goggleHeight - 2,
      1
    );
    g.fill({ color: 0x87ceeb, alpha: 0.6 }); // Light blue lens tint
    
    // Left lens reflection
    g.rect(
      centerX - spacing / 2 - goggleWidth + 1.5,
      goggleY - goggleHeight / 2 + 1,
      1,
      2
    );
    g.fill({ color: 0xffffff, alpha: 0.5 });
    
    // Right lens frame
    g.roundRect(
      centerX + spacing / 2,
      goggleY - goggleHeight / 2,
      goggleWidth,
      goggleHeight,
      1
    );
    g.fill({ color: this.palette.accent });
    g.stroke({ width: 0.5, color: this.palette.accentDark });
    
    // Right lens
    g.roundRect(
      centerX + spacing / 2 + 1,
      goggleY - goggleHeight / 2 + 1,
      goggleWidth - 2,
      goggleHeight - 2,
      1
    );
    g.fill({ color: 0x87ceeb, alpha: 0.6 });
    
    // Right lens reflection
    g.rect(
      centerX + spacing / 2 + 1.5,
      goggleY - goggleHeight / 2 + 1,
      1,
      2
    );
    g.fill({ color: 0xffffff, alpha: 0.5 });
    
    // Bridge between lenses
    g.rect(centerX - spacing / 2, goggleY - 1, spacing, 2);
    g.fill({ color: this.palette.accessory });
  }
  
  // ============================================================
  // ACCESSORIES
  // ============================================================
  
  protected drawAccessories(ctx: CharacterRenderContext): void {
    const { graphics, frameWidth, frameHeight, variation, animState, frameIndex } = ctx;
    const { bodyOffsetY, armState } = variation;
    
    // Draw signature hammer (always visible for silhouette - key builder identity)
    this.drawSignatureHammer(graphics, frameWidth, frameHeight, bodyOffsetY);
    
    // Draw forge sparks (always visible for energy/industrious mood)
    this.drawForgeSparks(graphics, frameWidth, frameHeight, bodyOffsetY, frameIndex);
    
    // Draw held tool when working or active
    if (animState === 'working' || armState === 'raised') {
      this.drawHeldTool(graphics, frameWidth, frameHeight, bodyOffsetY, animState);
    }
  }
  
  /**
   * Draw signature large hammer for distinctive silhouette
   */
  private drawSignatureHammer(g: Graphics, frameWidth: number, frameHeight: number, offsetY: number): void {
    const hammerX = frameWidth * 0.22;
    const hammerTop = frameHeight * 0.12 + offsetY;
    const handleLength = 28;
    
    // Handle outline
    g.roundRect(hammerX - 2, hammerTop + 6, 4, handleLength, 1);
    g.fill({ color: SHARED_COLORS.outline });
    
    // Handle (wood grain)
    g.roundRect(hammerX - 1.5, hammerTop + 6, 3, handleLength - 1, 1);
    g.fill({ color: FABRICIUS_PALETTE.toolHandle });
    
    // Handle highlight
    g.rect(hammerX - 0.5, hammerTop + 8, 1, handleLength - 4);
    g.fill({ color: 0xC19A6B, alpha: 0.5 });
    
    // Handle grip wrapping
    for (let i = 0; i < 4; i++) {
      g.rect(hammerX - 1.5, hammerTop + 20 + i * 4, 3, 1.5);
      g.fill({ color: this.palette.accent });
    }
    
    // Hammer head outline
    g.roundRect(hammerX - 6, hammerTop, 12, 7, 1);
    g.fill({ color: SHARED_COLORS.outline });
    
    // Hammer head (iron/bronze)
    g.roundRect(hammerX - 5, hammerTop + 1, 10, 5, 1);
    g.fill({ color: this.palette.accessory });
    
    // Hammer face (polished striking surface)
    g.roundRect(hammerX + 2, hammerTop + 1, 3, 5, 0.5);
    g.fill({ color: SHARED_COLORS.silverBright });
    
    // Hammer head highlight
    g.rect(hammerX - 4, hammerTop + 1.5, 6, 1.5);
    g.fill({ color: SHARED_COLORS.silverBright, alpha: 0.4 });
    
    // Decorative rivets
    g.circle(hammerX - 3, hammerTop + 3.5, 0.8);
    g.fill({ color: FABRICIUS_PALETTE.beltBuckle });
    
    g.circle(hammerX + 0.5, hammerTop + 3.5, 0.8);
    g.fill({ color: FABRICIUS_PALETTE.beltBuckle });
  }
  
  /**
   * Draw animated forge sparks for energy and industrious mood
   */
  private drawForgeSparks(
    g: Graphics,
    frameWidth: number,
    frameHeight: number,
    offsetY: number,
    frameIndex: number
  ): void {
    const centerX = frameWidth / 2;
    const sparkOriginY = frameHeight * 0.5 + offsetY;
    
    // Animate spark positions
    const phase = frameIndex % 8;
    
    // Multiple sparks at different phases
    const sparks = [
      { dx: 8, dy: -6, life: (phase + 0) % 8, color: 0xFFA500 }, // Orange
      { dx: -6, dy: -8, life: (phase + 2) % 8, color: 0xFFD700 }, // Gold
      { dx: 10, dy: -10, life: (phase + 4) % 8, color: 0xFF6347 }, // Tomato
      { dx: -8, dy: -5, life: (phase + 6) % 8, color: 0xFFFF00 }, // Yellow
      { dx: 5, dy: -12, life: (phase + 1) % 8, color: 0xFFA500 },
      { dx: -10, dy: -9, life: (phase + 3) % 8, color: 0xFFD700 },
    ];
    
    for (const spark of sparks) {
      // Spark fades as life increases (0 = bright, 7 = faded)
      const alpha = Math.max(0, 1 - spark.life / 6);
      const size = Math.max(0.3, 1.5 - spark.life * 0.15);
      
      // Spark rises and spreads
      const yOffset = spark.life * 1.5;
      const xSpread = spark.dx * (1 + spark.life * 0.1);
      
      if (alpha > 0.1) {
        // Spark glow
        g.circle(centerX + xSpread, sparkOriginY - yOffset + spark.dy, size + 1);
        g.fill({ color: spark.color, alpha: alpha * 0.3 });
        
        // Spark core
        g.circle(centerX + xSpread, sparkOriginY - yOffset + spark.dy, size);
        g.fill({ color: spark.color, alpha: alpha });
        
        // Bright center
        if (spark.life < 3) {
          g.circle(centerX + xSpread, sparkOriginY - yOffset + spark.dy, size * 0.4);
          g.fill({ color: 0xffffff, alpha: alpha * 0.9 });
        }
      }
    }
  }
  
  private drawHeldTool(
    g: Graphics, 
    frameWidth: number, 
    frameHeight: number, 
    offsetY: number,
    animState: CharacterRenderContext['animState']
  ): void {
    if (animState === 'working') {
      // Wrench being used
      this.drawWrench(g, frameWidth * 0.8, frameHeight * 0.35 + offsetY);
    } else {
      // Hammer raised
      this.drawHammer(g, frameWidth * 0.78, frameHeight * 0.15 + offsetY);
    }
  }
  
  private drawWrench(g: Graphics, x: number, y: number): void {
    const wrenchLength = 12;
    
    // Handle
    g.roundRect(x - 1, y, 2, wrenchLength, 1);
    g.fill({ color: this.palette.accessory });
    g.stroke({ width: 0.5, color: SHARED_COLORS.silverDark });
    
    // Wrench head (top)
    g.roundRect(x - 3, y - 3, 6, 4, 1);
    g.fill({ color: this.palette.accessory });
    
    // Wrench jaw opening
    g.rect(x - 1, y - 3, 2, 2);
    g.fill({ color: SHARED_COLORS.shadowMid });
  }
  
  private drawHammer(g: Graphics, x: number, y: number): void {
    // Handle
    g.roundRect(x - 1, y + 4, 2, 10, 1);
    g.fill({ color: FABRICIUS_PALETTE.toolHandle });
    g.stroke({ width: 0.5, color: this.palette.accentDark });
    
    // Hammer head
    g.roundRect(x - 4, y, 8, 5, 1);
    g.fill({ color: this.palette.accessory });
    g.stroke({ width: 0.5, color: SHARED_COLORS.silverDark });
    
    // Hammer face highlight
    g.rect(x + 2, y + 1, 2, 3);
    g.fill({ color: SHARED_COLORS.silverBright, alpha: 0.5 });
  }
}
