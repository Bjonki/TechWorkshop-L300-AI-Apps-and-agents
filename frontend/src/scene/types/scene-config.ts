/**
 * Scene Configuration Presets
 * 
 * Pre-defined configurations for common scene types.
 * These can be used directly or extended for custom variants.
 */

import { SceneConfig, SceneTypeId } from './scene-types';

// ============================================================
// DEFAULT CONFIGURATIONS
// ============================================================

/**
 * Default viewport configuration
 */
export const DEFAULT_VIEWPORT_CONFIG = {
  worldWidth: 1920,
  worldHeight: 1080,
  minScale: 0.5,
  maxScale: 3.0,
  initialScale: 1.0,
  enableDrag: true,
  enablePinch: true,
  enableWheel: true,
  clampZoom: true,
  clampWorld: true,
};

/**
 * Kingdom World scene preset
 */
export const KINGDOM_WORLD_SCENE_CONFIG: SceneConfig = {
  type: 'kingdom-world',
  name: 'Kingdom World',
  renderMode: 'hybrid',
  hasViewport: true,
  backgroundColor: 0x1a1a2e,
  showLoadingScreen: true,
  viewport: {
    worldWidth: 2000,
    worldHeight: 1500,
    minScale: 0.3,
    maxScale: 2.5,
    initialScale: 0.8,
    enableDrag: true,
    enablePinch: true,
    enableWheel: true,
    clampZoom: true,
    clampWorld: false,
  },
  assetBundles: ['tiles', 'landmarks', 'agents'],
  hud: {
    components: [],
    showMinimap: true,
    showStatusBar: true,
    showBreadcrumbs: true,
  },
};

/**
 * Little Council scene preset
 */
export const LITTLE_COUNCIL_SCENE_CONFIG: SceneConfig = {
  type: 'little-council',
  name: 'The Little Council',
  renderMode: 'hybrid',
  hasViewport: false,
  backgroundColor: 0x0f0f1a,
  showLoadingScreen: true,
  assetBundles: ['council-chamber', 'council-avatars'],
  hud: {
    components: [],
    showMinimap: false,
    showStatusBar: false,
    showBreadcrumbs: true,
  },
  options: {
    enableAtmosphere: true,
    enableAmbientParticles: true,
    avatarIdleAnimation: true,
  },
};

/**
 * Agent Domain scene preset (individual agent workspace)
 */
export const AGENT_DOMAIN_SCENE_CONFIG: SceneConfig = {
  type: 'agent-domain',
  name: 'Agent Domain',
  renderMode: 'hybrid',
  hasViewport: true,
  backgroundColor: 0x16213e,
  showLoadingScreen: true,
  viewport: {
    ...DEFAULT_VIEWPORT_CONFIG,
    worldWidth: 1200,
    worldHeight: 900,
    minScale: 0.8,
    maxScale: 2.0,
  },
  assetBundles: ['domain-tiles', 'agent-assets'],
  hud: {
    components: [],
    showMinimap: false,
    showStatusBar: true,
    showBreadcrumbs: true,
  },
};

/**
 * Quest Journey scene preset
 */
export const QUEST_JOURNEY_SCENE_CONFIG: SceneConfig = {
  type: 'quest-journey',
  name: 'Quest Journey',
  renderMode: 'canvas',
  hasViewport: true,
  backgroundColor: 0x1a1a2e,
  showLoadingScreen: true,
  viewport: {
    ...DEFAULT_VIEWPORT_CONFIG,
    worldWidth: 3000,
    worldHeight: 2000,
    minScale: 0.25,
    maxScale: 2.0,
    enableDrag: true,
  },
  assetBundles: ['world-tiles', 'quest-markers', 'roads'],
  hud: {
    components: [],
    showMinimap: true,
    showStatusBar: true,
    showBreadcrumbs: false,
  },
};

/**
 * Workbench scene preset (main orchestration view)
 */
export const WORKBENCH_SCENE_CONFIG: SceneConfig = {
  type: 'workbench',
  name: 'Agentic Workbench',
  renderMode: 'overlay',
  hasViewport: false,
  backgroundColor: 0x0a0a14,
  showLoadingScreen: false,
  hud: {
    components: [],
    showMinimap: false,
    showStatusBar: true,
    showBreadcrumbs: true,
  },
};

// ============================================================
// CONFIG REGISTRY
// ============================================================

/**
 * Registry of all scene config presets
 */
export const SCENE_CONFIG_PRESETS: Record<SceneTypeId, SceneConfig> = {
  'kingdom-world': KINGDOM_WORLD_SCENE_CONFIG,
  'little-council': LITTLE_COUNCIL_SCENE_CONFIG,
  'agent-domain': AGENT_DOMAIN_SCENE_CONFIG,
  'quest-journey': QUEST_JOURNEY_SCENE_CONFIG,
  'workbench': WORKBENCH_SCENE_CONFIG,
  'custom': {
    type: 'custom',
    name: 'Custom Scene',
    renderMode: 'hybrid',
    hasViewport: false,
    backgroundColor: 0x1a1a2e,
    showLoadingScreen: false,
  },
};

/**
 * Get scene config by type, optionally with overrides
 */
export function getSceneConfig(
  type: SceneTypeId, 
  overrides?: Partial<SceneConfig>
): SceneConfig {
  const base = SCENE_CONFIG_PRESETS[type];
  if (!overrides) return base;
  
  return {
    ...base,
    ...overrides,
    viewport: overrides.viewport 
      ? { ...base.viewport, ...overrides.viewport }
      : base.viewport,
    hud: overrides.hud
      ? { ...base.hud, ...overrides.hud }
      : base.hud,
    options: overrides.options
      ? { ...base.options, ...overrides.options }
      : base.options,
  };
}

/**
 * Create a custom scene config
 */
export function createSceneConfig(config: Partial<SceneConfig> & { name: string }): SceneConfig {
  return {
    type: 'custom',
    renderMode: 'hybrid',
    hasViewport: false,
    backgroundColor: 0x1a1a2e,
    showLoadingScreen: false,
    ...config,
  };
}
