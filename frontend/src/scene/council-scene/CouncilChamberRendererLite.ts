/**
 * Council Chamber Renderer (Lite)
 * 
 * A simplified, PixiJS 8-compatible renderer for the tactical council chamber.
 * Uses proven rendering patterns from MinimalTacticalScene.
 * 
 * This replaces the complex layer system that used PixiJS 7 API patterns
 * (beginPath, closePath, setStrokeStyle) which don't work in PixiJS 8.
 * 
 * FANTASY AVATAR INTEGRATION:
 * Uses the character rendering system from ./entities/characters/ to display
 * role-driven fantasy avatars for each council member:
 * - Strategus: Sage-Scholar (blue robes, scrolls, contemplative)
 * - Orchestron: Royal-Commander (purple regalia, crown, commanding)
 * - Fabricius: Forge-Smith (green work clothes, tools, energetic)
 */

import { 
  Container, 
  Graphics, 
  Text, 
  TextStyle,
} from 'pixi.js';
import {
  generateCharacterFrames,
  isCouncilCharacter,
  getCharacterRenderer,
} from '../entities/characters/CharacterFactory';
import { CHARACTER_DIMENSIONS } from '../entities/characters/CharacterConstants';
import type {
  CharacterFrameSet,
  CharacterAnimationState,
  ICharacterRenderer,
} from '../entities/characters/CharacterTypes';
import {
  agentIdToCharacterId,
  positionToCharacterId,
  getAgentThemeColor,
  getAgentAccentColor,
  type CouncilAvatarConfig,
  getAvatarConfigByAgentId,
} from '../entities/characters/CouncilAvatarConfig';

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

/**
 * LABEL VISIBILITY:
 * Scene-attached PixiJS labels are disabled by default.
 * The HTML overlay labels in TacticalCouncilChamber.tsx provide
 * clearer text rendering with better styling (backdrop blur, state indicators).
 * Set to true to re-enable scene labels for debugging or alternate styling.
 */
const SHOW_SCENE_LABELS = false;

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
  
  // Store character renderers (NOT pre-generated frames)
  // This allows us to generate fresh frames on demand without cloning issues
  private characterRenderers: Map<string, ICharacterRenderer> = new Map();
  // Current frame index per agent for animation
  private agentFrameIndices: Map<string, number> = new Map();
  private agentFrameTimers: Map<string, number> = new Map();
  
  // Idle animation effects storage (separate from avatar for smooth updates)
  private idleEffects: Map<string, Container> = new Map();
  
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
    
    // 1. Pre-generate fantasy character frames for all council members
    this.initializeCharacterFrames();
    
    // 2. Draw background wall
    this.drawBackground();
    
    // 3. Draw floor
    this.drawFloor();
    
    // 4. Draw platform
    this.drawPlatform();
    
    // 5. Add agent container
    this.root.addChild(this.agentContainer);
    
    // 6. Add particles
    this.root.addChild(this.particleContainer);
    this.initializeParticles();
    
    // 7. Draw frame elements
    this.drawFrameElements();
    
    console.log('[CouncilChamberRendererLite] ✓ Ready with fantasy avatars');
  }
  
  /**
   * Load character renderers for all council members.
   * We store the renderers (not pre-generated frames) so we can generate
   * fresh frames on demand without PixiJS container reparenting issues.
   */
  private initializeCharacterFrames(): void {
    const characters = ['strategus', 'orchestron', 'fabricius'];
    
    for (const charId of characters) {
      try {
        const renderer = getCharacterRenderer(charId);
        if (renderer) {
          this.characterRenderers.set(charId, renderer);
          console.log(`[CouncilChamberRendererLite] Loaded fantasy avatar renderer: ${charId}`);
        }
      } catch (error) {
        console.warn(`[CouncilChamberRendererLite] Failed to load ${charId}, using fallback`);
      }
    }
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
    
    // Map agent ID/role to character ID for fantasy avatar lookup
    const characterId = this.getCharacterIdForAgent(agent);
    const renderer = this.characterRenderers.get(characterId);
    
    // Try to use fantasy avatar from character system
    if (renderer) {
      const avatarContainer = this.createFantasyAvatar(agent, renderer);
      container.addChild(avatarContainer);
      
      // Add role-specific glow effect
      this.addRoleGlow(container, agent);
      
      // Add state indicator above avatar
      this.addStateIndicator(container, agent);
      
      // Add idle animation effects (separate layer for smooth updates)
      this.createIdleEffects(container, agent);
      
      // Add name label below (disabled by default - HTML labels preferred)
      if (SHOW_SCENE_LABELS) {
        this.addNameLabel(container, agent, characterId);
      }
    } else {
      // Fallback to simple placeholder if character not found
      this.createFallbackSprite(container, agent);
    }
    
    return container;
  }
  
  /**
   * Create the fantasy avatar container using the character renderer.
   * Generates a fresh frame each time to avoid PixiJS container reparenting issues.
   */
  private createFantasyAvatar(agent: CouncilAgent, renderer: ICharacterRenderer): Container {
    const avatarContainer = new Container();
    avatarContainer.label = 'fantasy-avatar';
    
    // Map agent state to character animation state
    const animState = this.mapAgentStateToAnimation(agent.state);
    
    // Get current frame index for this agent
    const frameIndex = this.agentFrameIndices.get(agent.id) || 0;
    
    // Generate a fresh frame (no caching - avoids container reparenting issues)
    const frame = renderer.generateFrame(animState, frameIndex % 4, 4);
    
    // Position the frame container (using shared constants)
    frame.container.x = -CHARACTER_DIMENSIONS.frameWidth / 2;
    frame.container.y = -CHARACTER_DIMENSIONS.frameHeight;
    
    avatarContainer.addChild(frame.container);
    
    return avatarContainer;
  }
  
  /**
   * Add role-specific glow effect around the avatar
   */
  private addRoleGlow(container: Container, agent: CouncilAgent): void {
    const themeColor = getAgentThemeColor(agent.id) || AGENT_COLORS[agent.role];
    const isActive = agent.state === 'speaking' || agent.state === 'working';
    
    const glow = new Graphics();
    glow.label = 'role-glow';
    
    // Outer glow ellipse
    glow.ellipse(0, -24, 24, 12);
    glow.fill({ color: themeColor, alpha: isActive ? 0.4 : 0.2 });
    
    // Insert at back
    container.addChildAt(glow, 0);
  }
  
  /**
   * Add state indicator above the avatar
   */
  private addStateIndicator(container: Container, agent: CouncilAgent): void {
    const indicator = new Container();
    indicator.label = 'state-indicator';
    indicator.y = -70; // Above the avatar head
    
    const themeColor = getAgentThemeColor(agent.id) || AGENT_COLORS[agent.role];
    const accentColor = getAgentAccentColor(agent.id) || 0xffd700;
    
    switch (agent.state) {
      case 'speaking':
        // Speech bubble indicator
        const speechBubble = new Graphics();
        speechBubble.roundRect(-12, -8, 24, 16, 4);
        speechBubble.fill({ color: 0xffffff, alpha: 0.9 });
        speechBubble.stroke({ width: 1, color: themeColor });
        
        // Speech lines
        for (let i = 0; i < 3; i++) {
          speechBubble.rect(-6 + i * 5, -3, 3, 1);
          speechBubble.fill({ color: themeColor, alpha: 0.6 });
        }
        
        // Tail pointing down
        speechBubble.moveTo(-3, 8);
        speechBubble.lineTo(0, 14);
        speechBubble.lineTo(3, 8);
        speechBubble.fill({ color: 0xffffff, alpha: 0.9 });
        
        indicator.addChild(speechBubble);
        break;
        
      case 'thinking':
        // Thought bubble (dots)
        const thoughts = new Graphics();
        for (let i = 0; i < 3; i++) {
          const size = 3 + i * 0.5;
          thoughts.circle(-8 + i * 8, 0, size);
          thoughts.fill({ color: accentColor, alpha: 0.8 - i * 0.1 });
        }
        indicator.addChild(thoughts);
        break;
        
      case 'working':
        // Gear indicator
        const gear = new Graphics();
        gear.circle(0, 0, 8);
        gear.fill({ color: accentColor });
        
        // Gear teeth
        for (let i = 0; i < 6; i++) {
          const angle = (i * Math.PI) / 3;
          gear.circle(
            Math.cos(angle) * 11,
            Math.sin(angle) * 11,
            2
          );
          gear.fill({ color: accentColor });
        }
        
        // Center hole
        gear.circle(0, 0, 3);
        gear.fill({ color: 0xffffff, alpha: 0.5 });
        
        indicator.addChild(gear);
        break;
        
      case 'idle':
      default:
        // No indicator for idle state
        break;
    }
    
    container.addChild(indicator);
  }
  
  /**
   * Add name label below the avatar
   */
  private addNameLabel(container: Container, agent: CouncilAgent, characterId: string): void {
    const config = getAvatarConfigByAgentId(agent.id);
    const displayName = config?.name || agent.name;
    
    const style = new TextStyle({
      fontFamily: '"Press Start 2P", "Courier New", monospace',
      fontSize: 8,
      fill: 0xffffff,
      align: 'center',
      dropShadow: {
        color: 0x000000,
        blur: 0,
        angle: Math.PI / 4,
        distance: 1,
      },
    });
    
    const label = new Text({ text: displayName, style });
    label.anchor.set(0.5, 0);
    label.y = 8; // Below the avatar
    
    container.addChild(label);
  }
  
  /**
   * Create fallback simple sprite if character system unavailable
   */
  private createFallbackSprite(container: Container, agent: CouncilAgent): void {
    const color = AGENT_COLORS[agent.role] || 0x888888;
    
    // Simple body
    const body = new Graphics();
    body.roundRect(-20, -50, 40, 55, 4);
    body.fill({ color: color, alpha: 0.9 });
    body.stroke({ width: 2, color: 0xffffff, alpha: 0.3 });
    container.addChild(body);
    
    // Simple head
    const head = new Graphics();
    head.circle(0, -60, 14);
    head.fill({ color: 0xffeaa7 });
    head.stroke({ width: 1, color: 0xffffff, alpha: 0.2 });
    container.addChild(head);
    
    console.warn(`[CouncilChamberRendererLite] Using fallback sprite for ${agent.id}`);
  }
  
  /**
   * Get character ID from agent data
   */
  private getCharacterIdForAgent(agent: CouncilAgent): string {
    // Try by agent ID first
    const byId = agentIdToCharacterId(agent.id);
    if (this.characterRenderers.has(byId)) {
      return byId;
    }
    
    // Fall back to position mapping
    return positionToCharacterId(agent.position);
  }
  
  /**
   * Map agent state to character animation state
   */
  private mapAgentStateToAnimation(state: CouncilAgent['state']): CharacterAnimationState {
    switch (state) {
      case 'speaking':
        return 'speaking';
      case 'thinking':
        return 'thinking';
      case 'working':
        return 'working';
      case 'idle':
      default:
        return 'idle';
    }
  }
  
  private animateAgents(deltaMs: number): void {
    // Animation frame timing (ms per frame)
    const FRAME_DURATION = 250;
    
    this.agents.forEach((container, id) => {
      const agent = this.state.agents.find(a => a.id === id);
      if (!agent) return;
      
      // Update frame timer
      const prevTimer = this.agentFrameTimers.get(id) || 0;
      const newTimer = prevTimer + deltaMs;
      this.agentFrameTimers.set(id, newTimer);
      
      // Advance frame when timer exceeds duration
      if (newTimer >= FRAME_DURATION) {
        const prevFrame = this.agentFrameIndices.get(id) || 0;
        this.agentFrameIndices.set(id, prevFrame + 1);
        this.agentFrameTimers.set(id, newTimer % FRAME_DURATION);
        
        // Rebuild avatar with new frame
        this.updateAgentAvatar(container, agent);
      }
      
      // Floating animation for active agents
      if (agent.state === 'speaking' || agent.state === 'thinking') {
        const floatOffset = Math.sin(this.animationTime * 0.003) * 3;
        container.y = AGENT_POSITIONS[agent.position].y + floatOffset;
      }
      
      // Pulse glow for active agents
      const glowLayer = container.getChildByLabel('role-glow') as Graphics;
      if (glowLayer && (agent.state === 'speaking' || agent.state === 'working')) {
        const pulse = 0.3 + Math.sin(this.animationTime * 0.005) * 0.15;
        glowLayer.alpha = pulse;
      }
      
      // Rotate gear for working state
      const indicator = container.getChildByLabel('state-indicator');
      if (indicator && agent.state === 'working') {
        indicator.rotation = this.animationTime * 0.002;
      }
      
      // Update idle animation effects (continuous, time-based)
      this.updateIdleEffects(agent.id, agent.role);
    });
  }
  
  /**
   * Update just the avatar portion of an agent container
   */
  private updateAgentAvatar(container: Container, agent: CouncilAgent): void {
    const characterId = this.getCharacterIdForAgent(agent);
    const renderer = this.characterRenderers.get(characterId);
    
    if (!renderer) return;
    
    // Find and remove old avatar
    const oldAvatar = container.getChildByLabel('fantasy-avatar');
    if (oldAvatar) {
      oldAvatar.destroy({ children: true }); // Properly destroy to free memory
      container.removeChild(oldAvatar);
    }
    
    // Create new avatar with updated frame
    const newAvatar = this.createFantasyAvatar(agent, renderer);
    container.addChildAt(newAvatar, 1); // Insert after glow, before indicators
  }
  
  // ============================================================
  // IDLE ANIMATION EFFECTS
  // ============================================================
  
  /**
   * Create role-specific idle animation effects.
   * These are separate Graphics objects that can be animated smoothly
   * without regenerating the character sprite.
   */
  private createIdleEffects(container: Container, agent: CouncilAgent): void {
    const effectsContainer = new Container();
    effectsContainer.label = 'idle-effects';
    
    // Create role-specific effect graphics
    switch (agent.role) {
      case 'strategist':
        this.createStrategistEffects(effectsContainer);
        break;
      case 'coordinator':
        this.createCoordinatorEffects(effectsContainer);
        break;
      case 'executor':
        this.createExecutorEffects(effectsContainer);
        break;
    }
    
    container.addChild(effectsContainer);
    this.idleEffects.set(agent.id, effectsContainer);
  }
  
  /**
   * Strategus - Floating scholarly magic particles
   * Style: Calm, analytical, slow-moving blue glyphs
   */
  private createStrategistEffects(container: Container): void {
    // Create 3 floating glyph particles
    for (let i = 0; i < 3; i++) {
      const particle = new Graphics();
      particle.label = `glyph-${i}`;
      
      // Draw a small glowing glyph circle
      particle.circle(0, 0, 2);
      particle.fill({ color: 0x88ccff, alpha: 0.7 });
      
      // Outer glow
      particle.circle(0, 0, 4);
      particle.fill({ color: 0x3b82f6, alpha: 0.3 });
      
      // Store initial angle for animation
      (particle as Graphics & { baseAngle: number }).baseAngle = (i / 3) * Math.PI * 2;
      
      container.addChild(particle);
    }
    
    // Add a subtle staff glow overlay
    const staffGlow = new Graphics();
    staffGlow.label = 'staff-glow';
    staffGlow.circle(-10, -30, 3);
    staffGlow.fill({ color: 0x88ccff, alpha: 0.4 });
    container.addChild(staffGlow);
  }
  
  /**
   * Orchestron - Authority aura with orbiting ring
   * Style: Controlled, authoritative purple pulse
   */
  private createCoordinatorEffects(container: Container): void {
    // Central aura pulse
    const aura = new Graphics();
    aura.label = 'aura-pulse';
    aura.ellipse(0, -24, 20, 10);
    aura.fill({ color: 0x8b5cf6, alpha: 0.15 });
    container.addChild(aura);
    
    // Crown glow accent
    const crownGlow = new Graphics();
    crownGlow.label = 'crown-glow';
    crownGlow.ellipse(0, -44, 8, 4);
    crownGlow.fill({ color: 0xd4a853, alpha: 0.4 });
    container.addChild(crownGlow);
    
    // Orbiting command sigil
    const sigil = new Graphics();
    sigil.label = 'orbit-sigil';
    sigil.circle(0, 0, 2.5);
    sigil.fill({ color: 0xd4a853, alpha: 0.8 });
    sigil.circle(0, 0, 4);
    sigil.fill({ color: 0x8b5cf6, alpha: 0.3 });
    container.addChild(sigil);
  }
  
  /**
   * Fabricius - Forge sparks and mechanical energy
   * Style: Energetic but contained, warm orange/green sparks
   */
  private createExecutorEffects(container: Container): void {
    // Create 4 spark particles
    for (let i = 0; i < 4; i++) {
      const spark = new Graphics();
      spark.label = `spark-${i}`;
      
      // Small bright spark
      spark.circle(0, 0, 1.5);
      spark.fill({ color: 0xffaa00, alpha: 0.9 });
      
      // Spark glow
      spark.circle(0, 0, 3);
      spark.fill({ color: 0xff6600, alpha: 0.3 });
      
      // Store random phase for variation
      (spark as Graphics & { phase: number }).phase = Math.random() * Math.PI * 2;
      (spark as Graphics & { speed: number }).speed = 0.8 + Math.random() * 0.4;
      
      container.addChild(spark);
    }
    
    // Hammer head glow
    const hammerGlow = new Graphics();
    hammerGlow.label = 'hammer-glow';
    hammerGlow.circle(-12, -36, 4);
    hammerGlow.fill({ color: 0x10b981, alpha: 0.3 });
    container.addChild(hammerGlow);
  }
  
  /**
   * Update idle animation effects using continuous time.
   * Called every frame for smooth animation.
   */
  private updateIdleEffects(agentId: string, role: CouncilAgent['role']): void {
    const effectsContainer = this.idleEffects.get(agentId);
    if (!effectsContainer) return;
    
    const time = this.animationTime;
    
    switch (role) {
      case 'strategist':
        this.updateStrategistEffects(effectsContainer, time);
        break;
      case 'coordinator':
        this.updateCoordinatorEffects(effectsContainer, time);
        break;
      case 'executor':
        this.updateExecutorEffects(effectsContainer, time);
        break;
    }
  }
  
  /**
   * Strategus: Slow orbiting glyphs + gentle staff pulse
   */
  private updateStrategistEffects(container: Container, time: number): void {
    const orbitRadius = 18;
    const orbitSpeed = 0.0008; // Very slow for contemplative feel
    const floatSpeed = 0.002;
    
    // Update each glyph particle
    for (let i = 0; i < 3; i++) {
      const glyph = container.getChildByLabel(`glyph-${i}`) as Graphics & { baseAngle: number };
      if (glyph) {
        const angle = glyph.baseAngle + time * orbitSpeed;
        const floatY = Math.sin(time * floatSpeed + i) * 3;
        
        glyph.x = Math.cos(angle) * orbitRadius;
        glyph.y = -28 + Math.sin(angle) * (orbitRadius * 0.4) + floatY;
        
        // Subtle alpha pulse
        glyph.alpha = 0.6 + Math.sin(time * 0.003 + i * 0.5) * 0.3;
      }
    }
    
    // Staff glow pulse
    const staffGlow = container.getChildByLabel('staff-glow') as Graphics;
    if (staffGlow) {
      const pulse = 0.3 + Math.sin(time * 0.004) * 0.2;
      staffGlow.alpha = pulse;
      staffGlow.scale.set(0.9 + Math.sin(time * 0.003) * 0.15);
    }
  }
  
  /**
   * Orchestron: Pulsing aura + orbiting command sigil
   */
  private updateCoordinatorEffects(container: Container, time: number): void {
    const orbitSpeed = 0.001; // Controlled, deliberate
    const pulseSpeed = 0.003;
    
    // Aura pulse
    const aura = container.getChildByLabel('aura-pulse') as Graphics;
    if (aura) {
      const pulse = 0.1 + Math.sin(time * pulseSpeed) * 0.08;
      aura.alpha = pulse;
      aura.scale.set(0.95 + Math.sin(time * pulseSpeed * 0.5) * 0.1);
    }
    
    // Crown glow pulse (slower, more regal)
    const crownGlow = container.getChildByLabel('crown-glow') as Graphics;
    if (crownGlow) {
      const glow = 0.3 + Math.sin(time * 0.002) * 0.15;
      crownGlow.alpha = glow;
    }
    
    // Orbiting sigil
    const sigil = container.getChildByLabel('orbit-sigil') as Graphics;
    if (sigil) {
      const angle = time * orbitSpeed;
      const radius = 22;
      sigil.x = Math.cos(angle) * radius;
      sigil.y = -32 + Math.sin(angle) * (radius * 0.35);
      sigil.alpha = 0.7 + Math.sin(time * 0.004) * 0.2;
    }
  }
  
  /**
   * Fabricius: Rising sparks + hammer glow
   */
  private updateExecutorEffects(container: Container, time: number): void {
    // Update each spark with rising/falling motion
    for (let i = 0; i < 4; i++) {
      const spark = container.getChildByLabel(`spark-${i}`) as Graphics & { phase: number; speed: number };
      if (spark) {
        // Sparks rise and reset in a cycle
        const cycleTime = (time * spark.speed * 0.003 + spark.phase) % (Math.PI * 2);
        const normalizedCycle = cycleTime / (Math.PI * 2);
        
        // Horizontal spread
        const spreadX = (i - 1.5) * 6 + Math.sin(time * 0.005 + i) * 2;
        
        // Vertical rise (starts from bottom, rises up, then resets)
        const baseY = -20;
        const riseHeight = 25;
        const riseY = baseY + riseHeight * (1 - normalizedCycle);
        
        spark.x = spreadX;
        spark.y = riseY;
        
        // Fade out as spark rises
        spark.alpha = 0.9 * (1 - normalizedCycle * 0.7);
        
        // Random flicker
        if (Math.random() > 0.95) {
          spark.alpha *= 0.5;
        }
      }
    }
    
    // Hammer glow pulse (energetic)
    const hammerGlow = container.getChildByLabel('hammer-glow') as Graphics;
    if (hammerGlow) {
      const pulse = 0.25 + Math.sin(time * 0.006) * 0.15;
      hammerGlow.alpha = pulse;
      // Subtle size pulse
      const scale = 0.9 + Math.sin(time * 0.008) * 0.2;
      hammerGlow.scale.set(scale);
    }
  }
}

export default CouncilChamberRendererLite;
