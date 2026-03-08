/**
 * World Agent Entities
 * 
 * Type definitions and configuration for visible agent entities
 * in the Agent Kingdom world. These entities represent the AI agents
 * as top-down map characters tied to landmarks and the world state.
 * 
 * Part of Phase 4.4 (Entity Layer - Visible Agents).
 * 
 * ARCHITECTURE NOTE:
 * Agent entities are VIEW MODELS for the world visualization.
 * They connect to landmarks (buildings) and can be upgraded
 * to use Aseprite sprites in the future.
 * 
 * ASSET PIPELINE COMPATIBILITY:
 * Current implementation uses procedural graphics (tokens).
 * Structure supports future sprite assets with:
 * - spritesheet references
 * - directional sprites (N/S/E/W)
 * - idle animation frames
 * - class-specific visuals
 */

import { AgentDomainType, AgentStatus, AgentActivityType } from './world-entity-types';
import { KINGDOM_LANDMARKS, KINGDOM_CONFIG } from './kingdom-world-data';

// ============================================================
// AGENT ENTITY TYPES
// ============================================================

/**
 * Agent role/class in the kingdom
 * Used for visual styling and role-specific iconography
 */
export type AgentRole = 
  | 'sage'        // Planner/Strategist - wisdom and orchestration
  | 'knight'      // Builder/Executor - construction and action
  | 'engineer'    // Workbench/Tester - validation and quality
  | 'scholar'     // Library/Knowledge - research and records
  | 'sentinel'    // Watchtower/Monitor - observation and alerting
  | 'merchant';   // Marketplace/Trade - exchange and integration

/**
 * Agent visual class for sprite/styling selection
 */
export type AgentVisualClass = 
  | 'mage'        // Robed figure with staff/tome
  | 'warrior'     // Armored figure with tool
  | 'artisan'     // Practical gear with implements
  | 'scribe'      // Scholar robes with scrolls
  | 'ranger'      // Light armor with spyglass
  | 'trader';     // Merchant attire with coin pouch

/**
 * Direction the agent is facing (for future sprite support)
 */
export type AgentDirection = 'north' | 'south' | 'east' | 'west';

/**
 * A visible agent entity in the world
 */
export interface WorldAgentEntity {
  /** Unique identifier */
  id: string;
  
  /** Display name */
  name: string;
  
  /** Full title (e.g., "Planner Sage of the Strategium") */
  title: string;
  
  /** Character role */
  role: AgentRole;
  
  /** Visual class for rendering */
  visualClass: AgentVisualClass;
  
  /** Associated domain (matches AgentDomainType) */
  domain: AgentDomainType;
  
  /** Associated landmark ID */
  landmarkId: string;
  
  /** Position in tile coordinates */
  tileX: number;
  tileY: number;
  
  /** Offset within tile (0-1 range for fine positioning) */
  tileOffsetX?: number;
  tileOffsetY?: number;
  
  /** Current operational status */
  status: AgentStatus;
  
  /** Current activity type */
  activity: AgentActivityType;
  
  /** Human-readable activity description */
  activityLabel: string;
  
  /** Facing direction (for future sprites) */
  direction: AgentDirection;
  
  /** Primary theme color (hex) */
  primaryColor: number;
  
  /** Accent/trim color (hex) */
  accentColor: number;
  
  /** Short description of the agent's purpose */
  description: string;
  
  /** Current mock state or mood */
  currentState: string;
  
  // -------- ASSET PIPELINE FIELDS (future use) --------
  /** Spritesheet reference (when available) */
  spritesheet?: string;
  
  /** Specific sprite frame or animation set */
  spriteFrame?: string;
  
  /** Whether this agent has real art assets */
  hasSprite?: boolean;
}

// ============================================================
// AGENT ENTITY VISUAL CONFIG
// ============================================================

/**
 * Visual configuration for agent rendering
 */
export interface AgentEntityVisualConfig {
  /** Base token radius in pixels */
  tokenRadius: number;
  
  /** Halo/outline radius offset */
  haloOffset: number;
  
  /** Halo alpha (0-1) */
  haloAlpha: number;
  
  /** Selection ring width */
  selectionRingWidth: number;
  
  /** Hover highlight intensity */
  hoverIntensity: number;
  
  /** Idle pulse speed (cycles per second) */
  idlePulseSpeed: number;
  
  /** Idle pulse amplitude (0-1) */
  idlePulseAmplitude: number;
  
  /** Show role badge */
  showRoleBadge: boolean;
  
  /** Badge size */
  badgeSize: number;
  
  /** Show name label */
  showNameLabel: boolean;
  
  /** Label font size */
  labelFontSize: number;
}

export const DEFAULT_AGENT_VISUAL_CONFIG: AgentEntityVisualConfig = {
  tokenRadius: 20,
  haloOffset: 6,
  haloAlpha: 0.4,
  selectionRingWidth: 3,
  hoverIntensity: 0.6,
  idlePulseSpeed: 0.8,
  idlePulseAmplitude: 0.15,
  showRoleBadge: true,
  badgeSize: 10,
  showNameLabel: true,
  labelFontSize: 11,
};

// ============================================================
// ROLE VISUAL THEMES
// ============================================================

export interface RoleTheme {
  /** Primary badge/trim color */
  color: number;
  /** Icon identifier (Lucide icon name) */
  icon: string;
  /** Glow color for active state */
  glowColor: number;
  /** Token shape variant */
  shapeVariant: 'circle' | 'diamond' | 'hexagon' | 'shield';
}

export const ROLE_THEMES: Record<AgentRole, RoleTheme> = {
  sage: {
    color: 0x7c3aed,      // Purple
    icon: 'crown',
    glowColor: 0xa78bfa,
    shapeVariant: 'diamond',
  },
  knight: {
    color: 0xf59e0b,      // Amber
    icon: 'hammer',
    glowColor: 0xfbbf24,
    shapeVariant: 'shield',
  },
  engineer: {
    color: 0xef4444,      // Red
    icon: 'flask-conical',
    glowColor: 0xf87171,
    shapeVariant: 'hexagon',
  },
  scholar: {
    color: 0x3b82f6,      // Blue
    icon: 'book-open',
    glowColor: 0x60a5fa,
    shapeVariant: 'circle',
  },
  sentinel: {
    color: 0x22c55e,      // Green
    icon: 'eye',
    glowColor: 0x4ade80,
    shapeVariant: 'diamond',
  },
  merchant: {
    color: 0xd4a853,      // Gold
    icon: 'store',
    glowColor: 0xfcd34d,
    shapeVariant: 'circle',
  },
};

// ============================================================
// STATUS VISUAL CONFIG
// ============================================================

export const AGENT_STATUS_COLORS: Record<AgentStatus, number> = {
  active: 0x22c55e,      // Green
  idle: 0x6b7280,        // Gray
  processing: 0xf59e0b,  // Amber
  offline: 0x374151,     // Dark gray
  error: 0xef4444,       // Red
};

export const AGENT_STATUS_LABELS: Record<AgentStatus, string> = {
  active: 'Active',
  idle: 'Idle',
  processing: 'Processing',
  offline: 'Offline',
  error: 'Error',
};

// ============================================================
// INITIAL CAPITAL DISTRICT AGENTS
// ============================================================

/**
 * Calculate world pixel position from tile coordinates
 */
function tileToWorld(tileX: number, tileY: number, offsetX = 0.5, offsetY = 0.5): { x: number; y: number } {
  return {
    x: (tileX + offsetX) * KINGDOM_CONFIG.tileSize,
    y: (tileY + offsetY) * KINGDOM_CONFIG.tileSize,
  };
}

/**
 * Get position near a landmark entrance
 */
function getAgentPositionNearLandmark(
  landmarkId: string, 
  offsetTileX = 0, 
  offsetTileY = 2
): { tileX: number; tileY: number } {
  const landmark = KINGDOM_LANDMARKS.find(l => l.id === landmarkId);
  if (!landmark) {
    console.warn(`Landmark ${landmarkId} not found, using default position`);
    return { tileX: 50, tileY: 35 };
  }
  
  // Position agent near the entrance of the landmark
  const entrance = landmark.entrances?.[0];
  if (entrance) {
    return {
      tileX: landmark.tileX + entrance.tileX + offsetTileX,
      tileY: landmark.tileY + entrance.tileY + offsetTileY,
    };
  }
  
  // Fallback: position below the landmark center
  return {
    tileX: landmark.tileX + Math.floor(landmark.tileWidth / 2) + offsetTileX,
    tileY: landmark.tileY + landmark.tileHeight + offsetTileY,
  };
}

/**
 * Initial visible agents for the Capital District
 * These are the first three agents to appear in the world.
 */
export const INITIAL_WORLD_AGENTS: WorldAgentEntity[] = [
  // -------- PLANNER SAGE --------
  {
    id: 'agent-planner-sage',
    name: 'Planner Sage',
    title: 'Lord Strategist of the Strategium',
    role: 'sage',
    visualClass: 'mage',
    domain: 'planner',
    landmarkId: 'planner-castle',
    ...getAgentPositionNearLandmark('planner-castle', 0, 1),
    tileOffsetX: 0.5,
    tileOffsetY: 0.5,
    status: 'active',
    activity: 'routing',
    activityLabel: 'Orchestrating kingdom operations',
    direction: 'south',
    primaryColor: 0x7c3aed,
    accentColor: 0xa78bfa,
    description: 'Master strategist who orchestrates all kingdom operations and routes tasks to appropriate domains.',
    currentState: 'Analyzing incoming requests',
  },
  
  // -------- BUILDER KNIGHT --------
  {
    id: 'agent-builder-knight',
    name: 'Builder Knight',
    title: 'Master Builder of the Great Forge',
    role: 'knight',
    visualClass: 'warrior',
    domain: 'builder',
    landmarkId: 'builder-forge',
    ...getAgentPositionNearLandmark('builder-forge', 0, 1),
    tileOffsetX: 0.5,
    tileOffsetY: 0.5,
    status: 'active',
    activity: 'building',
    activityLabel: 'Constructing solutions',
    direction: 'south',
    primaryColor: 0xf59e0b,
    accentColor: 0xfbbf24,
    description: 'Skilled craftsman who constructs solutions from requirements using tools and deep knowledge.',
    currentState: 'Forging new components',
  },
  
  // -------- WORKBENCH ENGINEER --------
  {
    id: 'agent-workbench-engineer',
    name: 'Workbench Engineer',
    title: 'Chief Tester of the Proving Grounds',
    role: 'engineer',
    visualClass: 'artisan',
    domain: 'workbench',
    landmarkId: 'workbench-grounds',
    ...getAgentPositionNearLandmark('workbench-grounds', 0, 1),
    tileOffsetX: 0.5,
    tileOffsetY: 0.5,
    status: 'idle',
    activity: 'idle',
    activityLabel: 'Awaiting validation tasks',
    direction: 'south',
    primaryColor: 0xef4444,
    accentColor: 0xf87171,
    description: 'Quality guardian who validates creations through rigorous testing and debugging.',
    currentState: 'Ready for testing',
  },
];

// ============================================================
// STATE ACCESSORS
// ============================================================

/**
 * Get all world agents (currently returns initial agents)
 * Future: Will be populated from world state adapter
 */
export function getWorldAgentEntities(): WorldAgentEntity[] {
  return INITIAL_WORLD_AGENTS;
}

/**
 * Get agent by ID
 */
export function getWorldAgentById(id: string): WorldAgentEntity | undefined {
  return INITIAL_WORLD_AGENTS.find(a => a.id === id);
}

/**
 * Get agents for a specific landmark
 */
export function getAgentsForLandmark(landmarkId: string): WorldAgentEntity[] {
  return INITIAL_WORLD_AGENTS.filter(a => a.landmarkId === landmarkId);
}

/**
 * Get agent pixel position in world space
 */
export function getAgentWorldPosition(agent: WorldAgentEntity): { x: number; y: number } {
  return tileToWorld(
    agent.tileX, 
    agent.tileY, 
    agent.tileOffsetX ?? 0.5, 
    agent.tileOffsetY ?? 0.5
  );
}
