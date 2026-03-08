/**
 * Scene Entities Module
 * 
 * Reusable entity components for pixel-based scene rendering.
 * 
 * Primary exports:
 * - PixelAgentEntity: Animated pixel agent with state-based animations
 * - Council agent definitions: Strategus, Orchestron, Fabricius
 * 
 * Note: Some types like AgentAnimationState are exported from pixel-assets.
 * This module re-exports a compatible subset and adds entity-specific types.
 */

// Types (use explicit exports to avoid conflicts with pixel-assets)
export type {
  AnimationStateConfig,
  AgentAnimationMap,
  AgentRole,
  AgentVisualConfig,
  AgentDefinition,
  AgentEntityState,
  SeatPosition,
  AgentPosition,
} from './agent-types';

// Re-export AgentSpriteConfig with a distinct name to avoid conflict
export type { AgentSpriteConfig as EntitySpriteConfig } from './agent-types';

export {
  DEFAULT_ANIMATIONS,
  DEFAULT_SPRITE_CONFIG,
  getAnimationConfig,
} from './agent-types';

// Placeholder sprite generation
export type {
  PlaceholderSpriteOptions,
  PlaceholderFrame,
  PlaceholderSpriteSet,
} from './placeholder-sprites';

export {
  generatePlaceholderSprites,
  generatePlaceholderTexture,
  usesPlaceholder,
} from './placeholder-sprites';

// Pixel Agent Entity
export type {
  PixelAgentEntityOptions,
  FocusHighlightConfig,
} from './PixelAgentEntity';

export {
  PixelAgentEntity,
  createPixelAgentEntity,
  default as DefaultPixelAgentEntity,
} from './PixelAgentEntity';

// Council Agent Definitions
export {
  STRATEGUS,
  ORCHESTRON,
  FABRICIUS,
  COUNCIL_AGENTS,
  COUNCIL_AGENTS_BY_ID,
  COUNCIL_AGENTS_BY_ROLE,
  // Note: COUNCIL_SEAT_POSITIONS is exported from state-mappers, use getAgentSeatPosition instead
  getAgentById,
  getAgentByRole,
  getAgentSeatPosition,
} from './council-agents';

// Enhanced Character Renderers (JRPG-style)
export {
  // Factory functions
  getCharacterRenderer,
  getCharacterByArchetype,
  generateCharacterFrames,
  generateCharacterSpritesLegacy,
  generateCharacterTexture,
  getAvailableCharacterIds,
  getAllCharacterRenderers,
  isCouncilCharacter,
  getCharacterDisplayName,
  getCharacterDimensions,
  getCharacterAssetStatus,
  // Character classes
  StrategusCharacter,
  OrchestronCharacter,
  FabriciusCharacter,
  // Types
  type CharacterArchetype,
  type CharacterAnimationState,
  type CharacterFrame,
  type CharacterFrameSet,
  type ICharacterRenderer,
  type CharacterPalette,
  type CharacterAssetStatus,
} from './characters';
