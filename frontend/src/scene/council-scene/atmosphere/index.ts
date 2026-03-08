/**
 * Council Atmosphere Module
 * 
 * Modular atmosphere effects system for the tactical council scene.
 * Import CouncilAtmosphereLayer for the complete effect stack.
 */

// Main component
export { 
  CouncilAtmosphereLayer,
  type CouncilAtmosphereHandle,
  type CouncilAtmosphereLayerProps,
} from './CouncilAtmosphereLayer';

// Individual effect layers
export { AmbientParticles } from './AmbientParticles';
export { EnvironmentalGlow } from './EnvironmentalGlow';
export { TransitionEffects, type TransitionEffectsHandle } from './TransitionEffects';

// Configuration
export {
  DEFAULT_ATMOSPHERE_CONFIG,
  ATMOSPHERE_PRESETS,
  mergeAtmosphereConfig,
  detectPerformancePreset,
  type AtmosphereConfig,
  type ParticleConfig,
  type GlowConfig,
  type TransitionConfig,
  type AmbientConfig,
} from './AtmosphereConfig';
