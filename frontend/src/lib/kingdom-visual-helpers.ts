/**
 * Kingdom Visual Helpers
 * 
 * Helper functions for enhanced Kingdom rendering.
 * Integrates visual-theme.ts constants for consistent,
 * zoom-aware, readable visuals.
 */

import { Graphics, Container, Text, TextStyle, FillGradient } from 'pixi.js';
import {
  ZOOM_CONFIG,
  ROAD_STYLES,
  DISTRICT_COLORS,
  MARKER_STYLES,
  AGENT_VISUAL_STYLES,
  HEALTH_STATUS_STYLES,
  ACTIVITY_STATUS_STYLES,
  LANDMARK_SILHOUETTES,
  DOMAIN_THEMES,
  WEATHER_OVERLAYS,
  scaleForZoom,
  isVisibleAtZoom,
  RoadStyleKey,
  DistrictKey,
  MarkerStyleKey,
  LandmarkSilhouetteKey,
} from './visual-theme';
import { KingdomLandmark, AgentDomain, KINGDOM_TILES, KINGDOM_TILE_COLORS } from './kingdom-tilemap-types';

// ============================================================
// ROAD RENDERING (CONTRAST-ENHANCED)
// ============================================================

/**
 * Render a road segment with proper styling
 */
export function renderRoadSegment(
  graphics: Graphics,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  styleKey: RoadStyleKey = 'primary',
  zoom: number = 1.0
): void {
  const style = ROAD_STYLES[styleKey];
  const scaledWidth = scaleForZoom(style.width, zoom, ZOOM_CONFIG.minSizes.road);
  
  // Border/outline for contrast
  if (style.borderWidth > 0) {
    graphics.setStrokeStyle({
      width: scaledWidth + style.borderWidth * 2,
      color: style.borderColor,
    });
    graphics.moveTo(x1, y1);
    graphics.lineTo(x2, y2);
    graphics.stroke();
  }
  
  // Main road
  graphics.setStrokeStyle({
    width: scaledWidth,
    color: style.color,
  });
  
  if (style.dashPattern) {
    // Dashed road - manual segment calculation
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.sqrt(dx * dx + dy * dy);
    const [dash, gap] = style.dashPattern;
    const ux = dx / len;
    const uy = dy / len;
    
    let pos = 0;
    while (pos < len) {
      const dashEnd = Math.min(pos + dash, len);
      graphics.moveTo(x1 + ux * pos, y1 + uy * pos);
      graphics.lineTo(x1 + ux * dashEnd, y1 + uy * dashEnd);
      graphics.stroke();
      pos = dashEnd + gap;
    }
  } else {
    graphics.moveTo(x1, y1);
    graphics.lineTo(x2, y2);
    graphics.stroke();
  }
}

/**
 * Render a full road path
 */
export function renderRoadPath(
  container: Container,
  path: Array<{ x: number; y: number }>,
  tileSize: number,
  styleKey: RoadStyleKey = 'primary',
  zoom: number = 1.0
): void {
  if (path.length < 2) return;
  
  const graphics = new Graphics();
  
  for (let i = 0; i < path.length - 1; i++) {
    const p1 = path[i];
    const p2 = path[i + 1];
    renderRoadSegment(
      graphics,
      p1.x * tileSize + tileSize / 2,
      p1.y * tileSize + tileSize / 2,
      p2.x * tileSize + tileSize / 2,
      p2.y * tileSize + tileSize / 2,
      styleKey,
      zoom
    );
  }
  
  container.addChild(graphics);
}

// ============================================================
// DISTRICT RENDERING (ZONE OVERLAYS)
// ============================================================

/**
 * Render a district zone overlay
 */
export function renderDistrictZone(
  container: Container,
  x: number,
  y: number,
  width: number,
  height: number,
  districtKey: DistrictKey,
  tileSize: number,
  zoom: number = 1.0
): void {
  const colors = DISTRICT_COLORS[districtKey];
  const graphics = new Graphics();
  
  const px = x * tileSize;
  const py = y * tileSize;
  const pw = width * tileSize;
  const ph = height * tileSize;
  
  // Zone fill with low opacity
  graphics.rect(px, py, pw, ph);
  graphics.fill({ color: colors.fill, alpha: 0.15 });
  
  // Zone outline with higher opacity at any zoom
  const outlineWidth = scaleForZoom(2, zoom, 1);
  graphics.rect(px, py, pw, ph);
  graphics.stroke({ color: colors.outline, width: outlineWidth, alpha: 0.4 });
  
  // Zone label (only at sufficient zoom)
  if (isVisibleAtZoom('showLabels', zoom)) {
    const labelStyle = new TextStyle({
      fontSize: scaleForZoom(12, zoom, ZOOM_CONFIG.minSizes.label),
      fill: colors.label,
      fontWeight: 'bold',
      dropShadow: {
        color: 0x000000,
        blur: 3,
        distance: 1,
        alpha: 0.8,
      },
    });
    
    const label = new Text({
      text: districtKey.toUpperCase(),
      style: labelStyle,
    });
    label.anchor.set(0, 0);
    label.position.set(px + 8, py + 8);
    container.addChild(label);
  }
  
  container.addChild(graphics);
}

// ============================================================
// MARKER RENDERING (STATUS PINS)
// ============================================================

/**
 * Render a status marker
 */
export function renderMarker(
  container: Container,
  x: number,
  y: number,
  markerType: MarkerStyleKey,
  zoom: number = 1.0
): void {
  if (!isVisibleAtZoom('showMarkers', zoom)) return;
  
  const style = MARKER_STYLES[markerType];
  const size = scaleForZoom(style.size, zoom, style.zoomMinSize);
  
  const graphics = new Graphics();
  
  // Marker circle
  graphics.circle(x, y, size);
  graphics.fill(style.color);
  graphics.stroke({ color: 0xffffff, width: Math.max(1, size * 0.15) });
  
  container.addChild(graphics);
  
  // Icon (only at higher zoom)
  if (zoom >= 0.6 && style.icon) {
    const iconStyle = new TextStyle({
      fontSize: size * 0.9,
      fill: 0xffffff,
      fontWeight: 'bold',
    });
    const icon = new Text({
      text: style.icon,
      style: iconStyle,
    });
    icon.anchor.set(0.5);
    icon.position.set(x, y);
    container.addChild(icon);
  }
}

// ============================================================
// AGENT PRESENCE RENDERING
// ============================================================

/**
 * Render an agent presence on the map
 */
export function renderAgentPresence(
  container: Container,
  x: number,
  y: number,
  domain: AgentDomain,
  isActive: boolean,
  zoom: number = 1.0
): void {
  const style = AGENT_VISUAL_STYLES[domain] || AGENT_VISUAL_STYLES.neutral;
  const size = scaleForZoom(style.size, zoom, 6);
  
  const graphics = new Graphics();
  
  // Shape based on agent type
  switch (style.shape) {
    case 'diamond':
      graphics.moveTo(x, y - size);
      graphics.lineTo(x + size, y);
      graphics.lineTo(x, y + size);
      graphics.lineTo(x - size, y);
      graphics.closePath();
      break;
    case 'hexagon':
      const hexR = size;
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 2;
        const hx = x + hexR * Math.cos(angle);
        const hy = y + hexR * Math.sin(angle);
        if (i === 0) graphics.moveTo(hx, hy);
        else graphics.lineTo(hx, hy);
      }
      graphics.closePath();
      break;
    default: // circle
      graphics.circle(x, y, size);
  }
  
  graphics.fill(style.color);
  graphics.stroke({ color: 0xffffff, width: 2 });
  
  // Active pulse indicator
  if (isActive && style.pulseOnActive) {
    const pulse = new Graphics();
    pulse.circle(x, y, size + 4);
    pulse.stroke({ color: style.color, width: 2, alpha: 0.5 });
    container.addChild(pulse);
  }
  
  container.addChild(graphics);
  
  // Agent name badge (at high zoom)
  if (isVisibleAtZoom('showAgentDetails', zoom)) {
    const badge = new Graphics();
    badge.roundRect(x - 24, y + size + 4, 48, 16, 4);
    badge.fill({ color: 0x1f2937, alpha: 0.9 });
    container.addChild(badge);
  }
}

// ============================================================
// LANDMARK SILHOUETTES (ZOOM-AWARE)
// ============================================================

/**
 * Render a landmark with silhouette styling
 */
export function renderLandmarkSilhouette(
  container: Container,
  landmark: KingdomLandmark,
  tileSize: number,
  zoom: number = 1.0,
  isSelected: boolean = false,
  isHovered: boolean = false
): void {
  const domain = landmark.domain;
  const domainTheme = DOMAIN_THEMES[domain] || DOMAIN_THEMES.neutral;
  const healthStyle = HEALTH_STATUS_STYLES[landmark.health] || HEALTH_STATUS_STYLES.healthy;
  
  // Determine silhouette style based on domain
  let silhouetteKey: LandmarkSilhouetteKey = 'standard';
  if (domain === 'planner') silhouetteKey = 'castle';
  else if (domain === 'builder') silhouetteKey = 'forge';
  else if (domain === 'workbench') silhouetteKey = 'tower';
  
  const silhouette = LANDMARK_SILHOUETTES[silhouetteKey];
  
  const x = landmark.tileX * tileSize;
  const y = landmark.tileY * tileSize;
  const baseW = landmark.tileWidth * tileSize;
  const baseH = landmark.tileHeight * tileSize;
  const w = baseW;
  const h = baseH * silhouette.heightRatio;
  const yOffset = baseH - h; // Align bottom
  
  const graphics = new Graphics();
  
  // === Shadow (always visible for readability) ===
  const shadowOffset = silhouette.shadowLength * 4;
  graphics.roundRect(x + shadowOffset, y + yOffset + shadowOffset, w, h, silhouette.borderRadius);
  graphics.fill({ color: 0x000000, alpha: 0.25 });
  
  // === Building footprint ===
  graphics.roundRect(x, y + yOffset, w, h, silhouette.borderRadius);
  graphics.fill(landmark.buildingColor);
  
  // === Roof/accent area ===
  const roofH = h * 0.35;
  const roofShape = silhouette.roofShape as string;
  if (roofShape === 'spire') {
    // Triangular spire
    graphics.moveTo(x + w / 2, y + yOffset - roofH * 0.3);
    graphics.lineTo(x + w * 0.2, y + yOffset + roofH);
    graphics.lineTo(x + w * 0.8, y + yOffset + roofH);
    graphics.closePath();
    graphics.fill(landmark.roofColor);
  } else if (roofShape === 'dome') {
    // Elliptical dome
    graphics.ellipse(x + w / 2, y + yOffset + roofH, w * 0.4, roofH * 0.8);
    graphics.fill(landmark.roofColor);
  } else if (roofShape === 'pointed') {
    // Pointed tower top
    graphics.moveTo(x + w / 2, y + yOffset - roofH * 0.5);
    graphics.lineTo(x + w * 0.3, y + yOffset + roofH * 0.5);
    graphics.lineTo(x + w * 0.7, y + yOffset + roofH * 0.5);
    graphics.closePath();
    graphics.fill(landmark.roofColor);
  } else {
    // Flat roof accent
    graphics.roundRect(x + 4, y + yOffset + 4, w - 8, roofH, silhouette.borderRadius);
    graphics.fill(landmark.roofColor);
  }
  
  // === Domain border ===
  graphics.roundRect(x, y + yOffset, w, h, silhouette.borderRadius);
  graphics.stroke({ color: domainTheme.accent, width: 2 });
  
  // === Health bar (zoom-aware) ===
  if (isVisibleAtZoom('showHealthBars', zoom)) {
    const barW = w - 16;
    const barH = 5;
    const barX = x + 8;
    const barY = y + yOffset + h - 12;
    
    // Background
    graphics.roundRect(barX, barY, barW, barH, 2);
    graphics.fill(0x1f2937);
    
    // Health fill
    const healthPct = landmark.health === 'healthy' ? 1 :
                      landmark.health === 'degraded' ? 0.6 :
                      landmark.health === 'critical' ? 0.3 : 0;
    graphics.roundRect(barX, barY, barW * healthPct, barH, 2);
    graphics.fill(healthStyle.color);
  }
  
  // === Error badge ===
  if (landmark.errorCount > 0) {
    const badgeSize = scaleForZoom(10, zoom, 6);
    graphics.circle(x + badgeSize + 2, y + yOffset + badgeSize + 2, badgeSize);
    graphics.fill(0xef4444);
    graphics.stroke({ color: 0xffffff, width: 1 });
    
    if (zoom >= 0.6) {
      const errorText = new Text({
        text: String(landmark.errorCount),
        style: new TextStyle({
          fontSize: badgeSize * 0.8,
          fill: 0xffffff,
          fontWeight: 'bold',
        }),
      });
      errorText.anchor.set(0.5);
      errorText.position.set(x + badgeSize + 2, y + yOffset + badgeSize + 2);
      container.addChild(errorText);
    }
  }
  
  // === Selection/hover highlight ===
  if (isSelected || isHovered) {
    const highlightGraphics = new Graphics();
    const pad = isSelected ? 6 : 4;
    const highlightColor = isSelected ? 0xffd700 : domainTheme.glow;
    const highlightWidth = isSelected ? 3 : 2;
    
    highlightGraphics.roundRect(x - pad, y + yOffset - pad, w + pad * 2, h + pad * 2, silhouette.borderRadius + 2);
    highlightGraphics.stroke({ color: highlightColor, width: highlightWidth });
    
    // Glow effect for selection
    if (isSelected) {
      const glow = new Graphics();
      glow.roundRect(x - pad * 2, y + yOffset - pad * 2, w + pad * 4, h + pad * 4, silhouette.borderRadius + 4);
      glow.fill({ color: 0xffd700, alpha: 0.12 });
      container.addChildAt(glow, 0);
    }
    
    container.addChild(highlightGraphics);
  }
  
  container.addChild(graphics);
  
  // === Icon ===
  const iconSize = scaleForZoom(Math.min(w, h) * 0.35, zoom, 12);
  const iconText = new Text({
    text: landmark.icon,
    style: new TextStyle({ fontSize: iconSize }),
  });
  iconText.anchor.set(0.5);
  iconText.position.set(x + w / 2, y + yOffset + h * 0.4);
  container.addChild(iconText);
  
  // === Label (zoom-aware) ===
  if (isVisibleAtZoom('showLabels', zoom)) {
    const labelStyle = new TextStyle({
      fontSize: scaleForZoom(12, zoom, ZOOM_CONFIG.minSizes.label),
      fill: 0xffffff,
      fontWeight: 'bold',
      dropShadow: {
        color: 0x000000,
        blur: 4,
        distance: 2,
        alpha: 0.8,
      },
    });
    
    const label = new Text({
      text: landmark.name,
      style: labelStyle,
    });
    label.anchor.set(0.5, 0);
    label.position.set(x + w / 2, y + yOffset + h + 6);
    container.addChild(label);
  }
}

// ============================================================
// WEATHER OVERLAY
// ============================================================

/**
 * Render weather/health overlay effect
 */
export function renderWeatherOverlay(
  container: Container,
  width: number,
  height: number,
  weatherKey: keyof typeof WEATHER_OVERLAYS = 'clear'
): void {
  const weather = WEATHER_OVERLAYS[weatherKey];
  
  if (weather.ambientOpacity === 0) return;
  
  const overlay = new Graphics();
  overlay.rect(0, 0, width, height);
  overlay.fill({ color: weather.skyTint, alpha: weather.ambientOpacity });
  
  // Fog gradient from edges
  if (weather.fogDensity > 0) {
    const fogGraphics = new Graphics();
    
    // Top fog
    fogGraphics.rect(0, 0, width, height * 0.2);
    fogGraphics.fill({ color: weather.skyTint, alpha: weather.fogDensity * 0.6 });
    
    // Bottom fog
    fogGraphics.rect(0, height * 0.85, width, height * 0.15);
    fogGraphics.fill({ color: weather.skyTint, alpha: weather.fogDensity * 0.4 });
    
    container.addChild(fogGraphics);
  }
  
  container.addChild(overlay);
}

// ============================================================
// TILE CONTRAST ENHANCEMENT
// ============================================================

/**
 * Get enhanced tile color with better contrast
 * Ensures readability at all zoom levels
 */
export function getEnhancedTileColor(tileId: number, zoom: number = 1.0): number {
  const baseColor = KINGDOM_TILE_COLORS[tileId];
  if (baseColor === undefined) return 0xff00ff; // Debug color
  
  // At low zoom, slightly boost contrast by darkening darks and lightening lights
  if (zoom < 0.5) {
    // Simple contrast boost
    const r = (baseColor >> 16) & 0xff;
    const g = (baseColor >> 8) & 0xff;
    const b = baseColor & 0xff;
    
    const lum = (r + g + b) / 3;
    const factor = lum > 127 ? 1.1 : 0.9;
    
    const nr = Math.min(255, Math.floor(r * factor));
    const ng = Math.min(255, Math.floor(g * factor));
    const nb = Math.min(255, Math.floor(b * factor));
    
    return (nr << 16) | (ng << 8) | nb;
  }
  
  return baseColor;
}

// ============================================================
// QUEST MARKER RENDERING
// ============================================================

import { QUEST_PRIORITY_VISUALS, QuestPriorityKey } from './visual-theme';

/**
 * Render a quest marker with priority styling
 */
export function renderQuestMarker(
  container: Container,
  x: number,
  y: number,
  priority: QuestPriorityKey,
  progress: number, // 0-1
  zoom: number = 1.0
): void {
  if (!isVisibleAtZoom('showMarkers', zoom)) return;
  
  const style = QUEST_PRIORITY_VISUALS[priority];
  const baseSize = 14;
  const size = scaleForZoom(baseSize, zoom, 8);
  
  const graphics = new Graphics();
  
  // Outer ring (priority indicator)
  graphics.circle(x, y, size);
  graphics.stroke({ color: style.color, width: style.borderWidth });
  
  // Progress arc
  if (progress > 0 && progress < 1) {
    const startAngle = -Math.PI / 2;
    const endAngle = startAngle + progress * Math.PI * 2;
    graphics.arc(x, y, size - 2, startAngle, endAngle);
    graphics.stroke({ color: style.color, width: 3 });
  } else if (progress >= 1) {
    graphics.circle(x, y, size - 2);
    graphics.fill({ color: style.color, alpha: 0.3 });
  }
  
  // Priority icon
  const iconStyle = new TextStyle({
    fontSize: size * 0.8,
    fill: style.color,
    fontWeight: 'bold',
  });
  const icon = new Text({
    text: style.icon,
    style: iconStyle,
  });
  icon.anchor.set(0.5);
  icon.position.set(x, y);
  
  container.addChild(graphics);
  container.addChild(icon);
  
  // Glow for high/urgent
  if (style.glow) {
    const glow = new Graphics();
    glow.circle(x, y, size + 4);
    glow.fill({ color: style.color, alpha: 0.15 });
    container.addChildAt(glow, 0);
  }
}
