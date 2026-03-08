/**
 * Scene Registry
 * 
 * Central registry for scene renderers and configurations.
 * Provides factory functions and lookup for scene types.
 */

import {
  SceneConfig,
  SceneRenderer,
  SceneRendererFactory,
  SceneTypeId,
} from '../types';
import { SCENE_CONFIG_PRESETS } from '../types/scene-config';

// ============================================================
// RENDERER REGISTRY
// ============================================================

/**
 * Map of scene type to renderer factory
 */
const rendererFactories = new Map<SceneTypeId, SceneRendererFactory>();

/**
 * Register a renderer factory for a scene type
 */
export function registerSceneRenderer(
  type: SceneTypeId,
  factory: SceneRendererFactory
): void {
  rendererFactories.set(type, factory);
}

/**
 * Get a renderer factory for a scene type
 */
export function getSceneRendererFactory(
  type: SceneTypeId
): SceneRendererFactory | undefined {
  return rendererFactories.get(type);
}

/**
 * Create a renderer instance for a scene config
 */
export function createSceneRenderer(config: SceneConfig): SceneRenderer | null {
  const factory = rendererFactories.get(config.type);
  if (!factory) {
    console.warn(`No renderer registered for scene type: ${config.type}`);
    return null;
  }
  return factory(config);
}

/**
 * Check if a scene type has a registered renderer
 */
export function hasSceneRenderer(type: SceneTypeId): boolean {
  return rendererFactories.has(type);
}

// ============================================================
// CONFIG REGISTRY
// ============================================================

/**
 * Get all available scene types
 */
export function getAvailableSceneTypes(): SceneTypeId[] {
  return Object.keys(SCENE_CONFIG_PRESETS) as SceneTypeId[];
}

/**
 * Get default config for a scene type
 */
export function getDefaultSceneConfig(type: SceneTypeId): SceneConfig | undefined {
  return SCENE_CONFIG_PRESETS[type];
}

// ============================================================
// SCENE INSTANCE MANAGEMENT
// ============================================================

/**
 * Active scene instance tracking (for cleanup)
 */
interface ActiveScene {
  id: string;
  config: SceneConfig;
  renderer: SceneRenderer | null;
  createdAt: number;
}

const activeScenes = new Map<string, ActiveScene>();

/**
 * Register an active scene instance
 */
export function registerActiveScene(
  id: string,
  config: SceneConfig,
  renderer: SceneRenderer | null
): void {
  activeScenes.set(id, {
    id,
    config,
    renderer,
    createdAt: Date.now(),
  });
}

/**
 * Unregister and cleanup an active scene
 */
export function unregisterActiveScene(id: string): void {
  const scene = activeScenes.get(id);
  if (scene?.renderer) {
    scene.renderer.dispose();
  }
  activeScenes.delete(id);
}

/**
 * Get all active scenes
 */
export function getActiveScenes(): ActiveScene[] {
  return Array.from(activeScenes.values());
}

/**
 * Cleanup all active scenes
 */
export function cleanupAllScenes(): void {
  activeScenes.forEach((scene) => {
    if (scene.renderer) {
      scene.renderer.dispose();
    }
  });
  activeScenes.clear();
}

// ============================================================
// DEVELOPMENT UTILITIES
// ============================================================

/**
 * Debug: List registered renderers
 */
export function listRegisteredRenderers(): string[] {
  return Array.from(rendererFactories.keys());
}

/**
 * Debug: Get registry stats
 */
export function getRegistryStats(): {
  registeredRenderers: number;
  activeScenes: number;
  sceneTypes: string[];
} {
  return {
    registeredRenderers: rendererFactories.size,
    activeScenes: activeScenes.size,
    sceneTypes: listRegisteredRenderers(),
  };
}
