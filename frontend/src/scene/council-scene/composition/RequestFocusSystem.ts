/**
 * Request Focus System
 * 
 * Provides visual treatment for the current user request or council
 * recommendation/objective. Creates tactical HUD-style focus indicators
 * inspired by JRPG battle systems:
 * 
 * - **Target Reticle**: Battle-style targeting indicator
 * - **Request Flash**: Brief highlight when new request submitted
 * - **Advisory Reveal**: Dramatic reveal for council response
 * - **Objective Marker**: Persistent indicator for current task
 * 
 * ## Design Principles
 * 
 * - Minimal intrusion on scene composition
 * - Clear state communication
 * - Dramatic timing for key moments
 * 
 * ## Usage
 * 
 * ```typescript
 * const requestFocus = new RequestFocusSystem();
 * requestFocus.onRequestSubmitted('What is the architecture plan?');
 * requestFocus.onAdvisoryRevealed();
 * 
 * // Each frame:
 * requestFocus.update(deltaMs);
 * requestFocus.renderTo(effectsContainer);
 * ```
 */

import { Container, Graphics, Text, TextStyle } from 'pixi.js';
import { CHAMBER_CONFIG, CHAMBER_PALETTE } from './TacticalChamberComposition';

// ============================================================
// TYPES
// ============================================================

/**
 * Request focus states
 */
export type RequestFocusState =
  | 'idle'              // No active focus
  | 'request_flash'     // Brief flash when request submitted
  | 'processing'        // Request being processed
  | 'advisory_incoming' // Advisory about to be revealed
  | 'advisory_reveal'   // Advisory being shown dramatically
  | 'advisory_active';  // Advisory is current focus

/**
 * Request focus configuration
 */
export interface RequestFocusConfig {
  /** Flash duration (ms) */
  flashDuration: number;
  /** Reveal animation duration (ms) */
  revealDuration: number;
  /** Reticle rotation speed */
  reticleRotationSpeed: number;
  /** Pulse period (ms) */
  pulsePeriod: number;
}

/**
 * Request focus state data
 */
export interface RequestFocusStateData {
  state: RequestFocusState;
  stateStartTime: number;
  requestText?: string;
  advisoryPreview?: string;
  targetPosition: { x: number; y: number };
}

// ============================================================
// CONSTANTS
// ============================================================

export const REQUEST_FOCUS_CONFIG: RequestFocusConfig = {
  flashDuration: 400,
  revealDuration: 800,
  reticleRotationSpeed: 0.001,
  pulsePeriod: 1200,
};

/**
 * Visual positions for request/advisory focus
 */
export const REQUEST_FOCUS_POSITIONS = {
  /** Where request indicator appears */
  requestOrigin: { x: 0.5, y: 0.85 },
  /** Where advisory reveal happens */
  advisoryTarget: { x: 0.5, y: 0.35 },
  /** Processing indicator position */
  processingIndicator: { x: 0.5, y: 0.6 },
};

/**
 * Colors for request focus elements
 */
export const REQUEST_FOCUS_COLORS = {
  requestFlash: 0x3b82f6,     // Blue
  processing: 0xffd700,        // Gold
  advisoryReveal: 0x8b5cf6,    // Purple
  advisoryActive: 0x10b981,    // Green
  reticle: 0xffffff,
  textPrimary: 0xffffff,
  textSecondary: 0xb0b0b0,
};

// ============================================================
// REQUEST FOCUS SYSTEM
// ============================================================

/**
 * Manages visual focus for requests and advisories
 */
export class RequestFocusSystem {
  private stateData: RequestFocusStateData;
  private animationTime: number = 0;
  private container: Container;
  
  // Graphic elements
  private reticle: Graphics;
  private flashOverlay: Graphics;
  private processingIndicator: Graphics;
  private advisoryRevealEffect: Container;
  
  constructor() {
    this.stateData = {
      state: 'idle',
      stateStartTime: Date.now(),
      targetPosition: { x: 0.5, y: 0.5 },
    };
    
    this.container = new Container();
    this.container.label = 'request-focus-system';
    
    // Initialize graphic elements
    this.reticle = this.createReticle();
    this.flashOverlay = this.createFlashOverlay();
    this.processingIndicator = this.createProcessingIndicator();
    this.advisoryRevealEffect = this.createAdvisoryRevealEffect();
    
    // Add to container (hidden by default)
    this.container.addChild(
      this.flashOverlay,
      this.reticle,
      this.processingIndicator,
      this.advisoryRevealEffect
    );
    
    this.setAllHidden();
  }
  
  // ============================================================
  // STATE TRANSITIONS
  // ============================================================
  
  /**
   * Trigger when user submits a request
   */
  onRequestSubmitted(requestText?: string): void {
    this.transitionTo('request_flash', requestText);
    
    // Auto-transition to processing after flash
    setTimeout(() => {
      if (this.stateData.state === 'request_flash') {
        this.transitionTo('processing');
      }
    }, REQUEST_FOCUS_CONFIG.flashDuration);
  }
  
  /**
   * Trigger when processing begins
   */
  onProcessingStarted(): void {
    this.transitionTo('processing');
  }
  
  /**
   * Trigger when advisory is incoming (before reveal)
   */
  onAdvisoryIncoming(preview?: string): void {
    this.stateData.advisoryPreview = preview;
    this.transitionTo('advisory_incoming');
  }
  
  /**
   * Trigger dramatic advisory reveal
   */
  onAdvisoryRevealed(): void {
    this.transitionTo('advisory_reveal');
    
    // Transition to active after reveal
    setTimeout(() => {
      if (this.stateData.state === 'advisory_reveal') {
        this.transitionTo('advisory_active');
      }
    }, REQUEST_FOCUS_CONFIG.revealDuration);
  }
  
  /**
   * Return to idle state
   */
  onIdle(): void {
    this.transitionTo('idle');
  }
  
  private transitionTo(state: RequestFocusState, requestText?: string): void {
    this.stateData = {
      ...this.stateData,
      state,
      stateStartTime: Date.now(),
      requestText: requestText ?? this.stateData.requestText,
    };
  }
  
  // ============================================================
  // UPDATE & RENDER
  // ============================================================
  
  /**
   * Update animations (call each frame)
   */
  update(deltaMs: number): void {
    this.animationTime += deltaMs;
    const elapsed = Date.now() - this.stateData.stateStartTime;
    
    this.setAllHidden();
    
    switch (this.stateData.state) {
      case 'request_flash':
        this.updateRequestFlash(elapsed);
        break;
      
      case 'processing':
        this.updateProcessing(elapsed);
        break;
      
      case 'advisory_incoming':
        this.updateAdvisoryIncoming(elapsed);
        break;
      
      case 'advisory_reveal':
        this.updateAdvisoryReveal(elapsed);
        break;
      
      case 'advisory_active':
        this.updateAdvisoryActive(elapsed);
        break;
      
      case 'idle':
      default:
        // All hidden
        break;
    }
  }
  
  private updateRequestFlash(elapsed: number): void {
    const progress = elapsed / REQUEST_FOCUS_CONFIG.flashDuration;
    
    this.flashOverlay.visible = true;
    this.flashOverlay.alpha = Math.max(0, 1 - progress) * 0.4;
    
    // Quick reticle appearance
    this.reticle.visible = true;
    this.reticle.alpha = Math.min(1, progress * 2);
    this.reticle.scale.set(1.5 - progress * 0.5);
    
    const pos = REQUEST_FOCUS_POSITIONS.requestOrigin;
    this.reticle.x = pos.x * CHAMBER_CONFIG.width;
    this.reticle.y = pos.y * CHAMBER_CONFIG.height;
  }
  
  private updateProcessing(elapsed: number): void {
    this.processingIndicator.visible = true;
    
    // Pulse animation
    const pulse = Math.sin(this.animationTime / REQUEST_FOCUS_CONFIG.pulsePeriod * Math.PI * 2);
    this.processingIndicator.alpha = 0.6 + pulse * 0.2;
    this.processingIndicator.scale.set(1 + pulse * 0.05);
    
    // Rotate slowly
    this.processingIndicator.rotation += REQUEST_FOCUS_CONFIG.reticleRotationSpeed * 16;
    
    const pos = REQUEST_FOCUS_POSITIONS.processingIndicator;
    this.processingIndicator.x = pos.x * CHAMBER_CONFIG.width;
    this.processingIndicator.y = pos.y * CHAMBER_CONFIG.height;
  }
  
  private updateAdvisoryIncoming(elapsed: number): void {
    this.reticle.visible = true;
    this.processingIndicator.visible = true;
    
    // Converge toward advisory position
    const convergence = Math.min(1, elapsed / 500);
    const targetPos = REQUEST_FOCUS_POSITIONS.advisoryTarget;
    const startPos = REQUEST_FOCUS_POSITIONS.processingIndicator;
    
    const x = this.lerp(startPos.x, targetPos.x, convergence);
    const y = this.lerp(startPos.y, targetPos.y, convergence);
    
    this.reticle.x = x * CHAMBER_CONFIG.width;
    this.reticle.y = y * CHAMBER_CONFIG.height;
    this.reticle.alpha = 0.7 + Math.sin(this.animationTime * 0.01) * 0.3;
    this.reticle.rotation = this.animationTime * REQUEST_FOCUS_CONFIG.reticleRotationSpeed;
    
    // Fade out processing indicator
    this.processingIndicator.alpha = Math.max(0, 1 - convergence);
  }
  
  private updateAdvisoryReveal(elapsed: number): void {
    const progress = elapsed / REQUEST_FOCUS_CONFIG.revealDuration;
    const easedProgress = this.easeOutBack(Math.min(1, progress));
    
    this.advisoryRevealEffect.visible = true;
    
    // Scale up dramatically
    this.advisoryRevealEffect.scale.set(0.5 + easedProgress * 0.5);
    this.advisoryRevealEffect.alpha = 1;
    
    // Position at advisory target
    const pos = REQUEST_FOCUS_POSITIONS.advisoryTarget;
    this.advisoryRevealEffect.x = pos.x * CHAMBER_CONFIG.width;
    this.advisoryRevealEffect.y = pos.y * CHAMBER_CONFIG.height;
    
    // Flash overlay
    if (progress < 0.2) {
      this.flashOverlay.visible = true;
      this.flashOverlay.alpha = (0.2 - progress) * 2;
    }
  }
  
  private updateAdvisoryActive(elapsed: number): void {
    this.reticle.visible = true;
    
    // Subtle pulse
    const pulse = Math.sin(this.animationTime / 2000 * Math.PI * 2);
    this.reticle.alpha = 0.4 + pulse * 0.1;
    this.reticle.scale.set(0.9);
    this.reticle.rotation = this.animationTime * REQUEST_FOCUS_CONFIG.reticleRotationSpeed * 0.3;
    
    const pos = REQUEST_FOCUS_POSITIONS.advisoryTarget;
    this.reticle.x = pos.x * CHAMBER_CONFIG.width;
    this.reticle.y = pos.y * CHAMBER_CONFIG.height;
  }
  
  private setAllHidden(): void {
    this.reticle.visible = false;
    this.flashOverlay.visible = false;
    this.processingIndicator.visible = false;
    this.advisoryRevealEffect.visible = false;
  }
  
  // ============================================================
  // GRAPHIC CREATION
  // ============================================================
  
  private createReticle(): Graphics {
    const reticle = new Graphics();
    reticle.label = 'target-reticle';
    
    const size = 32;
    const innerSize = 16;
    const gap = 6;
    
    // Outer brackets
    // Top-left
    reticle.moveTo(-size, -size + gap);
    reticle.lineTo(-size, -size);
    reticle.lineTo(-size + gap, -size);
    
    // Top-right
    reticle.moveTo(size - gap, -size);
    reticle.lineTo(size, -size);
    reticle.lineTo(size, -size + gap);
    
    // Bottom-right
    reticle.moveTo(size, size - gap);
    reticle.lineTo(size, size);
    reticle.lineTo(size - gap, size);
    
    // Bottom-left
    reticle.moveTo(-size + gap, size);
    reticle.lineTo(-size, size);
    reticle.lineTo(-size, size - gap);
    
    reticle.stroke({ width: 2, color: REQUEST_FOCUS_COLORS.reticle, alpha: 0.9 });
    
    // Center cross
    reticle.moveTo(-innerSize / 2, 0);
    reticle.lineTo(-gap, 0);
    reticle.moveTo(gap, 0);
    reticle.lineTo(innerSize / 2, 0);
    reticle.moveTo(0, -innerSize / 2);
    reticle.lineTo(0, -gap);
    reticle.moveTo(0, gap);
    reticle.lineTo(0, innerSize / 2);
    
    reticle.stroke({ width: 1, color: REQUEST_FOCUS_COLORS.reticle, alpha: 0.7 });
    
    // Center dot
    reticle.circle(0, 0, 2);
    reticle.fill({ color: REQUEST_FOCUS_COLORS.reticle, alpha: 0.9 });
    
    return reticle;
  }
  
  private createFlashOverlay(): Graphics {
    const flash = new Graphics();
    flash.label = 'request-flash';
    
    flash.rect(0, 0, CHAMBER_CONFIG.width, CHAMBER_CONFIG.height);
    flash.fill({ color: REQUEST_FOCUS_COLORS.requestFlash, alpha: 1 });
    
    return flash;
  }
  
  private createProcessingIndicator(): Graphics {
    const indicator = new Graphics();
    indicator.label = 'processing-indicator';
    
    // Spinning arc segments
    const radius = 24;
    const arcLength = Math.PI / 3;
    
    for (let i = 0; i < 3; i++) {
      const startAngle = i * (Math.PI * 2 / 3);
      
      indicator.arc(0, 0, radius, startAngle, startAngle + arcLength);
      indicator.stroke({ width: 3, color: REQUEST_FOCUS_COLORS.processing, alpha: 0.8 });
    }
    
    // Center dot
    indicator.circle(0, 0, 4);
    indicator.fill({ color: REQUEST_FOCUS_COLORS.processing, alpha: 0.9 });
    
    return indicator;
  }
  
  private createAdvisoryRevealEffect(): Container {
    const container = new Container();
    container.label = 'advisory-reveal';
    
    const graphics = new Graphics();
    
    // Starburst effect
    const rays = 12;
    const innerRadius = 20;
    const outerRadius = 60;
    
    for (let i = 0; i < rays; i++) {
      const angle = (i / rays) * Math.PI * 2;
      const nextAngle = ((i + 0.3) / rays) * Math.PI * 2;
      
      graphics.moveTo(
        Math.cos(angle) * innerRadius,
        Math.sin(angle) * innerRadius
      );
      graphics.lineTo(
        Math.cos(angle) * outerRadius,
        Math.sin(angle) * outerRadius
      );
      graphics.lineTo(
        Math.cos(nextAngle) * innerRadius,
        Math.sin(nextAngle) * innerRadius
      );
    }
    graphics.fill({ color: REQUEST_FOCUS_COLORS.advisoryReveal, alpha: 0.3 });
    
    // Center circle
    graphics.circle(0, 0, innerRadius);
    graphics.fill({ color: REQUEST_FOCUS_COLORS.advisoryReveal, alpha: 0.6 });
    
    // Inner highlight
    graphics.circle(0, 0, 10);
    graphics.fill({ color: 0xffffff, alpha: 0.5 });
    
    container.addChild(graphics);
    return container;
  }
  
  // ============================================================
  // PUBLIC API
  // ============================================================
  
  /**
   * Get the container to add to scene
   */
  getContainer(): Container {
    return this.container;
  }
  
  /**
   * Get current state
   */
  getState(): RequestFocusState {
    return this.stateData.state;
  }
  
  /**
   * Check if in active state (not idle)
   */
  isActive(): boolean {
    return this.stateData.state !== 'idle';
  }
  
  /**
   * Cleanup
   */
  destroy(): void {
    this.container.destroy({ children: true });
  }
  
  // ============================================================
  // UTILITIES
  // ============================================================
  
  private lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
  }
  
  private easeOutBack(t: number): number {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
}

// ============================================================
// SCENE STATE INTEGRATION
// ============================================================

/**
 * Maps scene choreography state to request focus actions
 */
export function handleSceneStateForRequestFocus(
  system: RequestFocusSystem,
  sceneState: string,
  previousState?: string
): void {
  // Only trigger transitions on state change
  if (sceneState === previousState) return;
  
  switch (sceneState) {
    case 'prompt_submitted':
      system.onRequestSubmitted();
      break;
    
    case 'thinking':
    case 'deliberating':
      system.onProcessingStarted();
      break;
    
    case 'responding':
      system.onAdvisoryIncoming();
      break;
    
    case 'advisory_reveal':
      system.onAdvisoryRevealed();
      break;
    
    case 'idle':
    case 'awaiting_input':
      system.onIdle();
      break;
  }
}

export default RequestFocusSystem;
