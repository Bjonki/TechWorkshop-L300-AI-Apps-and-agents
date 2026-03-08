/**
 * Council Scene - Public Exports
 */

// Scene Shell (hybrid DOM/Canvas)
export { CouncilSceneShell } from './CouncilSceneShell';

// Tactical Chamber (PixiJS renderer)
export { 
  CouncilChamberRenderer,
  createCouncilChamberRenderer,
} from './CouncilChamberRenderer';
export type { 
  CouncilAgent, 
  CouncilChamberState,
} from './CouncilChamberRenderer';

// Tactical Chamber Component
export { TacticalCouncilChamber } from './TacticalCouncilChamber';
export type { TacticalCouncilChamberProps } from './TacticalCouncilChamber';

// Complete Tactical Scene (with HUD slots)
export { TacticalCouncilScene } from './TacticalCouncilScene';
export type { 
  TacticalCouncilSceneProps,
  TacticalCouncilSceneHandle,
} from './TacticalCouncilScene';

// Chamber Composition (layered scene structure)
export {
  TacticalChamberComposition,
  ChamberBackgroundLayer,
  ChamberArchitectureLayer,
  ChamberFloorLayer,
  ChamberForegroundLayer,
  CHAMBER_CONFIG,
  CHAMBER_PALETTE,
  ChamberLayer,
  calculateDepthY,
  calculateDepthScale,
  getSeatWorldPosition,
} from './composition';
export type {
  ChamberLayerContainers,
  BackgroundLayerConfig,
  ArchitectureLayerConfig,
  FloorLayerConfig,
  ForegroundLayerConfig,
} from './composition';

// Atmosphere Effects
export {
  CouncilAtmosphereLayer,
  AmbientParticles,
  EnvironmentalGlow,
  TransitionEffects,
  DEFAULT_ATMOSPHERE_CONFIG,
  ATMOSPHERE_PRESETS,
  detectPerformancePreset,
} from './atmosphere';
export type {
  CouncilAtmosphereHandle,
  AtmosphereConfig,
} from './atmosphere';

// Layout System
export {
  SceneLayoutProvider,
  TacticalLayoutFrame,
  HudRegion,
  SceneViewport,
  SceneCanvasContainer,
  HudGridRow,
  useSceneLayout,
  getAgentLabelPosition,
  SCENE_DIMENSIONS,
  LAYOUT_BREAKPOINTS,
  HUD_HEIGHTS,
  SCALING_CONFIG,
  HUD_GRID,
  AGENT_FLOOR_POSITIONS,
} from './layout';
export type {
  LayoutMode,
  SceneLayoutState,
  LayoutContextValue,
} from './layout';
