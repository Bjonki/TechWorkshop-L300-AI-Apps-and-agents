/**
 * World Health Weather System
 * 
 * Symbolic weather states representing macro system health.
 * Weather layer visualizes platform/operational condition as
 * atmospheric effects across the Kingdom.
 * 
 * Part of Phase 4.6 (Weather/Environment Layer).
 * 
 * DESIGN PRINCIPLES:
 * - Weather is OPERATIONAL METAPHOR, not simulation
 * - State-driven: visual derives from health state
 * - Readable: never obscures critical information
 * - Elegant: subtle, premium atmospheric effects
 * - Extensible: ready for district-specific variations
 * 
 * HEALTH STATE MEANINGS:
 * - CLEAR = Systems nominal, all agents healthy
 * - FOGGY = Uncertainty, some agents slow or degraded
 * - RAIN = Elevated load, increased latency, minor issues
 * - STORM = Critical issues, service degradation, incidents
 * - AURORA = Exceptional performance, all systems optimal
 */

// ============================================================
// HEALTH STATE TYPES
// ============================================================

/**
 * Primary health states (symbolic weather)
 */
export type HealthWeatherState = 
  | 'CLEAR'   // Nominal - clean light, calm atmosphere
  | 'FOGGY'   // Uncertainty - soft haze, degraded visibility metaphor
  | 'RAIN'    // Elevated issues - subdued lighting, activity streaks
  | 'STORM'   // Critical - dark atmosphere, heightened tension
  | 'AURORA'; // Premium healthy - magical-tech glow, optimal state

/**
 * Severity levels for health states
 */
export type HealthSeverity = 'low' | 'medium' | 'high';

/**
 * System health configuration
 */
export interface SystemHealthState {
  /** Current weather state */
  weatherState: HealthWeatherState;
  
  /** Optional severity within current state */
  severity?: HealthSeverity;
  
  /** Human-readable label */
  label: string;
  
  /** Short operational description */
  description: string;
  
  /** Timestamp of last state change */
  lastChanged: number;
  
  /** Optional: which metric drove this state */
  source?: string;
}

/**
 * District-specific health override (future)
 */
export interface DistrictHealthOverride {
  districtId: string;
  weatherState: HealthWeatherState;
  severity?: HealthSeverity;
  reason?: string;
}

/**
 * Full world health context
 */
export interface WorldHealthContext {
  /** Global system health */
  global: SystemHealthState;
  
  /** District-specific overrides (future) */
  districtOverrides: DistrictHealthOverride[];
  
  /** Transition state for animations */
  isTransitioning: boolean;
  transitionProgress: number; // 0-1
  previousState?: HealthWeatherState;
}

// ============================================================
// DEFAULT STATE
// ============================================================

export const DEFAULT_HEALTH_STATE: SystemHealthState = {
  weatherState: 'CLEAR',
  severity: undefined,
  label: 'All Systems Nominal',
  description: 'Platform operating normally. All agents healthy.',
  lastChanged: Date.now(),
  source: 'default',
};

export const DEFAULT_WORLD_HEALTH: WorldHealthContext = {
  global: DEFAULT_HEALTH_STATE,
  districtOverrides: [],
  isTransitioning: false,
  transitionProgress: 0,
};

// ============================================================
// HEALTH STATE DEFINITIONS
// ============================================================

export interface HealthStateDefinition {
  state: HealthWeatherState;
  label: string;
  description: string;
  icon: string; // Emoji for quick recognition
  color: number; // Hex color for UI
  meaning: string; // Operational meaning
}

export const HEALTH_STATE_DEFINITIONS: Record<HealthWeatherState, HealthStateDefinition> = {
  CLEAR: {
    state: 'CLEAR',
    label: 'All Systems Nominal',
    description: 'Platform operating normally',
    icon: '☀️',
    color: 0x22c55e, // Green
    meaning: 'All agents healthy, services responding normally, no incidents',
  },
  FOGGY: {
    state: 'FOGGY',
    label: 'Partial Visibility',
    description: 'Some services degraded',
    icon: '🌫️',
    color: 0x94a3b8, // Gray
    meaning: 'Some agents slow or unresponsive, potential connectivity issues',
  },
  RAIN: {
    state: 'RAIN',
    label: 'Elevated Activity',
    description: 'Increased load detected',
    icon: '🌧️',
    color: 0x3b82f6, // Blue
    meaning: 'High request volume, increased latency, minor service issues',
  },
  STORM: {
    state: 'STORM',
    label: 'Service Disruption',
    description: 'Critical issues active',
    icon: '⛈️',
    color: 0xef4444, // Red
    meaning: 'Active incidents, service degradation, intervention required',
  },
  AURORA: {
    state: 'AURORA',
    label: 'Peak Performance',
    description: 'All systems optimal',
    icon: '✨',
    color: 0x8b5cf6, // Purple
    meaning: 'Exceptional performance, all metrics green, optimal throughput',
  },
};

// ============================================================
// VISUAL CONFIGURATION
// ============================================================

export interface WeatherVisualConfig {
  /** Ambient lighting tint color */
  ambientTint: number;
  
  /** Ambient tint intensity (0-1) */
  ambientIntensity: number;
  
  /** Vignette darkness (0-1) */
  vignetteStrength: number;
  
  /** Vignette color */
  vignetteColor: number;
  
  /** Overlay opacity (0-1) */
  overlayOpacity: number;
  
  /** Saturation adjustment (-1 to 1) */
  saturationAdjust: number;
  
  /** Contrast adjustment */
  contrastAdjust: number;
  
  /** Enable animated overlay effects */
  enableAnimatedOverlay: boolean;
  
  /** Overlay animation speed multiplier */
  animationSpeed: number;
  
  /** Particle/streak count (for rain/snow effects) */
  particleCount: number;
  
  /** Glow effect intensity */
  glowIntensity: number;
}

export const WEATHER_VISUAL_CONFIGS: Record<HealthWeatherState, WeatherVisualConfig> = {
  CLEAR: {
    ambientTint: 0xfffbeb,      // Warm white
    ambientIntensity: 0.05,
    vignetteStrength: 0.15,
    vignetteColor: 0x000000,
    overlayOpacity: 0,
    saturationAdjust: 0.05,
    contrastAdjust: 0,
    enableAnimatedOverlay: false,
    animationSpeed: 1.0,
    particleCount: 0,
    glowIntensity: 0.1,
  },
  FOGGY: {
    ambientTint: 0xd1d5db,      // Cool gray
    ambientIntensity: 0.15,
    vignetteStrength: 0.3,
    vignetteColor: 0x6b7280,
    overlayOpacity: 0.08,
    saturationAdjust: -0.15,
    contrastAdjust: -0.1,
    enableAnimatedOverlay: true,
    animationSpeed: 0.3,
    particleCount: 0,
    glowIntensity: 0.05,
  },
  RAIN: {
    ambientTint: 0x93c5fd,      // Light blue
    ambientIntensity: 0.12,
    vignetteStrength: 0.25,
    vignetteColor: 0x1e3a5f,
    overlayOpacity: 0.06,
    saturationAdjust: -0.08,
    contrastAdjust: 0.05,
    enableAnimatedOverlay: true,
    animationSpeed: 1.5,
    particleCount: 30,
    glowIntensity: 0.08,
  },
  STORM: {
    ambientTint: 0x1f2937,      // Dark slate
    ambientIntensity: 0.25,
    vignetteStrength: 0.45,
    vignetteColor: 0x0f172a,
    overlayOpacity: 0.12,
    saturationAdjust: -0.2,
    contrastAdjust: 0.15,
    enableAnimatedOverlay: true,
    animationSpeed: 2.0,
    particleCount: 50,
    glowIntensity: 0.15,
  },
  AURORA: {
    ambientTint: 0xc4b5fd,      // Soft purple
    ambientIntensity: 0.08,
    vignetteStrength: 0.12,
    vignetteColor: 0x4c1d95,
    overlayOpacity: 0.04,
    saturationAdjust: 0.12,
    contrastAdjust: 0.05,
    enableAnimatedOverlay: true,
    animationSpeed: 0.5,
    particleCount: 0,
    glowIntensity: 0.25,
  },
};

// ============================================================
// STATE MANAGEMENT
// ============================================================

let currentHealthContext: WorldHealthContext = { ...DEFAULT_WORLD_HEALTH };

/**
 * Get current world health context
 */
export function getWorldHealth(): WorldHealthContext {
  return currentHealthContext;
}

/**
 * Get current global health state
 */
export function getGlobalHealthState(): SystemHealthState {
  return currentHealthContext.global;
}

/**
 * Get visual config for current state
 */
export function getCurrentWeatherVisuals(): WeatherVisualConfig {
  return WEATHER_VISUAL_CONFIGS[currentHealthContext.global.weatherState];
}

/**
 * Get health definition for current state
 */
export function getCurrentHealthDefinition(): HealthStateDefinition {
  return HEALTH_STATE_DEFINITIONS[currentHealthContext.global.weatherState];
}

/**
 * Set global health state
 */
export function setGlobalHealthState(
  weatherState: HealthWeatherState,
  options?: {
    severity?: HealthSeverity;
    label?: string;
    description?: string;
    source?: string;
  }
): void {
  const definition = HEALTH_STATE_DEFINITIONS[weatherState];
  const previous = currentHealthContext.global.weatherState;
  
  // Start transition if state is changing
  if (previous !== weatherState) {
    currentHealthContext.isTransitioning = true;
    currentHealthContext.transitionProgress = 0;
    currentHealthContext.previousState = previous;
  }
  
  currentHealthContext.global = {
    weatherState,
    severity: options?.severity,
    label: options?.label ?? definition.label,
    description: options?.description ?? definition.description,
    lastChanged: Date.now(),
    source: options?.source,
  };
  
  console.log(`[HealthWeather] State changed: ${previous} → ${weatherState}`);
}

/**
 * Update transition progress
 */
export function updateTransition(deltaSeconds: number): void {
  if (!currentHealthContext.isTransitioning) return;
  
  const TRANSITION_DURATION = 2.0; // seconds
  currentHealthContext.transitionProgress += deltaSeconds / TRANSITION_DURATION;
  
  if (currentHealthContext.transitionProgress >= 1) {
    currentHealthContext.isTransitioning = false;
    currentHealthContext.transitionProgress = 1;
    currentHealthContext.previousState = undefined;
  }
}

/**
 * Get interpolated visual config during transitions
 */
export function getInterpolatedVisuals(): WeatherVisualConfig {
  const health = currentHealthContext;
  const current = WEATHER_VISUAL_CONFIGS[health.global.weatherState];
  
  if (!health.isTransitioning || !health.previousState) {
    return current;
  }
  
  const previous = WEATHER_VISUAL_CONFIGS[health.previousState];
  const t = easeInOutCubic(health.transitionProgress);
  
  return {
    ambientTint: lerpColor(previous.ambientTint, current.ambientTint, t),
    ambientIntensity: lerp(previous.ambientIntensity, current.ambientIntensity, t),
    vignetteStrength: lerp(previous.vignetteStrength, current.vignetteStrength, t),
    vignetteColor: lerpColor(previous.vignetteColor, current.vignetteColor, t),
    overlayOpacity: lerp(previous.overlayOpacity, current.overlayOpacity, t),
    saturationAdjust: lerp(previous.saturationAdjust, current.saturationAdjust, t),
    contrastAdjust: lerp(previous.contrastAdjust, current.contrastAdjust, t),
    enableAnimatedOverlay: current.enableAnimatedOverlay,
    animationSpeed: lerp(previous.animationSpeed, current.animationSpeed, t),
    particleCount: Math.round(lerp(previous.particleCount, current.particleCount, t)),
    glowIntensity: lerp(previous.glowIntensity, current.glowIntensity, t),
  };
}

// ============================================================
// DEMO / CYCLING (for testing)
// ============================================================

const WEATHER_CYCLE: HealthWeatherState[] = ['CLEAR', 'AURORA', 'FOGGY', 'RAIN', 'STORM', 'CLEAR'];
let cycleIndex = 0;
let demoTimer: NodeJS.Timeout | null = null;

/**
 * Start demo weather cycling
 */
export function startDemoWeatherCycle(intervalMs: number = 8000): void {
  if (demoTimer) return;
  
  demoTimer = setInterval(() => {
    cycleIndex = (cycleIndex + 1) % WEATHER_CYCLE.length;
    setGlobalHealthState(WEATHER_CYCLE[cycleIndex], {
      source: 'demo-cycle',
    });
  }, intervalMs);
  
  console.log('[HealthWeather] Demo cycle started');
}

/**
 * Stop demo weather cycling
 */
export function stopDemoWeatherCycle(): void {
  if (demoTimer) {
    clearInterval(demoTimer);
    demoTimer = null;
    console.log('[HealthWeather] Demo cycle stopped');
  }
}

/**
 * Manually set weather for demo/testing
 */
export function setDemoWeather(state: HealthWeatherState): void {
  cycleIndex = WEATHER_CYCLE.indexOf(state);
  if (cycleIndex === -1) cycleIndex = 0;
  setGlobalHealthState(state, { source: 'manual-demo' });
}

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpColor(a: number, b: number, t: number): number {
  const aR = (a >> 16) & 0xff;
  const aG = (a >> 8) & 0xff;
  const aB = a & 0xff;
  
  const bR = (b >> 16) & 0xff;
  const bG = (b >> 8) & 0xff;
  const bB = b & 0xff;
  
  const r = Math.round(lerp(aR, bR, t));
  const g = Math.round(lerp(aG, bG, t));
  const b_out = Math.round(lerp(aB, bB, t));
  
  return (r << 16) | (g << 8) | b_out;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 
    ? 4 * t * t * t 
    : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// ============================================================
// EXPORTS SUMMARY
// ============================================================
/*
Exported Types:
- HealthWeatherState
- HealthSeverity
- SystemHealthState
- DistrictHealthOverride
- WorldHealthContext
- HealthStateDefinition
- WeatherVisualConfig

Exported Constants:
- DEFAULT_HEALTH_STATE
- DEFAULT_WORLD_HEALTH
- HEALTH_STATE_DEFINITIONS
- WEATHER_VISUAL_CONFIGS

Exported Functions:
- getWorldHealth()
- getGlobalHealthState()
- getCurrentWeatherVisuals()
- getCurrentHealthDefinition()
- setGlobalHealthState()
- updateTransition()
- getInterpolatedVisuals()
- startDemoWeatherCycle()
- stopDemoWeatherCycle()
- setDemoWeather()
*/
