/**
 * Chamber Background Layer
 * 
 * Renders the back wall of the tactical chamber with:
 * - Stone wall texture (placeholder gradients)
 * - Decorative banners
 * - Wall-mounted torches
 * - Ambient lighting effects
 * 
 * PLACEHOLDER: Uses procedural graphics until pixel art assets are ready.
 */

import { Container, Graphics, BlurFilter } from 'pixi.js';
import { CHAMBER_CONFIG, CHAMBER_PALETTE } from './TacticalChamberComposition';

// ============================================================
// TYPES
// ============================================================

export interface BackgroundLayerConfig {
  /** Enable torch glow effects */
  enableTorches: boolean;
  /** Number of banner pairs */
  bannerCount: number;
  /** Enable wall detail patterns */
  enableWallDetail: boolean;
}

const DEFAULT_CONFIG: BackgroundLayerConfig = {
  enableTorches: true,
  bannerCount: 2,
  enableWallDetail: true,
};

// ============================================================
// BACKGROUND LAYER RENDERER
// ============================================================

export class ChamberBackgroundLayer {
  private container: Container;
  private torchContainers: Container[] = [];
  private animationTime = 0;
  
  constructor(private config: BackgroundLayerConfig = DEFAULT_CONFIG) {
    this.container = new Container();
    this.container.label = 'chamber-background';
  }
  
  /**
   * Initialize and draw the background layer
   */
  initialize(targetContainer: Container): void {
    this.drawWall();
    this.drawWallDetails();
    this.drawBanners();
    
    if (this.config.enableTorches) {
      this.drawTorches();
    }
    
    targetContainer.addChild(this.container);
  }
  
  /**
   * Update animations
   */
  update(deltaMs: number): void {
    this.animationTime += deltaMs;
    this.animateTorches();
  }
  
  // ============================================================
  // WALL RENDERING
  // ============================================================
  
  private drawWall(): void {
    const wall = new Graphics();
    const { width, horizonY } = CHAMBER_CONFIG;
    const wallHeight = horizonY + 80; // Wall extends a bit into floor area
    
    // Gradient wall effect (top darker, bottom lighter where light hits)
    // Layer 1: Base dark
    wall.rect(0, 0, width, wallHeight);
    wall.fill({ color: CHAMBER_PALETTE.wallDark });
    
    // Layer 2: Lighter middle section
    const midGradient = new Graphics();
    midGradient.rect(0, wallHeight * 0.3, width, wallHeight * 0.5);
    midGradient.fill({ color: CHAMBER_PALETTE.wallMid, alpha: 0.6 });
    
    // Layer 3: Light strip where torches illuminate
    const lightStrip = new Graphics();
    lightStrip.rect(0, wallHeight * 0.6, width, wallHeight * 0.3);
    lightStrip.fill({ color: CHAMBER_PALETTE.wallLight, alpha: 0.3 });
    
    this.container.addChild(wall);
    this.container.addChild(midGradient);
    this.container.addChild(lightStrip);
  }
  
  private drawWallDetails(): void {
    if (!this.config.enableWallDetail) return;
    
    const details = new Graphics();
    const { width, horizonY } = CHAMBER_CONFIG;
    
    // Stone block lines (horizontal)
    const blockHeight = 32;
    details.setStrokeStyle({ width: 1, color: CHAMBER_PALETTE.shadowDeep, alpha: 0.4 });
    
    for (let y = blockHeight; y < horizonY + 60; y += blockHeight) {
      details.moveTo(0, y);
      details.lineTo(width, y);
      details.stroke();
    }
    
    // Vertical mortar lines (offset each row)
    const blockWidth = 64;
    let row = 0;
    for (let y = 0; y < horizonY + 60; y += blockHeight) {
      const offset = (row % 2) * (blockWidth / 2);
      for (let x = offset; x < width; x += blockWidth) {
        details.moveTo(x, y);
        details.lineTo(x, y + blockHeight);
        details.stroke();
      }
      row++;
    }
    
    // Wall crown molding
    const crownY = horizonY - 10;
    details.rect(0, crownY, width, 12);
    details.fill({ color: CHAMBER_PALETTE.stoneMid, alpha: 0.8 });
    
    details.moveTo(0, crownY);
    details.lineTo(width, crownY);
    details.stroke({ width: 2, color: CHAMBER_PALETTE.stoneLight, alpha: 0.6 });
    
    details.moveTo(0, crownY + 12);
    details.lineTo(width, crownY + 12);
    details.stroke({ width: 1, color: CHAMBER_PALETTE.shadowDeep, alpha: 0.5 });
    
    this.container.addChild(details);
  }
  
  // ============================================================
  // BANNERS
  // ============================================================
  
  private drawBanners(): void {
    const { width } = CHAMBER_CONFIG;
    const bannerSpacing = width / (this.config.bannerCount + 1);
    
    for (let i = 0; i < this.config.bannerCount; i++) {
      const x = bannerSpacing * (i + 1);
      const isLeft = i < this.config.bannerCount / 2;
      
      this.drawBanner(x, 20, isLeft ? CHAMBER_PALETTE.bannerPurple : CHAMBER_PALETTE.bannerGold);
    }
  }
  
  private drawBanner(x: number, y: number, color: number): void {
    const banner = new Graphics();
    const bannerWidth = 40;
    const bannerHeight = 80;
    
    // Banner pole
    banner.rect(x - 3, y - 10, 6, 12);
    banner.fill({ color: CHAMBER_PALETTE.metalBronze });
    
    // Banner fabric (wavy bottom)
    banner.moveTo(x - bannerWidth / 2, y);
    banner.lineTo(x + bannerWidth / 2, y);
    banner.lineTo(x + bannerWidth / 2, y + bannerHeight * 0.8);
    // Wavy bottom edge
    banner.quadraticCurveTo(x + bannerWidth / 4, y + bannerHeight, x, y + bannerHeight * 0.85);
    banner.quadraticCurveTo(x - bannerWidth / 4, y + bannerHeight * 0.7, x - bannerWidth / 2, y + bannerHeight * 0.8);
    banner.closePath();
    banner.fill({ color });
    
    // Banner edge highlight
    banner.stroke({ width: 1, color: CHAMBER_PALETTE.goldHighlight, alpha: 0.5 });
    
    // Simple emblem (circle with inner detail)
    banner.circle(x, y + bannerHeight * 0.4, 12);
    banner.fill({ color: CHAMBER_PALETTE.goldHighlight, alpha: 0.8 });
    banner.circle(x, y + bannerHeight * 0.4, 8);
    banner.fill({ color });
    
    this.container.addChild(banner);
  }
  
  // ============================================================
  // TORCHES
  // ============================================================
  
  private drawTorches(): void {
    const { width } = CHAMBER_CONFIG;
    const positions = [80, width - 80]; // Left and right torches
    
    positions.forEach((x, i) => {
      const torchContainer = this.createTorch(x, 60);
      this.torchContainers.push(torchContainer);
      this.container.addChild(torchContainer);
    });
  }
  
  private createTorch(x: number, y: number): Container {
    const torch = new Container();
    torch.label = 'torch';
    torch.x = x;
    torch.y = y;
    
    // Torch bracket
    const bracket = new Graphics();
    bracket.rect(-4, 0, 8, 24);
    bracket.fill({ color: CHAMBER_PALETTE.metalBronze });
    bracket.rect(-8, 20, 16, 8);
    bracket.fill({ color: CHAMBER_PALETTE.metalBronze });
    
    // Torch bowl
    const bowl = new Graphics();
    bowl.ellipse(0, 28, 10, 4);
    bowl.fill({ color: CHAMBER_PALETTE.metalGold });
    
    // Flame glow (soft)
    const glow = new Graphics();
    glow.circle(0, 16, 30);
    glow.fill({ color: CHAMBER_PALETTE.torchGlow, alpha: 0.15 });
    glow.filters = [new BlurFilter({ strength: 8 })];
    glow.label = 'glow';
    
    // Flame core
    const flame = new Graphics();
    flame.ellipse(0, 20, 6, 10);
    flame.fill({ color: CHAMBER_PALETTE.torchCore, alpha: 0.9 });
    flame.ellipse(0, 18, 4, 6);
    flame.fill({ color: 0xffffff, alpha: 0.6 });
    flame.label = 'flame';
    
    torch.addChild(glow);
    torch.addChild(bracket);
    torch.addChild(bowl);
    torch.addChild(flame);
    
    return torch;
  }
  
  private animateTorches(): void {
    for (const torch of this.torchContainers) {
      const flame = torch.getChildByLabel('flame') as Graphics;
      const glow = torch.getChildByLabel('glow') as Graphics;
      
      if (flame) {
        // Flicker effect
        const flicker = 0.8 + Math.random() * 0.4;
        flame.scale.set(flicker, 0.9 + Math.random() * 0.2);
        flame.alpha = 0.7 + Math.random() * 0.3;
      }
      
      if (glow) {
        // Pulsing glow
        const pulse = Math.sin(this.animationTime * 0.003) * 0.05;
        glow.alpha = 0.1 + pulse + Math.random() * 0.02;
      }
    }
  }
  
  /**
   * Clean up
   */
  destroy(): void {
    this.container.destroy({ children: true });
    this.torchContainers = [];
  }
}

export default ChamberBackgroundLayer;
