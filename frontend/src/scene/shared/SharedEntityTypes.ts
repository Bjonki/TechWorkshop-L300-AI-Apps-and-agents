/**
 * Shared Entity Types
 * 
 * Unified entity definitions that work across all tactical scenes.
 * This module enables agents and other entities to appear in both
 * the council chamber and the kingdom world contexts.
 * 
 * ## Entity Architecture
 * 
 * ```
 * SceneEntity (base interface)
 *   ├── AgentEntity (AI agents)
 *   │   ├── CouncilAgentEntity (in council context)
 *   │   └── WorldAgentEntity (in kingdom context)
 *   ├── LandmarkEntity (buildings, structures)
 *   └── QuestEntity (quest markers)
 * ```
 * 
 * ## Context Adaptation
 * 
 * When an agent appears in different contexts, the same AgentEntity
 * data is rendered differently:
 * 
 * - In Council: Seated at council table, larger sprites, focus on dialogue
 * - In Kingdom: Walking through world, smaller sprites, focus on navigation
 * 
 * The shared entity types contain all data needed for both contexts.
 */

import { TACTICAL_COLORS } from './SharedSceneConfig';

// ============================================================
// BASE ENTITY TYPES
// ============================================================

/**
 * Entity visibility state
 */
export type EntityVisibility = 
  | 'visible'
  | 'hidden'
  | 'faded'
  | 'transitioning';

/**
 * Entity interaction state
 */
export type EntityInteractionState = 
  | 'idle'
  | 'hovered'
  | 'selected'
  | 'focused'
  | 'disabled';

/**
 * Base entity interface for all scene entities
 */
export interface SceneEntity {
  /** Unique identifier */
  id: string;
  
  /** Entity type discriminator */
  type: 'agent' | 'landmark' | 'quest' | 'effect' | 'custom';
  
  /** Display name */
  name: string;
  
  /** World position (normalized 0-1 or absolute depending on scene) */
  position: EntityPosition;
  
  /** Visibility state */
  visibility: EntityVisibility;
  
  /** Interaction state */
  interaction: EntityInteractionState;
  
  /** Z-index override (or use layer default) */
  zIndex?: number;
  
  /** Additional metadata */
  metadata?: Record<string, unknown>;
}

/**
 * Entity position (supports both normalized and absolute coordinates)
 */
export interface EntityPosition {
  /** X coordinate */
  x: number;
  /** Y coordinate */
  y: number;
  /** Z depth (for layering within same z-index) */
  z?: number;
  /** Position space: 'normalized' (0-1) or 'absolute' (pixels) */
  space?: 'normalized' | 'absolute';
}

// ============================================================
// AGENT ENTITY TYPES
// ============================================================

/**
 * Agent role in the system
 */
export type AgentRole = 
  | 'strategist'   // Planner - creates plans and strategies
  | 'coordinator'  // Orchestrator - manages workflows
  | 'executor'     // Builder - implements and executes
  | 'specialist'   // Domain expert
  | 'observer';    // Monitor/watcher

/**
 * Agent animation state (unified across all contexts)
 */
export type AgentAnimationState = 
  | 'idle'
  | 'thinking'
  | 'speaking'
  | 'working'
  | 'walking'
  | 'error'
  | 'offline';

/**
 * Agent attention target
 */
export interface AgentAttention {
  type: 'user' | 'agent' | 'landmark' | 'center' | 'idle';
  targetId?: string;
}

/**
 * Agent visual configuration
 */
export interface AgentVisualConfig {
  /** Primary theme color */
  primaryColor: number;
  /** Accent color */
  accentColor: number;
  /** Glow color for effects */
  glowColor: number;
  /** Status indicator color */
  statusColor: number;
}

/**
 * Agent entity - AI agents that can appear in multiple contexts
 */
export interface AgentEntity extends SceneEntity {
  type: 'agent';
  
  /** Agent role */
  role: AgentRole;
  
  /** Current animation state */
  animationState: AgentAnimationState;
  
  /** Attention target */
  attention: AgentAttention;
  
  /** Animation intensity (0-1) */
  intensity: number;
  
  /** Visual configuration */
  visuals: AgentVisualConfig;
  
  /** Context-specific data */
  context: AgentContextData;
}

/**
 * Context-specific agent data
 */
export interface AgentContextData {
  /** Council context data */
  council?: {
    /** Seat position in council */
    seatIndex: number;
    /** Is currently the primary speaker */
    isSpeaking: boolean;
    /** Is part of current response */
    isResponding: boolean;
  };
  
  /** Kingdom context data */
  kingdom?: {
    /** Current zone/region */
    zone: string;
    /** Is currently on a quest */
    onQuest: boolean;
    /** Movement path */
    path?: EntityPosition[];
  };
}

// ============================================================
// AGENT DEFINITIONS
// ============================================================

/**
 * Default agent visual configs by role
 */
export const ROLE_VISUALS: Record<AgentRole, AgentVisualConfig> = {
  strategist: {
    primaryColor: TACTICAL_COLORS.STRATEGIST,
    accentColor: 0x93c5fd,
    glowColor: 0x60a5fa,
    statusColor: TACTICAL_COLORS.STATE_THINKING,
  },
  coordinator: {
    primaryColor: TACTICAL_COLORS.COORDINATOR,
    accentColor: 0x86efac,
    glowColor: 0x4ade80,
    statusColor: TACTICAL_COLORS.STATE_SPEAKING,
  },
  executor: {
    primaryColor: TACTICAL_COLORS.EXECUTOR,
    accentColor: 0xfde047,
    glowColor: 0xfbbf24,
    statusColor: TACTICAL_COLORS.STATE_WORKING,
  },
  specialist: {
    primaryColor: TACTICAL_COLORS.ACCENT_PURPLE,
    accentColor: 0xc4b5fd,
    glowColor: 0xa78bfa,
    statusColor: TACTICAL_COLORS.ACCENT_PURPLE,
  },
  observer: {
    primaryColor: TACTICAL_COLORS.ACCENT_CYAN,
    accentColor: 0x67e8f9,
    glowColor: 0x00d4ff,
    statusColor: TACTICAL_COLORS.ACCENT_CYAN,
  },
};

/**
 * Creates an agent entity with defaults
 */
export function createAgentEntity(
  id: string,
  name: string,
  role: AgentRole,
  overrides?: Partial<AgentEntity>
): AgentEntity {
  return {
    id,
    type: 'agent',
    name,
    role,
    position: { x: 0.5, y: 0.5, space: 'normalized' },
    visibility: 'visible',
    interaction: 'idle',
    animationState: 'idle',
    attention: { type: 'idle' },
    intensity: 0.5,
    visuals: ROLE_VISUALS[role],
    context: {},
    ...overrides,
  };
}

// ============================================================
// COUNCIL AGENT PRESETS
// ============================================================

/**
 * Workbench Orchestrator (Orchestron) - Coordinator
 */
export const ORCHESTRON_ENTITY: AgentEntity = createAgentEntity(
  'workbench-orchestrator',
  'Orchestron',
  'coordinator',
  {
    position: { x: 0.5, y: 0.35, space: 'normalized' },
    context: {
      council: { seatIndex: 0, isSpeaking: false, isResponding: false },
      kingdom: { zone: 'core-citadel', onQuest: false },
    },
  }
);

/**
 * Planner Agent (Strategus) - Strategist
 */
export const STRATEGUS_ENTITY: AgentEntity = createAgentEntity(
  'planner-agent',
  'Strategus',
  'strategist',
  {
    position: { x: 0.25, y: 0.55, space: 'normalized' },
    context: {
      council: { seatIndex: 1, isSpeaking: false, isResponding: false },
      kingdom: { zone: 'planning-quarter', onQuest: false },
    },
  }
);

/**
 * Builder Agent (Fabricius) - Executor
 */
export const FABRICIUS_ENTITY: AgentEntity = createAgentEntity(
  'builder-agent',
  'Fabricius',
  'executor',
  {
    position: { x: 0.75, y: 0.55, space: 'normalized' },
    context: {
      council: { seatIndex: 2, isSpeaking: false, isResponding: false },
      kingdom: { zone: 'builder-forge', onQuest: false },
    },
  }
);

/**
 * All council agents
 */
export const COUNCIL_AGENT_ENTITIES: AgentEntity[] = [
  ORCHESTRON_ENTITY,
  STRATEGUS_ENTITY,
  FABRICIUS_ENTITY,
];

/**
 * Get agent entity by ID
 */
export function getAgentEntityById(id: string): AgentEntity | undefined {
  return COUNCIL_AGENT_ENTITIES.find(a => a.id === id);
}

/**
 * Get agent entity by role
 */
export function getAgentEntityByRole(role: AgentRole): AgentEntity | undefined {
  return COUNCIL_AGENT_ENTITIES.find(a => a.role === role);
}

// ============================================================
// LANDMARK ENTITY TYPES
// ============================================================

/**
 * Landmark entity - buildings, structures in the kingdom
 */
export interface LandmarkEntity extends SceneEntity {
  type: 'landmark';
  
  /** Landmark category */
  category: 'building' | 'structure' | 'natural' | 'portal';
  
  /** Domain this landmark belongs to */
  domain?: string;
  
  /** Health/operational status (0-1) */
  health: number;
  
  /** Is this landmark interactable */
  interactable: boolean;
}

// ============================================================
// QUEST ENTITY TYPES
// ============================================================

/**
 * Quest entity - active quests and markers
 */
export interface QuestEntity extends SceneEntity {
  type: 'quest';
  
  /** Quest status */
  status: 'available' | 'active' | 'complete' | 'failed';
  
  /** Quest priority */
  priority: 'low' | 'medium' | 'high' | 'critical';
  
  /** Assigned agent (if any) */
  assignedAgentId?: string;
  
  /** Progress (0-1) */
  progress: number;
}

// ============================================================
// ENTITY COLLECTIONS
// ============================================================

/**
 * Union type for all entity types
 */
export type AnySceneEntity = AgentEntity | LandmarkEntity | QuestEntity;

/**
 * Entity collection for a scene
 */
export interface SceneEntityCollection {
  agents: Map<string, AgentEntity>;
  landmarks: Map<string, LandmarkEntity>;
  quests: Map<string, QuestEntity>;
}

/**
 * Creates an empty entity collection
 */
export function createEntityCollection(): SceneEntityCollection {
  return {
    agents: new Map(),
    landmarks: new Map(),
    quests: new Map(),
  };
}

/**
 * Adds council agents to a collection
 */
export function addCouncilAgents(collection: SceneEntityCollection): void {
  for (const agent of COUNCIL_AGENT_ENTITIES) {
    collection.agents.set(agent.id, { ...agent });
  }
}
