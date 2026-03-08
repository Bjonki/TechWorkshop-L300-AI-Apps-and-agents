/**
 * Council Configuration
 * 
 * Centralized configuration for The Little Council experience.
 * Contains role mappings, theme defaults, and agent-specific settings.
 * 
 * Architecture notes:
 * - Configuration-driven approach for extensibility
 * - Fantasy Kingdom naming scheme
 * - Consistent theme colors and visual properties
 */

import { Crown, Target, Hammer, Sparkles, Zap, Cog } from 'lucide-react';

// ============================================================
// COUNCIL MEMBER CONFIGURATION
// ============================================================

/**
 * Council seat configuration with all visual and identity properties
 */
export interface CouncilSeatConfig {
  /** Technical agent ID */
  agentId: string;
  /** Fantasy kingdom name for the agent */
  kingdomName: string;
  /** Formal title */
  title: string;
  /** Council role type */
  role: 'coordinator' | 'strategist' | 'executor';
  /** Chamber position */
  position: 'center' | 'left' | 'right';
  /** Primary theme color */
  themeColor: string;
  /** Emoji icon fallback */
  icon: string;
  /** Role description */
  description: string;
  /** Speech/communication style */
  speechStyle: string;
  /** Core capabilities */
  capabilities: string[];
}

/**
 * The three council seats - configuration for each council member
 */
export const COUNCIL_SEATS: CouncilSeatConfig[] = [
  {
    agentId: 'workbench-orchestrator',
    kingdomName: 'Orchestron',
    title: 'The Coordinator',
    role: 'coordinator',
    position: 'center',
    themeColor: '#8b5cf6', // Purple/Arcane
    icon: '👑',
    description: 'Master orchestrator who coordinates all council activities and maintains strategic alignment.',
    speechStyle: 'authoritative, balanced, synthesizing',
    capabilities: [
      'Multi-agent coordination',
      'Strategic synthesis',
      'Architecture decisions',
      'Resource allocation',
    ],
  },
  {
    agentId: 'planner-agent',
    kingdomName: 'Strategus',
    title: 'The Strategist',
    role: 'strategist',
    position: 'left',
    themeColor: '#3b82f6', // Blue
    icon: '🎯',
    description: 'Strategic planner who decomposes complex problems into actionable sequences.',
    speechStyle: 'analytical, methodical, forward-thinking',
    capabilities: [
      'Task decomposition',
      'Dependency analysis',
      'Priority sequencing',
      'Risk assessment',
    ],
  },
  {
    agentId: 'builder-agent',
    kingdomName: 'Fabricius',
    title: 'The Executor',
    role: 'executor',
    position: 'right',
    themeColor: '#22c55e', // Green
    icon: '⚒️',
    description: 'Master builder who transforms plans into working implementations.',
    speechStyle: 'practical, direct, solution-oriented',
    capabilities: [
      'Code implementation',
      'Tool execution',
      'Testing validation',
      'Deployment automation',
    ],
  },
];

// ============================================================
// ROLE ICON MAPPING
// ============================================================

/**
 * Lucide icon components for each role
 */
export const ROLE_ICONS = {
  coordinator: Crown,
  strategist: Target,
  executor: Hammer,
} as const;

/**
 * Status icons
 */
export const STATUS_ICONS = {
  thinking: Sparkles,
  speaking: Zap,
  working: Cog,
} as const;

// ============================================================
// ANIMATION CONFIGURATION
// ============================================================

/**
 * Animation timing and configuration for council states
 */
export const COUNCIL_ANIMATION_CONFIG = {
  /** Entrance animation delay between members (ms) */
  memberEntranceStagger: 200,
  /** Speech bubble stagger delay (ms) */
  speechBubbleStagger: 120,
  /** Typewriter reveal speed (chars/second) */
  typewriterSpeed: 50,
  /** State transition duration (ms) */
  stateTransitionDuration: 500,
  /** Particle float duration range (s) */
  particleDurationRange: [6, 12] as [number, number],
  /** Particle count per intensity unit */
  particleCountPerIntensity: 15,
};

// ============================================================
// THEME CONFIGURATION
// ============================================================

/**
 * Chamber visual theme defaults
 */
export const CHAMBER_THEME = {
  /** Central glow gradient */
  chamberGlow: 'radial-gradient(ellipse 50% 40% at 50% 40%, rgba(124, 58, 237, 0.08), transparent 60%)',
  /** Accent color for highlights */
  accentColor: '#d4a853', // Gold
  /** Enable ambient particle animation */
  ambientAnimation: true,
  /** Atmosphere intensity (0-1) */
  atmosphereIntensity: 0.7,
};

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

/**
 * Get council seat config by agent ID
 */
export function getSeatByAgentId(agentId: string): CouncilSeatConfig | undefined {
  return COUNCIL_SEATS.find(seat => seat.agentId === agentId);
}

/**
 * Get council seat config by position
 */
export function getSeatByPosition(position: 'center' | 'left' | 'right'): CouncilSeatConfig | undefined {
  return COUNCIL_SEATS.find(seat => seat.position === position);
}

/**
 * Get kingdom name for an agent ID
 */
export function getKingdomName(agentId: string): string {
  return getSeatByAgentId(agentId)?.kingdomName ?? 'Unknown';
}

/**
 * Get theme color for an agent ID
 */
export function getAgentThemeColor(agentId: string): string {
  return getSeatByAgentId(agentId)?.themeColor ?? '#8b5cf6';
}

export default COUNCIL_SEATS;
