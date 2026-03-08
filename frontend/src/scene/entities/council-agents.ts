/**
 * Council Agent Definitions
 * 
 * Predefined agent definitions for the three Little Council members:
 * - Strategus (Planner Agent) - strategist role
 * - Orchestron (Workbench Orchestrator) - coordinator role
 * - Fabricius (Builder Agent) - executor role
 * 
 * These definitions can be used directly with PixelAgentEntity.
 */

import type { AgentDefinition, AgentAnimationMap } from './agent-types';

// ============================================================
// COLOR PALETTES
// ============================================================

/**
 * Strategus color palette (Blue theme - Planning/Strategy)
 */
const STRATEGUS_COLORS = {
  primary: 0x3b82f6,    // Blue
  accent: 0x60a5fa,     // Light blue
  eye: 0x1e3a5f,        // Dark blue
  feature: 0x1e40af,    // Deep blue (crown/hat)
};

/**
 * Orchestron color palette (Purple theme - Orchestration/Coordination)
 */
const ORCHESTRON_COLORS = {
  primary: 0x8b5cf6,    // Purple
  accent: 0xa78bfa,     // Light purple
  eye: 0x4c1d95,        // Dark purple
  feature: 0x6d28d9,    // Vivid purple (crown/hat)
};

/**
 * Fabricius color palette (Green theme - Building/Execution)
 */
const FABRICIUS_COLORS = {
  primary: 0x10b981,    // Green
  accent: 0x34d399,     // Light green
  eye: 0x064e3b,        // Dark green
  feature: 0x047857,    // Deep green (crown/hat)
};

// ============================================================
// CUSTOM ANIMATIONS (Optional overrides)
// ============================================================

/**
 * Strategus has slightly slower, more deliberate animations
 */
const strategusAnimations: Partial<AgentAnimationMap> = {
  thinking: {
    frames: [0, 1, 2, 1],
    frameDuration: 400, // Slower, more contemplative
    loop: true,
  },
  speaking: {
    frames: [0, 1, 2, 1],
    frameDuration: 200,
    loop: true,
  },
};

/**
 * Orchestron has rhythmic, coordinated animations
 */
const orchestronAnimations: Partial<AgentAnimationMap> = {
  working: {
    frames: [0, 1, 2, 3],
    frameDuration: 150, // Quick, efficient movements
    loop: true,
  },
  speaking: {
    frames: [0, 1, 2, 3, 2, 1],
    frameDuration: 120, // Expressive speech
    loop: true,
  },
};

/**
 * Fabricius has energetic, active animations
 */
const fabriciusAnimations: Partial<AgentAnimationMap> = {
  working: {
    frames: [0, 1, 2, 3, 2, 1],
    frameDuration: 100, // Fast, busy working
    loop: true,
  },
  idle: {
    frames: [0, 1, 0, 2],
    frameDuration: 600, // Slight fidgeting even when idle
    loop: true,
  },
};

// ============================================================
// AGENT DEFINITIONS
// ============================================================

/**
 * Strategus - The Planner Agent
 * 
 * A strategic thinker who analyzes problems and creates plans.
 * Positioned on the left seat in the council chamber.
 * Visual theme: Blue representing wisdom and foresight.
 */
export const STRATEGUS: AgentDefinition = {
  id: 'strategus',
  name: 'Strategus',
  role: 'strategist',
  visuals: {
    primaryColor: STRATEGUS_COLORS.primary,
    accentColor: STRATEGUS_COLORS.accent,
    eyeColor: STRATEGUS_COLORS.eye,
    featureColor: STRATEGUS_COLORS.feature,
  },
  sprite: {
    imagePath: null, // Use placeholder until art assets available
    jsonPath: null,
    frameWidth: 32,
    frameHeight: 48,
  },
  animations: strategusAnimations,
};

/**
 * Orchestron - The Workbench Orchestrator
 * 
 * A coordinator who manages workflows and synchronizes agents.
 * Positioned on the center seat in the council chamber.
 * Visual theme: Purple representing coordination and harmony.
 */
export const ORCHESTRON: AgentDefinition = {
  id: 'orchestron',
  name: 'Orchestron',
  role: 'coordinator',
  visuals: {
    primaryColor: ORCHESTRON_COLORS.primary,
    accentColor: ORCHESTRON_COLORS.accent,
    eyeColor: ORCHESTRON_COLORS.eye,
    featureColor: ORCHESTRON_COLORS.feature,
  },
  sprite: {
    imagePath: null, // Use placeholder until art assets available
    jsonPath: null,
    frameWidth: 32,
    frameHeight: 48,
  },
  animations: orchestronAnimations,
};

/**
 * Fabricius - The Builder Agent
 * 
 * An executor who implements plans and builds solutions.
 * Positioned on the right seat in the council chamber.
 * Visual theme: Green representing growth and creation.
 */
export const FABRICIUS: AgentDefinition = {
  id: 'fabricius',
  name: 'Fabricius',
  role: 'executor',
  visuals: {
    primaryColor: FABRICIUS_COLORS.primary,
    accentColor: FABRICIUS_COLORS.accent,
    eyeColor: FABRICIUS_COLORS.eye,
    featureColor: FABRICIUS_COLORS.feature,
  },
  sprite: {
    imagePath: null, // Use placeholder until art assets available
    jsonPath: null,
    frameWidth: 32,
    frameHeight: 48,
  },
  animations: fabriciusAnimations,
};

// ============================================================
// UTILITIES
// ============================================================

/**
 * All council agents in an array
 */
export const COUNCIL_AGENTS: AgentDefinition[] = [
  STRATEGUS,
  ORCHESTRON,
  FABRICIUS,
];

/**
 * Agent definitions keyed by ID
 */
export const COUNCIL_AGENTS_BY_ID: Record<string, AgentDefinition> = {
  strategus: STRATEGUS,
  orchestron: ORCHESTRON,
  fabricius: FABRICIUS,
};

/**
 * Agent definitions keyed by role
 */
export const COUNCIL_AGENTS_BY_ROLE: Record<string, AgentDefinition> = {
  strategist: STRATEGUS,
  coordinator: ORCHESTRON,
  executor: FABRICIUS,
};

/**
 * Get agent definition by ID
 */
export function getAgentById(id: string): AgentDefinition | undefined {
  return COUNCIL_AGENTS_BY_ID[id.toLowerCase()];
}

/**
 * Get agent definition by role
 */
export function getAgentByRole(role: string): AgentDefinition | undefined {
  return COUNCIL_AGENTS_BY_ROLE[role.toLowerCase()];
}

/**
 * Seat positions for council layout
 */
export const COUNCIL_SEAT_POSITIONS = {
  strategus: 'left' as const,
  orchestron: 'center' as const,
  fabricius: 'right' as const,
};

/**
 * Get seat position for an agent
 */
export function getAgentSeatPosition(agentId: string): 'left' | 'center' | 'right' {
  return COUNCIL_SEAT_POSITIONS[agentId.toLowerCase() as keyof typeof COUNCIL_SEAT_POSITIONS] ?? 'center';
}
