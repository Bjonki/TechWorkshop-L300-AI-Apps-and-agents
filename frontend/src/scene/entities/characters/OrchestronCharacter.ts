/**
 * Orchestron Character Renderer
 * 
 * The Coordinator/Council Lead archetype - a regal leader with authority motifs.
 * Visual inspiration: JRPG royal/commander characters (Final Fantasy, Fire Emblem)
 * 
 * Key visual elements:
 * - Purple regal robes with silver trim
 * - Royal cape/mantle
 * - Golden circlet/crown
 * - Command staff or scepter prop
 * - Authoritative stance
 */

import { type Graphics } from 'pixi.js';
import { PixelCharacterBase } from './PixelCharacterBase';
import { 
  CHARACTER_DIMENSIONS, 
  SHARED_COLORS, 
  ORCHESTRON_PALETTE 
} from './CharacterConstants';
import type { 
  CharacterArchetype, 
  CharacterPalette,
  CharacterRenderContext,
} from './CharacterTypes';

// ============================================================
// ORCHESTRON PALETTE
// ============================================================

const PALETTE: CharacterPalette = {
  primary: ORCHESTRON_PALETTE.regalPrimary,
  light: ORCHESTRON_PALETTE.regalLight,
  dark: ORCHESTRON_PALETTE.regalDark,
  shadow: ORCHESTRON_PALETTE.regalShadow,
  accent: ORCHESTRON_PALETTE.trimSilver,
  accentDark: ORCHESTRON_PALETTE.crownGold,
  hairLight: ORCHESTRON_PALETTE.hairLight,
  hairMid: ORCHESTRON_PALETTE.hairMid,
  hairDark: ORCHESTRON_PALETTE.hairDark,
  accessory: ORCHESTRON_PALETTE.crownGem,
};

// ============================================================
// ORCHESTRON CHARACTER
// ============================================================

export class OrchestronCharacter extends PixelCharacterBase {
  readonly archetype: CharacterArchetype = 'coordinator';
  readonly characterId = 'orchestron';
  readonly displayName = 'Orchestron';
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
    
    // Draw cape first (behind everything)
    this.drawCape(graphics, centerX, bodyTopY, waistY, footY);
    
    // Draw main regal attire
    this.drawRegalAttire(graphics, centerX, bodyTopY, waistY, footY);
    
    // Draw arms
    this.drawArms(graphics, centerX, bodyTopY, waistY, armState, bodyOffsetY);
    
    // Draw pauldrons/shoulder pieces
    this.drawPauldrons(graphics, centerX, bodyTopY);
  }
  
  /**
   * Draw flowing royal cape
   */
  private drawCape(
    g: Graphics,
    centerX: number,
    topY: number,
    waistY: number,
    footY: number
  ): void {
    const capeTopWidth = 20;
    const capeBottomWidth = 24;
    
    // Cape outline
    g.moveTo(centerX - capeTopWidth / 2 - 1, topY - 2);
    g.lineTo(centerX - capeBottomWidth / 2 - 1, footY + 2);
    g.lineTo(centerX + capeBottomWidth / 2 + 1, footY + 2);
    g.lineTo(centerX + capeTopWidth / 2 + 1, topY - 2);
    g.closePath();
    g.fill({ color: SHARED_COLORS.outline });
    
    // Cape main body
    g.moveTo(centerX - capeTopWidth / 2, topY - 2);
    g.lineTo(centerX - capeBottomWidth / 2, footY + 2);
    g.lineTo(centerX + capeBottomWidth / 2, footY + 2);
    g.lineTo(centerX + capeTopWidth / 2, topY - 2);
    g.closePath();
    g.fill({ color: ORCHESTRON_PALETTE.capePrimary });
    
    // Cape shadow (center fold)
    g.moveTo(centerX - 2, topY);
    g.lineTo(centerX - 3, footY);
    g.lineTo(centerX + 3, footY);
    g.lineTo(centerX + 2, topY);
    g.closePath();
    g.fill({ color: this.palette.shadow, alpha: 0.4 });
    
    // Cape highlight (right)
    g.moveTo(centerX + capeTopWidth / 4, topY + 4);
    g.lineTo(centerX + capeBottomWidth / 4, footY - 2);
    g.lineTo(centerX + capeBottomWidth / 3, footY - 2);
    g.lineTo(centerX + capeTopWidth / 3, topY + 4);
    g.closePath();
    g.fill({ color: ORCHESTRON_PALETTE.capeLight, alpha: 0.3 });
    
    // Cape inner lining visible at bottom corners
    g.rect(centerX - capeBottomWidth / 2 + 1, footY - 3, 4, 3);
    g.fill({ color: ORCHESTRON_PALETTE.capeLining, alpha: 0.8 });
    g.rect(centerX + capeBottomWidth / 2 - 5, footY - 3, 4, 3);
    g.fill({ color: ORCHESTRON_PALETTE.capeLining, alpha: 0.8 });
  }
  
  /**
   * Draw main regal attire
   */
  private drawRegalAttire(
    g: Graphics,
    centerX: number,
    topY: number,
    waistY: number,
    footY: number
  ): void {
    const bodyWidth = 14;
    const robeBottomWidth = 16;
    
    // Upper body (tunic)
    g.roundRect(
      centerX - bodyWidth / 2,
      topY,
      bodyWidth,
      waistY - topY,
      2
    );
    g.fill({ color: this.palette.primary });
    g.stroke({ width: 1, color: SHARED_COLORS.outline });
    
    // Chest highlight
    g.roundRect(
      centerX - bodyWidth / 4,
      topY + 2,
      bodyWidth / 2,
      8,
      1
    );
    g.fill({ color: this.palette.light, alpha: 0.4 });
    
    // Lower robes
    g.moveTo(centerX - bodyWidth / 2, waistY);
    g.lineTo(centerX - robeBottomWidth / 2, footY);
    g.lineTo(centerX + robeBottomWidth / 2, footY);
    g.lineTo(centerX + bodyWidth / 2, waistY);
    g.closePath();
    g.fill({ color: this.palette.dark });
    g.stroke({ width: 1, color: SHARED_COLORS.outline });
    
    // Royal sash/belt
    g.rect(centerX - bodyWidth / 2 - 1, waistY - 3, bodyWidth + 2, 4);
    g.fill({ color: this.palette.accentDark });
    g.rect(centerX - bodyWidth / 2, waistY - 2, bodyWidth, 2);
    g.fill({ color: SHARED_COLORS.goldBright, alpha: 0.8 });
    
    // Belt buckle (ornamental)
    g.roundRect(centerX - 3, waistY - 4, 6, 5, 1);
    g.fill({ color: SHARED_COLORS.goldBright });
    g.circle(centerX, waistY - 1.5, 2);
    g.fill({ color: this.palette.accessory }); // Gem
    
    // Center decorative stripe
    g.rect(centerX - 1.5, topY + 2, 3, waistY - topY - 6);
    g.fill({ color: this.palette.accent, alpha: 0.6 });
    
    // Collar
    g.arc(centerX, topY, 4, Math.PI, Math.PI * 2);
    g.fill({ color: this.palette.accent });
  }
  
  /**
   * Draw ornate shoulder pauldrons
   */
  private drawPauldrons(g: Graphics, centerX: number, bodyTop: number): void {
    const pauldronWidth = 8;
    const pauldronHeight = 5;
    
    // Left pauldron
    g.roundRect(
      centerX - 11,
      bodyTop - 1,
      pauldronWidth,
      pauldronHeight,
      2
    );
    g.fill({ color: this.palette.accentDark });
    g.stroke({ width: 0.5, color: SHARED_COLORS.goldDark });
    
    // Left pauldron gem
    g.circle(centerX - 7, bodyTop + 1, 1.5);
    g.fill({ color: this.palette.accessory });
    
    // Right pauldron
    g.roundRect(
      centerX + 3,
      bodyTop - 1,
      pauldronWidth,
      pauldronHeight,
      2
    );
    g.fill({ color: this.palette.accentDark });
    g.stroke({ width: 0.5, color: SHARED_COLORS.goldDark });
    
    // Right pauldron gem
    g.circle(centerX + 7, bodyTop + 1, 1.5);
    g.fill({ color: this.palette.accessory });
  }
  
  /**
   * Draw arms with ornate sleeves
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
      case 'crossed':
        // Arms crossed - commanding pose
        this.drawCrossedArms(g, centerX, bodyTop + 10 + offsetY, armWidth);
        break;
        
      case 'gesture':
        // Directing gesture
        this.drawDirectingArm(g, centerX + 7, bodyTop + 4 + offsetY, armWidth, armLength, false);
        this.drawAtSideArm(g, centerX - 9, bodyTop + 6 + offsetY, armWidth, armLength, true);
        break;
        
      case 'raised':
        // Command stance - arm raised
        this.drawRaisedArm(g, centerX + 8, bodyTop + offsetY, armWidth, armLength);
        this.drawAtSideArm(g, centerX - 9, bodyTop + 6 + offsetY, armWidth, armLength, true);
        break;
        
      case 'down':
      default:
        // Dignified stance - arms at sides
        this.drawAtSideArm(g, centerX - 9, bodyTop + 6 + offsetY, armWidth, armLength, true);
        this.drawAtSideArm(g, centerX + 4, bodyTop + 6 + offsetY, armWidth, armLength, false);
        break;
    }
  }
  
  private drawCrossedArms(g: Graphics, centerX: number, y: number, armWidth: number): void {
    // Crossed forearms
    g.roundRect(centerX - armWidth - 2, y, armWidth * 2 + 4, armWidth + 2, 2);
    g.fill({ color: this.palette.primary });
    g.stroke({ width: 0.5, color: SHARED_COLORS.outline });
    
    // Sleeve trim
    g.rect(centerX - armWidth - 1, y + armWidth, armWidth * 2 + 2, 1);
    g.fill({ color: this.palette.accent, alpha: 0.7 });
    
    // Hands
    g.circle(centerX - 4, y + 2, 2);
    g.circle(centerX + 4, y + 2, 2);
    g.fill({ color: SHARED_COLORS.skinMid });
  }
  
  private drawDirectingArm(g: Graphics, x: number, y: number, w: number, h: number, isLeft: boolean): void {
    // Arm reaching out
    g.roundRect(x - w / 2, y, w, h * 0.6, 2);
    g.fill({ color: this.palette.primary });
    g.stroke({ width: 0.5, color: SHARED_COLORS.outline });
    
    // Sleeve cuff
    g.rect(x - w / 2, y + h * 0.5, w, 2);
    g.fill({ color: this.palette.accent });
    
    // Hand pointing
    g.circle(x + 3, y + h * 0.2, 2.5);
    g.fill({ color: SHARED_COLORS.skinMid });
    
    // Pointing finger hint
    g.rect(x + 4, y + h * 0.15, 3, 1.5);
    g.fill({ color: SHARED_COLORS.skinMid });
  }
  
  private drawRaisedArm(g: Graphics, x: number, y: number, w: number, h: number): void {
    // Arm raised up
    g.roundRect(x - w / 2, y - h * 0.4, w, h * 0.6, 2);
    g.fill({ color: this.palette.primary });
    g.stroke({ width: 0.5, color: SHARED_COLORS.outline });
    
    // Hand at top
    g.circle(x, y - h * 0.5, 2.5);
    g.fill({ color: SHARED_COLORS.skinMid });
  }
  
  private drawAtSideArm(g: Graphics, x: number, y: number, w: number, h: number, isLeft: boolean): void {
    // Arm at side
    g.roundRect(x, y, w, h, 2);
    g.fill({ color: this.palette.primary });
    g.stroke({ width: 0.5, color: SHARED_COLORS.outline });
    
    // Sleeve cuff
    g.rect(x, y + h - 2, w, 2);
    g.fill({ color: this.palette.accent, alpha: 0.7 });
    
    // Hand
    g.circle(x + w / 2, y + h + 1, 2);
    g.fill({ color: SHARED_COLORS.skinMid });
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
    
    // Draw royal hairstyle
    this.drawHair(graphics, centerX, headY, headRadius);
    
    // Draw golden circlet/crown
    this.drawCrown(graphics, centerX, headY, headRadius);
  }
  
  private drawHair(g: Graphics, centerX: number, headY: number, headRadius: number): void {
    const hairTop = headY - headRadius;
    
    // Main hair volume (swept back royal style)
    g.ellipse(centerX, hairTop + 2, headRadius + 1, 5);
    g.fill({ color: this.palette.hairMid });
    
    // Hair outline
    g.ellipse(centerX, hairTop + 2, headRadius + 2, 6);
    g.stroke({ width: 1, color: SHARED_COLORS.outline });
    
    // Hair highlights
    g.ellipse(centerX + 3, hairTop + 1, 3, 2);
    g.fill({ color: this.palette.hairLight, alpha: 0.5 });
    
    // Side hair
    g.ellipse(centerX - headRadius + 1, headY - 2, 3, 5);
    g.fill({ color: this.palette.hairDark });
    
    g.ellipse(centerX + headRadius - 1, headY - 2, 3, 5);
    g.fill({ color: this.palette.hairDark });
  }
  
  private drawCrown(g: Graphics, centerX: number, headY: number, headRadius: number): void {
    const crownY = headY - headRadius - 1;
    const crownWidth = headRadius * 1.6; // Wider, more imposing
    
    // Crown aura glow (authority indicator)
    g.ellipse(centerX, crownY, crownWidth * 0.7, 6);
    g.fill({ color: SHARED_COLORS.goldBright, alpha: 0.15 });
    
    // Crown base band (thicker, more substantial)
    g.roundRect(centerX - crownWidth / 2, crownY, crownWidth, 5, 1);
    g.fill({ color: SHARED_COLORS.goldBright });
    g.stroke({ width: 0.5, color: SHARED_COLORS.goldDark });
    
    // Crown points (five peaks for more regal appearance)
    // Center peak (tallest, most prominent)
    g.moveTo(centerX - 2.5, crownY);
    g.lineTo(centerX, crownY - 7);
    g.lineTo(centerX + 2.5, crownY);
    g.closePath();
    g.fill({ color: SHARED_COLORS.goldBright });
    g.stroke({ width: 0.3, color: SHARED_COLORS.goldDark });
    
    // Left-center peak
    g.moveTo(centerX - 4.5, crownY);
    g.lineTo(centerX - 3.5, crownY - 4);
    g.lineTo(centerX - 2.5, crownY);
    g.closePath();
    g.fill({ color: SHARED_COLORS.goldMid });
    
    // Right-center peak
    g.moveTo(centerX + 2.5, crownY);
    g.lineTo(centerX + 3.5, crownY - 4);
    g.lineTo(centerX + 4.5, crownY);
    g.closePath();
    g.fill({ color: SHARED_COLORS.goldMid });
    
    // Left outer peak
    g.moveTo(centerX - 6, crownY + 1);
    g.lineTo(centerX - 5.5, crownY - 2);
    g.lineTo(centerX - 5, crownY + 1);
    g.closePath();
    g.fill({ color: SHARED_COLORS.goldDark });
    
    // Right outer peak
    g.moveTo(centerX + 5, crownY + 1);
    g.lineTo(centerX + 5.5, crownY - 2);
    g.lineTo(centerX + 6, crownY + 1);
    g.closePath();
    g.fill({ color: SHARED_COLORS.goldDark });
    
    // Center gem (larger, more prominent)
    g.circle(centerX, crownY + 2.5, 2);
    g.fill({ color: this.palette.accessory });
    g.stroke({ width: 0.3, color: ORCHESTRON_PALETTE.regalDark });
    
    // Gem inner glow
    g.circle(centerX, crownY + 2.5, 3);
    g.fill({ color: this.palette.accessory, alpha: 0.3 });
    
    // Gem sparkle
    g.circle(centerX - 0.5, crownY + 2, 0.7);
    g.fill({ color: 0xffffff, alpha: 0.9 });
    
    // Side gems on band
    g.circle(centerX - 4, crownY + 2.5, 1);
    g.fill({ color: this.palette.accessory, alpha: 0.8 });
    
    g.circle(centerX + 4, crownY + 2.5, 1);
    g.fill({ color: this.palette.accessory, alpha: 0.8 });
  }
  
  // ============================================================
  // ACCESSORIES
  // ============================================================
  
  protected drawAccessories(ctx: CharacterRenderContext): void {
    const { graphics, frameWidth, frameHeight, variation, animState, frameIndex } = ctx;
    const { bodyOffsetY, armState } = variation;
    
    // Draw orbiting system sigils (always visible - key to coordinator identity)
    this.drawOrbitingSystemSigils(graphics, frameWidth, frameHeight, bodyOffsetY, frameIndex);
    
    // Draw scepter when in command poses
    if (animState === 'active' || armState === 'raised') {
      this.drawScepter(graphics, frameWidth, frameHeight, bodyOffsetY);
    }
  }
  
  /**
   * Draw orbiting arcane sigils representing system coordination
   */
  private drawOrbitingSystemSigils(
    g: Graphics,
    frameWidth: number,
    frameHeight: number,
    offsetY: number,
    frameIndex: number
  ): void {
    const centerX = frameWidth / 2;
    const centerY = frameHeight * 0.35 + offsetY;
    
    // Slow rotation for regal, composed feel
    const phase = (frameIndex % 16) / 16 * Math.PI * 2;
    
    // Three sigils representing different system aspects
    const sigils = [
      { angle: phase, dist: 16, color: 0x9b59b6, glowColor: 0xbb8fce }, // Strategy
      { angle: phase + Math.PI * 0.66, dist: 14, color: 0xf1c40f, glowColor: 0xf7dc6f }, // Coordination  
      { angle: phase + Math.PI * 1.33, dist: 15, color: 0x3498db, glowColor: 0x85c1e9 }, // Integration
    ];
    
    for (const sigil of sigils) {
      const sigilX = centerX + Math.cos(sigil.angle) * sigil.dist;
      const sigilY = centerY + Math.sin(sigil.angle) * sigil.dist * 0.4; // Squashed orbit for perspective
      
      // Outer glow
      g.circle(sigilX, sigilY, 4);
      g.fill({ color: sigil.glowColor, alpha: 0.25 });
      
      // Middle ring
      g.circle(sigilX, sigilY, 2.5);
      g.stroke({ width: 0.5, color: sigil.color, alpha: 0.8 });
      
      // Inner core
      g.circle(sigilX, sigilY, 1.5);
      g.fill({ color: sigil.color });
      
      // Center sparkle
      g.circle(sigilX - 0.3, sigilY - 0.3, 0.5);
      g.fill({ color: 0xffffff, alpha: 0.9 });
    }
    
    // Connecting energy lines between sigils (subtle)
    g.moveTo(
      centerX + Math.cos(phase) * sigils[0].dist,
      centerY + Math.sin(phase) * sigils[0].dist * 0.4
    );
    for (let i = 1; i < sigils.length; i++) {
      g.lineTo(
        centerX + Math.cos(sigils[i].angle) * sigils[i].dist,
        centerY + Math.sin(sigils[i].angle) * sigils[i].dist * 0.4
      );
    }
    g.lineTo(
      centerX + Math.cos(phase) * sigils[0].dist,
      centerY + Math.sin(phase) * sigils[0].dist * 0.4
    );
    g.stroke({ width: 0.5, color: SHARED_COLORS.goldMid, alpha: 0.3 });
  }
  
  private drawScepter(g: Graphics, frameWidth: number, frameHeight: number, offsetY: number): void {
    const scepterX = frameWidth * 0.75;
    const scepterTop = frameHeight * 0.1 + offsetY;
    const scepterBottom = frameHeight * 0.5 + offsetY;
    
    // Staff
    g.rect(scepterX - 1, scepterTop + 4, 2, scepterBottom - scepterTop);
    g.fill({ color: SHARED_COLORS.goldDark });
    g.stroke({ width: 0.5, color: SHARED_COLORS.goldMid });
    
    // Ornate top
    g.circle(scepterX, scepterTop + 2, 4);
    g.fill({ color: SHARED_COLORS.goldBright });
    g.stroke({ width: 0.5, color: SHARED_COLORS.goldDark });
    
    // Central gem
    g.circle(scepterX, scepterTop + 2, 2);
    g.fill({ color: this.palette.accessory });
    
    // Gem glow effect
    g.circle(scepterX, scepterTop + 2, 3);
    g.fill({ color: this.palette.accessory, alpha: 0.3 });
  }
}
