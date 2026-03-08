/**
 * Character Constants
 * 
 * Shared constants for JRPG-style tactical character rendering.
 * Based on SNES-era sprites (16x24 to 32x48 range).
 */

// ============================================================
// SPRITE DIMENSIONS
// ============================================================

/**
 * Standard character sprite dimensions
 * Following SNES tactical RPG conventions (e.g., Final Fantasy Tactics, Chrono Trigger)
 */
export const CHARACTER_DIMENSIONS = {
  /** Base frame width in pixels */
  frameWidth: 32,
  /** Base frame height in pixels */
  frameHeight: 48,
  
  /** Head proportions (JRPG chibi ratio) */
  headRatio: 0.35,         // Head is ~35% of height
  bodyRatio: 0.45,         // Body is ~45% of height  
  legsRatio: 0.20,         // Legs are ~20% of height
  
  /** Feature sizes relative to frame width */
  headWidth: 0.65,         // Head width relative to frame
  shoulderWidth: 0.55,     // Shoulder width relative to frame
  
  /** Vertical positions */
  headY: 0.18,             // Head center Y (from top)
  bodyTopY: 0.32,          // Body top Y
  waistY: 0.65,            // Waist line Y
  footY: 0.95,             // Foot bottom Y
} as const;

// ============================================================
// COLOR PALETTES
// ============================================================

/**
 * Shared skin and detail colors
 * Following SNES 16-color palette conventions
 */
export const SHARED_COLORS = {
  // Skin tones (4-color gradient)
  skinLight: 0xffeaa7,
  skinMid: 0xf5d89a,
  skinDark: 0xe5c896,
  skinShadow: 0xc9a875,
  
  // Eye colors
  eyeWhite: 0xffffff,
  eyePupil: 0x2d3436,
  eyeHighlight: 0xffffff,
  
  // Outlines and details
  outline: 0x2d3436,
  outlineLight: 0x636e72,
  
  // Metallic (for accessories)
  goldBright: 0xffd93d,
  goldMid: 0xf4c430,
  goldDark: 0xc9a227,
  silverBright: 0xe8e8e8,
  silverMid: 0xc0c0c0,
  silverDark: 0x909090,
  
  // Shadow
  shadowDark: 0x1a1a2e,
  shadowMid: 0x2d2d44,
  shadowLight: 0x4a4a6a,
} as const;

/**
 * Strategus (Planner) - Blue theme
 * Represents wisdom, foresight, and strategic thinking
 */
export const STRATEGUS_PALETTE = {
  // Primary blue robes
  robePrimary: 0x3b82f6,
  robeLight: 0x60a5fa,
  robeDark: 0x1d4ed8,
  robeShadow: 0x1e3a8a,
  
  // Accent gold trim (scholar aesthetic)
  trimGold: 0xfcd34d,
  trimDark: 0xd97706,
  
  // Cape/cloak
  cloakPrimary: 0x1e40af,
  cloakLight: 0x3b82f6,
  
  // Hair (silver/gray wisdom)
  hairLight: 0xc0c0c0,
  hairMid: 0x9ca3af,
  hairDark: 0x6b7280,
  
  // Accessory (thinking cap, monocle)
  accessoryGlow: 0x93c5fd,
} as const;

/**
 * Orchestron (Coordinator) - Purple theme
 * Represents harmony, coordination, and leadership
 */
export const ORCHESTRON_PALETTE = {
  // Primary purple regalia
  regalPrimary: 0x8b5cf6,
  regalLight: 0xa78bfa,
  regalDark: 0x6d28d9,
  regalShadow: 0x4c1d95,
  
  // Accent white/silver (authority)
  trimSilver: 0xe8e8e8,
  trimLight: 0xf5f5f5,
  
  // Cape (royal)
  capePrimary: 0x7c3aed,
  capeLight: 0xa78bfa,
  capeLining: 0xddd6fe,
  
  // Hair (dark with purple highlights)
  hairLight: 0x4c1d95,
  hairMid: 0x3b0764,
  hairDark: 0x2e0549,
  
  // Crown/circlet
  crownGold: 0xfcd34d,
  crownGem: 0xc084fc,
} as const;

/**
 * Fabricius (Builder) - Green theme
 * Represents creation, growth, and craftsmanship
 */
export const FABRICIUS_PALETTE = {
  // Primary green work clothes
  clothPrimary: 0x10b981,
  clothLight: 0x34d399,
  clothDark: 0x047857,
  clothShadow: 0x064e3b,
  
  // Accent brown leather (craftsman)
  leatherPrimary: 0x92400e,
  leatherLight: 0xb45309,
  leatherDark: 0x78350f,
  
  // Apron
  apronPrimary: 0x78350f,
  apronLight: 0x92400e,
  
  // Hair (warm brown, energetic)
  hairLight: 0xb45309,
  hairMid: 0x92400e,
  hairDark: 0x78350f,
  
  // Tools/accessories
  toolMetal: 0x9ca3af,
  toolHandle: 0x78350f,
  beltBuckle: 0xfcd34d,
} as const;

// ============================================================
// ANIMATION TIMING
// ============================================================

/**
 * Animation frame timing (in milliseconds)
 */
export const ANIMATION_TIMING = {
  /** Idle breathing animation */
  idleBreathing: 800,
  /** Idle blink cycle */
  idleBlink: 3000,
  
  /** Speaking mouth movement */  
  speakingMouth: 150,
  /** Speaking body sway */
  speakingBody: 300,
  
  /** Thinking indicator float */
  thinkingFloat: 400,
  /** Thinking eye movement */
  thinkingEye: 600,
  
  /** Active/focused pulse */
  activePulse: 500,
  /** Active indicator spin */
  activeIndicator: 200,
} as const;

// ============================================================
// VISUAL EFFECTS
// ============================================================

/**
 * Visual effect constants
 */
export const VISUAL_EFFECTS = {
  /** Shadow ellipse under character */
  shadowWidth: 0.5,        // Relative to frame width
  shadowHeight: 0.08,      // Relative to frame height
  shadowAlpha: 0.35,
  
  /** Focus highlight glow */
  highlightPadding: 6,
  highlightBlur: 8,
  highlightAlpha: 0.4,
  
  /** Pixel outline thickness */
  outlineWidth: 1,
  
  /** State indicator size */
  indicatorSize: 8,
  indicatorOffset: -8,     // Above head
} as const;
