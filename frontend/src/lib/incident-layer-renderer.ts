/**
 * Incident Layer Renderer
 * 
 * PixiJS rendering layer for localized failure/incident overlays.
 * Renders incident markers, danger zones, and visual effects
 * anchored to roads, landmarks, or quest routes.
 * 
 * Part of Phase 4.7 (Incident/Failure Layer).
 * 
 * VISUAL LANGUAGE:
 * - BLOCKED_ROUTE: Red barrier with X pattern on affected road segment
 * - RUNTIME_FAULT: Orange sparking flare with danger ring
 * - DEGRADED_BUILDING: Yellow warning triangle with smoke particles
 * - CORRUPTION_ZONE: Purple shadow patch with distortion particles
 * - STALLED_QUEST: Gray pause icon with subtle pulse
 * 
 * DESIGN CONSTRAINTS:
 * - Never obscure landmarks completely
 * - Severity affects intensity, not clutter
 * - Smooth animations for state changes
 * - Clear z-ordering with other layers
 */

import { Container, Graphics, Text, TextStyle, BlurFilter } from 'pixi.js';
import {
  WorldIncident,
  IncidentType,
  IncidentSeverity,
  IncidentVisualConfig,
  getIncidentVisualConfig,
  getIncidentWorldPosition,
  getWorldIncidents,
  INCIDENT_VISUAL_CONFIGS,
} from './world-incident-system';

// ============================================================
// LAYER STATE TYPES
// ============================================================

export interface IncidentRenderState {
  id: string;
  incident: WorldIncident;
  container: Container;
  baseGraphics: Graphics;
  glowGraphics: Graphics;
  iconGraphics: Graphics;
  dangerRing: Graphics | null;
  particleContainer: Container;
  particles: IncidentParticle[];
  pulsePhase: number;
  lastPosition: { x: number; y: number };
}

interface IncidentParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  alpha: number;
  graphics: Graphics;
}

export interface IncidentLayerState {
  /** Root container for all incident overlays */
  container: Container;
  
  /** Individual incident render states */
  incidents: Map<string, IncidentRenderState>;
  
  /** Animation time accumulator */
  time: number;
  
  /** Hover callback (if set) */
  onHover?: (incidentId: string | null) => void;
  
  /** Select callback (if set) */
  onSelect?: (incidentId: string | null) => void;
}

export interface IncidentLayerConfig {
  /** Base marker size in pixels */
  markerSize: number;
  
  /** Glow blur amount */
  glowBlur: number;
  
  /** Danger ring line width */
  ringLineWidth: number;
  
  /** Particle lifetime seconds */
  particleLifetime: number;
  
  /** Animation speed multiplier */
  animationSpeed: number;
  
  /** Enable interaction (hover/click) */
  interactive: boolean;
}

export const DEFAULT_INCIDENT_CONFIG: IncidentLayerConfig = {
  markerSize: 40,
  glowBlur: 8,
  ringLineWidth: 3,
  particleLifetime: 2.0,
  animationSpeed: 1.0,
  interactive: true,
};

// ============================================================
// INCIDENT ICON DRAWING
// ============================================================

/**
 * Draw blocked route icon (X barrier)
 */
function drawBlockedRouteIcon(g: Graphics, size: number, color: number): void {
  const half = size / 2;
  const thick = size / 6;
  
  // Draw X pattern
  g.moveTo(-half + thick, -half);
  g.lineTo(half - thick, half);
  g.stroke({ color, width: thick, cap: 'round' });
  
  g.moveTo(half - thick, -half);
  g.lineTo(-half + thick, half);
  g.stroke({ color, width: thick, cap: 'round' });
  
  // Barrier bars
  g.rect(-half, -thick, size, thick * 2);
  g.fill({ color, alpha: 0.8 });
}

/**
 * Draw runtime fault icon (lightning bolt with X)
 */
function drawRuntimeFaultIcon(g: Graphics, size: number, color: number): void {
  const half = size / 2;
  const third = size / 3;
  
  // Lightning bolt shape
  g.moveTo(-third * 0.5, -half);
  g.lineTo(-third, 0);
  g.lineTo(0, 0);
  g.lineTo(-third * 0.5, half);
  g.lineTo(0, third * 0.5);
  g.lineTo(-third * 0.25, third * 0.5);
  g.lineTo(third * 0.5, -half);
  g.closePath();
  g.fill({ color });
  
  // Small X indicating fault
  const xSize = size / 5;
  const xOffset = half * 0.5;
  g.moveTo(xOffset - xSize, -half * 0.6 - xSize);
  g.lineTo(xOffset + xSize, -half * 0.6 + xSize);
  g.stroke({ color: 0xffffff, width: 2, cap: 'round' });
  g.moveTo(xOffset + xSize, -half * 0.6 - xSize);
  g.lineTo(xOffset - xSize, -half * 0.6 + xSize);
  g.stroke({ color: 0xffffff, width: 2, cap: 'round' });
}

/**
 * Draw degraded building icon (warning triangle)
 */
function drawDegradedBuildingIcon(g: Graphics, size: number, color: number): void {
  const half = size / 2;
  const height = size * 0.866; // Equilateral triangle height
  
  // Triangle
  g.moveTo(0, -height / 2);
  g.lineTo(half, height / 2);
  g.lineTo(-half, height / 2);
  g.closePath();
  g.fill({ color });
  
  // Exclamation mark
  g.circle(0, height / 4, size / 10);
  g.fill({ color: 0x1a1a1a });
  
  g.rect(-size / 20, -height / 6, size / 10, height / 3);
  g.fill({ color: 0x1a1a1a });
}

/**
 * Draw corruption zone icon (biohazard-style)
 */
function drawCorruptionZoneIcon(g: Graphics, size: number, color: number): void {
  const radius = size / 2;
  const innerRadius = radius * 0.3;
  const arcRadius = radius * 0.7;
  
  // Center circle
  g.circle(0, 0, innerRadius);
  g.fill({ color });
  
  // Three corruption arcs around center
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3 - Math.PI / 2;
    const x = Math.cos(angle) * arcRadius * 0.4;
    const y = Math.sin(angle) * arcRadius * 0.4;
    
    // Draw a "corrupted" blob
    g.circle(x, y, radius * 0.35);
    g.fill({ color, alpha: 0.8 });
  }
  
  // Outer distortion ring
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI * 2) / 12;
    const dist = radius * (0.85 + Math.sin(i * 2.5) * 0.1);
    const x = Math.cos(angle) * dist;
    const y = Math.sin(angle) * dist;
    g.circle(x, y, radius * 0.08);
    g.fill({ color, alpha: 0.5 });
  }
}

/**
 * Draw stalled quest icon (pause symbol)
 */
function drawStalledQuestIcon(g: Graphics, size: number, color: number): void {
  const half = size / 2;
  const barWidth = size / 5;
  const barHeight = size * 0.7;
  const gap = size / 6;
  
  // Two pause bars
  g.rect(-gap - barWidth, -barHeight / 2, barWidth, barHeight);
  g.fill({ color });
  
  g.rect(gap, -barHeight / 2, barWidth, barHeight);
  g.fill({ color });
  
  // Circle around
  g.circle(0, 0, half);
  g.stroke({ color, width: 2, alpha: 0.6 });
}

/**
 * Draw icon for incident type
 */
function drawIncidentIcon(
  g: Graphics,
  type: IncidentType,
  size: number,
  color: number
): void {
  g.clear();
  
  switch (type) {
    case 'BLOCKED_ROUTE':
      drawBlockedRouteIcon(g, size, color);
      break;
    case 'RUNTIME_FAULT':
      drawRuntimeFaultIcon(g, size, color);
      break;
    case 'DEGRADED_BUILDING':
      drawDegradedBuildingIcon(g, size, color);
      break;
    case 'CORRUPTION_ZONE':
      drawCorruptionZoneIcon(g, size, color);
      break;
    case 'STALLED_QUEST':
      drawStalledQuestIcon(g, size, color);
      break;
  }
}

// ============================================================
// INCIDENT LAYER CREATION
// ============================================================

/**
 * Create incident layer
 */
export function createIncidentLayer(
  config: IncidentLayerConfig = DEFAULT_INCIDENT_CONFIG
): IncidentLayerState {
  const container = new Container();
  container.label = 'incident-layer';
  container.sortableChildren = true;
  
  const state: IncidentLayerState = {
    container,
    incidents: new Map(),
    time: 0,
  };
  
  console.log('[IncidentLayer] Created');
  return state;
}

/**
 * Create render state for a single incident
 */
function createIncidentRenderState(
  incident: WorldIncident,
  config: IncidentLayerConfig
): IncidentRenderState {
  const visualConfig = getIncidentVisualConfig(incident);
  const position = getIncidentWorldPosition(incident);
  
  // Main container for this incident
  const container = new Container();
  container.label = `incident-${incident.id}`;
  container.position.set(position.x, position.y);
  container.sortableChildren = true;
  
  // Glow layer (behind)
  const glowGraphics = new Graphics();
  glowGraphics.label = 'glow';
  glowGraphics.zIndex = 0;
  const blurFilter = new BlurFilter({ strength: config.glowBlur });
  glowGraphics.filters = [blurFilter];
  container.addChild(glowGraphics);
  
  // Danger ring (if applicable)
  let dangerRing: Graphics | null = null;
  if (visualConfig.showDangerRing) {
    dangerRing = new Graphics();
    dangerRing.label = 'danger-ring';
    dangerRing.zIndex = 1;
    container.addChild(dangerRing);
  }
  
  // Particle container
  const particleContainer = new Container();
  particleContainer.label = 'particles';
  particleContainer.zIndex = 2;
  container.addChild(particleContainer);
  
  // Base shape
  const baseGraphics = new Graphics();
  baseGraphics.label = 'base';
  baseGraphics.zIndex = 3;
  container.addChild(baseGraphics);
  
  // Icon
  const iconGraphics = new Graphics();
  iconGraphics.label = 'icon';
  iconGraphics.zIndex = 4;
  container.addChild(iconGraphics);
  
  // Make interactive
  if (config.interactive) {
    container.eventMode = 'static';
    container.cursor = 'pointer';
  }
  
  const renderState: IncidentRenderState = {
    id: incident.id,
    incident,
    container,
    baseGraphics,
    glowGraphics,
    iconGraphics,
    dangerRing,
    particleContainer,
    particles: [],
    pulsePhase: Math.random() * Math.PI * 2, // Random start phase
    lastPosition: position,
  };
  
  // Initial render
  renderIncident(renderState, config, visualConfig, 0);
  
  return renderState;
}

/**
 * Render a single incident
 */
function renderIncident(
  state: IncidentRenderState,
  config: IncidentLayerConfig,
  visualConfig: IncidentVisualConfig,
  time: number
): void {
  const { baseGraphics, glowGraphics, iconGraphics, dangerRing, incident } = state;
  const size = config.markerSize;
  const half = size / 2;
  
  // Calculate pulse effect
  const pulseT = Math.sin(time * visualConfig.pulseRate * Math.PI * 2 + state.pulsePhase);
  const pulseScale = 1 + pulseT * 0.1;
  const pulseAlpha = visualConfig.baseAlpha + pulseT * 0.15;
  
  // Clear and redraw base
  baseGraphics.clear();
  baseGraphics.circle(0, 0, half * pulseScale);
  baseGraphics.fill({ 
    color: visualConfig.primaryColor, 
    alpha: pulseAlpha * 0.5 
  });
  baseGraphics.circle(0, 0, half * 0.7 * pulseScale);
  baseGraphics.fill({ 
    color: visualConfig.primaryColor, 
    alpha: pulseAlpha * 0.8 
  });
  
  // Draw glow
  glowGraphics.clear();
  const glowRadius = half * 1.5 * pulseScale;
  glowGraphics.circle(0, 0, glowRadius);
  glowGraphics.fill({ 
    color: visualConfig.glowColor, 
    alpha: visualConfig.glowIntensity * (0.5 + pulseT * 0.2) 
  });
  
  // Draw icon
  const iconSize = size * 0.5;
  drawIncidentIcon(iconGraphics, incident.type, iconSize, 0xffffff);
  
  // Draw danger ring if applicable
  if (dangerRing && visualConfig.showDangerRing) {
    dangerRing.clear();
    const ringRadius = half * visualConfig.dangerRingRadius * pulseScale;
    const dashCount = 12;
    
    for (let i = 0; i < dashCount; i++) {
      const startAngle = (i / dashCount) * Math.PI * 2 + time * 0.5;
      const endAngle = startAngle + (Math.PI / dashCount) * 0.8;
      
      dangerRing.arc(0, 0, ringRadius, startAngle, endAngle);
      dangerRing.stroke({ 
        color: visualConfig.primaryColor, 
        width: config.ringLineWidth,
        alpha: 0.6 + pulseT * 0.2,
        cap: 'round',
      });
    }
  }
}

// ============================================================
// PARTICLE SYSTEMS
// ============================================================

/**
 * Spawn a particle for an incident
 */
function spawnParticle(
  state: IncidentRenderState,
  config: IncidentLayerConfig,
  visualConfig: IncidentVisualConfig
): IncidentParticle {
  const size = config.markerSize;
  const spawnRadius = size * 0.5;
  const angle = Math.random() * Math.PI * 2;
  
  const graphics = new Graphics();
  state.particleContainer.addChild(graphics);
  
  let vx = 0;
  let vy = 0;
  let particleSize = 4;
  
  switch (visualConfig.particleType) {
    case 'sparks':
      // Sparks shoot outward
      vx = Math.cos(angle) * (30 + Math.random() * 20);
      vy = Math.sin(angle) * (30 + Math.random() * 20) - 20; // Upward bias
      particleSize = 2 + Math.random() * 2;
      break;
      
    case 'smoke':
      // Smoke rises slowly
      vx = (Math.random() - 0.5) * 10;
      vy = -15 - Math.random() * 10;
      particleSize = 6 + Math.random() * 4;
      break;
      
    case 'corruption':
      // Corruption particles orbit and drift
      vx = Math.cos(angle) * 15;
      vy = Math.sin(angle) * 15;
      particleSize = 3 + Math.random() * 3;
      break;
      
    default:
      break;
  }
  
  const particle: IncidentParticle = {
    x: Math.cos(angle) * spawnRadius * Math.random(),
    y: Math.sin(angle) * spawnRadius * Math.random(),
    vx,
    vy,
    life: config.particleLifetime,
    maxLife: config.particleLifetime,
    size: particleSize,
    alpha: 1,
    graphics,
  };
  
  return particle;
}

/**
 * Update particles for an incident
 */
function updateParticles(
  state: IncidentRenderState,
  config: IncidentLayerConfig,
  visualConfig: IncidentVisualConfig,
  deltaSeconds: number
): void {
  const targetCount = visualConfig.particleCount;
  
  // Spawn particles if needed
  while (state.particles.length < targetCount) {
    state.particles.push(spawnParticle(state, config, visualConfig));
  }
  
  // Update existing particles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const particle = state.particles[i];
    
    // Update life
    particle.life -= deltaSeconds;
    
    if (particle.life <= 0) {
      // Remove dead particle
      state.particleContainer.removeChild(particle.graphics);
      particle.graphics.destroy();
      state.particles.splice(i, 1);
      continue;
    }
    
    // Update position
    particle.x += particle.vx * deltaSeconds;
    particle.y += particle.vy * deltaSeconds;
    
    // Apply gravity or drift based on type
    if (visualConfig.particleType === 'sparks') {
      particle.vy += 50 * deltaSeconds; // Gravity
    } else if (visualConfig.particleType === 'corruption') {
      // Orbital motion
      const angle = Math.atan2(particle.y, particle.x);
      particle.x += Math.cos(angle + Math.PI / 2) * 10 * deltaSeconds;
      particle.y += Math.sin(angle + Math.PI / 2) * 10 * deltaSeconds;
    }
    
    // Update alpha based on remaining life
    const lifeRatio = particle.life / particle.maxLife;
    particle.alpha = lifeRatio;
    
    // Render particle
    const g = particle.graphics;
    g.clear();
    g.position.set(particle.x, particle.y);
    
    if (visualConfig.particleType === 'smoke') {
      // Smoke: expanding circles
      const expandedSize = particle.size * (2 - lifeRatio);
      g.circle(0, 0, expandedSize);
      g.fill({ 
        color: visualConfig.glowColor, 
        alpha: particle.alpha * 0.5 
      });
    } else if (visualConfig.particleType === 'sparks') {
      // Sparks: bright points
      g.circle(0, 0, particle.size);
      g.fill({ 
        color: 0xffffff, 
        alpha: particle.alpha 
      });
      g.circle(0, 0, particle.size * 1.5);
      g.fill({ 
        color: visualConfig.primaryColor, 
        alpha: particle.alpha * 0.5 
      });
    } else if (visualConfig.particleType === 'corruption') {
      // Corruption: small distorted shapes
      const wobble = Math.sin(particle.life * 10) * 2;
      g.rect(-particle.size / 2 + wobble, -particle.size / 2, particle.size, particle.size);
      g.fill({ 
        color: visualConfig.primaryColor, 
        alpha: particle.alpha * 0.7 
      });
    }
  }
}

/**
 * Clear all particles for an incident
 */
function clearParticles(state: IncidentRenderState): void {
  for (const particle of state.particles) {
    state.particleContainer.removeChild(particle.graphics);
    particle.graphics.destroy();
  }
  state.particles = [];
}

// ============================================================
// INCIDENT LAYER UPDATE
// ============================================================

/**
 * Update incident layer each frame
 */
export function updateIncidentLayer(
  state: IncidentLayerState,
  deltaSeconds: number,
  config: IncidentLayerConfig = DEFAULT_INCIDENT_CONFIG
): void {
  state.time += deltaSeconds * config.animationSpeed;
  
  const currentIncidents = getWorldIncidents();
  const currentIds = new Set(currentIncidents.map(i => i.id));
  
  // Remove incidents that no longer exist
  const idsToRemove: string[] = [];
  state.incidents.forEach((renderState, id) => {
    if (!currentIds.has(id)) {
      clearParticles(renderState);
      state.container.removeChild(renderState.container);
      renderState.container.destroy({ children: true });
      idsToRemove.push(id);
    }
  });
  idsToRemove.forEach(id => state.incidents.delete(id));
  
  // Add or update incidents
  for (const incident of currentIncidents) {
    let renderState = state.incidents.get(incident.id);
    
    if (!renderState) {
      // Create new render state
      renderState = createIncidentRenderState(incident, config);
      state.incidents.set(incident.id, renderState);
      state.container.addChild(renderState.container);
    } else {
      // Update existing incident reference
      renderState.incident = incident;
    }
    
    // Update position
    const position = getIncidentWorldPosition(incident);
    if (position.x !== renderState.lastPosition.x || 
        position.y !== renderState.lastPosition.y) {
      renderState.container.position.set(position.x, position.y);
      renderState.lastPosition = position;
    }
    
    // Update visuals
    const visualConfig = getIncidentVisualConfig(incident);
    renderIncident(renderState, config, visualConfig, state.time);
    
    // Update particles
    if (visualConfig.particleCount > 0) {
      updateParticles(renderState, config, visualConfig, deltaSeconds);
    } else if (renderState.particles.length > 0) {
      clearParticles(renderState);
    }
  }
}

/**
 * Set up incident layer interaction handlers
 */
export function setupIncidentInteraction(
  state: IncidentLayerState,
  onHover: (incidentId: string | null) => void,
  onSelect: (incidentId: string | null) => void
): void {
  state.onHover = onHover;
  state.onSelect = onSelect;
  
  state.incidents.forEach((renderState, id) => {
    const container = renderState.container;
    
    container.on('pointerover', () => {
      if (state.onHover) state.onHover(id);
    });
    
    container.on('pointerout', () => {
      if (state.onHover) state.onHover(null);
    });
    
    container.on('pointertap', () => {
      if (state.onSelect) state.onSelect(id);
    });
  });
}

/**
 * Update interaction handlers for new incidents
 */
export function updateIncidentInteraction(
  state: IncidentLayerState
): void {
  if (!state.onHover && !state.onSelect) return;
  
  state.incidents.forEach((renderState, id) => {
    const container = renderState.container;
    
    // Remove existing listeners first
    container.removeAllListeners();
    
    if (state.onHover) {
      container.on('pointerover', () => state.onHover!(id));
      container.on('pointerout', () => state.onHover!(null));
    }
    
    if (state.onSelect) {
      container.on('pointertap', () => state.onSelect!(id));
    }
  });
}

/**
 * Destroy incident layer
 */
export function destroyIncidentLayer(state: IncidentLayerState): void {
  state.incidents.forEach((renderState) => {
    clearParticles(renderState);
    renderState.container.destroy({ children: true });
  });
  state.incidents.clear();
  state.container.destroy({ children: true });
  console.log('[IncidentLayer] Destroyed');
}

// ============================================================
// BLOCKED ROUTE HIGHLIGHT
// ============================================================

/**
 * Draw a blocked route overlay on a road
 * This is a separate helper for roads that have incidents
 */
export function createBlockedRouteOverlay(
  routeId: string,
  waypoints: Array<{ x: number; y: number }>,
  progress: number = 0.5, // Where along the route to show blockage
  blockageWidth: number = 60
): Graphics {
  const g = new Graphics();
  g.label = `blocked-route-${routeId}`;
  
  if (waypoints.length < 2) return g;
  
  // Find position along route
  let totalDist = 0;
  const segments: Array<{ from: { x: number; y: number }; to: { x: number; y: number }; length: number }> = [];
  
  for (let i = 1; i < waypoints.length; i++) {
    const from = waypoints[i - 1];
    const to = waypoints[i];
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const length = Math.sqrt(dx * dx + dy * dy);
    segments.push({ from, to, length });
    totalDist += length;
  }
  
  const targetDist = progress * totalDist;
  let accumDist = 0;
  let blockX = waypoints[0].x;
  let blockY = waypoints[0].y;
  let angle = 0;
  
  for (const seg of segments) {
    if (accumDist + seg.length >= targetDist) {
      const t = (targetDist - accumDist) / seg.length;
      blockX = seg.from.x + (seg.to.x - seg.from.x) * t;
      blockY = seg.from.y + (seg.to.y - seg.from.y) * t;
      angle = Math.atan2(seg.to.y - seg.from.y, seg.to.x - seg.from.x);
      break;
    }
    accumDist += seg.length;
  }
  
  // Draw X barrier at block point
  g.position.set(blockX, blockY);
  g.rotation = angle;
  
  const half = blockageWidth / 2;
  const thick = blockageWidth / 8;
  
  // Red blocked zone
  g.rect(-half * 1.5, -half * 0.5, half * 3, half);
  g.fill({ color: 0xef4444, alpha: 0.3 });
  
  // X pattern
  g.moveTo(-half, -half * 0.4);
  g.lineTo(half, half * 0.4);
  g.stroke({ color: 0xef4444, width: thick, cap: 'round' });
  
  g.moveTo(half, -half * 0.4);
  g.lineTo(-half, half * 0.4);
  g.stroke({ color: 0xef4444, width: thick, cap: 'round' });
  
  return g;
}
