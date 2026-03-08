/**
 * Strategus Character Renderer
 * 
 * The Planner/Strategist archetype - a robed scholar with wisdom motifs.
 * Visual inspiration: JRPG mage/sage characters (Final Fantasy, Chrono Trigger)
 * 
 * Key visual elements:
 * - Flowing blue robes with gold trim
 * - Scholar's hood/cowl
 * - Wise silver hair
 * - Optional monocle or spectacles
 * - Scroll or tome prop
 */

import { type Graphics } from 'pixi.js';
import { PixelCharacterBase } from './PixelCharacterBase';
import { 
  CHARACTER_DIMENSIONS, 
  SHARED_COLORS, 
  STRATEGUS_PALETTE 
} from './CharacterConstants';
import type { 
  CharacterArchetype, 
  CharacterPalette,
  CharacterRenderContext,
} from './CharacterTypes';

// ============================================================
// STRATEGUS PALETTE
// ============================================================

const PALETTE: CharacterPalette = {
  primary: STRATEGUS_PALETTE.robePrimary,
  light: STRATEGUS_PALETTE.robeLight,
  dark: STRATEGUS_PALETTE.robeDark,
  shadow: STRATEGUS_PALETTE.robeShadow,
  accent: STRATEGUS_PALETTE.trimGold,
  accentDark: STRATEGUS_PALETTE.trimDark,
  hairLight: STRATEGUS_PALETTE.hairLight,
  hairMid: STRATEGUS_PALETTE.hairMid,
  hairDark: STRATEGUS_PALETTE.hairDark,
  accessory: STRATEGUS_PALETTE.accessoryGlow,
};

// ============================================================
// STRATEGUS CHARACTER
// ============================================================

export class StrategusCharacter extends PixelCharacterBase {
  readonly archetype: CharacterArchetype = 'strategist';
  readonly characterId = 'strategus';
  readonly displayName = 'Strategus';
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
    
    // Robe dimensions
    const shoulderWidth = frameWidth * CHARACTER_DIMENSIONS.shoulderWidth;
    const robeBottomWidth = frameWidth * 0.7;
    
    // Draw flowing robe (trapezoid shape)
    this.drawRobe(graphics, centerX, bodyTopY, waistY, footY, shoulderWidth, robeBottomWidth);
    
    // Draw arms based on state
    this.drawArms(graphics, centerX, bodyTopY, waistY, armState, bodyOffsetY);
    
    // Draw robe details (gold trim)
    this.drawRobeDetails(graphics, centerX, bodyTopY, waistY, footY, robeBottomWidth);
  }
  
  /**
   * Draw the main robe body
   */
  private drawRobe(
    g: Graphics,
    centerX: number,
    topY: number,
    waistY: number,
    footY: number,
    topWidth: number,
    bottomWidth: number
  ): void {
    // Robe outline (slightly larger)
    g.moveTo(centerX - topWidth / 2 - 1, topY);
    g.lineTo(centerX - bottomWidth / 2 - 1, footY);
    g.lineTo(centerX + bottomWidth / 2 + 1, footY);
    g.lineTo(centerX + topWidth / 2 + 1, topY);
    g.closePath();
    g.fill({ color: SHARED_COLORS.outline });
    
    // Main robe body
    g.moveTo(centerX - topWidth / 2, topY);
    g.lineTo(centerX - bottomWidth / 2, footY);
    g.lineTo(centerX + bottomWidth / 2, footY);
    g.lineTo(centerX + topWidth / 2, topY);
    g.closePath();
    g.fill({ color: this.palette.primary });
    
    // Robe shadow (left side)
    g.moveTo(centerX - topWidth / 2, topY);
    g.lineTo(centerX - bottomWidth / 2, footY);
    g.lineTo(centerX - bottomWidth / 4, footY);
    g.lineTo(centerX - topWidth / 4, topY);
    g.closePath();
    g.fill({ color: this.palette.dark, alpha: 0.5 });
    
    // Robe highlight (right side)
    g.moveTo(centerX + topWidth / 4, topY + 4);
    g.lineTo(centerX + bottomWidth / 4 - 2, footY - 4);
    g.lineTo(centerX + bottomWidth / 3, footY - 4);
    g.lineTo(centerX + topWidth / 3, topY + 4);
    g.closePath();
    g.fill({ color: this.palette.light, alpha: 0.4 });
    
    // Center fold line
    g.moveTo(centerX, topY + 4);
    g.lineTo(centerX, footY - 2);
    g.stroke({ width: 1, color: this.palette.shadow, alpha: 0.5 });
  }
  
  /**
   * Draw arms with sleeves
   */
  private drawArms(
    g: Graphics,
    centerX: number,
    bodyTop: number,
    waistY: number,
    armState: CharacterRenderContext['variation']['armState'],
    offsetY: number
  ): void {
    const armWidth = 6;
    const armLength = 10;
    
    switch (armState) {
      case 'crossed':
        // Arms crossed over chest
        this.drawCrossedArms(g, centerX, bodyTop + 8 + offsetY, armWidth);
        break;
        
      case 'gesture':
        // Right arm raised in gesture
        this.drawGesturingArm(g, centerX + 6, bodyTop + 6 + offsetY, armWidth, armLength);
        this.drawDownArm(g, centerX - 8, bodyTop + 8 + offsetY, armWidth, armLength, true);
        break;
        
      case 'raised':
        // One arm raised
        this.drawRaisedArm(g, centerX + 8, bodyTop + 2 + offsetY, armWidth, armLength);
        this.drawDownArm(g, centerX - 8, bodyTop + 8 + offsetY, armWidth, armLength, true);
        break;
        
      case 'down':
      default:
        // Arms at sides (hidden under robe mostly)
        // Just draw sleeve hints at sides
        this.drawSleeveHint(g, centerX - 9, bodyTop + 10 + offsetY, armWidth);
        this.drawSleeveHint(g, centerX + 9 - armWidth, bodyTop + 10 + offsetY, armWidth);
        break;
    }
  }
  
  private drawCrossedArms(g: Graphics, centerX: number, y: number, armWidth: number): void {
    // Crossed sleeves
    g.roundRect(centerX - armWidth - 2, y - 2, armWidth * 2 + 4, armWidth + 2, 2);
    g.fill({ color: this.palette.dark });
    
    // Hands visible
    g.circle(centerX - 4, y + 1, 2.5);
    g.circle(centerX + 4, y + 1, 2.5);
    g.fill({ color: SHARED_COLORS.skinMid });
  }
  
  private drawGesturingArm(g: Graphics, x: number, y: number, w: number, h: number): void {
    // Sleeve
    g.roundRect(x - w / 2, y, w, h * 0.7, 2);
    g.fill({ color: this.palette.primary });
    g.stroke({ width: 1, color: SHARED_COLORS.outline });
    
    // Hand raised
    g.circle(x, y - 2, 3);
    g.fill({ color: SHARED_COLORS.skinMid });
    g.stroke({ width: 0.5, color: SHARED_COLORS.skinDark });
  }
  
  private drawRaisedArm(g: Graphics, x: number, y: number, w: number, h: number): void {
    // Sleeve going up
    g.roundRect(x - w / 2, y - h * 0.3, w, h * 0.5, 2);
    g.fill({ color: this.palette.primary });
    g.stroke({ width: 1, color: SHARED_COLORS.outline });
    
    // Hand at top
    g.circle(x, y - h * 0.3 - 2, 3);
    g.fill({ color: SHARED_COLORS.skinMid });
  }
  
  private drawDownArm(g: Graphics, x: number, y: number, w: number, h: number, isLeft: boolean): void {
    // Sleeve down
    g.roundRect(x, y, w, h, 2);
    g.fill({ color: this.palette.dark });
    
    // Hand at bottom
    g.circle(x + w / 2, y + h, 2.5);
    g.fill({ color: SHARED_COLORS.skinMid });
  }
  
  private drawSleeveHint(g: Graphics, x: number, y: number, w: number): void {
    // Just a slight sleeve indication
    g.roundRect(x, y, w, 6, 2);
    g.fill({ color: this.palette.dark, alpha: 0.7 });
  }
  
  /**
   * Draw gold trim and details
   */
  private drawRobeDetails(
    g: Graphics,
    centerX: number,
    topY: number,
    waistY: number,
    footY: number,
    bottomWidth: number
  ): void {
    // Gold trim down the center
    g.rect(centerX - 1, topY + 2, 2, footY - topY - 4);
    g.fill({ color: this.palette.accent });
    
    // Gold trim at collar
    g.arc(centerX, topY, 6, Math.PI, Math.PI * 2);
    g.fill({ color: this.palette.accent });
    
    // Hem decoration
    g.rect(centerX - bottomWidth / 2 + 2, footY - 3, bottomWidth - 4, 2);
    g.fill({ color: this.palette.accent, alpha: 0.7 });
    
    // Belt/sash at waist
    g.rect(centerX - 8, waistY - 2, 16, 3);
    g.fill({ color: this.palette.accentDark });
    g.rect(centerX - 7, waistY - 1, 14, 1);
    g.fill({ color: this.palette.accent, alpha: 0.8 });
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
    
    // Draw scholar's hood/cowl
    this.drawHood(graphics, centerX, headY, headRadius);
    
    // Draw silver hair visible under hood
    this.drawHair(graphics, centerX, headY, headRadius);
    
    // Draw monocle/spectacles
    this.drawMonocle(graphics, centerX, headY, headRadius);
  }
  
  private drawHood(g: Graphics, centerX: number, headY: number, headRadius: number): void {
    // Hood outline
    g.arc(centerX, headY - headRadius * 0.2, headRadius + 3, Math.PI, Math.PI * 2);
    g.fill({ color: SHARED_COLORS.outline });
    
    // Hood main
    g.arc(centerX, headY - headRadius * 0.2, headRadius + 2, Math.PI, Math.PI * 2);
    g.fill({ color: this.palette.dark });
    
    // Hood inner shadow
    g.arc(centerX, headY - headRadius * 0.1, headRadius + 1, Math.PI * 1.1, Math.PI * 1.9);
    g.fill({ color: this.palette.shadow, alpha: 0.5 });
    
    // Hood point at top
    g.moveTo(centerX - 3, headY - headRadius - 2);
    g.lineTo(centerX, headY - headRadius - 6);
    g.lineTo(centerX + 3, headY - headRadius - 2);
    g.closePath();
    g.fill({ color: this.palette.dark });
  }
  
  private drawHair(g: Graphics, centerX: number, headY: number, headRadius: number): void {
    // Silver hair visible at sides
    const hairY = headY - headRadius * 0.3;
    
    // Left hair tuft
    g.ellipse(centerX - headRadius * 0.6, hairY + 2, 3, 4);
    g.fill({ color: this.palette.hairMid });
    
    // Right hair tuft
    g.ellipse(centerX + headRadius * 0.6, hairY + 2, 3, 4);
    g.fill({ color: this.palette.hairMid });
    
    // Hair highlight
    g.ellipse(centerX + headRadius * 0.5, hairY + 1, 2, 2);
    g.fill({ color: this.palette.hairLight, alpha: 0.7 });
  }
  
  private drawMonocle(g: Graphics, centerX: number, headY: number, headRadius: number): void {
    const monocleX = centerX + headRadius * 0.35;
    const monocleY = headY - headRadius * 0.1;
    
    // Monocle frame
    g.circle(monocleX, monocleY, 3.5);
    g.stroke({ width: 1, color: SHARED_COLORS.goldMid });
    
    // Lens highlight
    g.arc(monocleX - 1, monocleY - 1, 2, Math.PI * 1.2, Math.PI * 1.8);
    g.stroke({ width: 0.5, color: 0xffffff, alpha: 0.6 });
    
    // Chain hint going down
    g.moveTo(monocleX + 2, monocleY + 2);
    g.lineTo(monocleX + 4, monocleY + 6);
    g.stroke({ width: 0.5, color: SHARED_COLORS.goldDark, alpha: 0.7 });
  }
  
  // ============================================================
  // ACCESSORIES
  // ============================================================
  
  protected drawAccessories(ctx: CharacterRenderContext): void {
    const { graphics, frameWidth, frameHeight, variation, animState } = ctx;
    const { bodyOffsetY } = variation;
    
    // Draw held scroll/tome when thinking or idle
    if (animState === 'thinking' || animState === 'idle') {
      this.drawScroll(graphics, frameWidth, frameHeight, bodyOffsetY);
    }
  }
  
  private drawScroll(g: Graphics, frameWidth: number, frameHeight: number, offsetY: number): void {
    const scrollX = frameWidth * 0.18;
    const scrollY = frameHeight * 0.55 + offsetY;
    const scrollWidth = 8;
    const scrollHeight = 6;
    
    // Scroll body
    g.roundRect(scrollX - scrollWidth / 2, scrollY, scrollWidth, scrollHeight, 1);
    g.fill({ color: 0xf5f0e1 }); // Parchment color
    g.stroke({ width: 0.5, color: 0xc9b896 });
    
    // Scroll ends (rolled parts)
    g.ellipse(scrollX - scrollWidth / 2 - 1, scrollY + scrollHeight / 2, 1.5, scrollHeight / 2);
    g.fill({ color: 0xe8e0d0 });
    
    g.ellipse(scrollX + scrollWidth / 2 + 1, scrollY + scrollHeight / 2, 1.5, scrollHeight / 2);
    g.fill({ color: 0xe8e0d0 });
    
    // Writing hints on scroll
    for (let i = 0; i < 3; i++) {
      g.rect(scrollX - 2, scrollY + 1.5 + i * 1.5, 4, 0.5);
      g.fill({ color: 0x2d3436, alpha: 0.3 });
    }
  }
}
