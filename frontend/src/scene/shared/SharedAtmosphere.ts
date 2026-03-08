/**
 * Shared Atmosphere System
 * 
 * Shared atmosphere effects (particles, glow, ambient animations)
 * that work across all tactical scenes.
 * 
 * This module provides the configuration and presets that both
 * council-scene and kingdom-scene can use for consistent visual effects.
 * 
 * ## Usage
 * 
 * Each scene type imports these shared presets and adapts them:
 * 
 * ```tsx
 * // In council-scene
 * import { COUNCIL_ATMOSPHERE_PRESET } from '@/scene/shared';
 * <CouncilAtmosphereLayer config={COUNCIL_ATMOSPHERE_PRESET} />
 * 
 * // In kingdom-scene (future)
 * import { KINGDOM_ATMOSPHERE_PRESET } from '@/scene/shared';
 * <KingdomAtmosphereLayer config={KINGDOM_ATMOSPHERE_PRESET} />
 * ```
 * 
 * ## Scene-Specific Layers
 * 
 * The shared config defines WHAT effects to show.
 * Scene-specific layers (CouncilAtmosphereLayer, KingdomAtmosphereLayer)
 * handle HOW to render them in their context.
 */

import { TACTICAL_COLORS, TIMING } from './SharedSceneConfig';

// ============================================================
// ATMOSPHERE CONFIG TYPES
// ============================================================

/**
 * Particle system configuration
 */
export interface ParticleConfig {
  /** Particle type */
  type: 'dust' | 'spark' | 'glow' | 'magic' | 'ambient';
  
  /** Spawn rate (particles per second) */
  spawnRate: number;
  
  /** Particle lifetime (milliseconds) */
  lifetime: number;
  
  /** Particle size range [min, max] */
  size: [number, number];
  
  /** Particle colors */
  colors: number[];
  
  /** Particle alpha range [min, max] */
  alpha: [number, number];
  
  /** Movement speed range [min, max] */
  speed: [number, number];
  
  /** Movement direction: 'up' | 'down' | 'random' */
  direction: 'up' | 'down' | 'left' | 'right' | 'random';
  
  /** Spawn zone (normalized 0-1 coordinates) */
  spawnZone: { x: [number, number]; y: [number, number] };
  
  /** Whether particles should drift */
  drift: boolean;
  
  /** Drift amount */
  driftAmount?: number;
}

/**
 * Glow effect configuration
 */
export interface GlowConfig {
  /** Glow type */
  type: 'ambient' | 'point' | 'radial' | 'directional';
  
  /** Glow color */
  color: number;
  
  /** Glow intensity (0-1) */
  intensity: number;
  
  /** Glow radius (for point/radial) */
  radius?: number;
  
  /** Glow position (normalized) */
  position?: { x: number; y: number };
  
  /** Pulse animation */
  pulse?: {
    enabled: boolean;
    speed: number;
    range: [number, number];
  };
}

/**
 * Vignette configuration
 */
export interface VignetteConfig {
  /** Vignette enabled */
  enabled: boolean;
  
  /** Vignette color */
  color: number;
  
  /** Vignette intensity (0-1) */
  intensity: number;
  
  /** Vignette radius (0-1, where 1 = full screen) */
  radius: number;
  
  /** Vignette softness */
  softness: number;
}

/**
 * Complete atmosphere configuration
 */
export interface AtmospherePreset {
  /** Preset name */
  name: string;
  
  /** Particle systems */
  particles: ParticleConfig[];
  
  /** Glow effects */
  glows: GlowConfig[];
  
  /** Vignette */
  vignette: VignetteConfig;
  
  /** Overall atmosphere intensity (0-1) */
  intensity: number;
  
  /** Performance level: 'full' | 'reduced' | 'minimal' | 'none' */
  performanceLevel: 'full' | 'reduced' | 'minimal' | 'none';
}

// ============================================================
// SHARED PARTICLE PRESETS
// ============================================================

/**
 * Ambient dust particles (subtle background)
 */
export const AMBIENT_DUST_PARTICLES: ParticleConfig = {
  type: 'dust',
  spawnRate: TIMING.PARTICLE_RATE_LOW,
  lifetime: 8000,
  size: [1, 3],
  colors: [TACTICAL_COLORS.TEXT_MUTED, TACTICAL_COLORS.TEXT_SECONDARY],
  alpha: [0.1, 0.3],
  speed: [0.1, 0.3],
  direction: 'up',
  spawnZone: { x: [0.1, 0.9], y: [0.6, 1.0] },
  drift: true,
  driftAmount: 0.02,
};

/**
 * Magic spark particles (for active states)
 */
export const MAGIC_SPARK_PARTICLES: ParticleConfig = {
  type: 'spark',
  spawnRate: TIMING.PARTICLE_RATE_MEDIUM,
  lifetime: 3000,
  size: [2, 4],
  colors: [TACTICAL_COLORS.GLOW_CYAN, TACTICAL_COLORS.ACCENT_CYAN],
  alpha: [0.3, 0.7],
  speed: [0.2, 0.5],
  direction: 'random',
  spawnZone: { x: [0.3, 0.7], y: [0.3, 0.7] },
  drift: true,
  driftAmount: 0.05,
};

/**
 * Glow orb particles (for thinking states)
 */
export const THINKING_GLOW_PARTICLES: ParticleConfig = {
  type: 'glow',
  spawnRate: TIMING.PARTICLE_RATE_LOW,
  lifetime: 4000,
  size: [4, 8],
  colors: [TACTICAL_COLORS.ACCENT_PURPLE, 0xc4b5fd],
  alpha: [0.2, 0.5],
  speed: [0.1, 0.2],
  direction: 'up',
  spawnZone: { x: [0.2, 0.8], y: [0.4, 0.7] },
  drift: true,
  driftAmount: 0.03,
};

// ============================================================
// SHARED GLOW PRESETS
// ============================================================

/**
 * Ambient center glow
 */
export const AMBIENT_CENTER_GLOW: GlowConfig = {
  type: 'radial',
  color: TACTICAL_COLORS.GLOW_AMBIENT,
  intensity: 0.3,
  radius: 0.4,
  position: { x: 0.5, y: 0.5 },
  pulse: {
    enabled: true,
    speed: 0.5,
    range: [0.2, 0.4],
  },
};

/**
 * Cyan accent glow
 */
export const CYAN_ACCENT_GLOW: GlowConfig = {
  type: 'point',
  color: TACTICAL_COLORS.GLOW_CYAN,
  intensity: 0.5,
  radius: 0.2,
  position: { x: 0.5, y: 0.4 },
  pulse: {
    enabled: true,
    speed: 0.8,
    range: [0.3, 0.6],
  },
};

// ============================================================
// SCENE-SPECIFIC ATMOSPHERE PRESETS
// ============================================================

/**
 * Council chamber atmosphere preset
 * - Focused, intimate feel
 * - Center glow for the council table
 * - Subtle magic particles
 */
export const COUNCIL_ATMOSPHERE_PRESET: AtmospherePreset = {
  name: 'council-chamber',
  particles: [
    AMBIENT_DUST_PARTICLES,
    THINKING_GLOW_PARTICLES,
  ],
  glows: [
    AMBIENT_CENTER_GLOW,
    CYAN_ACCENT_GLOW,
  ],
  vignette: {
    enabled: true,
    color: TACTICAL_COLORS.BACKGROUND_DARK,
    intensity: 0.6,
    radius: 0.8,
    softness: 0.4,
  },
  intensity: 1.0,
  performanceLevel: 'full',
};

/**
 * Kingdom world atmosphere preset
 * - Open, expansive feel
 * - Smaller particles (viewed from above)
 * - Lighter vignette
 * 
 * TODO: Will be used when kingdom-world adopts the shared atmosphere system.
 */
export const KINGDOM_ATMOSPHERE_PRESET: AtmospherePreset = {
  name: 'kingdom-world',
  particles: [
    {
      ...AMBIENT_DUST_PARTICLES,
      spawnRate: TIMING.PARTICLE_RATE_LOW * 0.5, // Fewer particles in overview
      size: [1, 2], // Smaller particles
    },
  ],
  glows: [
    {
      ...AMBIENT_CENTER_GLOW,
      intensity: 0.15, // Subtler glow
      radius: 0.6,
    },
  ],
  vignette: {
    enabled: true,
    color: TACTICAL_COLORS.BACKGROUND_DARK,
    intensity: 0.3, // Lighter vignette for overview
    radius: 0.9,
    softness: 0.5,
  },
  intensity: 0.6, // Overall reduced intensity
  performanceLevel: 'reduced', // Default to reduced for larger scene
};

/**
 * Minimal atmosphere (for performance)
 */
export const MINIMAL_ATMOSPHERE_PRESET: AtmospherePreset = {
  name: 'minimal',
  particles: [],
  glows: [
    {
      ...AMBIENT_CENTER_GLOW,
      intensity: 0.1,
      pulse: { enabled: false, speed: 0, range: [0, 0] },
    },
  ],
  vignette: {
    enabled: true,
    color: TACTICAL_COLORS.BACKGROUND_DARK,
    intensity: 0.2,
    radius: 0.95,
    softness: 0.8,
  },
  intensity: 0.3,
  performanceLevel: 'minimal',
};

/**
 * No atmosphere (for maximum performance)
 */
export const NONE_ATMOSPHERE_PRESET: AtmospherePreset = {
  name: 'none',
  particles: [],
  glows: [],
  vignette: {
    enabled: false,
    color: 0x000000,
    intensity: 0,
    radius: 1,
    softness: 1,
  },
  intensity: 0,
  performanceLevel: 'none',
};

// ============================================================
// ATMOSPHERE STATE VARIATIONS
// ============================================================

/**
 * Modifies an atmosphere preset for a specific state
 */
export function getStateModifiedAtmosphere(
  basePreset: AtmospherePreset,
  state: 'idle' | 'thinking' | 'responding' | 'error'
): AtmospherePreset {
  switch (state) {
    case 'thinking':
      return {
        ...basePreset,
        particles: [
          ...basePreset.particles,
          THINKING_GLOW_PARTICLES,
        ],
        intensity: Math.min(1, basePreset.intensity * 1.2),
      };
    
    case 'responding':
      return {
        ...basePreset,
        particles: [
          ...basePreset.particles,
          {
            ...MAGIC_SPARK_PARTICLES,
            colors: [TACTICAL_COLORS.STATE_SPEAKING, TACTICAL_COLORS.COORDINATOR],
          },
        ],
        glows: basePreset.glows.map(g => ({
          ...g,
          intensity: Math.min(1, g.intensity * 1.3),
        })),
      };
    
    case 'error':
      return {
        ...basePreset,
        glows: basePreset.glows.map(g => ({
          ...g,
          color: TACTICAL_COLORS.STATE_ERROR,
          intensity: g.intensity * 0.8,
        })),
        vignette: {
          ...basePreset.vignette,
          color: 0x1a0505, // Reddish tint
          intensity: basePreset.vignette.intensity * 1.2,
        },
      };
    
    case 'idle':
    default:
      return basePreset;
  }
}

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

/**
 * Get atmosphere preset by performance preference
 */
export function getAtmosphereByPerformance(
  sceneType: 'council' | 'kingdom',
  performance: 'full' | 'reduced' | 'minimal' | 'none' | 'auto'
): AtmospherePreset {
  // Auto-detect based on scene type
  const effectivePerformance = performance === 'auto'
    ? (sceneType === 'council' ? 'full' : 'reduced')
    : performance;
  
  switch (effectivePerformance) {
    case 'none':
      return NONE_ATMOSPHERE_PRESET;
    case 'minimal':
      return MINIMAL_ATMOSPHERE_PRESET;
    case 'reduced':
      return sceneType === 'council'
        ? { ...COUNCIL_ATMOSPHERE_PRESET, performanceLevel: 'reduced', intensity: 0.7 }
        : KINGDOM_ATMOSPHERE_PRESET;
    case 'full':
    default:
      return sceneType === 'council'
        ? COUNCIL_ATMOSPHERE_PRESET
        : { ...KINGDOM_ATMOSPHERE_PRESET, performanceLevel: 'full', intensity: 1 };
  }
}
