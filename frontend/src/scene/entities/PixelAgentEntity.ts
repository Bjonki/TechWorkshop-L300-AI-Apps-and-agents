/**
 * Pixel Agent Entity
 * 
 * A reusable PixiJS-based entity for animated pixel-style agent characters.
 * Supports sprite sheet animations, placeholder graphics, state-based animation,
 * and focus highlighting.
 * 
 * This entity is designed for use in both the Little Council and Kingdom World scenes.
 */

import { 
  Container, 
  Graphics, 
  Sprite, 
  Text, 
  TextStyle,
  Spritesheet,
  type Renderer,
  BlurFilter,
} from 'pixi.js';
import type { 
  AgentDefinition,
  AgentAnimationState,
  AgentEntityState,
  AnimationStateConfig,
  AgentPosition,
} from './agent-types';
import { getAnimationConfig, DEFAULT_SPRITE_CONFIG } from './agent-types';
import { 
  generatePlaceholderSprites, 
  generatePlaceholderTexture,
  usesPlaceholder,
  type PlaceholderSpriteSet,
  type PlaceholderFrame,
} from './placeholder-sprites';
import { createPixiSpritesheet } from '../pixel-assets';

// ============================================================
// TYPES
// ============================================================

export interface PixelAgentEntityOptions {
  /** Agent definition */
  definition: AgentDefinition;
  /** Optional renderer for texture generation (needed for placeholders) */
  renderer?: Renderer;
  /** Initial position */
  position?: AgentPosition;
  /** Scale factor (preserves nearest-neighbor) */
  scale?: number;
  /** Show name label below agent */
  showLabel?: boolean;
}

export interface FocusHighlightConfig {
  /** Glow color */
  color: number;
  /** Glow intensity (0-1) */
  intensity: number;
  /** Pulse animation enabled */
  pulsing: boolean;
}

// ============================================================
// PIXEL AGENT ENTITY
// ============================================================

export class PixelAgentEntity {
  /** The display container */
  public readonly container: Container;
  
  /** Agent definition */
  public readonly definition: AgentDefinition;
  
  // Internal layers
  private highlightLayer: Container;
  private spriteLayer: Container;
  private indicatorLayer: Container;
  private labelLayer: Container;
  
  // Animation state
  private currentState: AgentEntityState;
  private currentAnimation: AgentAnimationState = 'idle';
  private animationTime = 0;
  private currentFrame = 0;
  private frameElapsed = 0;
  private pingPongReverse = false;
  
  // Sprite handling
  private spritesheet: Spritesheet | null = null;
  private placeholderSprites: PlaceholderSpriteSet | null = null;
  private currentSprite: Container | null = null;
  private renderer: Renderer | null = null;
  
  // Highlight effect
  private highlightGraphics: Graphics | null = null;
  private highlightConfig: FocusHighlightConfig = {
    color: 0xffd700,
    intensity: 0.5,
    pulsing: true,
  };
  
  // Options
  private scale: number;
  private showLabel: boolean;
  
  constructor(options: PixelAgentEntityOptions) {
    this.definition = options.definition;
    this.renderer = options.renderer ?? null;
    this.scale = options.scale ?? 2;
    this.showLabel = options.showLabel ?? true;
    
    // Initialize state
    this.currentState = {
      animationState: 'idle',
      isFocused: false,
      isActiveSpeaker: false,
      isDimmed: false,
      visible: true,
    };
    
    // Create container hierarchy
    this.container = new Container();
    this.container.label = `agent-${this.definition.id}`;
    
    this.highlightLayer = new Container();
    this.highlightLayer.label = 'highlight';
    
    this.spriteLayer = new Container();
    this.spriteLayer.label = 'sprite';
    
    this.indicatorLayer = new Container();
    this.indicatorLayer.label = 'indicator';
    
    this.labelLayer = new Container();
    this.labelLayer.label = 'label';
    
    this.container.addChild(this.highlightLayer);
    this.container.addChild(this.spriteLayer);
    this.container.addChild(this.indicatorLayer);
    this.container.addChild(this.labelLayer);
    
    // Apply initial position
    if (options.position) {
      this.setPosition(options.position.x, options.position.y);
    }
    
    // Apply scale
    this.container.scale.set(this.scale);
  }
  
  // ============================================================
  // INITIALIZATION
  // ============================================================
  
  /**
   * Initialize the agent entity (load sprites or generate placeholders)
   */
  async initialize(): Promise<void> {
    const spriteConfig = this.definition.sprite;
    
    if (!usesPlaceholder(spriteConfig) && spriteConfig.imagePath && spriteConfig.jsonPath) {
      // Load actual sprite sheet
      try {
        this.spritesheet = await createPixiSpritesheet(
          spriteConfig.imagePath,
          spriteConfig.jsonPath
        );
      } catch (error) {
        console.warn(
          `Failed to load sprite sheet for ${this.definition.id}, using placeholder:`,
          error
        );
        this.initializePlaceholders();
      }
    } else {
      // Use placeholder sprites
      this.initializePlaceholders();
    }
    
    // Create highlight effect
    this.createHighlight();
    
    // Create label
    if (this.showLabel) {
      this.createLabel();
    }
    
    // Set initial frame
    this.updateSprite();
  }
  
  /**
   * Initialize placeholder sprites
   */
  private initializePlaceholders(): void {
    this.placeholderSprites = generatePlaceholderSprites({
      visuals: this.definition.visuals,
      sprite: this.definition.sprite ?? DEFAULT_SPRITE_CONFIG,
      framesPerState: 4,
      agentId: this.definition.id, // Pass agent ID for enhanced character rendering
    });
  }
  
  /**
   * Create the focus highlight effect
   */
  private createHighlight(): void {
    this.highlightGraphics = new Graphics();
    
    const { frameWidth, frameHeight } = this.definition.sprite;
    const padding = 8;
    
    // Draw glow rectangle
    this.highlightGraphics.roundRect(
      -padding,
      -padding,
      frameWidth + padding * 2,
      frameHeight + padding * 2,
      8
    );
    this.highlightGraphics.fill({ color: this.highlightConfig.color, alpha: 0.3 });
    
    // Add blur for glow effect
    this.highlightGraphics.filters = [new BlurFilter({ strength: 6 })];
    this.highlightGraphics.visible = false;
    
    this.highlightLayer.addChild(this.highlightGraphics);
  }
  
  /**
   * Create the name label
   */
  private createLabel(): void {
    const style = new TextStyle({
      fontFamily: '"Press Start 2P", "Courier New", monospace',
      fontSize: 6,
      fill: 0xffffff,
      align: 'center',
      dropShadow: {
        color: 0x000000,
        blur: 0,
        angle: Math.PI / 4,
        distance: 1,
      },
    });
    
    const label = new Text({ 
      text: this.definition.name, 
      style 
    });
    label.anchor.set(0.5, 0);
    label.x = this.definition.sprite.frameWidth / 2;
    label.y = this.definition.sprite.frameHeight + 4;
    
    this.labelLayer.addChild(label);
  }
  
  // ============================================================
  // STATE MANAGEMENT
  // ============================================================
  
  /**
   * Set the current entity state
   */
  setState(state: Partial<AgentEntityState>): void {
    const prevState = this.currentState.animationState;
    
    this.currentState = {
      ...this.currentState,
      ...state,
    };
    
    // Handle animation state change
    if (state.animationState && state.animationState !== prevState) {
      this.setAnimation(state.animationState);
    }
    
    // Update visibility
    this.container.visible = this.currentState.visible;
    
    // Update highlight
    if (this.highlightGraphics) {
      this.highlightGraphics.visible = 
        this.currentState.isFocused || this.currentState.isActiveSpeaker;
      
      // Use accent color for active speaker
      if (this.currentState.isActiveSpeaker) {
        this.highlightGraphics.tint = this.definition.visuals.accentColor;
      } else {
        this.highlightGraphics.tint = this.highlightConfig.color;
      }
    }
    
    // Update dimming
    this.container.alpha = this.currentState.isDimmed ? 0.5 : 1.0;
  }
  
  /**
   * Set animation state
   */
  setAnimation(state: AgentAnimationState): void {
    if (this.currentAnimation === state) return;
    
    this.currentAnimation = state;
    this.currentFrame = 0;
    this.frameElapsed = 0;
    this.pingPongReverse = false;
    this.updateSprite();
  }
  
  /**
   * Set position
   */
  setPosition(x: number, y: number): void {
    this.container.x = x;
    this.container.y = y;
  }
  
  /**
   * Configure focus highlight
   */
  setHighlightConfig(config: Partial<FocusHighlightConfig>): void {
    this.highlightConfig = { ...this.highlightConfig, ...config };
    
    if (this.highlightGraphics) {
      this.highlightGraphics.tint = this.highlightConfig.color;
    }
  }
  
  // ============================================================
  // ANIMATION UPDATE
  // ============================================================
  
  /**
   * Update animation (call each frame)
   */
  update(deltaMs: number): void {
    this.animationTime += deltaMs;
    
    // Get animation config
    const animConfig = getAnimationConfig(
      this.currentAnimation,
      this.definition.animations
    );
    
    // Update frame timing
    this.frameElapsed += deltaMs;
    
    if (this.frameElapsed >= animConfig.frameDuration) {
      this.frameElapsed -= animConfig.frameDuration;
      this.advanceFrame(animConfig);
    }
    
    // Animate highlight pulsing
    this.updateHighlight();
  }
  
  /**
   * Advance to the next frame
   */
  private advanceFrame(config: AnimationStateConfig): void {
    const frameCount = config.frames.length;
    
    if (config.pingPong) {
      // Ping-pong animation
      if (this.pingPongReverse) {
        this.currentFrame--;
        if (this.currentFrame <= 0) {
          this.currentFrame = 0;
          this.pingPongReverse = false;
        }
      } else {
        this.currentFrame++;
        if (this.currentFrame >= frameCount - 1) {
          this.currentFrame = frameCount - 1;
          this.pingPongReverse = true;
        }
      }
    } else if (config.loop) {
      // Loop animation
      this.currentFrame = (this.currentFrame + 1) % frameCount;
    } else {
      // One-shot animation
      if (this.currentFrame < frameCount - 1) {
        this.currentFrame++;
      }
    }
    
    this.updateSprite();
  }
  
  /**
   * Update the displayed sprite
   */
  private updateSprite(): void {
    // Remove current sprite
    if (this.currentSprite) {
      this.spriteLayer.removeChild(this.currentSprite);
      this.currentSprite = null;
    }
    
    // Get animation config to find actual frame index
    const animConfig = getAnimationConfig(
      this.currentAnimation,
      this.definition.animations
    );
    
    // Clamp frame index to available frames
    const frameIndex = this.currentFrame % animConfig.frames.length;
    
    if (this.spritesheet) {
      // Use spritesheet frame
      const frameName = this.getFrameName(this.currentAnimation, frameIndex);
      const texture = this.spritesheet.textures[frameName];
      
      if (texture) {
        const sprite = new Sprite(texture);
        this.currentSprite = new Container();
        this.currentSprite.addChild(sprite);
        this.spriteLayer.addChild(this.currentSprite);
      }
    } else if (this.placeholderSprites) {
      // Use placeholder graphics
      const frames = this.placeholderSprites.frames.get(this.currentAnimation);
      
      if (frames && frames[frameIndex]) {
        // Clone the graphics for display
        const frame = frames[frameIndex];
        this.currentSprite = this.clonePlaceholderFrame(frame);
        this.spriteLayer.addChild(this.currentSprite);
      }
    }
  }
  
  /**
   * Clone a placeholder frame for display
   */
  private clonePlaceholderFrame(frame: PlaceholderFrame): Container {
    // We need to regenerate the frame since Graphics aren't easily cloneable
    // This is a limitation - in production, use textures
    const { frameWidth, frameHeight } = this.placeholderSprites!;
    
    // For placeholders, regenerate the frame
    const frames = this.placeholderSprites!.frames.get(frame.state);
    if (frames && frames[frame.index]) {
      // Return the existing graphics container
      const container = new Container();
      container.addChild(frames[frame.index].graphics);
      return container;
    }
    
    return new Container();
  }
  
  /**
   * Get sprite frame name for spritesheet lookup
   */
  private getFrameName(state: AgentAnimationState, frameIndex: number): string {
    // Standard naming convention: {agentId}_{state}_{frame}
    return `${this.definition.id}_${state}_${frameIndex}`;
  }
  
  /**
   * Update highlight glow animation
   */
  private updateHighlight(): void {
    if (!this.highlightGraphics || !this.highlightGraphics.visible) return;
    
    if (this.highlightConfig.pulsing) {
      const pulse = Math.sin(this.animationTime * 0.004) * 0.15;
      this.highlightGraphics.alpha = this.highlightConfig.intensity + pulse;
    }
  }
  
  // ============================================================
  // ACCESSORS
  // ============================================================
  
  /**
   * Get the current animation state
   */
  get animationState(): AgentAnimationState {
    return this.currentAnimation;
  }
  
  /**
   * Get the entity state
   */
  get state(): AgentEntityState {
    return { ...this.currentState };
  }
  
  /**
   * Get the current position
   */
  get position(): { x: number; y: number } {
    return { x: this.container.x, y: this.container.y };
  }
  
  /**
   * Check if using placeholder sprites
   */
  get isUsingPlaceholder(): boolean {
    return this.placeholderSprites !== null && this.spritesheet === null;
  }
  
  // ============================================================
  // CLEANUP
  // ============================================================
  
  /**
   * Destroy the entity and release resources
   */
  destroy(): void {
    this.container.destroy({ children: true });
    
    if (this.spritesheet) {
      this.spritesheet.destroy();
      this.spritesheet = null;
    }
    
    this.placeholderSprites = null;
    this.currentSprite = null;
    this.highlightGraphics = null;
  }
}

// ============================================================
// FACTORY
// ============================================================

/**
 * Create a new pixel agent entity
 */
export async function createPixelAgentEntity(
  options: PixelAgentEntityOptions
): Promise<PixelAgentEntity> {
  const entity = new PixelAgentEntity(options);
  await entity.initialize();
  return entity;
}

export default PixelAgentEntity;
