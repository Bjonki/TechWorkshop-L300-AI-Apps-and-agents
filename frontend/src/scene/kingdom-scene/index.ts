/**
 * Kingdom Scene Module
 * 
 * Scene shell and components for the Kingdom World experience.
 * 
 * ## Evolution to Tactical Pixel-World Shell
 * 
 * This module is evolving to share infrastructure with council-scene:
 * 
 * - Shared render config: `@/scene/shared` → KINGDOM_RENDER_CONFIG
 * - Shared entities: `@/scene/shared` → COUNCIL_AGENT_ENTITIES  
 * - Shared atmosphere: `@/scene/shared` → KINGDOM_ATMOSPHERE_PRESET
 * 
 * ## Future Components (Phase 3)
 * 
 * - KingdomAtmosphereLayer - Atmosphere effects for kingdom view
 * - KingdomAgentOverlay - Agent markers on the world map
 * - KingdomChoreographer - Agent movement coordination
 * 
 * @see TacticalCouncilScene for the parallel council implementation
 * @see SharedSceneConfig for shared configuration
 */

export { KingdomSceneShell } from './KingdomSceneShell';

// Re-export shared infrastructure relevant to kingdom
export {
  KINGDOM_RENDER_CONFIG,
  KINGDOM_ATMOSPHERE_PRESET,
  COUNCIL_AGENT_ENTITIES,
  type AgentEntity,
} from '../shared';
