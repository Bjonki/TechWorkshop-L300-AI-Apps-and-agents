/**
 * Chamber Floor Layer
 * 
 * Renders the tactical floor plane with:
 * - Perspective-corrected tile grid
 * - Central council platform/dais
 * - Floor lighting effects
 * - Agent grounding markers
 * 
 * PLACEHOLDER: Uses procedural graphics until pixel art tile assets are ready.
 */

import { Container, Graphics, BlurFilter } from 'pixi.js';
import { CHAMBER_CONFIG, CHAMBER_PALETTE } from './TacticalChamberComposition';

// ============================================================
// TYPES
// ============================================================

export interface FloorLayerConfig {
  /** Tile size in pixels */
  tileSize: number;
  /** Enable tile grid lines */
  enableGridLines: boolean;
  /** Enable floor shading/gradient */
  enableShading: boolean;
  /** Enable seat markers */
  enableSeatMarkers: boolean;
  /** Floor pattern style */
  pattern: 'checkered' | 'radial' | 'simple';
}

const DEFAULT_CONFIG: FloorLayerConfig = {
  tileSize: 32,
  enableGridLines: true,
  enableShading: true,
  enableSeatMarkers: true,
  pattern: 'checkered',
};

// ============================================================
// FLOOR LAYER RENDERER
// ============================================================

export class ChamberFloorLayer {
  private container: Container;
  private animationTime = 0;
  private glowElements: Graphics[] = [];
  
  constructor(private config: FloorLayerConfig = DEFAULT_CONFIG) {
    this.container = new Container();
    this.container.label = 'chamber-floor';
  }
  
  /**
   * Initialize and draw the floor layer
   */
  initialize(targetContainer: Container, platformShadowContainer: Container, platformContainer: Container): void {
    // Draw floor tiles
    this.drawFloorPlane();
    
    // Add floor to main container
    targetContainer.addChild(this.container);
    
    // Draw platform shadow
    this.drawPlatformShadow(platformShadowContainer);
    
    // Draw platform
    this.drawPlatform(platformContainer);
  }
  
  /**
   * Update animations
   */
  update(deltaMs: number, chamberState: string): void {
    this.animationTime += deltaMs;
    this.animatePlatformGlow(chamberState);
  }
  
  // ============================================================
  // FLOOR PLANE
  // ============================================================
  
  private drawFloorPlane(): void {
    const { width, horizonY, floorTop, floorBottom } = CHAMBER_CONFIG;
    
    // Base floor fill
    const floor = new Graphics();
    floor.beginPath();
    floor.moveTo(0, horizonY);
    floor.lineTo(width, horizonY);
    floor.lineTo(width, floorBottom);
    floor.lineTo(0, floorBottom);
    floor.closePath();
    floor.fill({ color: CHAMBER_PALETTE.floorDark });
    
    this.container.addChild(floor);
    
    // Floor tiles with perspective
    if (this.config.pattern === 'checkered') {
      this.drawCheckeredFloor();
    } else if (this.config.pattern === 'radial') {
      this.drawRadialFloor();
    }
    
    // Grid lines
    if (this.config.enableGridLines) {
      this.drawGridLines();
    }
    
    // Floor shading
    if (this.config.enableShading) {
      this.drawFloorShading();
    }
  }
  
  private drawCheckeredFloor(): void {
    const { width, horizonY, floorBottom } = CHAMBER_CONFIG;
    const tiles = new Graphics();
    
    const rows = 12;
    const cols = 20;
    
    for (let row = 0; row < rows; row++) {
      // Perspective: rows further away are compressed
      const perspectiveT = row / rows;
      const perspectiveScale = 0.3 + perspectiveT * 0.7;
      
      const rowY = horizonY + ((floorBottom - horizonY) * perspectiveT);
      const nextRowY = horizonY + ((floorBottom - horizonY) * ((row + 1) / rows));
      const rowHeight = nextRowY - rowY;
      
      for (let col = 0; col < cols; col++) {
        // Perspective: tiles converge toward center
        const tileWidth = (width / cols) * perspectiveScale;
        const centerOffset = (width / 2) - (cols / 2 * tileWidth);
        const tileX = centerOffset + col * tileWidth;
        
        // Checkered pattern
        const isDark = (row + col) % 2 === 0;
        const color = isDark ? CHAMBER_PALETTE.floorDark : CHAMBER_PALETTE.floorMid;
        
        tiles.rect(tileX, rowY, tileWidth + 1, rowHeight + 1);
        tiles.fill({ color });
      }
    }
    
    this.container.addChild(tiles);
  }
  
  private drawRadialFloor(): void {
    const { platformCenterX, platformCenterY, floorBottom } = CHAMBER_CONFIG;
    const radial = new Graphics();
    
    // Concentric rings emanating from platform
    const ringCount = 8;
    const maxRadius = floorBottom - platformCenterY + 100;
    
    for (let i = ringCount; i >= 0; i--) {
      const radius = (i / ringCount) * maxRadius;
      const color = i % 2 === 0 ? CHAMBER_PALETTE.floorMid : CHAMBER_PALETTE.floorDark;
      
      radial.ellipse(platformCenterX, platformCenterY + 60, radius * 1.5, radius * 0.5);
      radial.fill({ color, alpha: 0.7 });
    }
    
    this.container.addChild(radial);
  }
  
  private drawGridLines(): void {
    const { width, horizonY, floorBottom, platformCenterX } = CHAMBER_CONFIG;
    const grid = new Graphics();
    
    grid.setStrokeStyle({ width: 1, color: CHAMBER_PALETTE.floorAccent, alpha: 0.2 });
    
    // Converging vertical lines
    const lineCount = 16;
    for (let i = 0; i <= lineCount; i++) {
      const topX = (width / lineCount) * i;
      // Lines converge toward center at horizon
      const bottomX = platformCenterX + (topX - platformCenterX) * 1.2;
      
      grid.moveTo(topX, horizonY);
      grid.lineTo(bottomX, floorBottom);
      grid.stroke();
    }
    
    // Horizontal lines with perspective spacing
    const rowCount = 10;
    for (let i = 0; i <= rowCount; i++) {
      const t = i / rowCount;
      // Exponential spacing for perspective
      const adjustedT = Math.pow(t, 0.7);
      const y = horizonY + (floorBottom - horizonY) * adjustedT;
      
      grid.moveTo(0, y);
      grid.lineTo(width, y);
      grid.stroke();
    }
    
    this.container.addChild(grid);
  }
  
  private drawFloorShading(): void {
    const { width, horizonY, floorBottom } = CHAMBER_CONFIG;
    
    // Far floor darker (distance shading)
    const distanceFog = new Graphics();
    distanceFog.rect(0, horizonY, width, 60);
    distanceFog.fill({ color: CHAMBER_PALETTE.shadowMid, alpha: 0.5 });
    distanceFog.filters = [new BlurFilter({ strength: 10 })];
    
    // Near floor lighter (closer to viewer)
    const nearLight = new Graphics();
    nearLight.rect(0, floorBottom - 80, width, 80);
    nearLight.fill({ color: CHAMBER_PALETTE.floorLight, alpha: 0.15 });
    nearLight.filters = [new BlurFilter({ strength: 15 })];
    
    // Vignette at bottom edge
    const vignette = new Graphics();
    vignette.rect(0, floorBottom - 30, width, 30);
    vignette.fill({ color: CHAMBER_PALETTE.shadowDeep, alpha: 0.6 });
    
    this.container.addChild(distanceFog);
    this.container.addChild(nearLight);
    this.container.addChild(vignette);
  }
  
  // ============================================================
  // PLATFORM
  // ============================================================
  
  private drawPlatformShadow(container: Container): void {
    const { platformCenterX, platformCenterY, platformWidth, platformDepth } = CHAMBER_CONFIG;
    
    const shadow = new Graphics();
    shadow.ellipse(
      platformCenterX,
      platformCenterY + platformDepth * 0.6,
      platformWidth * 0.55,
      platformDepth * 0.5
    );
    shadow.fill({ color: CHAMBER_PALETTE.shadowDeep, alpha: 0.5 });
    shadow.filters = [new BlurFilter({ strength: 12 })];
    
    container.addChild(shadow);
  }
  
  private drawPlatform(container: Container): void {
    const { platformCenterX, platformCenterY, platformWidth, platformDepth } = CHAMBER_CONFIG;
    const platform = new Container();
    platform.label = 'council-platform';
    
    // === PLATFORM STEP (outer ring) ===
    const step = new Graphics();
    
    // Step top surface
    step.ellipse(platformCenterX, platformCenterY, platformWidth * 0.5, platformDepth * 0.5);
    step.fill({ color: CHAMBER_PALETTE.stoneDark });
    
    // Step front edge (3D depth)
    step.beginPath();
    step.ellipse(platformCenterX, platformCenterY, platformWidth * 0.5, platformDepth * 0.5);
    step.ellipse(platformCenterX, platformCenterY + 12, platformWidth * 0.5, platformDepth * 0.5);
    step.fill({ color: CHAMBER_PALETTE.stoneMid });
    
    // Step border
    step.ellipse(platformCenterX, platformCenterY, platformWidth * 0.5, platformDepth * 0.5);
    step.stroke({ width: 2, color: CHAMBER_PALETTE.platformBorder, alpha: 0.5 });
    
    // === MAIN PLATFORM (inner) ===
    const main = new Graphics();
    
    // Platform top
    main.ellipse(platformCenterX, platformCenterY - 4, platformWidth * 0.42, platformDepth * 0.42);
    main.fill({ color: CHAMBER_PALETTE.platformBase });
    
    // Platform front edge
    main.beginPath();
    main.moveTo(platformCenterX - platformWidth * 0.42, platformCenterY - 4);
    main.lineTo(platformCenterX - platformWidth * 0.42, platformCenterY + 8);
    main.quadraticCurveTo(
      platformCenterX, platformCenterY + 8 + platformDepth * 0.42,
      platformCenterX + platformWidth * 0.42, platformCenterY + 8
    );
    main.lineTo(platformCenterX + platformWidth * 0.42, platformCenterY - 4);
    main.quadraticCurveTo(
      platformCenterX, platformCenterY - 4 + platformDepth * 0.42,
      platformCenterX - platformWidth * 0.42, platformCenterY - 4
    );
    main.fill({ color: CHAMBER_PALETTE.platformTop });
    
    // Inner decorative ring
    main.ellipse(platformCenterX, platformCenterY - 4, platformWidth * 0.32, platformDepth * 0.32);
    main.stroke({ width: 1, color: CHAMBER_PALETTE.platformBorder, alpha: 0.4 });
    
    // === ARCANE CIRCLE ===
    const arcane = new Graphics();
    arcane.ellipse(platformCenterX, platformCenterY - 4, platformWidth * 0.28, platformDepth * 0.28);
    arcane.stroke({ width: 2, color: CHAMBER_PALETTE.platformGlow, alpha: 0.4 });
    
    // Inner arcane detail
    arcane.ellipse(platformCenterX, platformCenterY - 4, platformWidth * 0.18, platformDepth * 0.18);
    arcane.stroke({ width: 1, color: CHAMBER_PALETTE.platformGlow, alpha: 0.3 });
    
    // === PLATFORM GLOW ===
    const glow = new Graphics();
    glow.ellipse(platformCenterX, platformCenterY - 4, platformWidth * 0.3, platformDepth * 0.3);
    glow.fill({ color: CHAMBER_PALETTE.platformGlow, alpha: 0.08 });
    glow.filters = [new BlurFilter({ strength: 8 })];
    glow.label = 'platform-glow';
    this.glowElements.push(glow);
    
    // === SEAT MARKERS ===
    if (this.config.enableSeatMarkers) {
      this.drawSeatMarkers(platform);
    }
    
    platform.addChild(step);
    platform.addChild(main);
    platform.addChild(glow);
    platform.addChild(arcane);
    
    container.addChild(platform);
  }
  
  private drawSeatMarkers(container: Container): void {
    const { platformCenterX, platformCenterY, seatPositions } = CHAMBER_CONFIG;
    
    Object.entries(seatPositions).forEach(([position, offset]) => {
      const marker = new Graphics();
      const x = platformCenterX + offset.x;
      const y = platformCenterY + offset.y - 4;
      
      // Seat platform/pedestal
      marker.ellipse(x, y, 28, 14);
      marker.fill({ color: CHAMBER_PALETTE.floorAccent, alpha: 0.6 });
      
      // Seat border
      marker.ellipse(x, y, 28, 14);
      marker.stroke({ width: 1, color: CHAMBER_PALETTE.platformBorder, alpha: 0.4 });
      
      // Inner highlight
      marker.ellipse(x, y - 1, 20, 10);
      marker.fill({ color: CHAMBER_PALETTE.stoneLight, alpha: 0.15 });
      
      // Position indicator glow
      const posGlow = new Graphics();
      posGlow.circle(x, y, 8);
      posGlow.fill({ color: CHAMBER_PALETTE.platformGlow, alpha: 0.1 });
      posGlow.filters = [new BlurFilter({ strength: 6 })];
      posGlow.label = `seat-glow-${position}`;
      this.glowElements.push(posGlow);
      
      container.addChild(marker);
      container.addChild(posGlow);
    });
  }
  
  // ============================================================
  // ANIMATIONS
  // ============================================================
  
  private animatePlatformGlow(chamberState: string): void {
    const isActive = chamberState !== 'idle';
    const baseAlpha = isActive ? 0.15 : 0.08;
    const pulseAmount = isActive ? 0.08 : 0.03;
    const pulseSpeed = isActive ? 0.003 : 0.001;
    
    const pulse = Math.sin(this.animationTime * pulseSpeed) * pulseAmount;
    
    for (const glow of this.glowElements) {
      glow.alpha = baseAlpha + pulse;
    }
  }
  
  /**
   * Clean up
   */
  destroy(): void {
    this.container.destroy({ children: true });
    this.glowElements = [];
  }
}

export default ChamberFloorLayer;
