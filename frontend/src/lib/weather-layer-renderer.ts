/**
 * Weather Layer Renderer
 * 
 * PixiJS rendering layer for world health weather effects.
 * Provides atmospheric visuals that communicate system health
 * without obscuring operational information.
 * 
 * Part of Phase 4.6 (Weather/Environment Layer).
 * 
 * LAYER COMPOSITION:
 * - Ambient tint layer (color overlay)
 * - Vignette layer (edge darkening)
 * - Particle layer (rain streaks, etc)
 * - Aurora layer (premium glow effect)
 * 
 * DESIGN CONSTRAINTS:
 * - Never reduce readability too much
 * - Smooth state transitions
 * - Low performance overhead
 * - Works at all zoom levels
 */

import { Container, Graphics, BlurFilter } from 'pixi.js';
import {
  HealthWeatherState,
  WeatherVisualConfig,
  getInterpolatedVisuals,
  updateTransition,
  WEATHER_VISUAL_CONFIGS,
} from './world-health-weather';
import { KINGDOM_CONFIG } from './kingdom-world-data';

// ============================================================
// LAYER STATE TYPES
// ============================================================

export interface WeatherLayerState {
  /** Root container for weather effects */
  container: Container;
  
  /** Ambient tint overlay */
  ambientLayer: Graphics;
  
  /** Vignette edge effect */
  vignetteLayer: Graphics;
  
  /** Particle container (rain/snow) */
  particleLayer: Container;
  
  /** Aurora glow container */
  auroraLayer: Container;
  
  /** Animation time accumulator */
  time: number;
  
  /** Particle states */
  particles: RainParticle[];
  
  /** Aurora wave states */
  auroraWaves: AuroraWave[];
  
  /** Current applied config */
  appliedConfig: WeatherVisualConfig;
  
  /** World dimensions */
  worldWidth: number;
  worldHeight: number;
}

interface RainParticle {
  x: number;
  y: number;
  length: number;
  speed: number;
  alpha: number;
  graphics: Graphics;
}

interface AuroraWave {
  phase: number;
  amplitude: number;
  frequency: number;
  color: number;
  graphics: Graphics;
}

// ============================================================
// WEATHER LAYER CREATION
// ============================================================

/**
 * Create weather layer for the world
 */
export function createWeatherLayer(
  worldWidth: number = KINGDOM_CONFIG.width * KINGDOM_CONFIG.tileSize,
  worldHeight: number = KINGDOM_CONFIG.height * KINGDOM_CONFIG.tileSize
): WeatherLayerState {
  const container = new Container();
  container.label = 'weather-layer';
  
  // Ambient tint (full-screen color overlay)
  const ambientLayer = new Graphics();
  ambientLayer.label = 'ambient-tint';
  container.addChild(ambientLayer);
  
  // Particle layer (rain/snow)
  const particleLayer = new Container();
  particleLayer.label = 'particles';
  container.addChild(particleLayer);
  
  // Aurora layer
  const auroraLayer = new Container();
  auroraLayer.label = 'aurora';
  container.addChild(auroraLayer);
  
  // Vignette (on top for edge effect)
  const vignetteLayer = new Graphics();
  vignetteLayer.label = 'vignette';
  container.addChild(vignetteLayer);
  
  const state: WeatherLayerState = {
    container,
    ambientLayer,
    vignetteLayer,
    particleLayer,
    auroraLayer,
    time: 0,
    particles: [],
    auroraWaves: [],
    appliedConfig: getInterpolatedVisuals(),
    worldWidth,
    worldHeight,
  };
  
  // Initial render
  renderWeatherLayer(state, state.appliedConfig);
  
  console.log('[WeatherLayer] Created');
  return state;
}

// ============================================================
// WEATHER LAYER UPDATE
// ============================================================

/**
 * Update weather layer each frame
 */
export function updateWeatherLayer(
  state: WeatherLayerState,
  deltaSeconds: number
): void {
  // Update transition progress
  updateTransition(deltaSeconds);
  
  // Get interpolated visuals
  const config = getInterpolatedVisuals();
  state.appliedConfig = config;
  
  // Update time
  state.time += deltaSeconds * config.animationSpeed;
  
  // Update ambient and vignette
  renderAmbientLayer(state.ambientLayer, config, state.worldWidth, state.worldHeight);
  renderVignetteLayer(state.vignetteLayer, config, state.worldWidth, state.worldHeight);
  
  // Update particles if enabled
  if (config.particleCount > 0) {
    updateParticles(state, config, deltaSeconds);
  } else if (state.particles.length > 0) {
    clearParticles(state);
  }
  
  // Update aurora if it's the active state
  if (config.glowIntensity > 0.2) {
    updateAurora(state, config, deltaSeconds);
  } else if (state.auroraWaves.length > 0) {
    clearAurora(state);
  }
}

// ============================================================
// AMBIENT TINT RENDERING
// ============================================================

function renderAmbientLayer(
  graphics: Graphics,
  config: WeatherVisualConfig,
  worldWidth: number,
  worldHeight: number
): void {
  graphics.clear();
  
  if (config.ambientIntensity <= 0) return;
  
  // Draw full-screen color tint
  graphics.rect(0, 0, worldWidth, worldHeight);
  graphics.fill({ 
    color: config.ambientTint, 
    alpha: config.ambientIntensity * 0.5 
  });
}

// ============================================================
// VIGNETTE RENDERING
// ============================================================

function renderVignetteLayer(
  graphics: Graphics,
  config: WeatherVisualConfig,
  worldWidth: number,
  worldHeight: number
): void {
  graphics.clear();
  
  if (config.vignetteStrength <= 0) return;
  
  const centerX = worldWidth / 2;
  const centerY = worldHeight / 2;
  const maxRadius = Math.sqrt(centerX * centerX + centerY * centerY);
  const innerRadius = maxRadius * 0.4;
  
  // Create radial gradient effect with concentric rings
  const steps = 8;
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    const radius = innerRadius + (maxRadius - innerRadius) * t;
    const alpha = config.vignetteStrength * t * t * 0.6;
    
    graphics.circle(centerX, centerY, radius);
    graphics.fill({ 
      color: config.vignetteColor, 
      alpha: alpha 
    });
  }
}

// ============================================================
// RAIN PARTICLES
// ============================================================

function updateParticles(
  state: WeatherLayerState,
  config: WeatherVisualConfig,
  deltaSeconds: number
): void {
  const targetCount = config.particleCount;
  
  // Add particles if needed
  while (state.particles.length < targetCount) {
    const particle = createRainParticle(state, config);
    state.particles.push(particle);
    state.particleLayer.addChild(particle.graphics);
  }
  
  // Remove excess particles
  while (state.particles.length > targetCount) {
    const particle = state.particles.pop()!;
    state.particleLayer.removeChild(particle.graphics);
    particle.graphics.destroy();
  }
  
  // Update existing particles
  for (const particle of state.particles) {
    // Move particle
    particle.y += particle.speed * deltaSeconds * 60;
    particle.x += particle.speed * 0.3 * deltaSeconds * 60; // Slight diagonal
    
    // Wrap around
    if (particle.y > state.worldHeight) {
      particle.y = -particle.length;
      particle.x = Math.random() * state.worldWidth;
    }
    if (particle.x > state.worldWidth) {
      particle.x = 0;
    }
    
    // Update graphics position
    particle.graphics.x = particle.x;
    particle.graphics.y = particle.y;
  }
}

function createRainParticle(
  state: WeatherLayerState,
  config: WeatherVisualConfig
): RainParticle {
  const graphics = new Graphics();
  const length = 15 + Math.random() * 25;
  const alpha = 0.15 + Math.random() * 0.2;
  
  // Draw rain streak
  graphics.moveTo(0, 0);
  graphics.lineTo(3, length);
  graphics.stroke({ 
    color: 0x90cdf4, // Light blue
    width: 1,
    alpha: alpha 
  });
  
  return {
    x: Math.random() * state.worldWidth,
    y: Math.random() * state.worldHeight,
    length,
    speed: 8 + Math.random() * 4,
    alpha,
    graphics,
  };
}

function clearParticles(state: WeatherLayerState): void {
  for (const particle of state.particles) {
    state.particleLayer.removeChild(particle.graphics);
    particle.graphics.destroy();
  }
  state.particles = [];
}

// ============================================================
// AURORA EFFECT
// ============================================================

function updateAurora(
  state: WeatherLayerState,
  config: WeatherVisualConfig,
  deltaSeconds: number
): void {
  const targetWaves = 3; // Number of aurora waves
  
  // Create waves if needed
  while (state.auroraWaves.length < targetWaves) {
    const wave = createAuroraWave(state, state.auroraWaves.length);
    state.auroraWaves.push(wave);
    state.auroraLayer.addChild(wave.graphics);
  }
  
  // Update waves
  for (let i = 0; i < state.auroraWaves.length; i++) {
    const wave = state.auroraWaves[i];
    wave.phase += deltaSeconds * config.animationSpeed * 0.5;
    
    renderAuroraWave(wave, state.worldWidth, state.worldHeight, config.glowIntensity, state.time);
  }
}

function createAuroraWave(state: WeatherLayerState, index: number): AuroraWave {
  const graphics = new Graphics();
  
  // Different colors for each wave
  const colors = [0x8b5cf6, 0x06b6d4, 0x22c55e]; // Purple, cyan, green
  
  return {
    phase: index * Math.PI * 0.7,
    amplitude: 80 + index * 40,
    frequency: 0.003 + index * 0.001,
    color: colors[index % colors.length],
    graphics,
  };
}

function renderAuroraWave(
  wave: AuroraWave,
  worldWidth: number,
  worldHeight: number,
  intensity: number,
  time: number
): void {
  const graphics = wave.graphics;
  graphics.clear();
  
  const baseY = worldHeight * 0.15; // Aurora at top of screen
  const alpha = intensity * 0.15;
  
  // Draw flowing aurora band
  graphics.moveTo(0, baseY);
  
  for (let x = 0; x <= worldWidth; x += 20) {
    const y = baseY + Math.sin(x * wave.frequency + wave.phase + time) * wave.amplitude;
    graphics.lineTo(x, y);
  }
  
  // Complete the shape to bottom for gradient fill
  graphics.lineTo(worldWidth, baseY + wave.amplitude * 2);
  graphics.lineTo(0, baseY + wave.amplitude * 2);
  graphics.closePath();
  
  graphics.fill({ color: wave.color, alpha: alpha });
  
  // Add glow line on top
  graphics.moveTo(0, baseY);
  for (let x = 0; x <= worldWidth; x += 20) {
    const y = baseY + Math.sin(x * wave.frequency + wave.phase + time) * wave.amplitude;
    graphics.lineTo(x, y);
  }
  graphics.stroke({ color: wave.color, width: 3, alpha: alpha * 2 });
}

function clearAurora(state: WeatherLayerState): void {
  for (const wave of state.auroraWaves) {
    state.auroraLayer.removeChild(wave.graphics);
    wave.graphics.destroy();
  }
  state.auroraWaves = [];
}

// ============================================================
// FULL RENDER
// ============================================================

function renderWeatherLayer(
  state: WeatherLayerState,
  config: WeatherVisualConfig
): void {
  renderAmbientLayer(state.ambientLayer, config, state.worldWidth, state.worldHeight);
  renderVignetteLayer(state.vignetteLayer, config, state.worldWidth, state.worldHeight);
  
  // Particles and aurora updated in animation loop
}

// ============================================================
// CLEANUP
// ============================================================

/**
 * Destroy weather layer
 */
export function destroyWeatherLayer(state: WeatherLayerState): void {
  clearParticles(state);
  clearAurora(state);
  state.container.destroy({ children: true });
  console.log('[WeatherLayer] Destroyed');
}

// ============================================================
// SCREEN-SPACE WEATHER OVERLAY
// ============================================================

/**
 * Create a screen-space weather overlay (fixed position)
 * This is for effects that should not pan/zoom with the world
 */
export interface ScreenWeatherOverlayState {
  container: Container;
  vignetteGraphics: Graphics;
  screenWidth: number;
  screenHeight: number;
}

export function createScreenWeatherOverlay(
  screenWidth: number,
  screenHeight: number
): ScreenWeatherOverlayState {
  const container = new Container();
  container.label = 'screen-weather-overlay';
  
  const vignetteGraphics = new Graphics();
  vignetteGraphics.label = 'screen-vignette';
  container.addChild(vignetteGraphics);
  
  const state: ScreenWeatherOverlayState = {
    container,
    vignetteGraphics,
    screenWidth,
    screenHeight,
  };
  
  return state;
}

export function updateScreenWeatherOverlay(
  state: ScreenWeatherOverlayState,
  config: WeatherVisualConfig
): void {
  const { vignetteGraphics, screenWidth, screenHeight } = state;
  
  vignetteGraphics.clear();
  
  if (config.vignetteStrength <= 0) return;
  
  const centerX = screenWidth / 2;
  const centerY = screenHeight / 2;
  const maxRadius = Math.sqrt(centerX * centerX + centerY * centerY);
  const innerRadius = maxRadius * 0.5;
  
  // Screen-space vignette
  const steps = 6;
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    const radius = innerRadius + (maxRadius - innerRadius) * t;
    const alpha = config.vignetteStrength * t * t * 0.4;
    
    vignetteGraphics.circle(centerX, centerY, radius);
    vignetteGraphics.fill({ 
      color: config.vignetteColor, 
      alpha: alpha 
    });
  }
}

export function resizeScreenWeatherOverlay(
  state: ScreenWeatherOverlayState,
  screenWidth: number,
  screenHeight: number
): void {
  state.screenWidth = screenWidth;
  state.screenHeight = screenHeight;
}

export function destroyScreenWeatherOverlay(state: ScreenWeatherOverlayState): void {
  state.container.destroy({ children: true });
}
