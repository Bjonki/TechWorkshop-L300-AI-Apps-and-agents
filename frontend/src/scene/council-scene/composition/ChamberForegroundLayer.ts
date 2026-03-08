/**
 * Chamber Foreground Layer
 * 
 * Renders foreground framing elements:
 * - Side pillars/columns (partial, for depth)
 * - Bottom frame for HUD anchoring
 * - Vignette overlay
 * - Ambient particle foreground
 * 
 * PLACEHOLDER: Uses procedural graphics until pixel art assets are ready.
 */

import { Container, Graphics, BlurFilter } from 'pixi.js';
import { CHAMBER_CONFIG, CHAMBER_PALETTE } from './TacticalChamberComposition';

// ============================================================
// TYPES
// ============================================================

export interface ForegroundLayerConfig {
  /** Enable side column framing */
  enableSideColumns: boolean;
  /** Enable bottom frame */
  enableBottomFrame: boolean;
  /** Enable vignette effect */
  enableVignette: boolean;
  /** Vignette intensity (0-1) */
  vignetteIntensity: number;
}

const DEFAULT_CONFIG: ForegroundLayerConfig = {
  enableSideColumns: true,
  enableBottomFrame: true,
  enableVignette: true,
  vignetteIntensity: 0.4,
};

// ============================================================
// FOREGROUND LAYER RENDERER
// ============================================================

export class ChamberForegroundLayer {
  private container: Container;
  
  constructor(private config: ForegroundLayerConfig = DEFAULT_CONFIG) {
    this.container = new Container();
    this.container.label = 'chamber-foreground';
  }
  
  /**
   * Initialize and draw the foreground layer
   */
  initialize(targetContainer: Container): void {
    if (this.config.enableSideColumns) {
      this.drawSideColumns();
    }
    
    if (this.config.enableBottomFrame) {
      this.drawBottomFrame();
    }
    
    if (this.config.enableVignette) {
      this.drawVignette();
    }
    
    targetContainer.addChild(this.container);
  }
  
  // ============================================================
  // SIDE COLUMNS
  // ============================================================
  
  private drawSideColumns(): void {
    const { width, height } = CHAMBER_CONFIG;
    
    // Left column (partial, cut off)
    this.drawPartialColumn(-30, true);
    
    // Right column (partial, cut off)
    this.drawPartialColumn(width - 30, false);
  }
  
  private drawPartialColumn(x: number, isLeft: boolean): void {
    const { height, floorBottom } = CHAMBER_CONFIG;
    const column = new Container();
    
    const columnWidth = 60;
    const visibleWidth = isLeft ? columnWidth * 0.5 : columnWidth * 0.5;
    
    // Column shaft
    const shaft = new Graphics();
    shaft.rect(
      isLeft ? x : x,
      0,
      visibleWidth,
      floorBottom + 20
    );
    shaft.fill({ color: CHAMBER_PALETTE.stoneDark, alpha: 0.9 });
    
    // Inner edge (facing scene)
    const edge = new Graphics();
    edge.rect(
      isLeft ? x + visibleWidth - 6 : x,
      0,
      6,
      floorBottom + 20
    );
    edge.fill({ color: CHAMBER_PALETTE.shadowDeep, alpha: 0.7 });
    
    // Subtle highlight on far edge
    const highlight = new Graphics();
    highlight.rect(
      isLeft ? x : x + visibleWidth - 3,
      0,
      3,
      floorBottom + 20
    );
    highlight.fill({ color: CHAMBER_PALETTE.stoneMid, alpha: 0.3 });
    
    column.addChild(shaft);
    column.addChild(edge);
    column.addChild(highlight);
    
    this.container.addChild(column);
  }
  
  // ============================================================
  // BOTTOM FRAME
  // ============================================================
  
  private drawBottomFrame(): void {
    const { width, floorBottom, height } = CHAMBER_CONFIG;
    
    const frame = new Graphics();
    
    // Bottom bar (anchor for HUD)
    const barHeight = height - floorBottom;
    frame.rect(0, floorBottom, width, barHeight);
    frame.fill({ color: CHAMBER_PALETTE.shadowDeep, alpha: 0.8 });
    
    // Top edge highlight
    frame.rect(0, floorBottom, width, 2);
    frame.fill({ color: CHAMBER_PALETTE.stoneMid, alpha: 0.4 });
    
    // Decorative pattern
    this.drawFramePattern(frame, floorBottom + 10, barHeight - 20);
    
    this.container.addChild(frame);
  }
  
  private drawFramePattern(graphics: Graphics, y: number, height: number): void {
    const { width } = CHAMBER_CONFIG;
    
    // Simple repeating pattern
    const patternWidth = 40;
    const count = Math.ceil(width / patternWidth);
    
    graphics.setStrokeStyle({ width: 1, color: CHAMBER_PALETTE.platformBorder, alpha: 0.2 });
    
    for (let i = 0; i < count; i++) {
      const x = i * patternWidth + patternWidth / 2;
      
      // Small diamond
      graphics.beginPath();
      graphics.moveTo(x, y);
      graphics.lineTo(x + 8, y + height / 2);
      graphics.lineTo(x, y + height);
      graphics.lineTo(x - 8, y + height / 2);
      graphics.closePath();
      graphics.stroke();
    }
  }
  
  // ============================================================
  // VIGNETTE
  // ============================================================
  
  private drawVignette(): void {
    const { width, height } = CHAMBER_CONFIG;
    const vignette = new Container();
    vignette.label = 'vignette';
    
    const intensity = this.config.vignetteIntensity;
    
    // Top vignette
    const top = new Graphics();
    top.rect(0, 0, width, height * 0.3);
    top.fill({ color: 0x000000, alpha: intensity * 0.6 });
    top.filters = [new BlurFilter({ strength: 30 })];
    
    // Bottom vignette 
    const bottom = new Graphics();
    bottom.rect(0, height * 0.7, width, height * 0.3);
    bottom.fill({ color: 0x000000, alpha: intensity * 0.4 });
    bottom.filters = [new BlurFilter({ strength: 25 })];
    
    // Left vignette
    const left = new Graphics();
    left.rect(0, 0, width * 0.15, height);
    left.fill({ color: 0x000000, alpha: intensity * 0.5 });
    left.filters = [new BlurFilter({ strength: 20 })];
    
    // Right vignette
    const right = new Graphics();
    right.rect(width * 0.85, 0, width * 0.15, height);
    right.fill({ color: 0x000000, alpha: intensity * 0.5 });
    right.filters = [new BlurFilter({ strength: 20 })];
    
    // Corner intensifiers
    const corners = [
      { x: 0, y: 0 },
      { x: width - 100, y: 0 },
      { x: 0, y: height - 100 },
      { x: width - 100, y: height - 100 },
    ];
    
    corners.forEach(pos => {
      const corner = new Graphics();
      corner.circle(pos.x + 50, pos.y + 50, 80);
      corner.fill({ color: 0x000000, alpha: intensity * 0.4 });
      corner.filters = [new BlurFilter({ strength: 40 })];
      vignette.addChild(corner);
    });
    
    vignette.addChild(top);
    vignette.addChild(bottom);
    vignette.addChild(left);
    vignette.addChild(right);
    
    this.container.addChild(vignette);
  }
  
  /**
   * Clean up
   */
  destroy(): void {
    this.container.destroy({ children: true });
  }
}

export default ChamberForegroundLayer;
