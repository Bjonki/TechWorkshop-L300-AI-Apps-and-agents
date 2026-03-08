/**
 * Shared Scene Infrastructure Module
 * 
 * Common infrastructure, configuration, and utilities shared across
 * all tactical pixel scenes (council, kingdom-world, etc.).
 * 
 * @example
 * ```tsx
 * import { 
 *   TACTICAL_COLORS, 
 *   COUNCIL_ATMOSPHERE_PRESET,
 *   createAgentEntity,
 *   ORCHESTRON_ENTITY,
 * } from '@/scene/shared';
 * ```
 */

// Shared Scene Configuration
export {
  // Types
  type PixelScaleMode,
  type SharedRenderConfig,
  type SharedSceneContext,
  
  // Config presets
  DEFAULT_RENDER_CONFIG,
  KINGDOM_RENDER_CONFIG,
  COUNCIL_RENDER_CONFIG,
  
  // Layer system
  STANDARD_LAYER_ORDER,
  createStandardLayers,
  
  // Color palette
  TACTICAL_COLORS,
  
  // Timing constants
  TIMING,
  
  // Utilities
  calculateIntegerScale,
  cssColorToHex,
  hexToCssColor,
  lerpColor,
} from './SharedSceneConfig';

// Shared Entity Types
export {
  // Base types
  type EntityVisibility,
  type EntityInteractionState,
  type SceneEntity,
  type EntityPosition,
  
  // Agent types
  type AgentRole,
  type AgentAnimationState,
  type AgentAttention,
  type AgentVisualConfig,
  type AgentEntity,
  type AgentContextData,
  
  // Landmark types
  type LandmarkEntity,
  
  // Quest types
  type QuestEntity,
  
  // Collections
  type AnySceneEntity,
  type SceneEntityCollection,
  
  // Role visuals
  ROLE_VISUALS,
  
  // Factory functions
  createAgentEntity,
  createEntityCollection,
  addCouncilAgents,
  
  // Council agent presets
  ORCHESTRON_ENTITY,
  STRATEGUS_ENTITY,
  FABRICIUS_ENTITY,
  COUNCIL_AGENT_ENTITIES,
  
  // Lookup functions
  getAgentEntityById,
  getAgentEntityByRole,
} from './SharedEntityTypes';

// Shared Atmosphere System
export {
  // Types
  type ParticleConfig,
  type GlowConfig,
  type VignetteConfig,
  type AtmospherePreset,
  
  // Particle presets
  AMBIENT_DUST_PARTICLES,
  MAGIC_SPARK_PARTICLES,
  THINKING_GLOW_PARTICLES,
  
  // Glow presets
  AMBIENT_CENTER_GLOW,
  CYAN_ACCENT_GLOW,
  
  // Scene presets
  COUNCIL_ATMOSPHERE_PRESET,
  KINGDOM_ATMOSPHERE_PRESET,
  MINIMAL_ATMOSPHERE_PRESET,
  NONE_ATMOSPHERE_PRESET,
  
  // State modifiers
  getStateModifiedAtmosphere,
  getAtmosphereByPerformance,
} from './SharedAtmosphere';
