/**
 * Scene Module - Public Exports
 * 
 * The unified entry point for the hybrid React + PixiJS scene architecture.
 * 
 * Architecture Overview:
 * - Core: SceneHost, context, and registry
 * - Types: Scene configuration and state contracts
 * - HUD: Overlay composition and positioned UI
 * - State Mappers: Transform app state to scene state
 * - Scene Shells: Pre-configured scene wrappers
 * - Pixel Assets: Asset management
 */

// Core
export * from './core';

// Types
export * from './types';

// HUD Components
export * from './hud';

// State Mappers
export * from './state-mappers';

// Scene Shells
export * from './council-scene';
export * from './kingdom-scene';

// Pixel Assets
export * from './pixel-assets';

// Entities (reusable scene entities)
export * from './entities';

// Shared Infrastructure (cross-scene config, entities, atmosphere)
// Note: Use explicit imports to avoid naming conflicts with entities/types modules
// import { TACTICAL_COLORS, KINGDOM_RENDER_CONFIG } from '@/scene/shared';
export {
  // Config (no conflicts)
  KINGDOM_RENDER_CONFIG,
  COUNCIL_RENDER_CONFIG,
  DEFAULT_RENDER_CONFIG,
  STANDARD_LAYER_ORDER,
  TACTICAL_COLORS,
  TIMING,
  createStandardLayers,
  calculateIntegerScale,
  cssColorToHex,
  hexToCssColor,
  lerpColor,
  
  // Atmosphere (no conflicts)
  COUNCIL_ATMOSPHERE_PRESET,
  KINGDOM_ATMOSPHERE_PRESET,
  MINIMAL_ATMOSPHERE_PRESET,
  NONE_ATMOSPHERE_PRESET,
  AMBIENT_DUST_PARTICLES,
  MAGIC_SPARK_PARTICLES,
  THINKING_GLOW_PARTICLES,
  AMBIENT_CENTER_GLOW,
  CYAN_ACCENT_GLOW,
  getStateModifiedAtmosphere,
  getAtmosphereByPerformance,
  
  // Shared entity presets (export with Shared prefix to avoid conflicts)
  ORCHESTRON_ENTITY,
  STRATEGUS_ENTITY,
  FABRICIUS_ENTITY,
  COUNCIL_AGENT_ENTITIES,
  ROLE_VISUALS,
  createAgentEntity,
  createEntityCollection,
  addCouncilAgents,
  getAgentEntityById,
  getAgentEntityByRole,
} from './shared';

// Re-export shared types with explicit aliasing to avoid conflicts
export type {
  SharedRenderConfig,
  SharedSceneContext,
  PixelScaleMode,
  ParticleConfig,
  GlowConfig,
  VignetteConfig,
  AtmospherePreset,
} from './shared';

// Note: AgentEntity, AgentRole, etc. are exported from ./entities
// Use ./shared directly for the shared entity system types
