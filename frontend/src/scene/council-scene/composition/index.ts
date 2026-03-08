/**
 * Tactical Chamber Composition Module
 * 
 * Provides the layered scene structure for SNES/Chrono-style
 * tactical council chambers.
 * 
 * ## Layer Hierarchy (back to front)
 * 
 * 1. Background Wall - Stone walls, torches, banners
 * 2. Architecture - Pillars, arches, structural shadows
 * 3. Floor Plane - Checkered tiles with perspective
 * 4. Platform - Council dais with arcane circle
 * 5. Entity Plane - Agent sprites (managed by renderer)
 * 6. Effects - Particles, glows (managed by renderer)
 * 7. Foreground - Side columns, vignette, HUD anchors
 * 
 * ## Usage
 * 
 * ```typescript
 * import { 
 *   TacticalChamberComposition,
 *   ChamberBackgroundLayer,
 *   ChamberArchitectureLayer,
 *   ChamberFloorLayer,
 *   ChamberForegroundLayer,
 * } from './composition';
 * 
 * // Create composition
 * const composition = new TacticalChamberComposition();
 * const layers = composition.getLayers();
 * 
 * // Initialize layer renderers
 * const background = new ChamberBackgroundLayer();
 * background.initialize(layers.backgroundWall);
 * 
 * const architecture = new ChamberArchitectureLayer();
 * architecture.initialize(layers.architectureBack);
 * 
 * const floor = new ChamberFloorLayer();
 * floor.initialize(layers.floorTiles, layers.platformShadow, layers.platform);
 * 
 * const foreground = new ChamberForegroundLayer();
 * foreground.initialize(layers.foreground);
 * 
 * // Add to scene
 * app.stage.addChild(composition.getRoot());
 * ```
 * 
 * ## Placeholder Assets
 * 
 * All layers use procedural PixiJS Graphics as placeholders.
 * When pixel art assets are ready, layer renderers can be updated
 * to use sprite sheets without changing the composition structure.
 * 
 * @see PIXEL-ASSET-PIPELINE.md for asset specifications
 */

// Core composition
export {
  // Types
  type ChamberLayerContainers,
  
  // Enums
  ChamberLayer,
  
  // Config
  CHAMBER_CONFIG,
  CHAMBER_PALETTE,
  
  // Utilities
  calculateDepthY,
  calculateDepthScale,
  getSeatWorldPosition,
  
  // Class
  TacticalChamberComposition,
} from './TacticalChamberComposition';

// Layer renderers
export {
  type BackgroundLayerConfig,
  ChamberBackgroundLayer,
} from './ChamberBackgroundLayer';

export {
  type ArchitectureLayerConfig,
  ChamberArchitectureLayer,
} from './ChamberArchitectureLayer';

export {
  type FloorLayerConfig,
  ChamberFloorLayer,
} from './ChamberFloorLayer';

export {
  type ForegroundLayerConfig,
  ChamberForegroundLayer,
} from './ChamberForegroundLayer';

// Camera composition
export {
  type CameraZone,
  type AgentPosition as CameraAgentPosition,
  type CameraState,
  type ZoneConfig,
  ZONE_CONFIGS,
  AGENT_FOCUS_OFFSETS,
  COMPOSITION_GRID,
  CAMERA_EASINGS,
  CameraComposition,
  createCompositionOverlay,
  mapSceneStateToCameraZone,
} from './CameraComposition';

// Speaker focus system
export {
  type FocusState,
  type FocusTreatment,
  type AgentFocusState,
  ROLE_GLOW_COLORS,
  FOCUS_TREATMENTS,
  FOCUS_TIMING,
  SpeakerFocusSystem,
  createSpeakingIndicator,
  mapChoreographyToFocusState,
} from './SpeakerFocusSystem';

// Request focus system
export {
  type RequestFocusState,
  type RequestFocusConfig,
  type RequestFocusStateData,
  REQUEST_FOCUS_CONFIG,
  REQUEST_FOCUS_POSITIONS,
  REQUEST_FOCUS_COLORS,
  RequestFocusSystem,
  handleSceneStateForRequestFocus,
} from './RequestFocusSystem';

// Agent spatial staging
export {
  type AgentRole,
  type StagingFormation,
  type AgentStagePosition,
  type FormationState,
  FORMATION_POSITIONS,
  SPEAKER_ADJUSTMENTS,
  STAGING_TIMING,
  AgentSpatialStaging,
  mapSceneStateToFormation,
  agentIdToRole,
} from './AgentSpatialStaging';

// Scene choreography director
export {
  type ChoreographyInput,
  type AgentChoreographyInput,
  type AgentContainerConfig,
  type DirectorConfig,
  SceneChoreographyDirector,
  createChoreographyDirector,
} from './SceneChoreographyDirector';
