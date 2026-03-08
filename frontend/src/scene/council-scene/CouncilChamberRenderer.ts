/**
 * Council Chamber Renderer
 * 
 * PixiJS-based renderer for the tactical council chamber scene.
 * Renders a SNES/Chrono-style tactical chamber with:
 * - Layered depth composition (wall, pillars, floor, platform)
 * - Proper spatial enclosure and grounding
 * - Council seat positions with agent sprites
 * - Atmospheric effects (particles, torch glow)
 * 
 * ## Architecture
 * 
 * Uses the TacticalChamberComposition system which provides:
 * - Background wall layer (stone, torches, banners)
 * - Architecture layer (pillars, arches)
 * - Floor layer (perspective tiles, platform)
 * - Entity layer (agents)
 * - Effects layer (particles)
 * - Foreground layer (vignette, HUD anchors)
 * 
 * This renderer can be registered with the scene system and used
 * with SceneHost for the Little Council experience.
 */

import { 
  Container, 
  Graphics, 
  Text, 
  TextStyle,
  Sprite,
  Texture,
  Assets,
  BlurFilter,
} from 'pixi.js';
import { configurePixelRendering, PIXEL_RENDER_CONFIG } from '../pixel-assets';
import {
  TacticalChamberComposition,
  ChamberBackgroundLayer,
  ChamberArchitectureLayer,
  ChamberFloorLayer,
  ChamberForegroundLayer,
  CHAMBER_CONFIG,
  CHAMBER_PALETTE,
  getSeatWorldPosition,
} from './composition';

// ============================================================
// TYPES
// ============================================================

export interface CouncilAgent {
  id: string;
  name: string;
  role: 'strategist' | 'coordinator' | 'executor';
  position: 'left' | 'center' | 'right';
  state: 'idle' | 'thinking' | 'speaking' | 'working';
  themeColor: number;
}

export interface CouncilChamberState {
  agents: CouncilAgent[];
  activeAgentId?: string;
  isProcessing?: boolean;
  chamberState: 'idle' | 'deliberating' | 'responding' | 'complete';
}

// ============================================================
// CONSTANTS
// ============================================================

// Use shared chamber config
const CHAMBER = {
  width: CHAMBER_CONFIG.width,
  height: CHAMBER_CONFIG.height,
  floorY: CHAMBER_CONFIG.platformCenterY,
  platformWidth: CHAMBER_CONFIG.platformWidth,
  platformHeight: CHAMBER_CONFIG.platformDepth,
};

// Use shared seat positions
const SEAT_POSITIONS = CHAMBER_CONFIG.seatPositions;

// Colors - use palette
const COLORS = {
  floor: CHAMBER_PALETTE.floorDark,
  floorHighlight: CHAMBER_PALETTE.floorLight,
  platform: CHAMBER_PALETTE.platformBase,
  platformBorder: CHAMBER_PALETTE.platformBorder,
  platformGlow: CHAMBER_PALETTE.platformGlow,
  grid: CHAMBER_PALETTE.floorAccent,
  arcaneGlow: CHAMBER_PALETTE.ambientGlow,
  particle: CHAMBER_PALETTE.goldHighlight,
};

// Agent theme colors
const AGENT_COLORS: Record<string, number> = {
  strategist: 0x3b82f6, // Blue
  coordinator: 0x8b5cf6, // Purple
  executor: 0x10b981, // Green
};

// ============================================================
// COUNCIL CHAMBER RENDERER
// ============================================================

export class CouncilChamberRenderer {
  public readonly id = 'council-chamber';
  public readonly name = 'Council Chamber';
  
  // Composition system
  private composition: TacticalChamberComposition;
  private backgroundLayer: ChamberBackgroundLayer;
  private architectureLayer: ChamberArchitectureLayer;
  private floorLayer: ChamberFloorLayer;
  private foregroundLayer: ChamberForegroundLayer;
  
  // Direct layer references for entities/effects
  private agentLayer: Container;
  private effectsLayer: Container;
  
  private agents: Map<string, Container> = new Map();
  private particles: Graphics[] = [];
  
  private state: CouncilChamberState = {
    agents: [],
    chamberState: 'idle',
  };
  
  private animationTime = 0;
  
  constructor() {
    // Configure pixel rendering
    configurePixelRendering();
    
    // Create composition
    this.composition = new TacticalChamberComposition();
    
    // Create layer renderers
    this.backgroundLayer = new ChamberBackgroundLayer();
    this.architectureLayer = new ChamberArchitectureLayer({ 
      pillarCount: 4, 
      enableArches: true, 
      enableShadows: true,
      pillarStyle: 'roman',
    });
    this.floorLayer = new ChamberFloorLayer({
      tileSize: 32,
      enableGridLines: true,
      enableShading: true,
      enableSeatMarkers: true,
      pattern: 'checkered',
    });
    this.foregroundLayer = new ChamberForegroundLayer({
      enableSideColumns: true,
      enableBottomFrame: true,
      enableVignette: true,
      vignetteIntensity: 0.35,
    });
    
    // Get entity layer from composition
    const layers = this.composition.getLayers();
    this.agentLayer = layers.entityMain;
    this.effectsLayer = layers.effects;
  }
  
  // ============================================================
  // LIFECYCLE
  // ============================================================
  
  async initialize(): Promise<void> {
    const layers = this.composition.getLayers();
    
    console.log('[CouncilChamberRenderer] Initializing layers...');
    
    // Initialize all layer renderers
    this.backgroundLayer.initialize(layers.backgroundWall);
    this.architectureLayer.initialize(layers.architectureBack);
    this.floorLayer.initialize(layers.floorTiles, layers.platformShadow, layers.platform);
    this.foregroundLayer.initialize(layers.foreground);
    
    console.log('[CouncilChamberRenderer] Layers initialized');
    
    // Initialize particle effects
    this.initializeParticles();
    
    // Initial state
    this.updateLayout();
    
    console.log('[CouncilChamberRenderer] ✓ Ready');
  }
  
  update(deltaMs: number): void {
    this.animationTime += deltaMs;
    
    // Update layer animations
    this.backgroundLayer.update(deltaMs);
    this.floorLayer.update(deltaMs, this.state.chamberState);
    
    // Animate particles
    this.animateParticles(deltaMs);
    
    // Animate agents
    this.animateAgents(deltaMs);
  }
  
  destroy(): void {
    this.backgroundLayer.destroy();
    this.architectureLayer.destroy();
    this.floorLayer.destroy();
    this.foregroundLayer.destroy();
    this.composition.destroy();
    this.agents.clear();
    this.particles = [];
  }
  
  getContainer(): Container {
    return this.composition.getRoot();
  }
  
  // ============================================================
  // STATE
  // ============================================================
  
  setState(newState: CouncilChamberState): void {
    const prevAgents = this.state.agents;
    this.state = { ...newState };
    
    // Update agents if changed
    if (this.agentsChanged(prevAgents, newState.agents)) {
      this.updateAgents();
    }
    
    // Update visual state
    this.updateChamberVisuals();
  }
  
  private agentsChanged(prev: CouncilAgent[], next: CouncilAgent[]): boolean {
    if (prev.length !== next.length) return true;
    return prev.some((a, i) => 
      a.id !== next[i]?.id || 
      a.state !== next[i]?.state ||
      a.position !== next[i]?.position
    );
  }
  
  // ============================================================
  // CHAMBER RENDERING
  // ============================================================
  // 
  // NOTE: Floor, platform, wall, architecture, and foreground rendering
  // is now handled by the TacticalChamberComposition layer system:
  // - ChamberBackgroundLayer (wall, torches, banners)
  // - ChamberArchitectureLayer (pillars, arches)
  // - ChamberFloorLayer (tiles, platform)
  // - ChamberForegroundLayer (vignette, side columns)
  //
  // See: ./composition/
  //
  
  // ============================================================
  // PARTICLE EFFECTS
  // ============================================================
  
  private initializeParticles(): void {
    const particleCount = 20;
    
    for (let i = 0; i < particleCount; i++) {
      const particle = new Graphics();
      particle.circle(0, 0, 2);
      particle.fill({ color: COLORS.particle, alpha: 0.6 });
      
      // Random position
      particle.x = Math.random() * CHAMBER.width;
      particle.y = Math.random() * CHAMBER.height;
      
      // Store velocity in label (hacky but works for simple particles)
      particle.label = JSON.stringify({
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.2 - 0.1,
        phase: Math.random() * Math.PI * 2,
      });
      
      this.particles.push(particle);
      this.effectsLayer.addChild(particle);
    }
  }
  
  private animateParticles(deltaMs: number): void {
    for (const particle of this.particles) {
      try {
        const data = JSON.parse(particle.label || '{}');
        
        // Update position
        particle.x += data.vx * deltaMs * 0.1;
        particle.y += data.vy * deltaMs * 0.1;
        
        // Pulse alpha
        data.phase += deltaMs * 0.002;
        particle.alpha = 0.3 + Math.sin(data.phase) * 0.3;
        
        // Wrap around screen
        if (particle.x < 0) particle.x = CHAMBER.width;
        if (particle.x > CHAMBER.width) particle.x = 0;
        if (particle.y < 0) particle.y = CHAMBER.height;
        if (particle.y > CHAMBER.height) particle.y = 0;
        
        particle.label = JSON.stringify(data);
      } catch {
        // Ignore parse errors
      }
    }
  }
  
  // ============================================================
  // AGENT RENDERING
  // ============================================================
  
  private updateAgents(): void {
    // Clear existing agents
    this.agentLayer.removeChildren();
    this.agents.clear();
    
    // Create agent containers using new seat position system
    for (const agent of this.state.agents) {
      const agentContainer = this.createAgentSprite(agent);
      
      // Get seat position from composition system
      const seatPos = getSeatWorldPosition(agent.position);
      agentContainer.x = seatPos.x;
      agentContainer.y = seatPos.y - 56; // Offset sprite above seat
      
      // Apply depth-based scale for perspective
      const depthScale = seatPos.scale * 1.5; // Base scale + perspective
      agentContainer.scale.set(depthScale);
      
      this.agents.set(agent.id, agentContainer);
      this.agentLayer.addChild(agentContainer);
    }
  }
  
  private createAgentSprite(agent: CouncilAgent): Container {
    const container = new Container();
    container.label = agent.id;
    
    // Placeholder sprite (colored rectangle with icon)
    const sprite = new Graphics();
    const color = AGENT_COLORS[agent.role] || 0x888888;
    
    // Body shape (simple pixel-style character)
    sprite.roundRect(-16, -48, 32, 48, 4);
    sprite.fill({ color: color, alpha: 0.9 });
    sprite.stroke({ width: 2, color: 0xffffff, alpha: 0.3 });
    
    // Head
    sprite.circle(0, -36, 10);
    sprite.fill({ color: 0xffeaa7 }); // Skin tone placeholder
    
    // Eyes (simple dots)
    sprite.circle(-3, -38, 2);
    sprite.circle(3, -38, 2);
    sprite.fill({ color: 0x2d3436 });
    
    container.addChild(sprite);
    
    // Name label below
    const labelStyle = new TextStyle({
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: 10,
      fill: 0xffffff,
      align: 'center',
    });
    
    const nameLabel = new Text({ text: agent.name, style: labelStyle });
    nameLabel.anchor.set(0.5, 0);
    nameLabel.y = 8;
    container.addChild(nameLabel);
    
    // State indicator
    const stateIndicator = this.createStateIndicator(agent.state, color);
    stateIndicator.y = -60;
    container.addChild(stateIndicator);
    
    // Note: Scale is set in updateAgents() based on seat depth
    
    return container;
  }
  
  private createStateIndicator(state: string, color: number): Container {
    const indicator = new Container();
    
    if (state === 'idle') return indicator;
    
    const bubble = new Graphics();
    
    if (state === 'thinking') {
      // Thinking dots
      for (let i = 0; i < 3; i++) {
        bubble.circle(-8 + i * 8, 0, 3);
      }
      bubble.fill({ color: 0xffd700, alpha: 0.8 });
    } else if (state === 'speaking') {
      // Speech bubble
      bubble.roundRect(-20, -10, 40, 20, 4);
      bubble.fill({ color: 0xffffff, alpha: 0.9 });
      bubble.moveTo(0, 10);
      bubble.lineTo(-5, 10);
      bubble.lineTo(0, 18);
      bubble.fill({ color: 0xffffff, alpha: 0.9 });
    } else if (state === 'working') {
      // Gear/cog icon simplified
      bubble.circle(0, 0, 8);
      bubble.fill({ color: color, alpha: 0.8 });
      bubble.stroke({ width: 2, color: 0xffffff });
    }
    
    indicator.addChild(bubble);
    return indicator;
  }
  
  private animateAgents(deltaMs: number): void {
    this.agents.forEach((container, agentId) => {
      const agent = this.state.agents.find(a => a.id === agentId);
      if (!agent) return;
      
      const isActive = this.state.activeAgentId === agentId;
      
      // Get base scale from seat position
      const seatPos = getSeatWorldPosition(agent.position);
      const baseScale = seatPos.scale * 1.5;
      
      // Subtle breathing animation
      const breathe = Math.sin(this.animationTime * 0.002) * 0.03;
      container.scale.set(baseScale + breathe);
      
      // Active agent gets a bounce
      if (isActive && agent.state === 'speaking') {
        const bounce = Math.sin(this.animationTime * 0.01) * 2;
        container.y = seatPos.y - 56 + bounce * 0.1;
      } else {
        // Reset Y position
        container.y = seatPos.y - 56;
      }
      
      // Dim non-active agents when someone is speaking
      if (this.state.activeAgentId && !isActive) {
        container.alpha = 0.6;
      } else {
        container.alpha = 1.0;
      }
    });
  }
  
  // ============================================================
  // VISUAL UPDATES
  // ============================================================
  
  private updateChamberVisuals(): void {
    // Update particle intensity based on chamber state
    const showParticles = this.state.chamberState !== 'idle';
    this.effectsLayer.alpha = showParticles ? 1.0 : 0.5;
    
    // Note: Platform glow is now animated by ChamberFloorLayer
    // based on chamberState passed to update()
  }
  
  private updateLayout(): void {
    // Composition handles its own layout
    // No additional centering needed
  }
}

// ============================================================
// FACTORY
// ============================================================

/**
 * Create a new council chamber renderer instance
 */
export function createCouncilChamberRenderer(): CouncilChamberRenderer {
  return new CouncilChamberRenderer();
}

export default CouncilChamberRenderer;
