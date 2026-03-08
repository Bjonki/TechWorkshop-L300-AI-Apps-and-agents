/**
 * World Visual Effects
 * 
 * Lightweight ambient effects for the Agent Kingdom world.
 * Provides subtle motion and visual polish without heavy particle systems.
 * 
 * Design principles:
 * - Restrained, purposeful animations
 * - Low CPU/GPU overhead
 * - Domain-specific visual language
 * - Supports both procedural and future asset modes
 */

import { Container, Graphics, Filter } from 'pixi.js';
import { Landmark } from './tile-types';
import { KINGDOM_LANDMARKS, KINGDOM_CONFIG } from './kingdom-world-data';

// ============================================================
// EFFECT CONFIGURATION
// ============================================================

export interface AmbientEffectConfig {
  /** Enable crystal/magic glow effects */
  enableGlow: boolean;
  /** Enable torch/light pulse effects */
  enableTorchPulse: boolean;
  /** Enable status shimmer on structures */
  enableStatusShimmer: boolean;
  /** Enable activity indicators */
  enableActivityIndicators: boolean;
  /** Global animation speed multiplier */
  animationSpeed: number;
}

export const DEFAULT_EFFECT_CONFIG: AmbientEffectConfig = {
  enableGlow: true,
  enableTorchPulse: true,
  enableStatusShimmer: true,
  enableActivityIndicators: true,
  animationSpeed: 1.0,
};

// ============================================================
// DOMAIN VISUAL THEMES
// ============================================================

export interface DomainTheme {
  primaryGlow: number;
  secondaryGlow: number;
  pulseSpeed: number;
  pulseIntensity: number;
  particleColor: number;
  accentPattern: 'arcane' | 'industrial' | 'mechanical' | 'scholarly' | 'natural' | 'trade';
}

export const DOMAIN_THEMES: Record<string, DomainTheme> = {
  planner: {
    primaryGlow: 0x7c3aed,      // Purple
    secondaryGlow: 0xa78bfa,
    pulseSpeed: 0.5,
    pulseIntensity: 0.3,
    particleColor: 0xc4b5fd,
    accentPattern: 'arcane',
  },
  builder: {
    primaryGlow: 0xf59e0b,      // Amber/Orange
    secondaryGlow: 0xfbbf24,
    pulseSpeed: 0.8,
    pulseIntensity: 0.5,
    particleColor: 0xfcd34d,
    accentPattern: 'industrial',
  },
  workbench: {
    primaryGlow: 0xef4444,      // Red
    secondaryGlow: 0xf87171,
    pulseSpeed: 0.6,
    pulseIntensity: 0.4,
    particleColor: 0xfca5a5,
    accentPattern: 'mechanical',
  },
  library: {
    primaryGlow: 0x3b82f6,      // Blue
    secondaryGlow: 0x60a5fa,
    pulseSpeed: 0.3,
    pulseIntensity: 0.2,
    particleColor: 0x93c5fd,
    accentPattern: 'scholarly',
  },
  watchtower: {
    primaryGlow: 0x22c55e,      // Green
    secondaryGlow: 0x4ade80,
    pulseSpeed: 1.0,
    pulseIntensity: 0.6,
    particleColor: 0x86efac,
    accentPattern: 'natural',
  },
  marketplace: {
    primaryGlow: 0xd4a853,      // Gold
    secondaryGlow: 0xfcd34d,
    pulseSpeed: 0.4,
    pulseIntensity: 0.25,
    particleColor: 0xfde68a,
    accentPattern: 'trade',
  },
};

// ============================================================
// AMBIENT LIGHT POINTS
// ============================================================

interface LightPoint {
  x: number;
  y: number;
  color: number;
  radius: number;
  intensity: number;
  phase: number;     // For animation offset
  type: 'torch' | 'crystal' | 'beacon' | 'glow';
}

/**
 * Generate light points for a landmark based on its domain and style
 */
export function generateLandmarkLights(landmark: Landmark): LightPoint[] {
  const theme = DOMAIN_THEMES[landmark.domain] || DOMAIN_THEMES.planner;
  const { tileSize } = KINGDOM_CONFIG;
  const lights: LightPoint[] = [];
  
  const baseX = landmark.tileX * tileSize;
  const baseY = landmark.tileY * tileSize;
  const w = landmark.tileWidth * tileSize;
  const h = landmark.tileHeight * tileSize;
  
  // Add domain-specific lights
  switch (landmark.domain) {
    case 'planner':
      // Arcane crystals at tower peaks
      lights.push({
        x: baseX + w / 2,
        y: baseY + 20,
        color: theme.primaryGlow,
        radius: 40,
        intensity: 0.7,
        phase: 0,
        type: 'crystal',
      });
      // Window glows
      for (let i = 0; i < 3; i++) {
        lights.push({
          x: baseX + w * 0.3 + (i * w * 0.2),
          y: baseY + h * 0.4,
          color: theme.secondaryGlow,
          radius: 15,
          intensity: 0.4,
          phase: i * 0.5,
          type: 'glow',
        });
      }
      break;
      
    case 'builder':
      // Forge fire glow
      lights.push({
        x: baseX + w / 2,
        y: baseY + h * 0.7,
        color: 0xff6b35,
        radius: 60,
        intensity: 0.8,
        phase: 0,
        type: 'torch',
      });
      // Smoke vents (represented as dim lights)
      lights.push({
        x: baseX + w * 0.3,
        y: baseY + 10,
        color: 0x666666,
        radius: 25,
        intensity: 0.3,
        phase: 0.3,
        type: 'glow',
      });
      break;
      
    case 'workbench':
      // Testing equipment glows
      for (let i = 0; i < 4; i++) {
        lights.push({
          x: baseX + w * 0.2 + (i * w * 0.2),
          y: baseY + h * 0.5,
          color: theme.primaryGlow,
          radius: 20,
          intensity: 0.5,
          phase: i * 0.25,
          type: 'glow',
        });
      }
      break;
      
    case 'library':
      // Candle lights at windows
      for (let floor = 0; floor < 4; floor++) {
        lights.push({
          x: baseX + w / 2,
          y: baseY + h * (0.2 + floor * 0.2),
          color: 0xffd280,
          radius: 12,
          intensity: 0.3,
          phase: floor * 0.4,
          type: 'torch',
        });
      }
      break;
      
    case 'watchtower':
      // Beacon at top
      lights.push({
        x: baseX + w / 2,
        y: baseY + 15,
        color: theme.primaryGlow,
        radius: 50,
        intensity: 0.9,
        phase: 0,
        type: 'beacon',
      });
      break;
      
    case 'marketplace':
      // Vendor lanterns
      for (let i = 0; i < 3; i++) {
        lights.push({
          x: baseX + w * 0.25 + (i * w * 0.25),
          y: baseY + 15,
          color: 0xffd280,
          radius: 18,
          intensity: 0.4,
          phase: i * 0.3,
          type: 'torch',
        });
      }
      break;
  }
  
  return lights;
}

// ============================================================
// EFFECTS LAYER RENDERER
// ============================================================

export interface EffectsLayerState {
  container: Container;
  lights: Map<string, { points: LightPoint[]; graphics: Graphics }>;
  time: number;
}

/**
 * Create the effects layer container
 */
export function createEffectsLayer(): EffectsLayerState {
  const container = new Container();
  container.label = 'effects-layer';
  
  const lights = new Map();
  
  // Generate lights for all landmarks
  for (const landmark of KINGDOM_LANDMARKS) {
    const points = generateLandmarkLights(landmark);
    const graphics = new Graphics();
    graphics.label = `lights-${landmark.id}`;
    container.addChild(graphics);
    lights.set(landmark.id, { points, graphics });
  }
  
  return {
    container,
    lights,
    time: 0,
  };
}

/**
 * Update effects animation (call each frame)
 */
export function updateEffectsLayer(
  state: EffectsLayerState,
  deltaTime: number,
  config: AmbientEffectConfig = DEFAULT_EFFECT_CONFIG
): void {
  state.time += deltaTime * config.animationSpeed;
  
  // Use forEach for ES5 compatibility
  state.lights.forEach((lightData, landmarkId) => {
    const { points, graphics } = lightData;
    graphics.clear();
    
    const landmark = KINGDOM_LANDMARKS.find(l => l.id === landmarkId);
    if (!landmark) return;
    
    const theme = DOMAIN_THEMES[landmark.domain] || DOMAIN_THEMES.planner;
    
    for (const light of points) {
      // Calculate animated intensity
      const pulsePhase = state.time * theme.pulseSpeed + light.phase;
      const pulse = Math.sin(pulsePhase) * 0.5 + 0.5;
      const animatedIntensity = light.intensity * (0.7 + pulse * 0.3 * theme.pulseIntensity);
      
      // Skip if effects disabled
      if (!config.enableGlow && light.type === 'crystal') return;
      if (!config.enableTorchPulse && light.type === 'torch') return;
      
      // Draw light glow (multiple circles for soft edge)
      const layers = 3;
      for (let i = layers; i > 0; i--) {
        const layerRadius = light.radius * (i / layers);
        const layerAlpha = animatedIntensity * (1 - (i - 1) / layers) * 0.3;
        
        graphics.circle(light.x, light.y, layerRadius);
        graphics.fill({ color: light.color, alpha: layerAlpha });
      }
      
      // Add core bright spot
      graphics.circle(light.x, light.y, light.radius * 0.15);
      graphics.fill({ color: 0xffffff, alpha: animatedIntensity * 0.5 });
    }
  });
}

// ============================================================
// STATUS SHIMMER EFFECTS
// ============================================================

export interface StatusIndicator {
  landmarkId: string;
  status: 'active' | 'idle' | 'processing' | 'error';
  progress?: number;  // 0-1 for progress indicators
}

/**
 * Render status shimmer overlay for a landmark
 */
export function renderStatusShimmer(
  landmark: Landmark,
  status: StatusIndicator['status'],
  time: number
): Graphics {
  const graphics = new Graphics();
  const theme = DOMAIN_THEMES[landmark.domain] || DOMAIN_THEMES.planner;
  const { tileSize } = KINGDOM_CONFIG;
  
  const x = landmark.tileX * tileSize;
  const y = landmark.tileY * tileSize;
  const w = landmark.tileWidth * tileSize;
  const h = landmark.tileHeight * tileSize;
  
  // Status-specific colors
  let statusColor = theme.primaryGlow;
  let pulseSpeed = 1.0;
  
  switch (status) {
    case 'active':
      statusColor = 0x22c55e;  // Green
      pulseSpeed = 2.0;
      break;
    case 'idle':
      statusColor = theme.secondaryGlow;
      pulseSpeed = 0.5;
      break;
    case 'processing':
      statusColor = 0xfbbf24;  // Yellow
      pulseSpeed = 3.0;
      break;
    case 'error':
      statusColor = 0xef4444;  // Red
      pulseSpeed = 4.0;
      break;
  }
  
  // Animated border shimmer
  const shimmerProgress = (Math.sin(time * pulseSpeed) * 0.5 + 0.5);
  const shimmerAlpha = 0.2 + shimmerProgress * 0.3;
  
  graphics.rect(x - 2, y - 2, w + 4, h + 4);
  graphics.stroke({ color: statusColor, width: 2, alpha: shimmerAlpha });
  
  // Corner indicators
  const cornerSize = 8;
  graphics.moveTo(x, y + cornerSize);
  graphics.lineTo(x, y);
  graphics.lineTo(x + cornerSize, y);
  graphics.stroke({ color: statusColor, width: 3, alpha: shimmerAlpha + 0.2 });
  
  graphics.moveTo(x + w - cornerSize, y);
  graphics.lineTo(x + w, y);
  graphics.lineTo(x + w, y + cornerSize);
  graphics.stroke({ color: statusColor, width: 3, alpha: shimmerAlpha + 0.2 });
  
  return graphics;
}

// ============================================================
// ACTIVITY INDICATORS
// ============================================================

/**
 * Small animated indicators showing agent/system activity
 */
export function renderActivityDot(
  x: number,
  y: number,
  color: number,
  time: number,
  size: number = 6
): Graphics {
  const graphics = new Graphics();
  
  // Pulsing dot
  const pulse = Math.sin(time * 3) * 0.3 + 0.7;
  const animatedSize = size * pulse;
  
  // Outer glow
  graphics.circle(x, y, animatedSize * 2);
  graphics.fill({ color, alpha: 0.2 });
  
  // Inner dot
  graphics.circle(x, y, animatedSize);
  graphics.fill({ color, alpha: 0.8 });
  
  // Center bright
  graphics.circle(x, y, animatedSize * 0.4);
  graphics.fill({ color: 0xffffff, alpha: 0.6 });
  
  return graphics;
}

// ============================================================
// ENVIRONMENTAL EFFECTS
// ============================================================

/**
 * Generate ambient sky particles (distant stars, etc.)
 */
export function renderSkyAmbience(
  width: number,
  height: number,
  time: number
): Graphics {
  const graphics = new Graphics();
  
  // Sparse twinkling stars in upper sky
  const starCount = 20;
  const seed = 12345;
  
  for (let i = 0; i < starCount; i++) {
    // Deterministic "random" positions
    const rand1 = ((seed * (i + 1) * 16807) % 2147483647) / 2147483647;
    const rand2 = ((seed * (i + 2) * 16807) % 2147483647) / 2147483647;
    const rand3 = ((seed * (i + 3) * 16807) % 2147483647) / 2147483647;
    
    const x = rand1 * width;
    const y = rand2 * (height * 0.3);  // Upper 30% of sky
    
    // Twinkle animation
    const twinkle = Math.sin(time * (1 + rand3) + rand1 * Math.PI * 2) * 0.5 + 0.5;
    const alpha = 0.3 + twinkle * 0.5;
    const radius = 1 + rand3 * 2;
    
    graphics.circle(x, y, radius);
    graphics.fill({ color: 0xffffff, alpha });
  }
  
  return graphics;
}
