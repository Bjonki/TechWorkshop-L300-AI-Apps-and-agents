/**
 * Scene Architecture Types
 * 
 * Core type definitions for the hybrid React + PixiJS scene system.
 * This module defines the contract between scene rendering, HUD overlays,
 * and state management layers.
 * 
 * Architecture principle: Scenes are pixel/canvas-driven rendering contexts,
 * while React handles HUD, overlays, and product shell around them.
 */

import { Application, Container } from 'pixi.js';
import { Viewport } from 'pixi-viewport';

// ============================================================
// SCENE LIFECYCLE TYPES
// ============================================================

/**
 * Scene lifecycle phases
 */
export type ScenePhase = 
  | 'initializing'   // PixiJS app being created
  | 'loading'        // Assets loading
  | 'ready'          // Scene ready for interaction
  | 'transitioning'  // Transitioning between states
  | 'paused'         // Scene paused (tab hidden, etc.)
  | 'disposed';      // Scene destroyed

/**
 * Scene-level events
 */
export type SceneEventType =
  | 'ready'
  | 'resize'
  | 'viewport-change'
  | 'entity-hover'
  | 'entity-select'
  | 'entity-action'
  | 'state-update'
  | 'transition-start'
  | 'transition-end'
  | 'error';

export interface SceneEvent<T = unknown> {
  type: SceneEventType;
  payload?: T;
  timestamp: number;
}

// ============================================================
// SCENE CONFIGURATION
// ============================================================

/**
 * Scene type identifier (used for registry lookup)
 */
export type SceneTypeId = 
  | 'kingdom-world'
  | 'little-council'
  | 'agent-domain'
  | 'quest-journey'
  | 'workbench'
  | 'custom';

/**
 * Scene rendering mode
 */
export type SceneRenderMode = 
  | 'canvas'    // Full PixiJS canvas rendering
  | 'hybrid'    // Mixed PixiJS + DOM overlays
  | 'overlay';  // DOM-primary with canvas accents

/**
 * Configuration for a scene instance
 */
export interface SceneConfig {
  /** Unique scene type identifier */
  type: SceneTypeId;
  
  /** Human-readable scene name */
  name: string;
  
  /** Scene rendering mode */
  renderMode: SceneRenderMode;
  
  /** Whether the scene supports pan/zoom viewport */
  hasViewport: boolean;
  
  /** Initial viewport configuration */
  viewport?: ViewportConfig;
  
  /** Background color (hex) */
  backgroundColor?: number;
  
  /** Whether to show loading screen */
  showLoadingScreen?: boolean;
  
  /** Asset bundles to preload */
  assetBundles?: string[];
  
  /** HUD configuration */
  hud?: HUDConfig;
  
  /** Scene-specific options */
  options?: Record<string, unknown>;
}

/**
 * Viewport configuration
 */
export interface ViewportConfig {
  worldWidth: number;
  worldHeight: number;
  minScale: number;
  maxScale: number;
  initialScale?: number;
  initialCenter?: { x: number; y: number };
  enableDrag?: boolean;
  enablePinch?: boolean;
  enableWheel?: boolean;
  clampZoom?: boolean;
  clampWorld?: boolean;
}

// ============================================================
// HUD CONFIGURATION
// ============================================================

/**
 * HUD layer position/slot
 */
export type HUDSlot = 
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'
  | 'left-center'
  | 'right-center'
  | 'center'
  | 'fullscreen';

/**
 * Individual HUD component configuration
 */
export interface HUDComponentConfig {
  id: string;
  slot: HUDSlot;
  component: React.ComponentType<HUDComponentProps>;
  visible?: boolean;
  order?: number;
}

/**
 * Props passed to HUD components
 */
export interface HUDComponentProps {
  sceneState: SceneState;
  onAction?: (action: SceneAction) => void;
}

/**
 * Full HUD configuration for a scene
 */
export interface HUDConfig {
  components: HUDComponentConfig[];
  showMinimap?: boolean;
  showStatusBar?: boolean;
  showBreadcrumbs?: boolean;
}

// ============================================================
// SCENE STATE
// ============================================================

/**
 * Core scene state (runtime)
 */
export interface SceneState {
  phase: ScenePhase;
  config: SceneConfig;
  viewport?: {
    scale: number;
    center: { x: number; y: number };
    screenWidth: number;
    screenHeight: number;
  };
  entities?: SceneEntity[];
  selectedEntityId?: string | null;
  hoveredEntityId?: string | null;
  error?: Error | null;
}

/**
 * Generic scene entity (used for hover/selection)
 */
export interface SceneEntity {
  id: string;
  type: string;
  label?: string;
  screenPosition?: { x: number; y: number };
  worldPosition?: { x: number; y: number };
  data?: Record<string, unknown>;
}

/**
 * Scene action (from HUD or interactions)
 */
export interface SceneAction {
  type: string;
  entityId?: string;
  payload?: unknown;
}

// ============================================================
// SCENE RENDERER CONTRACT
// ============================================================

/**
 * Scene renderer interface - implement for each scene type
 */
export interface SceneRenderer {
  /** Initialize the scene */
  init(app: Application, viewport: Viewport | null, config: SceneConfig): Promise<void>;
  
  /** Update scene state */
  update(deltaTime: number, state: unknown): void;
  
  /** Handle resize */
  resize(width: number, height: number): void;
  
  /** Get current entities for overlay positioning */
  getEntities(): SceneEntity[];
  
  /** Handle pointer events */
  onPointerEvent?(event: PointerEvent, worldPos: { x: number; y: number }): void;
  
  /** Cleanup */
  dispose(): void;
}

/**
 * Scene renderer factory type
 */
export type SceneRendererFactory = (config: SceneConfig) => SceneRenderer;

// ============================================================
// SCENE HOST PROPS
// ============================================================

/**
 * SceneHost component props
 */
export interface SceneHostProps {
  /** Scene configuration */
  config: SceneConfig;
  
  /** External state to map into scene */
  state?: unknown;
  
  /** State mapper function */
  stateMapper?: (state: unknown) => unknown;
  
  /** Optional custom renderer */
  renderer?: SceneRenderer;
  
  /** Event callback */
  onSceneEvent?: (event: SceneEvent) => void;
  
  /** CSS class for container */
  className?: string;
  
  /** Children rendered as HUD overlay */
  children?: React.ReactNode;
}
