/**
 * Camera Composition System
 * 
 * Provides JRPG battle-style camera composition and focus choreography
 * for the tactical council chamber. Inspired by classic RPG presentation:
 * 
 * - Chrono Trigger's battle camera with character focus
 * - Final Fantasy VI's dramatic scene framing
 * - Tactics Ogre's council chamber staging
 * 
 * ## Camera Zones
 * 
 * The camera system defines focus zones that create dramatic framing:
 * - **WIDE**: Full chamber view for idle/intro states
 * - **CENTER**: Slightly tighter, emphasizing the platform
 * - **AGENT_FOCUS**: Push toward active/speaking agent
 * - **USER_ATTENTION**: Slight pull toward user input area
 * - **DRAMATIC**: Tight focus for reveals and key moments
 * 
 * ## Composition Principles
 * 
 * 1. **Rule of Thirds**: Agent positions align with power points
 * 2. **Depth Layers**: Background, mid-ground, foreground establish space
 * 3. **Focus Pull**: Camera eases toward points of interest
 * 4. **Breathing Room**: Active agent gets composition space
 */

import { Container, Graphics } from 'pixi.js';
import { CHAMBER_CONFIG, CHAMBER_PALETTE } from './TacticalChamberComposition';

// ============================================================
// TYPES
// ============================================================

/**
 * Camera focus zone presets
 */
export type CameraZone = 
  | 'wide'           // Full chamber - intro, idle
  | 'center'         // Centered - awaiting input
  | 'agent_focus'    // Push toward active agent
  | 'user_attention' // Pull toward input area
  | 'dramatic';      // Tight focus - reveals

/**
 * Agent position for camera targeting
 */
export type AgentPosition = 'left' | 'center' | 'right';

/**
 * Camera state for composition
 */
export interface CameraState {
  /** Current target position (normalized 0-1) */
  targetX: number;
  targetY: number;
  /** Current zoom/scale factor (1.0 = default) */
  targetZoom: number;
  /** Current actual values (for smooth transitions) */
  currentX: number;
  currentY: number;
  currentZoom: number;
  /** Active zone */
  zone: CameraZone;
  /** Focused agent (if any) */
  focusedAgent?: AgentPosition;
  /** Transition progress (0-1) */
  transitionProgress: number;
  /** Time in current zone (ms) */
  zoneTime: number;
}

/**
 * Focus zone configuration
 */
export interface ZoneConfig {
  /** Center position (normalized) */
  center: { x: number; y: number };
  /** Zoom level (1.0 = full view) */
  zoom: number;
  /** Transition duration (ms) */
  transitionDuration: number;
  /** Easing function identifier */
  easing: 'linear' | 'ease-out' | 'ease-in-out' | 'dramatic';
}

// ============================================================
// CONSTANTS
// ============================================================

/**
 * Zone configurations
 */
export const ZONE_CONFIGS: Record<CameraZone, ZoneConfig> = {
  wide: {
    center: { x: 0.5, y: 0.5 },
    zoom: 1.0,
    transitionDuration: 800,
    easing: 'ease-out',
  },
  center: {
    center: { x: 0.5, y: 0.48 },
    zoom: 1.05,
    transitionDuration: 600,
    easing: 'ease-out',
  },
  agent_focus: {
    center: { x: 0.5, y: 0.45 }, // Will be adjusted per agent
    zoom: 1.12,
    transitionDuration: 400,
    easing: 'ease-in-out',
  },
  user_attention: {
    center: { x: 0.5, y: 0.55 },
    zoom: 1.02,
    transitionDuration: 500,
    easing: 'ease-out',
  },
  dramatic: {
    center: { x: 0.5, y: 0.42 },
    zoom: 1.2,
    transitionDuration: 600,
    easing: 'dramatic',
  },
};

/**
 * Agent focus offsets - where camera shifts when focusing on agent
 */
export const AGENT_FOCUS_OFFSETS: Record<AgentPosition, { x: number; y: number }> = {
  left: { x: -0.08, y: 0.02 },    // Shift camera right to frame left agent
  center: { x: 0, y: -0.02 },     // Center agent is already centered
  right: { x: 0.08, y: 0.02 },    // Shift camera left to frame right agent
};

/**
 * Composition grid markers for rule-of-thirds
 */
export const COMPOSITION_GRID = {
  thirds: {
    vertical: [0.333, 0.667],
    horizontal: [0.333, 0.667],
  },
  powerPoints: [
    { x: 0.333, y: 0.333 },
    { x: 0.667, y: 0.333 },
    { x: 0.333, y: 0.667 },
    { x: 0.667, y: 0.667 },
  ],
  // Agent positions mapped to power points for dramatic staging
  agentCompositionZones: {
    left: { x: 0.25, y: 0.55 },    // Planner on left third
    center: { x: 0.5, y: 0.35 },   // Orchestrator on top center
    right: { x: 0.75, y: 0.55 },   // Builder on right third
  },
};

// ============================================================
// EASING FUNCTIONS
// ============================================================

/**
 * Easing functions for camera transitions
 */
export const CAMERA_EASINGS = {
  linear: (t: number) => t,
  
  'ease-out': (t: number) => {
    // Cubic ease-out
    return 1 - Math.pow(1 - t, 3);
  },
  
  'ease-in-out': (t: number) => {
    // Smooth step
    return t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;
  },
  
  'dramatic': (t: number) => {
    // Elastic-like dramatic easing
    if (t === 0 || t === 1) return t;
    const p = 0.3;
    return Math.pow(2, -10 * t) * Math.sin((t - p / 4) * (2 * Math.PI) / p) + 1;
  },
};

// ============================================================
// CAMERA COMPOSITION CLASS
// ============================================================

/**
 * Camera Composition Controller
 * 
 * Manages camera state and provides smooth transitions between
 * focus zones. Applies composition principles for dramatic framing.
 */
export class CameraComposition {
  private state: CameraState;
  private transitionStart: number = 0;
  private previousZone?: CameraZone;
  
  constructor() {
    this.state = {
      targetX: 0.5,
      targetY: 0.5,
      targetZoom: 1.0,
      currentX: 0.5,
      currentY: 0.5,
      currentZoom: 1.0,
      zone: 'wide',
      transitionProgress: 1,
      zoneTime: 0,
    };
  }
  
  /**
   * Transition to a new camera zone
   */
  setZone(
    zone: CameraZone,
    focusedAgent?: AgentPosition,
    immediate: boolean = false
  ): void {
    if (zone === this.state.zone && focusedAgent === this.state.focusedAgent) {
      return; // No change
    }
    
    this.previousZone = this.state.zone;
    this.state.zone = zone;
    this.state.focusedAgent = focusedAgent;
    this.state.zoneTime = 0;
    
    // Calculate target position
    const config = ZONE_CONFIGS[zone];
    let targetX = config.center.x;
    let targetY = config.center.y;
    
    // Apply agent focus offset
    if (zone === 'agent_focus' && focusedAgent) {
      const offset = AGENT_FOCUS_OFFSETS[focusedAgent];
      targetX += offset.x;
      targetY += offset.y;
    }
    
    this.state.targetX = targetX;
    this.state.targetY = targetY;
    this.state.targetZoom = config.zoom;
    
    if (immediate) {
      this.state.currentX = targetX;
      this.state.currentY = targetY;
      this.state.currentZoom = config.zoom;
      this.state.transitionProgress = 1;
    } else {
      this.state.transitionProgress = 0;
      this.transitionStart = Date.now();
    }
  }
  
  /**
   * Update camera state (call each frame)
   */
  update(deltaMs: number): void {
    this.state.zoneTime += deltaMs;
    
    // Update transition progress
    if (this.state.transitionProgress < 1) {
      const config = ZONE_CONFIGS[this.state.zone];
      const elapsed = Date.now() - this.transitionStart;
      const rawProgress = Math.min(1, elapsed / config.transitionDuration);
      
      // Apply easing
      const easing = CAMERA_EASINGS[config.easing];
      this.state.transitionProgress = easing(rawProgress);
      
      // Interpolate values
      const p = this.state.transitionProgress;
      this.state.currentX = this.lerp(
        this.state.currentX,
        this.state.targetX,
        p
      );
      this.state.currentY = this.lerp(
        this.state.currentY,
        this.state.targetY,
        p
      );
      this.state.currentZoom = this.lerp(
        this.state.currentZoom,
        this.state.targetZoom,
        p
      );
    } else {
      // Snap to target when transition complete
      this.state.currentX = this.state.targetX;
      this.state.currentY = this.state.targetY;
      this.state.currentZoom = this.state.targetZoom;
    }
    
    // Subtle breathing motion when idle
    if (this.state.zone === 'wide' && this.state.transitionProgress >= 1) {
      const breathe = Math.sin(this.state.zoneTime * 0.0005) * 0.005;
      this.state.currentY = this.state.targetY + breathe;
    }
  }
  
  /**
   * Apply camera transform to a container
   */
  applyToContainer(container: Container, viewportWidth: number, viewportHeight: number): void {
    // Calculate camera offset from center
    const offsetX = (0.5 - this.state.currentX) * viewportWidth;
    const offsetY = (0.5 - this.state.currentY) * viewportHeight;
    
    // Apply zoom from center of viewport
    const pivotX = viewportWidth / 2;
    const pivotY = viewportHeight / 2;
    
    container.pivot.set(pivotX, pivotY);
    container.position.set(pivotX + offsetX, pivotY + offsetY);
    container.scale.set(this.state.currentZoom);
  }
  
  /**
   * Get current camera state
   */
  getState(): Readonly<CameraState> {
    return this.state;
  }
  
  /**
   * Check if currently transitioning
   */
  isTransitioning(): boolean {
    return this.state.transitionProgress < 1;
  }
  
  /**
   * Get composition-aware position for an agent
   * Returns adjusted position based on camera zone
   */
  getAgentFocusPosition(agentPosition: AgentPosition): { x: number; y: number; scale: number } {
    const basePos = COMPOSITION_GRID.agentCompositionZones[agentPosition];
    const isFocused = this.state.focusedAgent === agentPosition;
    
    // Focused agent gets slight forward movement
    const focusOffset = isFocused ? 0.02 : 0;
    
    return {
      x: basePos.x,
      y: basePos.y + focusOffset,
      scale: isFocused ? 1.08 : 1.0,
    };
  }
  
  private lerp(start: number, end: number, t: number): number {
    // Use direct interpolation toward target
    return start + (end - start) * Math.min(1, t * 0.15);
  }
}

// ============================================================
// COMPOSITION OVERLAY (DEBUG)
// ============================================================

/**
 * Creates a debug overlay showing composition grid
 * Use during development to verify camera composition
 */
export function createCompositionOverlay(
  width: number = CHAMBER_CONFIG.width,
  height: number = CHAMBER_CONFIG.height
): Graphics {
  const overlay = new Graphics();
  overlay.alpha = 0.3;
  
  // Rule of thirds grid
  const thirdW = width / 3;
  const thirdH = height / 3;
  
  // Vertical lines
  overlay.moveTo(thirdW, 0);
  overlay.lineTo(thirdW, height);
  overlay.moveTo(thirdW * 2, 0);
  overlay.lineTo(thirdW * 2, height);
  
  // Horizontal lines
  overlay.moveTo(0, thirdH);
  overlay.lineTo(width, thirdH);
  overlay.moveTo(0, thirdH * 2);
  overlay.lineTo(width, thirdH * 2);
  
  overlay.stroke({ width: 1, color: 0xffffff, alpha: 0.5 });
  
  // Power points
  for (const point of COMPOSITION_GRID.powerPoints) {
    overlay.circle(point.x * width, point.y * height, 6);
    overlay.stroke({ width: 2, color: 0xffd700, alpha: 0.8 });
  }
  
  // Agent composition zones
  for (const [pos, zone] of Object.entries(COMPOSITION_GRID.agentCompositionZones)) {
    overlay.circle(zone.x * width, zone.y * height, 8);
    overlay.fill({ color: 0x8b5cf6, alpha: 0.5 });
  }
  
  return overlay;
}

// ============================================================
// SCENE STATE TO CAMERA ZONE MAPPING
// ============================================================

/**
 * Maps scene choreography state to appropriate camera zone
 */
export function mapSceneStateToCameraZone(
  sceneState: string,
  focusedAgentPosition?: AgentPosition
): { zone: CameraZone; focusedAgent?: AgentPosition } {
  switch (sceneState) {
    case 'intro':
      return { zone: 'wide' };
    
    case 'awaiting_input':
      return { zone: 'user_attention' };
    
    case 'prompt_submitted':
      return { zone: 'center' };
    
    case 'thinking':
    case 'deliberating':
      return { zone: 'center' };
    
    case 'responding':
      return { 
        zone: focusedAgentPosition ? 'agent_focus' : 'center',
        focusedAgent: focusedAgentPosition,
      };
    
    case 'advisory_reveal':
      return { zone: 'dramatic', focusedAgent: focusedAgentPosition };
    
    case 'idle':
      return { zone: 'wide' };
    
    case 'error':
    case 'disconnected':
      return { zone: 'wide' };
    
    default:
      return { zone: 'wide' };
  }
}

export default CameraComposition;
