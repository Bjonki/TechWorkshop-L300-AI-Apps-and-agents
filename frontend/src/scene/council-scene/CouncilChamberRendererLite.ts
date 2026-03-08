/**
 * Council Chamber Renderer (Lite)
 * 
 * A simplified, PixiJS 8-compatible renderer for the tactical council chamber.
 * Uses proven rendering patterns from MinimalTacticalScene.
 * 
 * This replaces the complex layer system that used PixiJS 7 API patterns
 * (beginPath, closePath, setStrokeStyle) which don't work in PixiJS 8.
 */

import { 
  Container, 
  Graphics, 
  Text, 
  TextStyle,
} from 'pixi.js';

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

const SCENE_WIDTH = 640;
const SCENE_HEIGHT = 480;

// Colors
const COLORS = {
  background: 0x1a1a2e,
  wallDark: 0x1a1425,
  wallMid: 0x252035,
  floorDark: 0x1e1a28,
  floorMid: 0x2a2438,
  platformBase: 0x252040,
  platformBorder: 0xd4a853,
  platformGlow: 0x8b5cf6,
  particle: 0xd4a853,
};

// Agent positions on platform
const AGENT_POSITIONS = {
  left: { x: 200, y: 300, scale: 0.9 },
  center: { x: 320, y: 260, scale: 1.0 },
  right: { x: 440, y: 300, scale: 0.9 },
};

// Agent role colors
const AGENT_COLORS: Record<string, number> = {
  strategist: 0x3b82f6, // Blue
  coordinator: 0x8b5cf6, // Purple
  executor: 0x10b981, // Green
};

// ============================================================
// COUNCIL CHAMBER RENDERER LITE
// ============================================================

export class CouncilChamberRendererLite {
  public readonly id = 'council-chamber-lite';
  public readonly name = 'Council Chamber (Lite)';
  
  private root: Container;
  private agentContainer: Container;
  private particleContainer: Container;
  private agents: Map<string, Container> = new Map();
  private particles: Graphics[] = [];
  
  private state: CouncilChamberState = {
    agents: [],
    chamberState: 'idle',
  };
  
  private animationTime = 0;
  
  constructor() {
    this.root = new Container();
    this.root.label = 'council-chamber-lite';
    
    this.agentContainer = new Container();
    this.agentContainer.label = 'agents';
    
    this.particleContainer = new Container();
    this.particleContainer.label = 'particles';
  }
  
  // ============================================================
  // LIFECYCLE
  // ============================================================
  
  async initialize(): Promise<void> {
    console.log('[CouncilChamberRendererLite] Initializing...');
    
    // 1. Draw background wall
    this.drawBackground();
    
    // 2. Draw floor
    this.drawFloor();
    
    // 3. Draw platform
    this.drawPlatform();
    
    // 4. Add agent container
    this.root.addChild(this.agentContainer);
    
    // 5. Add particles
    this.root.addChild(this.particleContainer);
    this.initializeParticles();
    
    // 6. Draw frame elements
    this.drawFrameElements();
    
    console.log('[CouncilChamberRendererLite] ✓ Ready');
  }
  
  update(deltaMs: number): void {
    this.animationTime += deltaMs;
    this.animateParticles(deltaMs);
    this.animateAgents(deltaMs);
  }
  
  destroy(): void {
    this.root.destroy({ children: true });
    this.agents.clear();
    this.particles = [];
  }
  
  getContainer(): Container {
    return this.root;
  }
  
  // ============================================================
  // STATE
  // ============================================================
  
  setState(newState: CouncilChamberState): void {
    const prevAgents = this.state.agents;
    this.state = { ...newState };
    
    if (this.agentsChanged(prevAgents, newState.agents)) {
      this.updateAgents();
    }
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
  // RENDERING - Using PixiJS 8 API (proven patterns)
  // ============================================================
  
  private drawBackground(): void {
    // Dark blue gradient background
    const bg = new Graphics();
    bg.rect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
    bg.fill({ color: COLORS.background });
    this.root.addChild(bg);
    
    // Wall section (top half)
    const wall = new Graphics();
    wall.rect(0, 0, SCENE_WIDTH, 200);
    wall.fill({ color: COLORS.wallDark });
    this.root.addChild(wall);
    
    // Wall highlight strip
    const wallHighlight = new Graphics();
    wallHighlight.rect(0, 120, SCENE_WIDTH, 60);
    wallHighlight.fill({ color: COLORS.wallMid, alpha: 0.5 });
    this.root.addChild(wallHighlight);
    
    console.log('[CouncilChamberRendererLite] Background drawn');
  }
  
  private drawFloor(): void {
    // Floor base
    const floor = new Graphics();
    floor.rect(0, 200, SCENE_WIDTH, 280);
    floor.fill({ color: COLORS.floorDark });
    this.root.addChild(floor);
    
    // Floor tiles (checkered pattern using multiple rects)
    const tileSize = 40;
    const rows = 7;
    const cols = 16;
    
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const isDark = (row + col) % 2 === 0;
        if (!isDark) {
          const tile = new Graphics();
          const x = col * tileSize;
          const y = 200 + row * tileSize;
          tile.rect(x, y, tileSize, tileSize);
          tile.fill({ color: COLORS.floorMid, alpha: 0.5 });
          this.root.addChild(tile);
        }
      }
    }
    
    console.log('[CouncilChamberRendererLite] Floor drawn');
  }
  
  private drawPlatform(): void {
    // Platform shadow
    const shadow = new Graphics();
    shadow.ellipse(320, 360, 180, 50);
    shadow.fill({ color: 0x000000, alpha: 0.3 });
    this.root.addChild(shadow);
    
    // Platform base (outer ring)
    const outer = new Graphics();
    outer.ellipse(320, 340, 180, 60);
    outer.fill({ color: COLORS.platformBase });
    outer.stroke({ width: 2, color: COLORS.platformBorder, alpha: 0.6 });
    this.root.addChild(outer);
    
    // Platform top (inner)
    const inner = new Graphics();
    inner.ellipse(320, 330, 150, 50);
    inner.fill({ color: 0x353050 });
    inner.stroke({ width: 2, color: COLORS.platformGlow, alpha: 0.4 });
    this.root.addChild(inner);
    
    // Center glow decoration
    const glow = new Graphics();
    glow.circle(320, 320, 20);
    glow.fill({ color: COLORS.platformGlow, alpha: 0.3 });
    this.root.addChild(glow);
    
    console.log('[CouncilChamberRendererLite] Platform drawn');
  }
  
  private drawFrameElements(): void {
    // Corner decorations (simple L-brackets)
    const corners = [
      { x: 10, y: 10, flipX: 1, flipY: 1 },
      { x: SCENE_WIDTH - 10, y: 10, flipX: -1, flipY: 1 },
      { x: 10, y: SCENE_HEIGHT - 10, flipX: 1, flipY: -1 },
      { x: SCENE_WIDTH - 10, y: SCENE_HEIGHT - 10, flipX: -1, flipY: -1 },
    ];
    
    corners.forEach(corner => {
      const bracket = new Graphics();
      // Horizontal arm
      bracket.rect(corner.x, corner.y, 30 * corner.flipX, 3);
      bracket.fill({ color: COLORS.platformBorder, alpha: 0.5 });
      // Vertical arm
      bracket.rect(corner.x, corner.y, 3, 30 * corner.flipY);
      bracket.fill({ color: COLORS.platformBorder, alpha: 0.5 });
      this.root.addChild(bracket);
    });
    
    console.log('[CouncilChamberRendererLite] Frame elements drawn');
  }
  
  // ============================================================
  // PARTICLES
  // ============================================================
  
  private initializeParticles(): void {
    const particleCount = 15;
    
    for (let i = 0; i < particleCount; i++) {
      const particle = new Graphics();
      particle.circle(0, 0, 2);
      particle.fill({ color: COLORS.particle, alpha: 0.6 });
      
      particle.x = Math.random() * SCENE_WIDTH;
      particle.y = Math.random() * SCENE_HEIGHT;
      
      // Store velocity data
      particle.label = JSON.stringify({
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.2 - 0.1,
        phase: Math.random() * Math.PI * 2,
      });
      
      this.particles.push(particle);
      this.particleContainer.addChild(particle);
    }
  }
  
  private animateParticles(deltaMs: number): void {
    for (const particle of this.particles) {
      try {
        const data = JSON.parse(particle.label || '{}');
        
        particle.x += data.vx * deltaMs * 0.1;
        particle.y += data.vy * deltaMs * 0.1;
        
        data.phase += deltaMs * 0.002;
        particle.alpha = 0.3 + Math.sin(data.phase) * 0.3;
        
        // Wrap around
        if (particle.x < 0) particle.x = SCENE_WIDTH;
        if (particle.x > SCENE_WIDTH) particle.x = 0;
        if (particle.y < 0) particle.y = SCENE_HEIGHT;
        if (particle.y > SCENE_HEIGHT) particle.y = 0;
        
        particle.label = JSON.stringify(data);
      } catch {
        // Ignore
      }
    }
  }
  
  // ============================================================
  // AGENTS
  // ============================================================
  
  private updateAgents(): void {
    this.agentContainer.removeChildren();
    this.agents.clear();
    
    for (const agent of this.state.agents) {
      const agentSprite = this.createAgentSprite(agent);
      const pos = AGENT_POSITIONS[agent.position];
      
      agentSprite.x = pos.x;
      agentSprite.y = pos.y;
      agentSprite.scale.set(pos.scale);
      
      this.agents.set(agent.id, agentSprite);
      this.agentContainer.addChild(agentSprite);
    }
  }
  
  private createAgentSprite(agent: CouncilAgent): Container {
    const container = new Container();
    container.label = agent.id;
    
    const color = AGENT_COLORS[agent.role] || 0x888888;
    
    // Body
    const body = new Graphics();
    body.roundRect(-20, -50, 40, 55, 4);
    body.fill({ color: color, alpha: 0.9 });
    body.stroke({ width: 2, color: 0xffffff, alpha: 0.3 });
    container.addChild(body);
    
    // Head
    const head = new Graphics();
    head.circle(0, -60, 14);
    head.fill({ color: 0xffeaa7 }); // Skin tone
    head.stroke({ width: 1, color: 0xffffff, alpha: 0.2 });
    container.addChild(head);
    
    // Speaking indicator
    if (agent.state === 'speaking') {
      const indicator = new Graphics();
      indicator.circle(0, -85, 8);
      indicator.fill({ color: 0xffd700, alpha: 0.8 });
      container.addChild(indicator);
    }
    
    // Thinking indicator
    if (agent.state === 'thinking') {
      const dots = new Graphics();
      for (let i = 0; i < 3; i++) {
        dots.circle(-10 + i * 10, -85, 3);
        dots.fill({ color: 0xffffff, alpha: 0.6 });
      }
      container.addChild(dots);
    }
    
    return container;
  }
  
  private animateAgents(deltaMs: number): void {
    this.agents.forEach((container, id) => {
      const agent = this.state.agents.find(a => a.id === id);
      if (!agent) return;
      
      // Floating animation for active agents
      if (agent.state === 'speaking' || agent.state === 'thinking') {
        const floatOffset = Math.sin(this.animationTime * 0.003) * 3;
        container.y = AGENT_POSITIONS[agent.position].y + floatOffset;
      }
    });
  }
}

export default CouncilChamberRendererLite;
