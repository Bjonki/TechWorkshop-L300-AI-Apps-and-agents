/**
 * Council Atmosphere Configuration
 * 
 * Centralized configuration for all tactical council scene atmosphere
 * effects. Works with both CSS-based and PixiJS-based effects.
 * 
 * Protected constraints:
 * - Performance-conscious defaults
 * - Easy to disable individual effects
 * - Consistent with pixel-world aesthetic
 */

// ============================================================
// TYPES
// ============================================================

export interface ParticleConfig {
  /** Enable particle effects */
  enabled: boolean;
  /** Number of ambient floating particles */
  count: number;
  /** Particle size range [min, max] in pixels */
  sizeRange: [number, number];
  /** Particle opacity range [min, max] */
  opacityRange: [number, number];
  /** Particle movement speed multiplier */
  speedMultiplier: number;
  /** Particle color (CSS color value) */
  color: string;
  /** Whether particles glow */
  glow: boolean;
  /** Glow blur radius */
  glowRadius: number;
}

export interface GlowConfig {
  /** Enable glow effects */
  enabled: boolean;
  /** Platform glow intensity */
  platformIntensity: number;
  /** Agent glow intensity when active */
  agentIntensity: number;
  /** Arcane circle glow color */
  arcaneColor: string;
  /** Gold accent glow color */
  goldColor: string;
  /** Pulse animation speed (ms per cycle) */
  pulseSpeed: number;
}

export interface TransitionConfig {
  /** Enable transition effects */
  enabled: boolean;
  /** Flash effect on prompt submission */
  promptFlash: boolean;
  /** Ripple effect on agent activation */
  agentRipple: boolean;
  /** Shimmer effect on advisory reveal */
  advisoryShimmer: boolean;
  /** Transition duration in ms */
  duration: number;
}

export interface AmbientConfig {
  /** Enable ambient lighting effects */
  enabled: boolean;
  /** Torchlight flicker effect */
  torchlight: boolean;
  /** Flicker intensity (0-1) */
  flickerIntensity: number;
  /** Vignette effect around edges */
  vignette: boolean;
  /** Vignette intensity (0-1) */
  vignetteIntensity: number;
  /** Depth gradient on floor */
  depthGradient: boolean;
}

export interface AtmosphereConfig {
  particles: ParticleConfig;
  glow: GlowConfig;
  transitions: TransitionConfig;
  ambient: AmbientConfig;
}

// ============================================================
// DEFAULT CONFIG
// ============================================================

export const DEFAULT_ATMOSPHERE_CONFIG: AtmosphereConfig = {
  particles: {
    enabled: true,
    count: 25,
    sizeRange: [2, 4],
    opacityRange: [0.2, 0.6],
    speedMultiplier: 1,
    color: '#d4a853',
    glow: true,
    glowRadius: 4,
  },
  glow: {
    enabled: true,
    platformIntensity: 0.4,
    agentIntensity: 0.6,
    arcaneColor: '#8b5cf6',
    goldColor: '#d4a853',
    pulseSpeed: 3000,
  },
  transitions: {
    enabled: true,
    promptFlash: true,
    agentRipple: true,
    advisoryShimmer: true,
    duration: 400,
  },
  ambient: {
    enabled: true,
    torchlight: true,
    flickerIntensity: 0.15,
    vignette: true,
    vignetteIntensity: 0.3,
    depthGradient: true,
  },
};

// ============================================================
// PERFORMANCE PRESETS
// ============================================================

export const ATMOSPHERE_PRESETS = {
  /** Full effects - recommended for modern devices */
  full: DEFAULT_ATMOSPHERE_CONFIG,
  
  /** Reduced effects - for better performance */
  reduced: {
    particles: {
      ...DEFAULT_ATMOSPHERE_CONFIG.particles,
      count: 12,
      glow: false,
    },
    glow: {
      ...DEFAULT_ATMOSPHERE_CONFIG.glow,
      platformIntensity: 0.2,
      agentIntensity: 0.3,
    },
    transitions: {
      ...DEFAULT_ATMOSPHERE_CONFIG.transitions,
      promptFlash: false,
    },
    ambient: {
      ...DEFAULT_ATMOSPHERE_CONFIG.ambient,
      torchlight: false,
      flickerIntensity: 0,
    },
  } as AtmosphereConfig,
  
  /** Minimal effects - for low-end devices */
  minimal: {
    particles: {
      ...DEFAULT_ATMOSPHERE_CONFIG.particles,
      enabled: false,
      count: 0,
    },
    glow: {
      ...DEFAULT_ATMOSPHERE_CONFIG.glow,
      enabled: true,
      platformIntensity: 0.1,
      agentIntensity: 0.2,
    },
    transitions: {
      ...DEFAULT_ATMOSPHERE_CONFIG.transitions,
      promptFlash: false,
      agentRipple: false,
      advisoryShimmer: false,
    },
    ambient: {
      ...DEFAULT_ATMOSPHERE_CONFIG.ambient,
      torchlight: false,
      vignette: false,
    },
  } as AtmosphereConfig,
  
  /** No effects - accessibility or debugging */
  none: {
    particles: { enabled: false, count: 0, sizeRange: [0, 0], opacityRange: [0, 0], speedMultiplier: 0, color: '', glow: false, glowRadius: 0 },
    glow: { enabled: false, platformIntensity: 0, agentIntensity: 0, arcaneColor: '', goldColor: '', pulseSpeed: 0 },
    transitions: { enabled: false, promptFlash: false, agentRipple: false, advisoryShimmer: false, duration: 0 },
    ambient: { enabled: false, torchlight: false, flickerIntensity: 0, vignette: false, vignetteIntensity: 0, depthGradient: false },
  } as AtmosphereConfig,
};

// ============================================================
// HELPER FUNCTIONS
// ============================================================

/** Merge partial config with defaults */
export function mergeAtmosphereConfig(
  partial: Partial<AtmosphereConfig>
): AtmosphereConfig {
  return {
    particles: { ...DEFAULT_ATMOSPHERE_CONFIG.particles, ...partial.particles },
    glow: { ...DEFAULT_ATMOSPHERE_CONFIG.glow, ...partial.glow },
    transitions: { ...DEFAULT_ATMOSPHERE_CONFIG.transitions, ...partial.transitions },
    ambient: { ...DEFAULT_ATMOSPHERE_CONFIG.ambient, ...partial.ambient },
  };
}

/** Auto-detect performance preset based on device */
export function detectPerformancePreset(): keyof typeof ATMOSPHERE_PRESETS {
  if (typeof window === 'undefined') return 'reduced';
  
  // Check for reduced motion preference
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return 'minimal';
  }
  
  // Check hardware concurrency (CPU cores)
  const cores = navigator.hardwareConcurrency || 4;
  if (cores <= 2) return 'minimal';
  if (cores <= 4) return 'reduced';
  
  // Check device memory if available
  const memory = (navigator as unknown as { deviceMemory?: number }).deviceMemory;
  if (memory && memory < 4) return 'reduced';
  
  return 'full';
}
