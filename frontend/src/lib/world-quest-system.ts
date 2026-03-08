/**
 * World Quest System
 * 
 * Core types and data for moving quest entities in the Agent Kingdom.
 * Quests represent tasks flowing through the agent pipeline, visualized
 * as animated markers traveling along road paths between buildings.
 * 
 * Part of Phase 4.5 (Quest Movement Layer).
 * 
 * ARCHITECTURE NOTE:
 * Quest entities are VIEW MODELS for workflow visualization.
 * They derive position from state-driven route + progress values,
 * not hard-coded scene animation.
 * 
 * VISUAL DIRECTION:
 * Each quest appears as a glowing scroll - a floating stylized
 * parchment with a magical glow trail, conveying work in transit.
 */

import { KINGDOM_LANDMARKS, KINGDOM_CONFIG } from './kingdom-world-data';
import { AgentDomainType, TaskPriority, TaskState } from './world-entity-types';

// ============================================================
// LANDMARK ANCHOR TYPES
// ============================================================

/**
 * Landmarks that can serve as quest route endpoints
 */
export type QuestLandmarkId = 
  | 'architect-keep'    // Intake point (mock external)
  | 'planner-castle'    // Planning/routing
  | 'builder-forge'     // Building/execution
  | 'workbench-grounds' // Testing/validation
  | 'library-archives'  // Knowledge lookup
  | 'watchtower'        // Monitoring
  | 'marketplace';      // Exchange/integration

/**
 * Get pixel coordinates for a landmark's entrance point
 * Used for route start/end positions
 */
export function getLandmarkEntrancePosition(landmarkId: string): { x: number; y: number } | null {
  const landmark = KINGDOM_LANDMARKS.find(l => l.id === landmarkId);
  if (!landmark) return null;
  
  const tileSize = KINGDOM_CONFIG.tileSize;
  
  // Use entrance if defined, otherwise center bottom
  if (landmark.entrances && landmark.entrances.length > 0) {
    const entrance = landmark.entrances[0];
    return {
      x: (landmark.tileX + entrance.tileX) * tileSize,
      y: (landmark.tileY + entrance.tileY) * tileSize,
    };
  }
  
  // Default: center bottom of building
  return {
    x: (landmark.tileX + landmark.tileWidth / 2) * tileSize,
    y: (landmark.tileY + landmark.tileHeight) * tileSize,
  };
}

// ============================================================
// ROAD ROUTE TYPES
// ============================================================

/**
 * A point on a road path
 */
export interface RouteWaypoint {
  x: number;  // Pixel x
  y: number;  // Pixel y
}

/**
 * A defined route between two landmarks
 */
export interface RoadRoute {
  id: string;
  name: string;
  fromLandmarkId: string;
  toLandmarkId: string;
  waypoints: RouteWaypoint[];
  totalDistance: number;  // Cached total length in pixels
  roadType: 'main-pipeline' | 'knowledge-road' | 'review-road' | 'emergency-lane';
}

/**
 * Pre-defined road routes connecting key landmarks
 * These form the pipeline paths for quest movement
 */
export const KINGDOM_ROUTES: RoadRoute[] = [];

// ============================================================
// ROUTE UTILITIES
// ============================================================

/**
 * Calculate total distance of a route
 */
function calculateRouteDistance(waypoints: RouteWaypoint[]): number {
  let total = 0;
  for (let i = 1; i < waypoints.length; i++) {
    const dx = waypoints[i].x - waypoints[i - 1].x;
    const dy = waypoints[i].y - waypoints[i - 1].y;
    total += Math.sqrt(dx * dx + dy * dy);
  }
  return total;
}

/**
 * Create a route from one landmark to another with optional intermediate waypoints
 * For now, generates a simple curved path
 */
export function createRoute(
  id: string,
  name: string,
  fromLandmarkId: string,
  toLandmarkId: string,
  roadType: RoadRoute['roadType'] = 'main-pipeline',
  intermediateWaypoints: RouteWaypoint[] = []
): RoadRoute | null {
  const fromPos = getLandmarkEntrancePosition(fromLandmarkId);
  const toPos = getLandmarkEntrancePosition(toLandmarkId);
  
  if (!fromPos || !toPos) return null;
  
  // Build waypoints array
  const waypoints: RouteWaypoint[] = [fromPos];
  
  if (intermediateWaypoints.length > 0) {
    waypoints.push(...intermediateWaypoints);
  } else {
    // Generate a gentle curve midpoint for visual interest
    const midX = (fromPos.x + toPos.x) / 2;
    const midY = (fromPos.y + toPos.y) / 2;
    const perpX = -(toPos.y - fromPos.y) * 0.15; // Perpendicular offset
    const perpY = (toPos.x - fromPos.x) * 0.15;
    
    waypoints.push({
      x: midX + perpX,
      y: midY + perpY,
    });
  }
  
  waypoints.push(toPos);
  
  return {
    id,
    name,
    fromLandmarkId,
    toLandmarkId,
    waypoints,
    totalDistance: calculateRouteDistance(waypoints),
    roadType,
  };
}

/**
 * Initialize all kingdom routes
 * Called once at startup
 */
export function initializeKingdomRoutes(): void {
  KINGDOM_ROUTES.length = 0;
  
  const tileSize = KINGDOM_CONFIG.tileSize;
  
  // Main pipeline routes (Planner → Builder → Workbench)
  const route1 = createRoute(
    'planner-to-builder',
    'Planner Tower → Builder Forge',
    'planner-castle',
    'builder-forge',
    'main-pipeline',
    [
      // Route goes down from planner, curves right to builder
      { x: 51 * tileSize, y: 42 * tileSize },
      { x: 60 * tileSize, y: 42 * tileSize },
    ]
  );
  if (route1) KINGDOM_ROUTES.push(route1);
  
  const route2 = createRoute(
    'builder-to-workbench',
    'Builder Forge → Workbench Hall',
    'builder-forge',
    'workbench-grounds',
    'main-pipeline',
    [
      // Builder exit goes down and left to workbench
      { x: 70 * tileSize, y: 42 * tileSize },
      { x: 50 * tileSize, y: 44 * tileSize },
      { x: 30 * tileSize, y: 42 * tileSize },
    ]
  );
  if (route2) KINGDOM_ROUTES.push(route2);
  
  const route3 = createRoute(
    'workbench-to-planner',
    'Workbench Hall → Planner Tower',
    'workbench-grounds',
    'planner-castle',
    'review-road',
    [
      // Review loop back to planner
      { x: 22 * tileSize, y: 44 * tileSize },
      { x: 35 * tileSize, y: 38 * tileSize },
    ]
  );
  if (route3) KINGDOM_ROUTES.push(route3);
  
  // Additional routes
  const route4 = createRoute(
    'planner-to-library',
    'Planner Tower → Grand Archives',
    'planner-castle',
    'library-archives',
    'knowledge-road'
  );
  if (route4) KINGDOM_ROUTES.push(route4);
  
  const route5 = createRoute(
    'builder-to-marketplace',
    'Builder Forge → The Exchange',
    'builder-forge',
    'marketplace',
    'main-pipeline'
  );
  if (route5) KINGDOM_ROUTES.push(route5);
  
  console.log('[QuestSystem] Initialized', KINGDOM_ROUTES.length, 'routes');
}

/**
 * Get a route by ID
 */
export function getRouteById(routeId: string): RoadRoute | undefined {
  return KINGDOM_ROUTES.find(r => r.id === routeId);
}

/**
 * Get routes from a landmark
 */
export function getRoutesFromLandmark(landmarkId: string): RoadRoute[] {
  return KINGDOM_ROUTES.filter(r => r.fromLandmarkId === landmarkId);
}

/**
 * Get routes to a landmark
 */
export function getRoutesToLandmark(landmarkId: string): RoadRoute[] {
  return KINGDOM_ROUTES.filter(r => r.toLandmarkId === landmarkId);
}

// ============================================================
// QUEST ENTITY TYPES
// ============================================================

/**
 * Quest status in the pipeline
 */
export type QuestStatus = 
  | 'pending'     // Just created, hasn't started moving
  | 'in-transit'  // Currently moving along route
  | 'processing'  // Arrived at destination, being worked on
  | 'completed'   // Successfully finished
  | 'failed'      // Failed during transit or processing
  | 'paused';     // Temporarily stopped

/**
 * Visual style for quest marker
 */
export type QuestVisualStyle = 'scroll' | 'sigil' | 'package' | 'emblem';

/**
 * A quest entity in the world - a task moving through the pipeline
 */
export interface WorldQuest {
  /** Unique identifier */
  id: string;
  
  /** Display title */
  title: string;
  
  /** Optional short description */
  description?: string;
  
  /** Current route the quest is on */
  routeId: string;
  
  /** Progress along route (0-1) */
  routeProgress: number;
  
  /** Current status */
  status: QuestStatus;
  
  /** Priority level */
  priority: TaskPriority;
  
  /** Source landmark ID (originating building) */
  sourceLandmarkId: string;
  
  /** Destination landmark ID (target building) */
  destinationLandmarkId: string;
  
  /** Current segment index in route waypoints */
  currentSegmentIndex: number;
  
  /** Movement speed (pixels per second) */
  speed: number;
  
  /** Visual style */
  visualStyle: QuestVisualStyle;
  
  /** Primary color (hex) */
  color: number;
  
  /** Glow color (hex) */
  glowColor: number;
  
  /** Started at timestamp */
  startedAt: number;
  
  /** Completed at timestamp (if completed) */
  completedAt?: number;
  
  /** Mock task ID for future backend integration */
  taskId?: string;
}

// ============================================================
// QUEST VISUAL CONFIG
// ============================================================

/**
 * Visual configuration for quest rendering
 */
export interface QuestVisualConfig {
  /** Base scroll width in pixels */
  scrollWidth: number;
  
  /** Base scroll height in pixels */
  scrollHeight: number;
  
  /** Glow radius offset */
  glowRadius: number;
  
  /** Glow alpha (0-1) */
  glowAlpha: number;
  
  /** Trail length in pixels */
  trailLength: number;
  
  /** Trail fade distance */
  trailFadeDistance: number;
  
  /** Pulse speed (cycles per second) */
  pulseSpeed: number;
  
  /** Hover scale multiplier */
  hoverScale: number;
  
  /** Selection ring width */
  selectionRingWidth: number;
  
  /** Bob amplitude (pixels) */
  bobAmplitude: number;
  
  /** Bob speed (cycles per second) */
  bobSpeed: number;
}

export const DEFAULT_QUEST_VISUAL_CONFIG: QuestVisualConfig = {
  scrollWidth: 24,
  scrollHeight: 18,
  glowRadius: 8,
  glowAlpha: 0.4,
  trailLength: 30,
  trailFadeDistance: 20,
  pulseSpeed: 1.2,
  hoverScale: 1.15,
  selectionRingWidth: 2,
  bobAmplitude: 3,
  bobSpeed: 0.8,
};

// ============================================================
// PRIORITY/STATUS COLORS
// ============================================================

export const QUEST_PRIORITY_COLORS: Record<TaskPriority, number> = {
  low: 0x6b7280,      // Gray
  normal: 0x3b82f6,   // Blue
  high: 0xf59e0b,     // Amber
  critical: 0xef4444, // Red
};

export const QUEST_STATUS_COLORS: Record<QuestStatus, number> = {
  pending: 0x9ca3af,    // Gray-400
  'in-transit': 0x3b82f6, // Blue-500
  processing: 0xf59e0b, // Amber-500
  completed: 0x22c55e,  // Green-500
  failed: 0xef4444,     // Red-500
  paused: 0x8b5cf6,     // Purple-500
};

// ============================================================
// INITIAL MOCK QUESTS
// ============================================================

/**
 * Initial mock quests for demonstration
 * Three quests at different stages on different routes
 */
export const INITIAL_WORLD_QUESTS: WorldQuest[] = [
  {
    id: 'quest-plan-frontend',
    title: 'Plan frontend shell',
    description: 'Design the frontend application structure',
    routeId: 'planner-to-builder',
    routeProgress: 0.3,
    status: 'in-transit',
    priority: 'normal',
    sourceLandmarkId: 'planner-castle',
    destinationLandmarkId: 'builder-forge',
    currentSegmentIndex: 0,
    speed: 40, // pixels per second
    visualStyle: 'scroll',
    color: 0x7c3aed,    // Purple (planner)
    glowColor: 0xa78bfa,
    startedAt: Date.now() - 5000,
  },
  {
    id: 'quest-build-kingdom-route',
    title: 'Build kingdom route',
    description: 'Implement the kingdom-world page route',
    routeId: 'builder-to-workbench',
    routeProgress: 0.6,
    status: 'in-transit',
    priority: 'high',
    sourceLandmarkId: 'builder-forge',
    destinationLandmarkId: 'workbench-grounds',
    currentSegmentIndex: 1,
    speed: 35,
    visualStyle: 'scroll',
    color: 0xf59e0b,    // Amber (builder)
    glowColor: 0xfbbf24,
    startedAt: Date.now() - 8000,
  },
  {
    id: 'quest-inspect-integration',
    title: 'Inspect integration state',
    description: 'Validate integration between frontend and backend',
    routeId: 'workbench-to-planner',
    routeProgress: 0.1,
    status: 'in-transit',
    priority: 'normal',
    sourceLandmarkId: 'workbench-grounds',
    destinationLandmarkId: 'planner-castle',
    currentSegmentIndex: 0,
    speed: 30,
    visualStyle: 'scroll',
    color: 0xef4444,    // Red (workbench)
    glowColor: 0xf87171,
    startedAt: Date.now() - 3000,
  },
];

// In-memory quest state (will be replaced with proper state management)
let activeQuests: WorldQuest[] = [...INITIAL_WORLD_QUESTS];

/**
 * Get all active world quests
 */
export function getWorldQuests(): WorldQuest[] {
  return [...activeQuests];
}

/**
 * Get a quest by ID
 */
export function getWorldQuestById(id: string): WorldQuest | undefined {
  return activeQuests.find(q => q.id === id);
}

/**
 * Get quests currently on a specific route
 */
export function getQuestsOnRoute(routeId: string): WorldQuest[] {
  return activeQuests.filter(q => q.routeId === routeId && q.status === 'in-transit');
}

/**
 * Get quests at a specific landmark
 */
export function getQuestsAtLandmark(landmarkId: string): WorldQuest[] {
  return activeQuests.filter(
    q => (q.status === 'processing' && q.destinationLandmarkId === landmarkId) ||
         (q.status === 'pending' && q.sourceLandmarkId === landmarkId)
  );
}

// ============================================================
// ROUTE PROGRESS UTILITIES
// ============================================================

/**
 * Calculate world position from route progress
 */
export function getQuestWorldPosition(quest: WorldQuest): { x: number; y: number } | null {
  const route = getRouteById(quest.routeId);
  if (!route || route.waypoints.length < 2) return null;
  
  const { waypoints, totalDistance } = route;
  const targetDistance = quest.routeProgress * totalDistance;
  
  let accumulatedDistance = 0;
  
  for (let i = 1; i < waypoints.length; i++) {
    const from = waypoints[i - 1];
    const to = waypoints[i];
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const segmentLength = Math.sqrt(dx * dx + dy * dy);
    
    if (accumulatedDistance + segmentLength >= targetDistance) {
      // Position is on this segment
      const segmentProgress = (targetDistance - accumulatedDistance) / segmentLength;
      return {
        x: from.x + dx * segmentProgress,
        y: from.y + dy * segmentProgress,
      };
    }
    
    accumulatedDistance += segmentLength;
  }
  
  // End of route
  return waypoints[waypoints.length - 1];
}

/**
 * Get the direction vector for a quest (for trail rendering)
 */
export function getQuestDirection(quest: WorldQuest): { dx: number; dy: number } | null {
  const route = getRouteById(quest.routeId);
  if (!route || route.waypoints.length < 2) return null;
  
  const { waypoints, totalDistance } = route;
  const targetDistance = quest.routeProgress * totalDistance;
  
  let accumulatedDistance = 0;
  
  for (let i = 1; i < waypoints.length; i++) {
    const from = waypoints[i - 1];
    const to = waypoints[i];
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const segmentLength = Math.sqrt(dx * dx + dy * dy);
    
    if (accumulatedDistance + segmentLength >= targetDistance || i === waypoints.length - 1) {
      // Normalize direction
      const len = Math.sqrt(dx * dx + dy * dy);
      return len > 0 ? { dx: dx / len, dy: dy / len } : { dx: 1, dy: 0 };
    }
    
    accumulatedDistance += segmentLength;
  }
  
  return { dx: 1, dy: 0 };
}

/**
 * Update quest progress based on elapsed time
 * Returns true if quest reached destination
 */
export function updateQuestProgress(quest: WorldQuest, deltaSeconds: number): boolean {
  if (quest.status !== 'in-transit') return false;
  
  const route = getRouteById(quest.routeId);
  if (!route || route.totalDistance === 0) return false;
  
  // Calculate progress increment
  const distanceTraveled = quest.speed * deltaSeconds;
  const progressIncrement = distanceTraveled / route.totalDistance;
  
  quest.routeProgress = Math.min(1, quest.routeProgress + progressIncrement);
  
  // Update segment index
  const { waypoints, totalDistance } = route;
  let accumulatedDistance = 0;
  const targetDistance = quest.routeProgress * totalDistance;
  
  for (let i = 1; i < waypoints.length; i++) {
    const from = waypoints[i - 1];
    const to = waypoints[i];
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const segmentLength = Math.sqrt(dx * dx + dy * dy);
    
    if (accumulatedDistance + segmentLength >= targetDistance) {
      quest.currentSegmentIndex = i - 1;
      break;
    }
    
    accumulatedDistance += segmentLength;
  }
  
  // Check if reached destination
  if (quest.routeProgress >= 1) {
    quest.status = 'processing';
    quest.completedAt = Date.now();
    return true;
  }
  
  return false;
}

/**
 * Reset quest to beginning of route (for demo looping)
 */
export function resetQuest(quest: WorldQuest): void {
  quest.routeProgress = 0;
  quest.currentSegmentIndex = 0;
  quest.status = 'in-transit';
  quest.startedAt = Date.now();
  quest.completedAt = undefined;
}

/**
 * Update all quests (call each frame)
 * Handles movement and looping for demo purposes
 * Returns the current quests array for rendering
 */
export function updateAllQuests(deltaSeconds: number): WorldQuest[] {
  for (const quest of activeQuests) {
    if (quest.status === 'in-transit') {
      const reached = updateQuestProgress(quest, deltaSeconds);
      if (reached) {
        // For demo: reset after a short delay (simulate processing)
        setTimeout(() => {
          resetQuest(quest);
        }, 3000);
      }
    }
  }
  return activeQuests;
}

// ============================================================
// ROAD VISUAL HELPERS
// ============================================================

/**
 * Get the visual properties for a road type
 */
export function getRoadTypeStyle(roadType: RoadRoute['roadType']): {
  color: number;
  width: number;
  dashPattern: number[] | null;
  glowIntensity: number;
} {
  switch (roadType) {
    case 'main-pipeline':
      return {
        color: 0x4a5568,  // Gray-600
        width: 8,
        dashPattern: null,
        glowIntensity: 0.3,
      };
    case 'knowledge-road':
      return {
        color: 0x3b82f6,  // Blue
        width: 4,
        dashPattern: [8, 4],
        glowIntensity: 0.2,
      };
    case 'review-road':
      return {
        color: 0x8b5cf6,  // Purple
        width: 5,
        dashPattern: [6, 3],
        glowIntensity: 0.25,
      };
    case 'emergency-lane':
      return {
        color: 0xef4444,  // Red
        width: 6,
        dashPattern: [4, 4],
        glowIntensity: 0.5,
      };
  }
}

// ============================================================
// INITIALIZATION
// ============================================================

// Initialize routes on module load
initializeKingdomRoutes();
