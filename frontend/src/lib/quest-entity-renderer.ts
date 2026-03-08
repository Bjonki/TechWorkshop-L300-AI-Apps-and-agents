/**
 * Quest Entity Renderer
 * 
 * PixiJS rendering functions for quest entities (moving task markers)
 * in the Agent Kingdom world. Creates stylized glowing scroll graphics
 * with trail effects and smooth animation.
 * 
 * Part of Phase 4.5 (Quest Movement Layer).
 * 
 * VISUAL DESIGN:
 * - Glowing scroll markers with subtle bob animation
 * - Soft glow trail following movement direction
 * - Priority-based color intensity
 * - Hover/selection highlights
 * - Pulsing animation for emphasis
 * 
 * PERFORMANCE:
 * - Reuses graphics objects where possible
 * - Trail uses gradient alpha, not particles
 * - Animation state tracked per quest
 */

import { Container, Graphics, Text, TextStyle } from 'pixi.js';
import {
  WorldQuest,
  QuestVisualConfig,
  DEFAULT_QUEST_VISUAL_CONFIG,
  QUEST_PRIORITY_COLORS,
  QUEST_STATUS_COLORS,
  getQuestWorldPosition,
  getQuestDirection,
} from './world-quest-system';

// ============================================================
// RENDER STATE
// ============================================================

/**
 * State tracked per quest for animations
 */
export interface QuestRenderState {
  id: string;
  container: Container;
  scrollGraphics: Graphics;
  glowGraphics: Graphics;
  trailGraphics: Graphics;
  selectionRing?: Graphics;
  label?: Text;
  isHovered: boolean;
  isSelected: boolean;
  bobPhase: number;
  pulsePhase: number;
  lastX: number;
  lastY: number;
  trailPositions: Array<{ x: number; y: number; alpha: number }>;
}

/**
 * Complete quest layer state
 */
export interface QuestLayerState {
  container: Container;
  quests: Map<string, QuestRenderState>;
  config: QuestVisualConfig;
}

// ============================================================
// SCROLL SHAPE DRAWING
// ============================================================

/**
 * Draw a stylized scroll shape
 */
function drawScrollShape(
  g: Graphics,
  x: number,
  y: number,
  width: number,
  height: number,
  color: number
): void {
  const halfW = width / 2;
  const halfH = height / 2;
  const rollRadius = height * 0.3;
  
  // Main scroll body
  g.roundRect(x - halfW + rollRadius * 0.5, y - halfH, width - rollRadius, height, 3);
  g.fill({ color });
  
  // Left roll
  g.circle(x - halfW + rollRadius * 0.5, y - halfH * 0.6, rollRadius);
  g.fill({ color: lightenColor(color, 0.15) });
  g.circle(x - halfW + rollRadius * 0.5, y + halfH * 0.6, rollRadius);
  g.fill({ color: lightenColor(color, 0.15) });
  
  // Right roll
  g.circle(x + halfW - rollRadius * 0.5, y - halfH * 0.6, rollRadius);
  g.fill({ color: lightenColor(color, 0.15) });
  g.circle(x + halfW - rollRadius * 0.5, y + halfH * 0.6, rollRadius);
  g.fill({ color: lightenColor(color, 0.15) });
  
  // Center decoration (seal/sigil)
  g.circle(x, y, rollRadius * 0.6);
  g.fill({ color: lightenColor(color, 0.3) });
  g.stroke({ color: darkenColor(color, 0.2), width: 1 });
}

/**
 * Draw a glow effect
 */
function drawGlow(
  g: Graphics,
  x: number,
  y: number,
  radius: number,
  color: number,
  alpha: number
): void {
  // Outer glow
  g.circle(x, y, radius);
  g.fill({ color, alpha: alpha * 0.3 });
  
  // Inner glow
  g.circle(x, y, radius * 0.6);
  g.fill({ color, alpha: alpha * 0.5 });
  
  // Core
  g.circle(x, y, radius * 0.3);
  g.fill({ color: lightenColor(color, 0.4), alpha: alpha * 0.7 });
}

/**
 * Draw trail effect
 */
function drawTrail(
  g: Graphics,
  positions: Array<{ x: number; y: number; alpha: number }>,
  color: number,
  width: number
): void {
  if (positions.length < 2) return;
  
  for (let i = 1; i < positions.length; i++) {
    const from = positions[i - 1];
    const to = positions[i];
    
    g.moveTo(from.x, from.y);
    g.lineTo(to.x, to.y);
    g.stroke({ 
      color, 
      width: width * from.alpha, 
      alpha: from.alpha * 0.5,
      cap: 'round',
    });
  }
}

// ============================================================
// COLOR UTILITIES
// ============================================================

function lightenColor(color: number, amount: number): number {
  const r = Math.min(255, ((color >> 16) & 0xff) + 255 * amount);
  const g = Math.min(255, ((color >> 8) & 0xff) + 255 * amount);
  const b = Math.min(255, (color & 0xff) + 255 * amount);
  return (r << 16) | (g << 8) | b;
}

function darkenColor(color: number, amount: number): number {
  const r = Math.max(0, ((color >> 16) & 0xff) * (1 - amount));
  const g = Math.max(0, ((color >> 8) & 0xff) * (1 - amount));
  const b = Math.max(0, (color & 0xff) * (1 - amount));
  return (Math.floor(r) << 16) | (Math.floor(g) << 8) | Math.floor(b);
}

// ============================================================
// QUEST RENDERING
// ============================================================

/**
 * Create the graphics for a single quest entity
 */
export function createQuestGraphics(
  quest: WorldQuest,
  config: QuestVisualConfig = DEFAULT_QUEST_VISUAL_CONFIG
): QuestRenderState {
  const container = new Container();
  container.sortableChildren = true;
  
  // Trail layer (behind everything)
  const trailGraphics = new Graphics();
  trailGraphics.zIndex = 0;
  container.addChild(trailGraphics);
  
  // Glow layer
  const glowGraphics = new Graphics();
  glowGraphics.zIndex = 1;
  container.addChild(glowGraphics);
  
  // Main scroll graphics
  const scrollGraphics = new Graphics();
  scrollGraphics.zIndex = 2;
  container.addChild(scrollGraphics);
  
  // Position container at quest location
  const pos = getQuestWorldPosition(quest);
  if (pos) {
    container.position.set(pos.x, pos.y);
  }
  
  // Draw initial state
  drawScrollShape(
    scrollGraphics,
    0,
    0,
    config.scrollWidth,
    config.scrollHeight,
    quest.color
  );
  
  drawGlow(
    glowGraphics,
    0,
    0,
    config.glowRadius + config.scrollWidth / 2,
    quest.glowColor,
    config.glowAlpha
  );
  
  return {
    id: quest.id,
    container,
    scrollGraphics,
    glowGraphics,
    trailGraphics,
    isHovered: false,
    isSelected: false,
    bobPhase: Math.random() * Math.PI * 2, // Random start phase for variety
    pulsePhase: Math.random() * Math.PI * 2,
    lastX: pos?.x ?? 0,
    lastY: pos?.y ?? 0,
    trailPositions: [],
  };
}

/**
 * Create the entire quest layer
 */
export function createQuestLayer(
  quests: WorldQuest[],
  config: QuestVisualConfig = DEFAULT_QUEST_VISUAL_CONFIG
): QuestLayerState {
  const container = new Container();
  container.sortableChildren = true;
  
  const questMap = new Map<string, QuestRenderState>();
  
  for (const quest of quests) {
    if (quest.status === 'in-transit') {
      const renderState = createQuestGraphics(quest, config);
      renderState.container.zIndex = 100; // Above roads
      container.addChild(renderState.container);
      questMap.set(quest.id, renderState);
    }
  }
  
  return {
    container,
    quests: questMap,
    config,
  };
}

/**
 * Update a single quest's animation state
 */
export function updateQuestAnimation(
  renderState: QuestRenderState,
  quest: WorldQuest,
  isHovered: boolean,
  isSelected: boolean,
  deltaTime: number,
  config: QuestVisualConfig
): void {
  renderState.isHovered = isHovered;
  renderState.isSelected = isSelected;
  
  // Update phases
  renderState.bobPhase += deltaTime * config.bobSpeed * Math.PI * 2;
  renderState.pulsePhase += deltaTime * config.pulseSpeed * Math.PI * 2;
  
  // Get world position
  const pos = getQuestWorldPosition(quest);
  if (!pos) return;
  
  // Update trail positions
  const dx = pos.x - renderState.lastX;
  const dy = pos.y - renderState.lastY;
  const distance = Math.sqrt(dx * dx + dy * dy);
  
  if (distance > 2) {
    // Add new trail point
    renderState.trailPositions.unshift({
      x: renderState.lastX,
      y: renderState.lastY,
      alpha: 1,
    });
    
    // Limit trail length
    while (renderState.trailPositions.length > 15) {
      renderState.trailPositions.pop();
    }
    
    renderState.lastX = pos.x;
    renderState.lastY = pos.y;
  }
  
  // Fade trail positions
  for (const tp of renderState.trailPositions) {
    tp.alpha *= 0.92;
  }
  
  // Remove faded trail points
  renderState.trailPositions = renderState.trailPositions.filter(tp => tp.alpha > 0.05);
  
  // Calculate bob offset
  const bobOffset = Math.sin(renderState.bobPhase) * config.bobAmplitude;
  
  // Update container position with bob
  renderState.container.position.set(pos.x, pos.y + bobOffset);
  
  // Update scale for hover
  const targetScale = isHovered ? config.hoverScale : 1;
  const currentScale = renderState.container.scale.x;
  const newScale = currentScale + (targetScale - currentScale) * 0.15;
  renderState.container.scale.set(newScale);
  
  // Redraw graphics with current state
  redrawQuest(renderState, quest, config);
}

/**
 * Redraw quest graphics with current animation state
 */
function redrawQuest(
  renderState: QuestRenderState,
  quest: WorldQuest,
  config: QuestVisualConfig
): void {
  const { scrollGraphics, glowGraphics, trailGraphics } = renderState;
  
  // Clear and redraw trail
  trailGraphics.clear();
  
  // Convert trail positions to local coordinates
  const localTrail = renderState.trailPositions.map(tp => ({
    x: tp.x - renderState.container.x,
    y: tp.y - renderState.container.y,
    alpha: tp.alpha,
  }));
  
  if (localTrail.length > 0) {
    localTrail.unshift({ x: 0, y: 0, alpha: 1 });
    drawTrail(trailGraphics, localTrail, quest.glowColor, 6);
  }
  
  // Clear and redraw glow with pulse
  glowGraphics.clear();
  
  const pulseScale = 1 + Math.sin(renderState.pulsePhase) * 0.15;
  const glowRadius = (config.glowRadius + config.scrollWidth / 2) * pulseScale;
  const glowAlpha = config.glowAlpha * (0.7 + Math.sin(renderState.pulsePhase) * 0.3);
  
  drawGlow(glowGraphics, 0, 0, glowRadius, quest.glowColor, glowAlpha);
  
  // Clear and redraw scroll
  scrollGraphics.clear();
  
  // Selection ring
  if (renderState.isSelected) {
    scrollGraphics.circle(0, 0, config.scrollWidth * 0.8);
    scrollGraphics.stroke({ 
      color: 0xffd700, 
      width: config.selectionRingWidth,
      alpha: 0.8,
    });
  }
  
  // Hover highlight
  if (renderState.isHovered && !renderState.isSelected) {
    scrollGraphics.circle(0, 0, config.scrollWidth * 0.75);
    scrollGraphics.stroke({ 
      color: 0xffffff, 
      width: 1.5,
      alpha: 0.6,
    });
  }
  
  drawScrollShape(
    scrollGraphics,
    0,
    0,
    config.scrollWidth,
    config.scrollHeight,
    quest.color
  );
  
  // Priority indicator
  const priorityColor = QUEST_PRIORITY_COLORS[quest.priority];
  if (quest.priority !== 'normal') {
    scrollGraphics.circle(config.scrollWidth / 2 - 3, -config.scrollHeight / 2 + 3, 4);
    scrollGraphics.fill({ color: priorityColor });
    scrollGraphics.stroke({ color: 0xffffff, width: 1 });
  }
}

/**
 * Update the entire quest layer
 */
export function updateQuestLayer(
  layerState: QuestLayerState,
  quests: WorldQuest[],
  hoveredQuestId: string | null,
  selectedQuestId: string | null,
  deltaTime: number
): void {
  const { quests: questMap, config, container } = layerState;
  
  // Track which quests are still active
  const activeIds = new Set<string>();
  
  for (const quest of quests) {
    if (quest.status !== 'in-transit') continue;
    
    activeIds.add(quest.id);
    
    let renderState = questMap.get(quest.id);
    
    // Create if new
    if (!renderState) {
      renderState = createQuestGraphics(quest, config);
      renderState.container.zIndex = 100;
      container.addChild(renderState.container);
      questMap.set(quest.id, renderState);
    }
    
    // Update animation
    updateQuestAnimation(
      renderState,
      quest,
      hoveredQuestId === quest.id,
      selectedQuestId === quest.id,
      deltaTime,
      config
    );
  }
  
  // Remove quests no longer in transit
  Array.from(questMap.entries()).forEach(([id, renderState]) => {
    if (!activeIds.has(id)) {
      container.removeChild(renderState.container);
      renderState.container.destroy();
      questMap.delete(id);
    }
  });
}

/**
 * Clean up quest layer
 */
export function destroyQuestLayer(layerState: QuestLayerState): void {
  Array.from(layerState.quests.values()).forEach(renderState => {
    renderState.container.destroy();
  });
  layerState.quests.clear();
  layerState.container.destroy();
}
