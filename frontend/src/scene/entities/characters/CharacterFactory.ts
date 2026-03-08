/**
 * Character Factory
 * 
 * Factory for creating pixel character renderers.
 * Provides a unified interface to get character frame sets
 * for integration with the existing PixelAgentEntity system.
 */

import { Container, RenderTexture, type Renderer } from 'pixi.js';
import type { 
  CharacterArchetype, 
  CharacterAnimationState, 
  CharacterFrameSet,
  ICharacterRenderer,
} from './CharacterTypes';
import { StrategusCharacter } from './StrategusCharacter';
import { OrchestronCharacter } from './OrchestronCharacter';
import { FabriciusCharacter } from './FabriciusCharacter';
import { CHARACTER_DIMENSIONS } from './CharacterConstants';

// ============================================================
// CHARACTER REGISTRY
// ============================================================

/**
 * Registry of available character renderers
 */
const CHARACTER_REGISTRY = new Map<string, ICharacterRenderer>();
CHARACTER_REGISTRY.set('strategus', new StrategusCharacter());
CHARACTER_REGISTRY.set('orchestron', new OrchestronCharacter());
CHARACTER_REGISTRY.set('fabricius', new FabriciusCharacter());

/**
 * Map of archetypes to character IDs
 */
const ARCHETYPE_TO_CHARACTER = new Map<CharacterArchetype, string>();
ARCHETYPE_TO_CHARACTER.set('strategist', 'strategus');
ARCHETYPE_TO_CHARACTER.set('coordinator', 'orchestron');
ARCHETYPE_TO_CHARACTER.set('builder', 'fabricius');

// ============================================================
// FACTORY FUNCTIONS
// ============================================================

/**
 * Get a character renderer by ID
 */
export function getCharacterRenderer(characterId: string): ICharacterRenderer | undefined {
  return CHARACTER_REGISTRY.get(characterId.toLowerCase());
}

/**
 * Get a character renderer by archetype
 */
export function getCharacterByArchetype(archetype: CharacterArchetype): ICharacterRenderer | undefined {
  const characterId = ARCHETYPE_TO_CHARACTER.get(archetype);
  if (!characterId) return undefined;
  return CHARACTER_REGISTRY.get(characterId);
}

/**
 * Generate frame set for a character
 * @param characterId - Character ID ('strategus', 'orchestron', 'fabricius')
 * @param framesPerState - Number of animation frames per state (default: 4)
 */
export function generateCharacterFrames(
  characterId: string,
  framesPerState: number = 4
): CharacterFrameSet | undefined {
  const renderer = getCharacterRenderer(characterId);
  if (!renderer) return undefined;
  return renderer.generateFrames(framesPerState);
}

/**
 * Get all available character IDs
 */
export function getAvailableCharacterIds(): string[] {
  return Array.from(CHARACTER_REGISTRY.keys());
}

/**
 * Get all character renderers
 */
export function getAllCharacterRenderers(): ICharacterRenderer[] {
  return Array.from(CHARACTER_REGISTRY.values());
}

// ============================================================
// INTEGRATION WITH EXISTING SYSTEM
// ============================================================

/**
 * Character frame compatible with existing PlaceholderSpriteSet
 */
export interface LegacyCharacterFrame {
  graphics: Container;
  index: number;
  state: CharacterAnimationState;
}

/**
 * Character sprite set compatible with existing placeholder system
 */
export interface LegacyCharacterSpriteSet {
  frames: Map<CharacterAnimationState, LegacyCharacterFrame[]>;
  frameWidth: number;
  frameHeight: number;
}

/**
 * Generate character sprites in format compatible with existing placeholder system.
 * This bridges the new character system with PixelAgentEntity.
 */
export function generateCharacterSpritesLegacy(
  characterId: string,
  framesPerState: number = 4
): LegacyCharacterSpriteSet | undefined {
  const frameSet = generateCharacterFrames(characterId, framesPerState);
  if (!frameSet) return undefined;
  
  // Convert to legacy format
  const legacyFrames = new Map<CharacterAnimationState, LegacyCharacterFrame[]>();
  
  // Map new animation states to legacy format
  // Note: 'active' maps to 'speaking' with focus, 'working' stays as is
  const stateMapping: Record<CharacterAnimationState, CharacterAnimationState> = {
    idle: 'idle',
    speaking: 'speaking',
    thinking: 'thinking',
    active: 'speaking', // Active maps to speaking with different visual
    working: 'working',
    error: 'error',
  };
  
  // Use forEach to iterate over Map (compatible with older targets)
  frameSet.frames.forEach((frames, state) => {
    const legacyState = stateMapping[state];
    
    const legacyStateFrames: LegacyCharacterFrame[] = frames.map((frame, index) => ({
      graphics: frame.container,
      index,
      state: legacyState,
    }));
    
    // If state doesn't exist yet, set it; otherwise keep first
    const existing = legacyFrames.get(legacyState);
    if (!existing) {
      legacyFrames.set(legacyState, legacyStateFrames);
    }
    // For 'active' -> 'speaking' mapping, we keep the first one (speaking)
  });
  
  return {
    frames: legacyFrames,
    frameWidth: frameSet.frameWidth,
    frameHeight: frameSet.frameHeight,
  };
}

/**
 * Generate texture from a character frame (for sprite rendering)
 */
export function generateCharacterTexture(
  renderer: Renderer,
  frame: Container,
  width: number = CHARACTER_DIMENSIONS.frameWidth,
  height: number = CHARACTER_DIMENSIONS.frameHeight
): RenderTexture {
  const renderTexture = RenderTexture.create({
    width,
    height,
    resolution: 1,
  });
  
  // Apply nearest-neighbor scaling for crisp pixels
  if (renderTexture.source) {
    renderTexture.source.scaleMode = 'nearest';
  }
  
  renderer.render({
    container: frame,
    target: renderTexture,
  });
  
  return renderTexture;
}

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

/**
 * Check if a character ID is a council member
 */
export function isCouncilCharacter(characterId: string): boolean {
  return CHARACTER_REGISTRY.has(characterId.toLowerCase());
}

/**
 * Get character display name
 */
export function getCharacterDisplayName(characterId: string): string | undefined {
  const renderer = getCharacterRenderer(characterId);
  return renderer?.displayName;
}

/**
 * Get default frame dimensions
 */
export function getCharacterDimensions(): { width: number; height: number } {
  return {
    width: CHARACTER_DIMENSIONS.frameWidth,
    height: CHARACTER_DIMENSIONS.frameHeight,
  };
}

// ============================================================
// PLACEHOLDER STATUS
// ============================================================

/**
 * Placeholder status for character assets
 */
export interface CharacterAssetStatus {
  characterId: string;
  displayName: string;
  /** Current rendering: 'procedural' = generated graphics, 'sprite' = loaded asset */
  renderingType: 'procedural' | 'sprite';
  /** Whether final art assets are available */
  hasFinealAssets: boolean;
  /** Notes about placeholder status */
  notes: string;
}

/**
 * Get asset status for all characters
 */
export function getCharacterAssetStatus(): CharacterAssetStatus[] {
  return [
    {
      characterId: 'strategus',
      displayName: 'Strategus',
      renderingType: 'procedural',
      hasFinealAssets: false,
      notes: 'Placeholder: Blue-robed scholar with hood, monocle, scroll. Ready for Aseprite replacement.',
    },
    {
      characterId: 'orchestron',
      displayName: 'Orchestron',
      renderingType: 'procedural',
      hasFinealAssets: false,
      notes: 'Placeholder: Purple regal attire with cape, crown, scepter. Ready for Aseprite replacement.',
    },
    {
      characterId: 'fabricius',
      displayName: 'Fabricius',
      renderingType: 'procedural',
      hasFinealAssets: false,
      notes: 'Placeholder: Green work clothes with apron, goggles, tools. Ready for Aseprite replacement.',
    },
  ];
}
