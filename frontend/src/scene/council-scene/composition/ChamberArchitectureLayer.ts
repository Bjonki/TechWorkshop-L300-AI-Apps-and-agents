/**
 * Chamber Architecture Layer
 * 
 * Renders the architectural depth elements:
 * - Stone pillars with capitals
 * - Arched frames between pillars
 * - Cast shadows for depth
 * - Decorative moldings
 * 
 * PLACEHOLDER: Uses procedural graphics until pixel art assets are ready.
 */

import { Container, Graphics, BlurFilter } from 'pixi.js';
import { CHAMBER_CONFIG, CHAMBER_PALETTE, calculateDepthScale } from './TacticalChamberComposition';

// ============================================================
// TYPES
// ============================================================

export interface ArchitectureLayerConfig {
  /** Number of pillars (evenly distributed) */
  pillarCount: number;
  /** Enable arch connections between pillars */
  enableArches: boolean;
  /** Enable shadow casting */
  enableShadows: boolean;
  /** Pillar style */
  pillarStyle: 'roman' | 'gothic' | 'simple';
}

const DEFAULT_CONFIG: ArchitectureLayerConfig = {
  pillarCount: 4,
  enableArches: true,
  enableShadows: true,
  pillarStyle: 'roman',
};

// ============================================================
// ARCHITECTURE LAYER RENDERER
// ============================================================

export class ChamberArchitectureLayer {
  private container: Container;
  
  constructor(private config: ArchitectureLayerConfig = DEFAULT_CONFIG) {
    this.container = new Container();
    this.container.label = 'chamber-architecture';
  }
  
  /**
   * Initialize and draw the architecture layer
   */
  initialize(targetContainer: Container): void {
    // Draw shadows first (behind pillars)
    if (this.config.enableShadows) {
      this.drawPillarShadows();
    }
    
    // Draw arches between pillars
    if (this.config.enableArches) {
      this.drawArches();
    }
    
    // Draw pillars last (on top)
    this.drawPillars();
    
    // Add ambient shadow gradient at floor junction
    this.drawFloorJunctionShadow();
    
    targetContainer.addChild(this.container);
  }
  
  // ============================================================
  // PILLARS
  // ============================================================
  
  private drawPillars(): void {
    const { width, horizonY } = CHAMBER_CONFIG;
    const pillarSpacing = width / (this.config.pillarCount + 1);
    
    for (let i = 0; i < this.config.pillarCount; i++) {
      const x = pillarSpacing * (i + 1);
      // Pillars at the edges are further back (smaller)
      const depth = 0.5 + Math.abs(i - (this.config.pillarCount - 1) / 2) * 0.15;
      
      this.drawPillar(x, horizonY, depth);
    }
  }
  
  private drawPillar(x: number, baseY: number, depth: number): void {
    const pillar = new Container();
    pillar.label = 'pillar';
    
    const scale = calculateDepthScale(1 - depth * 0.3);
    const pillarWidth = 44 * scale;
    const pillarHeight = 140 * scale;
    
    // === CAPITAL (top decorative element) ===
    const capital = new Graphics();
    const capitalHeight = 16 * scale;
    
    // Capital top (wider)
    capital.rect(x - pillarWidth * 0.7, baseY - pillarHeight - capitalHeight, pillarWidth * 1.4, capitalHeight * 0.4);
    capital.fill({ color: CHAMBER_PALETTE.stoneLight });
    
    // Capital mid
    capital.rect(x - pillarWidth * 0.6, baseY - pillarHeight - capitalHeight * 0.6, pillarWidth * 1.2, capitalHeight * 0.4);
    capital.fill({ color: CHAMBER_PALETTE.stoneMid });
    
    // === PILLAR SHAFT ===
    const shaft = new Graphics();
    
    // Main shaft
    shaft.rect(x - pillarWidth / 2, baseY - pillarHeight, pillarWidth, pillarHeight);
    shaft.fill({ color: CHAMBER_PALETTE.stoneMid });
    
    // Left edge highlight
    shaft.rect(x - pillarWidth / 2, baseY - pillarHeight, pillarWidth * 0.15, pillarHeight);
    shaft.fill({ color: CHAMBER_PALETTE.stoneLight, alpha: 0.6 });
    
    // Right edge shadow
    shaft.rect(x + pillarWidth / 2 - pillarWidth * 0.15, baseY - pillarHeight, pillarWidth * 0.15, pillarHeight);
    shaft.fill({ color: CHAMBER_PALETTE.stoneDark, alpha: 0.5 });
    
    // Fluting lines (roman style)
    if (this.config.pillarStyle === 'roman') {
      const flutes = new Graphics();
      const fluteCount = 5;
      const fluteSpacing = pillarWidth / (fluteCount + 1);
      
      flutes.setStrokeStyle({ width: 1, color: CHAMBER_PALETTE.shadowMid, alpha: 0.4 });
      for (let i = 1; i <= fluteCount; i++) {
        const fx = x - pillarWidth / 2 + fluteSpacing * i;
        flutes.moveTo(fx, baseY - pillarHeight + 4);
        flutes.lineTo(fx, baseY - 4);
        flutes.stroke();
      }
      pillar.addChild(flutes);
    }
    
    // === BASE ===
    const base = new Graphics();
    const baseHeight = 12 * scale;
    
    // Base bottom (wider)
    base.rect(x - pillarWidth * 0.65, baseY - baseHeight, pillarWidth * 1.3, baseHeight * 0.5);
    base.fill({ color: CHAMBER_PALETTE.stoneMid });
    
    // Base top
    base.rect(x - pillarWidth * 0.55, baseY - baseHeight * 0.5, pillarWidth * 1.1, baseHeight * 0.5);
    base.fill({ color: CHAMBER_PALETTE.stoneLight, alpha: 0.8 });
    
    pillar.addChild(shaft);
    pillar.addChild(capital);
    pillar.addChild(base);
    
    this.container.addChild(pillar);
  }
  
  private drawPillarShadows(): void {
    const shadows = new Graphics();
    const { width, horizonY, floorTop } = CHAMBER_CONFIG;
    const pillarSpacing = width / (this.config.pillarCount + 1);
    
    for (let i = 0; i < this.config.pillarCount; i++) {
      const x = pillarSpacing * (i + 1);
      
      // Cast shadow on floor (angled)
      shadows.beginPath();
      shadows.moveTo(x - 22, horizonY);
      shadows.lineTo(x + 22, horizonY);
      shadows.lineTo(x + 60, floorTop + 100);
      shadows.lineTo(x - 10, floorTop + 100);
      shadows.closePath();
      shadows.fill({ color: CHAMBER_PALETTE.shadowDeep, alpha: 0.3 });
    }
    
    // Apply blur for soft shadows
    shadows.filters = [new BlurFilter({ strength: 4 })];
    
    this.container.addChildAt(shadows, 0);
  }
  
  // ============================================================
  // ARCHES
  // ============================================================
  
  private drawArches(): void {
    const { width, horizonY } = CHAMBER_CONFIG;
    const pillarSpacing = width / (this.config.pillarCount + 1);
    
    // Draw arches between adjacent pillars
    for (let i = 0; i < this.config.pillarCount - 1; i++) {
      const x1 = pillarSpacing * (i + 1);
      const x2 = pillarSpacing * (i + 2);
      
      this.drawArch(x1, x2, horizonY - 140);
    }
    
    // Draw edge arches (to wall)
    this.drawEdgeArch(0, pillarSpacing, horizonY - 140, true);
    this.drawEdgeArch(pillarSpacing * this.config.pillarCount, width, horizonY - 140, false);
  }
  
  private drawArch(x1: number, x2: number, topY: number): void {
    const arch = new Graphics();
    const centerX = (x1 + x2) / 2;
    const archWidth = x2 - x1;
    const archHeight = 50;
    
    // Arch opening (dark space behind)
    arch.beginPath();
    arch.moveTo(x1 + 22, topY + archHeight);
    arch.lineTo(x1 + 22, topY + 20);
    arch.quadraticCurveTo(centerX, topY - 10, x2 - 22, topY + 20);
    arch.lineTo(x2 - 22, topY + archHeight);
    arch.closePath();
    arch.fill({ color: CHAMBER_PALETTE.shadowDeep, alpha: 0.6 });
    
    // Arch frame (stone)
    const frame = new Graphics();
    const frameWidth = 8;
    
    frame.beginPath();
    frame.moveTo(x1 + 16, topY + archHeight);
    frame.lineTo(x1 + 16, topY + 20);
    frame.quadraticCurveTo(centerX, topY - 16, x2 - 16, topY + 20);
    frame.lineTo(x2 - 16, topY + archHeight);
    frame.lineTo(x2 - 16 - frameWidth, topY + archHeight);
    frame.lineTo(x2 - 16 - frameWidth, topY + 24);
    frame.quadraticCurveTo(centerX, topY - 8, x1 + 16 + frameWidth, topY + 24);
    frame.lineTo(x1 + 16 + frameWidth, topY + archHeight);
    frame.closePath();
    frame.fill({ color: CHAMBER_PALETTE.stoneMid });
    
    // Keystone at top
    const keystone = new Graphics();
    keystone.rect(centerX - 8, topY - 14, 16, 20);
    keystone.fill({ color: CHAMBER_PALETTE.stoneLight });
    keystone.stroke({ width: 1, color: CHAMBER_PALETTE.stoneDark, alpha: 0.4 });
    
    this.container.addChild(arch);
    this.container.addChild(frame);
    this.container.addChild(keystone);
  }
  
  private drawEdgeArch(x1: number, x2: number, topY: number, isLeft: boolean): void {
    const arch = new Graphics();
    const archHeight = 50;
    const pillarEdge = isLeft ? x2 - 22 : x1 + 22;
    const wallEdge = isLeft ? x1 : x2;
    
    // Partial arch to wall
    arch.beginPath();
    if (isLeft) {
      arch.moveTo(wallEdge, topY);
      arch.lineTo(wallEdge, topY + archHeight);
      arch.lineTo(pillarEdge, topY + archHeight);
      arch.lineTo(pillarEdge, topY + 10);
      arch.quadraticCurveTo(pillarEdge - 40, topY - 5, wallEdge, topY);
    } else {
      arch.moveTo(pillarEdge, topY + 10);
      arch.lineTo(pillarEdge, topY + archHeight);
      arch.lineTo(wallEdge, topY + archHeight);
      arch.lineTo(wallEdge, topY);
      arch.quadraticCurveTo(pillarEdge + 40, topY - 5, pillarEdge, topY + 10);
    }
    arch.closePath();
    arch.fill({ color: CHAMBER_PALETTE.shadowDeep, alpha: 0.5 });
    
    this.container.addChild(arch);
  }
  
  // ============================================================
  // FLOOR JUNCTION
  // ============================================================
  
  private drawFloorJunctionShadow(): void {
    const shadow = new Graphics();
    const { width, horizonY } = CHAMBER_CONFIG;
    
    // Gradient shadow where wall meets floor
    shadow.rect(0, horizonY - 20, width, 60);
    shadow.fill({ color: CHAMBER_PALETTE.shadowMid, alpha: 0.4 });
    
    shadow.filters = [new BlurFilter({ strength: 10 })];
    
    this.container.addChildAt(shadow, 0);
  }
  
  /**
   * Clean up
   */
  destroy(): void {
    this.container.destroy({ children: true });
  }
}

export default ChamberArchitectureLayer;
