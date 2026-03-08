/**
 * Agent Entity Renderer
 * 
 * PixiJS rendering functions for visible agent entities in the world.
 * Creates high-quality placeholder tokens with styling effects that
 * can later be replaced by Aseprite spritesheets.
 * 
 * Part of Phase 4.4 (Entity Layer - Visible Agents).
 * 
 * VISUAL DESIGN:
 * - Stylized top-down tokens with role-specific shapes
 * - Subtle halo/outline for agent presence
 * - Role-colored trim and badges
 * - Idle pulse animation for living feel
 * - Hover/selection highlights
 * 
 * ASSET PIPELINE:
 * - Currently uses procedural Graphics
 * - Structure supports future sprite replacement
 * - See AGENT_ENTITY_SPRITE_SLOTS for sprite anchoring
 */

import { Container, Graphics, Text, TextStyle } from 'pixi.js';
import {
  WorldAgentEntity,
  AgentEntityVisualConfig,
  DEFAULT_AGENT_VISUAL_CONFIG,
  ROLE_THEMES,
  AGENT_STATUS_COLORS,
  getAgentWorldPosition,
} from './world-agent-entities';
import { KINGDOM_CONFIG } from './kingdom-world-data';

// ============================================================
// RENDER STATE
// ============================================================

/**
 * State tracked per agent for animations
 */
export interface AgentRenderState {
  id: string;
  container: Container;
  graphics: Graphics;
  halo: Graphics;
  badge?: Graphics;
  label?: Text;
  isHovered: boolean;
  isSelected: boolean;
  pulsePhase: number;
}

/**
 * Complete entity layer state
 */
export interface AgentEntityLayerState {
  container: Container;
  agents: Map<string, AgentRenderState>;
  config: AgentEntityVisualConfig;
}

// ============================================================
// TOKEN SHAPE DRAWING
// ============================================================

/**
 * Draw a diamond-shaped token
 */
function drawDiamond(g: Graphics, cx: number, cy: number, radius: number): void {
  g.moveTo(cx, cy - radius);
  g.lineTo(cx + radius, cy);
  g.lineTo(cx, cy + radius);
  g.lineTo(cx - radius, cy);
  g.closePath();
}

/**
 * Draw a hexagon-shaped token
 */
function drawHexagon(g: Graphics, cx: number, cy: number, radius: number): void {
  const angle = Math.PI / 3;
  g.moveTo(cx + radius * Math.cos(-Math.PI / 2), cy + radius * Math.sin(-Math.PI / 2));
  for (let i = 1; i <= 6; i++) {
    g.lineTo(
      cx + radius * Math.cos(angle * i - Math.PI / 2),
      cy + radius * Math.sin(angle * i - Math.PI / 2)
    );
  }
}

/**
 * Draw a shield-shaped token
 */
function drawShield(g: Graphics, cx: number, cy: number, radius: number): void {
  const w = radius * 0.9;
  const h = radius;
  g.moveTo(cx - w, cy - h * 0.6);
  g.lineTo(cx + w, cy - h * 0.6);
  g.lineTo(cx + w, cy + h * 0.2);
  g.quadraticCurveTo(cx + w * 0.5, cy + h, cx, cy + h);
  g.quadraticCurveTo(cx - w * 0.5, cy + h, cx - w, cy + h * 0.2);
  g.closePath();
}

/**
 * Draw token shape based on variant
 */
function drawTokenShape(
  g: Graphics, 
  cx: number, 
  cy: number, 
  radius: number, 
  variant: 'circle' | 'diamond' | 'hexagon' | 'shield'
): void {
  switch (variant) {
    case 'diamond':
      drawDiamond(g, cx, cy, radius);
      break;
    case 'hexagon':
      drawHexagon(g, cx, cy, radius);
      break;
    case 'shield':
      drawShield(g, cx, cy, radius);
      break;
    case 'circle':
    default:
      g.circle(cx, cy, radius);
      break;
  }
}

// ============================================================
// AGENT RENDERING
// ============================================================

/**
 * Create the halo/presence glow for an agent
 */
function createAgentHalo(
  agent: WorldAgentEntity,
  config: AgentEntityVisualConfig
): Graphics {
  const halo = new Graphics();
  const roleTheme = ROLE_THEMES[agent.role];
  const haloRadius = config.tokenRadius + config.haloOffset;
  
  // Outer glow ring
  drawTokenShape(halo, 0, 0, haloRadius + 2, roleTheme.shapeVariant);
  halo.fill({ color: roleTheme.glowColor, alpha: config.haloAlpha * 0.3 });
  
  // Inner halo
  drawTokenShape(halo, 0, 0, haloRadius, roleTheme.shapeVariant);
  halo.fill({ color: roleTheme.glowColor, alpha: config.haloAlpha });
  
  return halo;
}

/**
 * Create the main token graphics for an agent
 */
function createAgentToken(
  agent: WorldAgentEntity,
  config: AgentEntityVisualConfig,
  isHovered: boolean,
  isSelected: boolean
): Graphics {
  const g = new Graphics();
  const roleTheme = ROLE_THEMES[agent.role];
  const statusColor = AGENT_STATUS_COLORS[agent.status];
  const radius = config.tokenRadius;
  
  // Selection ring (if selected)
  if (isSelected) {
    drawTokenShape(g, 0, 0, radius + 6, roleTheme.shapeVariant);
    g.stroke({ color: 0xffd700, width: config.selectionRingWidth });
  }
  
  // Hover highlight (if hovered but not selected)
  if (isHovered && !isSelected) {
    drawTokenShape(g, 0, 0, radius + 4, roleTheme.shapeVariant);
    g.stroke({ color: 0xffffff, width: 2, alpha: config.hoverIntensity });
  }
  
  // Token body - gradient-like effect with multiple fills
  // Outer ring (role color)
  drawTokenShape(g, 0, 0, radius, roleTheme.shapeVariant);
  g.fill(roleTheme.color);
  g.stroke({ color: 0xffffff, width: 2, alpha: 0.8 });
  
  // Inner face (slightly darker)
  drawTokenShape(g, 0, 0, radius * 0.7, roleTheme.shapeVariant);
  g.fill({ color: darkenColor(roleTheme.color, 0.3) });
  
  // Center highlight (lighter)
  g.circle(0, -radius * 0.15, radius * 0.25);
  g.fill({ color: lightenColor(roleTheme.color, 0.4), alpha: 0.6 });
  
  // Status indicator dot (top-right)
  const statusX = radius * 0.6;
  const statusY = -radius * 0.6;
  g.circle(statusX, statusY, 6);
  g.fill(statusColor);
  g.stroke({ color: 0xffffff, width: 1.5 });
  
  // Activity pulse ring for active/processing status
  if (agent.status === 'active' || agent.status === 'processing') {
    g.circle(statusX, statusY, 8);
    g.stroke({ color: statusColor, width: 1, alpha: 0.5 });
  }
  
  return g;
}

/**
 * Create role badge for an agent
 */
function createAgentBadge(
  agent: WorldAgentEntity,
  config: AgentEntityVisualConfig
): Graphics {
  const badge = new Graphics();
  const roleTheme = ROLE_THEMES[agent.role];
  const size = config.badgeSize;
  
  // Badge background
  badge.circle(0, 0, size);
  badge.fill({ color: 0x1a1a2e, alpha: 0.9 });
  badge.stroke({ color: roleTheme.color, width: 1.5 });
  
  // Simple icon representation (placeholder for future Lucide icons)
  // For now, use a simple symbol based on role
  badge.circle(0, 0, size * 0.4);
  badge.fill(roleTheme.color);
  
  // Position below the token
  badge.position.set(0, config.tokenRadius + size + 4);
  
  return badge;
}

/**
 * Create name label for an agent
 */
function createAgentLabel(
  agent: WorldAgentEntity,
  config: AgentEntityVisualConfig
): Text {
  const style = new TextStyle({
    fontSize: config.labelFontSize,
    fill: 0xffffff,
    fontFamily: 'system-ui, sans-serif',
    fontWeight: '500',
    dropShadow: {
      color: 0x000000,
      blur: 4,
      distance: 1,
      alpha: 0.9,
    },
  });
  
  const label = new Text({ text: agent.name, style });
  label.anchor.set(0.5, 0);
  label.position.set(0, config.tokenRadius + 10);
  
  return label;
}

/**
 * Create complete agent entity graphics
 */
export function createAgentEntityGraphics(
  agent: WorldAgentEntity,
  config: AgentEntityVisualConfig = DEFAULT_AGENT_VISUAL_CONFIG,
  isHovered = false,
  isSelected = false
): AgentRenderState {
  const container = new Container();
  
  // Get world position
  const pos = getAgentWorldPosition(agent);
  container.position.set(pos.x, pos.y);
  
  // Create halo (rendered behind)
  const halo = createAgentHalo(agent, config);
  container.addChild(halo);
  
  // Create main token
  const graphics = createAgentToken(agent, config, isHovered, isSelected);
  container.addChild(graphics);
  
  // Create badge (if enabled)
  let badge: Graphics | undefined;
  if (config.showRoleBadge) {
    badge = createAgentBadge(agent, config);
    container.addChild(badge);
  }
  
  // Create label (if enabled)
  let label: Text | undefined;
  if (config.showNameLabel) {
    label = createAgentLabel(agent, config);
    container.addChild(label);
  }
  
  // Make interactive
  container.eventMode = 'static';
  container.cursor = 'pointer';
  
  return {
    id: agent.id,
    container,
    graphics,
    halo,
    badge,
    label,
    isHovered,
    isSelected,
    pulsePhase: Math.random() * Math.PI * 2, // Random starting phase
  };
}

// ============================================================
// ANIMATION UPDATES
// ============================================================

/**
 * Update agent render state for animations
 */
export function updateAgentAnimation(
  state: AgentRenderState,
  agent: WorldAgentEntity,
  deltaTime: number,
  config: AgentEntityVisualConfig = DEFAULT_AGENT_VISUAL_CONFIG
): void {
  // Update pulse phase
  state.pulsePhase += deltaTime * config.idlePulseSpeed * Math.PI * 2;
  if (state.pulsePhase > Math.PI * 2) {
    state.pulsePhase -= Math.PI * 2;
  }
  
  // Calculate pulse value (0 to 1)
  const pulse = (Math.sin(state.pulsePhase) + 1) / 2;
  
  // Apply subtle scale pulse to halo
  const baseScale = 1.0;
  const pulseScale = baseScale + pulse * config.idlePulseAmplitude;
  state.halo.scale.set(pulseScale);
  
  // Apply subtle alpha pulse
  const baseAlpha = config.haloAlpha;
  const pulseAlpha = baseAlpha + pulse * 0.1;
  state.halo.alpha = pulseAlpha;
  
  // Extra pulse for active/processing agents
  if (agent.status === 'active' || agent.status === 'processing') {
    const activeScale = pulseScale + 0.05;
    state.halo.scale.set(activeScale);
  }
}

/**
 * Update hover/selection state
 */
export function updateAgentInteractionState(
  state: AgentRenderState,
  agent: WorldAgentEntity,
  isHovered: boolean,
  isSelected: boolean,
  config: AgentEntityVisualConfig = DEFAULT_AGENT_VISUAL_CONFIG
): void {
  if (state.isHovered !== isHovered || state.isSelected !== isSelected) {
    // Rebuild graphics with new state
    state.container.removeChild(state.graphics);
    state.graphics = createAgentToken(agent, config, isHovered, isSelected);
    
    // Insert after halo, before badge/label
    const haloIndex = state.container.getChildIndex(state.halo);
    state.container.addChildAt(state.graphics, haloIndex + 1);
    
    state.isHovered = isHovered;
    state.isSelected = isSelected;
  }
}

// ============================================================
// ENTITY LAYER MANAGEMENT
// ============================================================

/**
 * Create the agent entity layer
 */
export function createAgentEntityLayer(
  agents: WorldAgentEntity[],
  config: AgentEntityVisualConfig = DEFAULT_AGENT_VISUAL_CONFIG
): AgentEntityLayerState {
  const container = new Container();
  container.sortableChildren = true;
  
  const agentStates = new Map<string, AgentRenderState>();
  
  for (const agent of agents) {
    const renderState = createAgentEntityGraphics(agent, config);
    // Sort by Y position for proper overlap
    renderState.container.zIndex = agent.tileY;
    agentStates.set(agent.id, renderState);
    container.addChild(renderState.container);
  }
  
  return {
    container,
    agents: agentStates,
    config,
  };
}

/**
 * Update the entire entity layer
 */
export function updateAgentEntityLayer(
  state: AgentEntityLayerState,
  agents: WorldAgentEntity[],
  hoveredAgentId: string | null,
  selectedAgentId: string | null,
  deltaTime: number
): void {
  for (const agent of agents) {
    const renderState = state.agents.get(agent.id);
    if (!renderState) continue;
    
    const isHovered = hoveredAgentId === agent.id;
    const isSelected = selectedAgentId === agent.id;
    
    // Update interaction state
    updateAgentInteractionState(renderState, agent, isHovered, isSelected, state.config);
    
    // Update animations
    updateAgentAnimation(renderState, agent, deltaTime, state.config);
  }
}

// ============================================================
// COLOR UTILITIES
// ============================================================

/**
 * Darken a hex color
 */
function darkenColor(color: number, amount: number): number {
  const r = Math.max(0, ((color >> 16) & 0xff) * (1 - amount));
  const g = Math.max(0, ((color >> 8) & 0xff) * (1 - amount));
  const b = Math.max(0, (color & 0xff) * (1 - amount));
  return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b);
}

/**
 * Lighten a hex color
 */
function lightenColor(color: number, amount: number): number {
  const r = Math.min(255, ((color >> 16) & 0xff) + (255 - ((color >> 16) & 0xff)) * amount);
  const g = Math.min(255, ((color >> 8) & 0xff) + (255 - ((color >> 8) & 0xff)) * amount);
  const b = Math.min(255, (color & 0xff) + (255 - (color & 0xff)) * amount);
  return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b);
}

// ============================================================
// SPRITE SLOT DEFINITIONS (Future Asset Pipeline)
// ============================================================

/**
 * Sprite slot definitions for future Aseprite integration
 * These define anchoring and sizing for real sprite assets
 */
export const AGENT_ENTITY_SPRITE_SLOTS = {
  /** Token sprite size (should match visual radius * 2) */
  tokenSize: 48,
  
  /** Anchor point (0.5, 0.5 = center) */
  anchor: { x: 0.5, y: 0.5 },
  
  /** Direction frame offsets in spritesheet */
  directionFrames: {
    south: 0,
    east: 1,
    north: 2,
    west: 3,
  },
  
  /** Idle animation frame count per direction */
  idleFrameCount: 4,
  
  /** Frame duration in milliseconds */
  frameDuration: 200,
  
  /** Expected spritesheet naming convention */
  sheetNaming: 'agent_{role}_{direction}_{frame}.png',
};
