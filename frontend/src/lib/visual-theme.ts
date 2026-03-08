/**
 * Visual Theme Constants
 * 
 * Unified visual constants for cross-view consistency.
 * Governs colors, contrast, readability at all zoom levels, 
 * and semantic visual language across Kingdom, Council, and Workbench.
 * 
 * Design principles:
 * - Operational readability first
 * - Consistent semantic colors across all views
 * - Zoom-aware contrast (readable at 0.3x zoom)
 * - Restrained, purposeful animation
 * - Fantasy-meets-engineering aesthetic
 */

// ============================================================
// BASE PALETTE
// ============================================================

export const BASE_PALETTE = {
  // Neutrals (dark theme base)
  black: 0x0f0f0f,
  charcoal: 0x1a1a2e,
  slate: 0x334155,
  steel: 0x64748b,
  silver: 0x94a3b8,
  pearl: 0xe2e8f0,
  white: 0xffffff,
  
  // Domain primaries
  planner: 0x7c3aed,      // Purple - strategic thinking
  builder: 0xf59e0b,       // Amber - construction/action
  workbench: 0xef4444,     // Red - execution/diagnostics
  neutral: 0x6b7280,       // Gray - no domain
  
  // Semantic status
  success: 0x22c55e,
  warning: 0xf59e0b,
  error: 0xef4444,
  critical: 0xdc2626,
  info: 0x3b82f6,
  
  // Environment
  sky: 0x87ceeb,
  grass: 0x22c55e,
  dirt: 0x92400e,
  stone: 0x6b7280,
  water: 0x0ea5e9,
  
  // Kingdom accents
  gold: 0xfbbf24,
  arcane: 0x8b5cf6,
  ember: 0xf97316,
  frost: 0x38bdf8,
} as const;

// ============================================================
// DOMAIN THEME SYSTEM
// ============================================================

export interface DomainTheme {
  primary: number;
  accent: number;
  glow: number;
  bg: string;          // CSS color for React components
  bgHex: number;       // Hex for PixiJS
  border: string;
  text: string;
}

export const DOMAIN_THEMES: Record<string, DomainTheme> = {
  planner: {
    primary: 0x7c3aed,
    accent: 0xa78bfa,
    glow: 0x8b5cf6,
    bg: 'rgba(124, 58, 237, 0.15)',
    bgHex: 0x7c3aed,
    border: 'rgba(167, 139, 250, 0.3)',
    text: '#a78bfa',
  },
  builder: {
    primary: 0xf59e0b,
    accent: 0xfbbf24,
    glow: 0xf59e0b,
    bg: 'rgba(245, 158, 11, 0.15)',
    bgHex: 0xf59e0b,
    border: 'rgba(251, 191, 36, 0.3)',
    text: '#fbbf24',
  },
  workbench: {
    primary: 0xef4444,
    accent: 0xf87171,
    glow: 0xef4444,
    bg: 'rgba(239, 68, 68, 0.15)',
    bgHex: 0xef4444,
    border: 'rgba(248, 113, 113, 0.3)',
    text: '#f87171',
  },
  neutral: {
    primary: 0x6b7280,
    accent: 0x9ca3af,
    glow: 0x6b7280,
    bg: 'rgba(107, 114, 128, 0.15)',
    bgHex: 0x6b7280,
    border: 'rgba(156, 163, 175, 0.3)',
    text: '#9ca3af',
  },
} as const;

// ============================================================
// HEALTH & STATUS VISUALS
// ============================================================

export interface StatusStyle {
  color: number;
  cssColor: string;
  pulseSpeed: number;    // 0 = no pulse, higher = faster
  glowIntensity: number; // 0-1
  icon: string;
}

export const HEALTH_STATUS_STYLES: Record<string, StatusStyle> = {
  healthy: {
    color: 0x22c55e,
    cssColor: '#22c55e',
    pulseSpeed: 0,
    glowIntensity: 0,
    icon: '✓',
  },
  degraded: {
    color: 0xf59e0b,
    cssColor: '#f59e0b',
    pulseSpeed: 0.5,
    glowIntensity: 0.3,
    icon: '⚠',
  },
  critical: {
    color: 0xef4444,
    cssColor: '#ef4444',
    pulseSpeed: 1.5,
    glowIntensity: 0.6,
    icon: '✕',
  },
  offline: {
    color: 0x6b7280,
    cssColor: '#6b7280',
    pulseSpeed: 0,
    glowIntensity: 0,
    icon: '○',
  },
} as const;

export const ACTIVITY_STATUS_STYLES: Record<string, StatusStyle> = {
  idle: {
    color: 0x6b7280,
    cssColor: '#6b7280',
    pulseSpeed: 0,
    glowIntensity: 0,
    icon: '○',
  },
  active: {
    color: 0x22c55e,
    cssColor: '#22c55e',
    pulseSpeed: 0.3,
    glowIntensity: 0.2,
    icon: '●',
  },
  busy: {
    color: 0xf59e0b,
    cssColor: '#f59e0b',
    pulseSpeed: 0.8,
    glowIntensity: 0.4,
    icon: '◉',
  },
  processing: {
    color: 0x3b82f6,
    cssColor: '#3b82f6',
    pulseSpeed: 1.2,
    glowIntensity: 0.5,
    icon: '⟳',
  },
} as const;

// ============================================================
// WEATHER/HEALTH OVERLAY
// ============================================================

export interface WeatherOverlay {
  skyTint: number;
  ambientOpacity: number;
  fogDensity: number;
  particleType: 'none' | 'sparkle' | 'embers' | 'storm';
  cssOverlay: string;
}

export const WEATHER_OVERLAYS: Record<string, WeatherOverlay> = {
  clear: {
    skyTint: 0x87ceeb,
    ambientOpacity: 0,
    fogDensity: 0,
    particleType: 'sparkle',
    cssOverlay: 'transparent',
  },
  cloudy: {
    skyTint: 0x94a3b8,
    ambientOpacity: 0.1,
    fogDensity: 0.05,
    particleType: 'none',
    cssOverlay: 'rgba(148, 163, 184, 0.05)',
  },
  stormy: {
    skyTint: 0x475569,
    ambientOpacity: 0.25,
    fogDensity: 0.15,
    particleType: 'storm',
    cssOverlay: 'rgba(71, 85, 105, 0.2)',
  },
  corrupted: {
    skyTint: 0x7f1d1d,
    ambientOpacity: 0.35,
    fogDensity: 0.25,
    particleType: 'embers',
    cssOverlay: 'rgba(127, 29, 29, 0.15)',
  },
} as const;

// ============================================================
// FAILURE/THREAT INDICATORS
// ============================================================

export interface ThreatStyle {
  borderColor: number;
  backgroundColor: string;
  pulseIntensity: number;
  icon: string;
  animationClass: string;
}

export const THREAT_SEVERITY_STYLES: Record<string, ThreatStyle> = {
  low: {
    borderColor: 0xf59e0b,
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    pulseIntensity: 0,
    icon: '⚠',
    animationClass: '',
  },
  medium: {
    borderColor: 0xf97316,
    backgroundColor: 'rgba(249, 115, 22, 0.15)',
    pulseIntensity: 0.3,
    icon: '⚠',
    animationClass: 'animate-pulse-slow',
  },
  high: {
    borderColor: 0xef4444,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    pulseIntensity: 0.6,
    icon: '⛔',
    animationClass: 'animate-pulse',
  },
  critical: {
    borderColor: 0xdc2626,
    backgroundColor: 'rgba(220, 38, 38, 0.25)',
    pulseIntensity: 1.0,
    icon: '🔥',
    animationClass: 'animate-pulse-fast',
  },
} as const;

// ============================================================
// ZOOM-AWARE SCALING
// ============================================================

export const ZOOM_CONFIG = {
  min: 0.3,
  max: 2.0,
  default: 1.0,
  
  // At what zoom levels to show/hide detail
  thresholds: {
    showLabels: 0.5,        // Show landmark labels above this zoom
    showMarkers: 0.4,       // Show markers above this zoom
    showDecorations: 0.6,   // Show decorations above this zoom
    showAgentDetails: 0.7,  // Show agent name badges above this zoom
    showHealthBars: 0.5,    // Show health bars above this zoom
  },
  
  // Minimum sizes at any zoom level (in pixels)
  minSizes: {
    landmark: 24,           // Minimum building footprint
    marker: 8,              // Minimum marker size
    road: 2,                // Minimum road width
    label: 10,              // Minimum font size
  },
} as const;

/**
 * Scale a value for current zoom while respecting minimums
 */
export function scaleForZoom(
  baseValue: number,
  zoom: number,
  minValue?: number
): number {
  const scaled = baseValue * Math.max(zoom, ZOOM_CONFIG.min);
  return minValue ? Math.max(scaled, minValue) : scaled;
}

/**
 * Check if a detail level should be visible at current zoom
 */
export function isVisibleAtZoom(
  detailType: keyof typeof ZOOM_CONFIG.thresholds,
  zoom: number
): boolean {
  return zoom >= ZOOM_CONFIG.thresholds[detailType];
}

// ============================================================
// ROAD & PATH STYLING
// ============================================================

export const ROAD_STYLES = {
  primary: {
    width: 8,
    color: 0x78716c,      // Warm stone gray
    borderColor: 0x57534e,
    borderWidth: 1,
    dashPattern: null,
  },
  secondary: {
    width: 5,
    color: 0x92400e,      // Dirt path
    borderColor: 0x78350f,
    borderWidth: 1,
    dashPattern: null,
  },
  connection: {
    width: 3,
    color: 0x7c3aed,      // Arcane connection
    borderColor: 0x6d28d9,
    borderWidth: 0,
    dashPattern: [6, 4],  // Dashed
  },
  data_flow: {
    width: 2,
    color: 0x3b82f6,      // Data blue
    borderColor: 0x2563eb,
    borderWidth: 0,
    dashPattern: [4, 2],
  },
} as const;

export type RoadStyleKey = keyof typeof ROAD_STYLES;

// ============================================================
// DISTRICT ZONE COLORS
// ============================================================

export const DISTRICT_COLORS = {
  castle: {
    fill: 0x4c1d95,       // Deep purple
    outline: 0x7c3aed,
    label: '#a78bfa',
  },
  forge: {
    fill: 0x78350f,       // Deep amber
    outline: 0xf59e0b,
    label: '#fbbf24',
  },
  library: {
    fill: 0x1e3a5f,       // Deep blue
    outline: 0x3b82f6,
    label: '#60a5fa',
  },
  warRoom: {
    fill: 0x7f1d1d,       // Deep red
    outline: 0xef4444,
    label: '#f87171',
  },
  watchtower: {
    fill: 0x14532d,       // Deep green
    outline: 0x22c55e,
    label: '#4ade80',
  },
  marketplace: {
    fill: 0x713f12,       // Deep gold
    outline: 0xfbbf24,
    label: '#fde047',
  },
} as const;

export type DistrictKey = keyof typeof DISTRICT_COLORS;

// ============================================================
// PANEL & CARD STYLING (REACT COMPONENTS)
// ============================================================

export const PANEL_STYLES = {
  // Base card styles
  card: {
    background: 'bg-slate-900/90',
    border: 'border border-slate-700/50',
    rounded: 'rounded-xl',
    shadow: 'shadow-xl shadow-black/20',
    backdrop: 'backdrop-blur-sm',
  },
  
  // Elevated panel (modals, overlays)
  elevated: {
    background: 'bg-slate-800/95',
    border: 'border border-slate-600/60',
    rounded: 'rounded-2xl',
    shadow: 'shadow-2xl shadow-black/40',
    backdrop: 'backdrop-blur-md',
  },
  
  // Subtle inline panel
  inline: {
    background: 'bg-slate-800/60',
    border: 'border border-slate-700/30',
    rounded: 'rounded-lg',
    shadow: '',
    backdrop: '',
  },
  
  // Header bar
  header: {
    background: 'bg-slate-900/80',
    border: 'border-b border-slate-700/50',
    rounded: '',
    shadow: '',
    backdrop: 'backdrop-blur-sm',
  },
} as const;

export type PanelStyleKey = keyof typeof PANEL_STYLES;

/**
 * Get combined className for a panel style
 */
export function getPanelClasses(style: PanelStyleKey): string {
  const s = PANEL_STYLES[style];
  return `${s.background} ${s.border} ${s.rounded} ${s.shadow} ${s.backdrop}`.trim();
}

// ============================================================
// ANIMATION PRESETS (RESTRAINED)
// ============================================================

export const ANIMATION_PRESETS = {
  // No animation
  none: {
    duration: 0,
    timing: 'linear',
    cssClass: '',
  },
  
  // Subtle breathing (health indicators)
  breathe: {
    duration: 3000,
    timing: 'ease-in-out',
    cssClass: 'animate-breathe',
  },
  
  // Gentle pulse (activity)
  pulseSlow: {
    duration: 2000,
    timing: 'ease-in-out',
    cssClass: 'animate-pulse-slow',
  },
  
  // Standard pulse (warnings)
  pulse: {
    duration: 1500,
    timing: 'ease-in-out',
    cssClass: 'animate-pulse',
  },
  
  // Fast pulse (critical)
  pulseFast: {
    duration: 800,
    timing: 'ease-in-out',
    cssClass: 'animate-pulse-fast',
  },
  
  // Float (ambient particles)
  float: {
    duration: 6000,
    timing: 'ease-in-out',
    cssClass: 'animate-float',
  },
} as const;

export type AnimationPresetKey = keyof typeof ANIMATION_PRESETS;

// ============================================================
// LANDMARK SILHOUETTE STYLES
// ============================================================

export const LANDMARK_SILHOUETTES = {
  // Castle/Planning buildings - tall with spires
  castle: {
    roofShape: 'spire',
    heightRatio: 1.4,
    shadowLength: 1.2,
    borderRadius: 4,
  },
  
  // Forge/Builder buildings - squat with chimneys
  forge: {
    roofShape: 'flat',
    heightRatio: 0.8,
    shadowLength: 0.6,
    borderRadius: 2,
  },
  
  // Library/Knowledge buildings - domed
  library: {
    roofShape: 'dome',
    heightRatio: 1.1,
    shadowLength: 0.9,
    borderRadius: 8,
  },
  
  // Tower/Observation - very tall, narrow
  tower: {
    roofShape: 'pointed',
    heightRatio: 2.0,
    shadowLength: 1.8,
    borderRadius: 2,
  },
  
  // Standard building
  standard: {
    roofShape: 'flat',
    heightRatio: 1.0,
    shadowLength: 0.8,
    borderRadius: 4,
  },
} as const;

export type LandmarkSilhouetteKey = keyof typeof LANDMARK_SILHOUETTES;

// ============================================================
// MARKER STYLES
// ============================================================

export const MARKER_STYLES = {
  task: {
    color: 0x3b82f6,
    icon: '⚙',
    size: 12,
    zoomMinSize: 6,
  },
  quest: {
    color: 0xf59e0b,
    icon: '!',
    size: 14,
    zoomMinSize: 8,
  },
  alert: {
    color: 0xf97316,
    icon: '⚠',
    size: 12,
    zoomMinSize: 6,
  },
  error: {
    color: 0xef4444,
    icon: '✕',
    size: 14,
    zoomMinSize: 8,
  },
  success: {
    color: 0x22c55e,
    icon: '✓',
    size: 12,
    zoomMinSize: 6,
  },
  agent: {
    color: 0x8b5cf6,
    icon: '◆',
    size: 10,
    zoomMinSize: 5,
  },
} as const;

export type MarkerStyleKey = keyof typeof MARKER_STYLES;

// ============================================================
// AGENT PRESENCE VISUALS
// ============================================================

export interface AgentVisualStyle {
  color: number;
  shape: 'circle' | 'diamond' | 'hexagon';
  size: number;
  pulseOnActive: boolean;
  trailEnabled: boolean;
}

export const AGENT_VISUAL_STYLES: Record<string, AgentVisualStyle> = {
  planner: {
    color: 0x7c3aed,
    shape: 'diamond',
    size: 16,
    pulseOnActive: true,
    trailEnabled: false,
  },
  builder: {
    color: 0xf59e0b,
    shape: 'hexagon',
    size: 18,
    pulseOnActive: true,
    trailEnabled: true,
  },
  workbench: {
    color: 0xef4444,
    shape: 'circle',
    size: 14,
    pulseOnActive: false,
    trailEnabled: false,
  },
  neutral: {
    color: 0x6b7280,
    shape: 'circle',
    size: 12,
    pulseOnActive: false,
    trailEnabled: false,
  },
} as const;

// ============================================================
// QUEST PRIORITY VISUALS
// ============================================================

export const QUEST_PRIORITY_VISUALS = {
  low: {
    color: 0x22c55e,
    cssColor: '#22c55e',
    borderWidth: 1,
    glow: false,
    icon: '◇',
  },
  normal: {
    color: 0x3b82f6,
    cssColor: '#3b82f6',
    borderWidth: 1,
    glow: false,
    icon: '◆',
  },
  high: {
    color: 0xf59e0b,
    cssColor: '#f59e0b',
    borderWidth: 2,
    glow: true,
    icon: '⬥',
  },
  urgent: {
    color: 0xef4444,
    cssColor: '#ef4444',
    borderWidth: 3,
    glow: true,
    icon: '⬥',
  },
} as const;

export type QuestPriorityKey = keyof typeof QUEST_PRIORITY_VISUALS;

// ============================================================
// CSS VARIABLE MAPPING (for Tailwind integration)
// ============================================================

export const CSS_VARS = {
  // Can be used with CSS custom properties
  '--kingdom-planner': '#7c3aed',
  '--kingdom-builder': '#f59e0b',
  '--kingdom-workbench': '#ef4444',
  '--kingdom-neutral': '#6b7280',
  '--kingdom-success': '#22c55e',
  '--kingdom-warning': '#f59e0b',
  '--kingdom-error': '#ef4444',
  '--kingdom-critical': '#dc2626',
  '--kingdom-info': '#3b82f6',
  '--kingdom-gold': '#fbbf24',
  '--kingdom-arcane': '#8b5cf6',
} as const;
