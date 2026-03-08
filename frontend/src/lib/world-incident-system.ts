/**
 * World Incident System
 * 
 * Localized failure/incident overlay system for the Agent Kingdom.
 * Incidents represent operational problems visualized as localized
 * overlays anchored to roads, landmarks, or quest routes.
 * 
 * Part of Phase 4.7 (Incident/Failure Layer).
 * 
 * DESIGN PRINCIPLES:
 * - Incidents are LOCALIZED - anchored to specific world locations
 * - State-driven - visual derives from incident state model
 * - Readable - never obscures critical navigation
 * - Immersive - feels like a living operational map
 * - Extensible - ready for backend incident data
 * 
 * INCIDENT TYPE MEANINGS:
 * - BLOCKED_ROUTE = A pipeline path is obstructed
 * - RUNTIME_FAULT = An agent/service has a runtime error
 * - DEGRADED_BUILDING = A domain/landmark is unhealthy
 * - CORRUPTION_ZONE = Data integrity issue in an area
 * - STALLED_QUEST = A task has stopped progressing
 */

import { KINGDOM_LANDMARKS, KINGDOM_CONFIG } from './kingdom-world-data';
import { KINGDOM_ROUTES, RoadRoute, getLandmarkEntrancePosition } from './world-quest-system';

// ============================================================
// INCIDENT TYPE DEFINITIONS
// ============================================================

/**
 * Core incident types
 */
export type IncidentType =
  | 'BLOCKED_ROUTE'     // Road/pipeline obstruction
  | 'RUNTIME_FAULT'     // Agent runtime error
  | 'DEGRADED_BUILDING' // Unhealthy domain/landmark
  | 'CORRUPTION_ZONE'   // Data integrity issue
  | 'STALLED_QUEST';    // Task not progressing

/**
 * Incident severity levels
 */
export type IncidentSeverity = 'low' | 'medium' | 'high' | 'critical';

/**
 * Incident status
 */
export type IncidentStatus = 
  | 'active'      // Currently affecting the system
  | 'investigating' // Being looked into
  | 'mitigating'  // Fix in progress
  | 'resolved'    // Fixed, pending removal
  | 'ignored';    // Acknowledged but not fixing

/**
 * Anchor type for incident positioning
 */
export type IncidentAnchorType = 
  | 'landmark'    // Anchored to a building
  | 'route'       // Anchored to a road segment
  | 'point'       // Anchored to arbitrary coordinates
  | 'quest';      // Anchored to a quest marker

/**
 * Location anchor for an incident
 */
export interface IncidentAnchor {
  type: IncidentAnchorType;
  
  // For landmark anchors
  landmarkId?: string;
  
  // For route anchors
  routeId?: string;
  routeProgress?: number; // 0-1 along the route
  
  // For quest anchors
  questId?: string;
  
  // For point anchors (or computed position)
  x?: number;
  y?: number;
  
  // Offset from anchor center
  offsetX?: number;
  offsetY?: number;
}

/**
 * Core incident definition
 */
export interface WorldIncident {
  /** Unique incident identifier */
  id: string;
  
  /** Type of incident */
  type: IncidentType;
  
  /** Severity level */
  severity: IncidentSeverity;
  
  /** Where the incident is located */
  anchor: IncidentAnchor;
  
  /** Human-readable title */
  title: string;
  
  /** Detailed description */
  description: string;
  
  /** Current status */
  status: IncidentStatus;
  
  /** When the incident started */
  startedAt: number;
  
  /** When status last changed */
  lastUpdatedAt: number;
  
  /** Optional: affected quest ID */
  affectedQuestId?: string;
  
  /** Optional: affected agent/domain ID */
  affectedAgentId?: string;
  
  /** Optional: affected route ID */
  affectedRouteId?: string;
  
  /** Optional: impact radius in pixels */
  impactRadius?: number;
  
  /** Optional: custom metadata */
  metadata?: Record<string, unknown>;
}

// ============================================================
// INCIDENT VISUAL CONFIGURATION
// ============================================================

/**
 * Visual config for each incident type
 */
export interface IncidentVisualConfig {
  /** Primary color for the incident */
  primaryColor: number;
  
  /** Secondary/glow color */
  glowColor: number;
  
  /** Icon to display */
  icon: string;
  
  /** Base alpha for overlay */
  baseAlpha: number;
  
  /** Glow intensity */
  glowIntensity: number;
  
  /** Pulse rate (Hz) */
  pulseRate: number;
  
  /** Whether to show danger ring */
  showDangerRing: boolean;
  
  /** Danger ring radius multiplier */
  dangerRingRadius: number;
  
  /** Particle type (for corruption, etc.) */
  particleType: 'none' | 'sparks' | 'corruption' | 'smoke';
  
  /** Particle count */
  particleCount: number;
}

/**
 * Visual configs per severity level
 */
export const SEVERITY_VISUAL_MODIFIERS: Record<IncidentSeverity, {
  glowMultiplier: number;
  pulseMultiplier: number;
  sizeMultiplier: number;
}> = {
  low: {
    glowMultiplier: 0.5,
    pulseMultiplier: 0.5,
    sizeMultiplier: 0.8,
  },
  medium: {
    glowMultiplier: 0.8,
    pulseMultiplier: 0.8,
    sizeMultiplier: 1.0,
  },
  high: {
    glowMultiplier: 1.2,
    pulseMultiplier: 1.2,
    sizeMultiplier: 1.2,
  },
  critical: {
    glowMultiplier: 1.5,
    pulseMultiplier: 1.5,
    sizeMultiplier: 1.4,
  },
};

/**
 * Visual configs per incident type
 */
export const INCIDENT_VISUAL_CONFIGS: Record<IncidentType, IncidentVisualConfig> = {
  BLOCKED_ROUTE: {
    primaryColor: 0xef4444,    // Red
    glowColor: 0xff6b6b,
    icon: 'road-barrier',
    baseAlpha: 0.8,
    glowIntensity: 0.7,
    pulseRate: 1.2,
    showDangerRing: false,
    dangerRingRadius: 1.5,
    particleType: 'none',
    particleCount: 0,
  },
  RUNTIME_FAULT: {
    primaryColor: 0xf97316,    // Orange
    glowColor: 0xfb923c,
    icon: 'zap-off',
    baseAlpha: 0.85,
    glowIntensity: 0.8,
    pulseRate: 2.0,
    showDangerRing: true,
    dangerRingRadius: 1.3,
    particleType: 'sparks',
    particleCount: 8,
  },
  DEGRADED_BUILDING: {
    primaryColor: 0xeab308,    // Yellow
    glowColor: 0xfde047,
    icon: 'building-2',
    baseAlpha: 0.75,
    glowIntensity: 0.6,
    pulseRate: 0.8,
    showDangerRing: true,
    dangerRingRadius: 2.0,
    particleType: 'smoke',
    particleCount: 4,
  },
  CORRUPTION_ZONE: {
    primaryColor: 0x8b5cf6,    // Purple
    glowColor: 0xa78bfa,
    icon: 'shield-alert',
    baseAlpha: 0.7,
    glowIntensity: 0.9,
    pulseRate: 0.5,
    showDangerRing: true,
    dangerRingRadius: 2.5,
    particleType: 'corruption',
    particleCount: 12,
  },
  STALLED_QUEST: {
    primaryColor: 0x64748b,    // Slate gray
    glowColor: 0x94a3b8,
    icon: 'pause-circle',
    baseAlpha: 0.8,
    glowIntensity: 0.5,
    pulseRate: 0.3,
    showDangerRing: false,
    dangerRingRadius: 1.0,
    particleType: 'none',
    particleCount: 0,
  },
};

/**
 * Get visual config for an incident with severity modifiers applied
 */
export function getIncidentVisualConfig(
  incident: WorldIncident
): IncidentVisualConfig {
  const baseConfig = INCIDENT_VISUAL_CONFIGS[incident.type];
  const severityMod = SEVERITY_VISUAL_MODIFIERS[incident.severity];
  
  return {
    ...baseConfig,
    glowIntensity: baseConfig.glowIntensity * severityMod.glowMultiplier,
    pulseRate: baseConfig.pulseRate * severityMod.pulseMultiplier,
    dangerRingRadius: baseConfig.dangerRingRadius * severityMod.sizeMultiplier,
    particleCount: Math.ceil(baseConfig.particleCount * severityMod.sizeMultiplier),
  };
}

// ============================================================
// INCIDENT STATE TYPE DEFINITIONS
// ============================================================

export interface IncidentTypeDefinition {
  type: IncidentType;
  label: string;
  description: string;
  icon: string;
  color: number;
  meaning: string;
}

export const INCIDENT_TYPE_DEFINITIONS: Record<IncidentType, IncidentTypeDefinition> = {
  BLOCKED_ROUTE: {
    type: 'BLOCKED_ROUTE',
    label: 'Blocked Route',
    description: 'Pipeline path obstruction',
    icon: '🚧',
    color: 0xef4444,
    meaning: 'A road or pipeline is blocked, preventing task flow between domains.',
  },
  RUNTIME_FAULT: {
    type: 'RUNTIME_FAULT',
    label: 'Runtime Fault',
    description: 'Agent runtime error',
    icon: '⚡',
    color: 0xf97316,
    meaning: 'An agent has encountered a runtime error and may be unable to process tasks.',
  },
  DEGRADED_BUILDING: {
    type: 'DEGRADED_BUILDING',
    label: 'Degraded Building',
    description: 'Unhealthy domain',
    icon: '🏚️',
    color: 0xeab308,
    meaning: 'A domain building is operating in a degraded state with reduced capacity.',
  },
  CORRUPTION_ZONE: {
    type: 'CORRUPTION_ZONE',
    label: 'Corruption Zone',
    description: 'Data integrity issue',
    icon: '☠️',
    color: 0x8b5cf6,
    meaning: 'Data corruption detected in this area. Operations may produce incorrect results.',
  },
  STALLED_QUEST: {
    type: 'STALLED_QUEST',
    label: 'Stalled Quest',
    description: 'Task not progressing',
    icon: '⏸️',
    color: 0x64748b,
    meaning: 'A task has stopped progressing and may require intervention.',
  },
};

export const SEVERITY_DEFINITIONS: Record<IncidentSeverity, {
  label: string;
  color: number;
  description: string;
}> = {
  low: {
    label: 'Low',
    color: 0x22c55e,
    description: 'Minor impact, no immediate action required.',
  },
  medium: {
    label: 'Medium',
    color: 0xeab308,
    description: 'Moderate impact, attention recommended.',
  },
  high: {
    label: 'High',
    color: 0xf97316,
    description: 'Significant impact, prompt action needed.',
  },
  critical: {
    label: 'Critical',
    color: 0xef4444,
    description: 'Severe impact, immediate action required.',
  },
};

export const STATUS_DEFINITIONS: Record<IncidentStatus, {
  label: string;
  color: number;
}> = {
  active: {
    label: 'Active',
    color: 0xef4444,
  },
  investigating: {
    label: 'Investigating',
    color: 0xf97316,
  },
  mitigating: {
    label: 'Mitigating',
    color: 0x3b82f6,
  },
  resolved: {
    label: 'Resolved',
    color: 0x22c55e,
  },
  ignored: {
    label: 'Ignored',
    color: 0x64748b,
  },
};

// ============================================================
// INCIDENT POSITION UTILITIES
// ============================================================

/**
 * Compute world position for an incident anchor
 */
export function getIncidentWorldPosition(incident: WorldIncident): { x: number; y: number } {
  const anchor = incident.anchor;
  const tileSize = KINGDOM_CONFIG.tileSize;
  
  let baseX = 0;
  let baseY = 0;
  
  switch (anchor.type) {
    case 'landmark': {
      if (anchor.landmarkId) {
        const landmark = KINGDOM_LANDMARKS.find(l => l.id === anchor.landmarkId);
        if (landmark) {
          // Center of landmark
          baseX = (landmark.tileX + landmark.tileWidth / 2) * tileSize;
          baseY = (landmark.tileY + landmark.tileHeight / 2) * tileSize;
        }
      }
      break;
    }
    
    case 'route': {
      if (anchor.routeId && anchor.routeProgress !== undefined) {
        const route = KINGDOM_ROUTES.find(r => r.id === anchor.routeId);
        if (route && route.waypoints.length >= 2) {
          const pos = getPositionAlongRoute(route, anchor.routeProgress);
          baseX = pos.x;
          baseY = pos.y;
        }
      }
      break;
    }
    
    case 'quest': {
      // For quest anchors, use the point coordinates as fallback
      // In real usage, this would look up the quest's current position
      baseX = anchor.x ?? 0;
      baseY = anchor.y ?? 0;
      break;
    }
    
    case 'point':
    default: {
      baseX = anchor.x ?? 0;
      baseY = anchor.y ?? 0;
      break;
    }
  }
  
  // Apply offset
  const offsetX = anchor.offsetX ?? 0;
  const offsetY = anchor.offsetY ?? 0;
  
  return {
    x: baseX + offsetX,
    y: baseY + offsetY,
  };
}

/**
 * Get position along a route at a given progress (0-1)
 */
function getPositionAlongRoute(
  route: RoadRoute,
  progress: number
): { x: number; y: number } {
  const waypoints = route.waypoints;
  if (waypoints.length === 0) return { x: 0, y: 0 };
  if (waypoints.length === 1) return waypoints[0];
  
  const targetDist = progress * route.totalDistance;
  let accumDist = 0;
  
  for (let i = 1; i < waypoints.length; i++) {
    const from = waypoints[i - 1];
    const to = waypoints[i];
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const segmentDist = Math.sqrt(dx * dx + dy * dy);
    
    if (accumDist + segmentDist >= targetDist) {
      // Interpolate within this segment
      const t = (targetDist - accumDist) / segmentDist;
      return {
        x: from.x + dx * t,
        y: from.y + dy * t,
      };
    }
    
    accumDist += segmentDist;
  }
  
  // Return last point if we've passed the end
  return waypoints[waypoints.length - 1];
}

// ============================================================
// MODULE STATE
// ============================================================

/**
 * Module-level incident state
 */
let worldIncidents: WorldIncident[] = [];
let incidentChangeCallbacks: Set<() => void> = new Set();

/**
 * Get all current incidents
 */
export function getWorldIncidents(): WorldIncident[] {
  return worldIncidents;
}

/**
 * Get incident by ID
 */
export function getIncidentById(id: string): WorldIncident | null {
  return worldIncidents.find(i => i.id === id) ?? null;
}

/**
 * Get incidents by type
 */
export function getIncidentsByType(type: IncidentType): WorldIncident[] {
  return worldIncidents.filter(i => i.type === type);
}

/**
 * Get incidents by severity
 */
export function getIncidentsBySeverity(severity: IncidentSeverity): WorldIncident[] {
  return worldIncidents.filter(i => i.severity === severity);
}

/**
 * Get active incidents (not resolved or ignored)
 */
export function getActiveIncidents(): WorldIncident[] {
  return worldIncidents.filter(i => 
    i.status === 'active' || 
    i.status === 'investigating' || 
    i.status === 'mitigating'
  );
}

/**
 * Get incidents affecting a specific landmark
 */
export function getIncidentsForLandmark(landmarkId: string): WorldIncident[] {
  return worldIncidents.filter(i => 
    i.anchor.type === 'landmark' && i.anchor.landmarkId === landmarkId
  );
}

/**
 * Get incidents affecting a specific route
 */
export function getIncidentsForRoute(routeId: string): WorldIncident[] {
  return worldIncidents.filter(i => 
    i.anchor.type === 'route' && i.anchor.routeId === routeId
  );
}

/**
 * Add a new incident
 */
export function addIncident(incident: WorldIncident): void {
  worldIncidents.push(incident);
  notifyIncidentChange();
}

/**
 * Update an incident
 */
export function updateIncident(id: string, updates: Partial<WorldIncident>): void {
  const index = worldIncidents.findIndex(i => i.id === id);
  if (index >= 0) {
    worldIncidents[index] = {
      ...worldIncidents[index],
      ...updates,
      lastUpdatedAt: Date.now(),
    };
    notifyIncidentChange();
  }
}

/**
 * Remove an incident
 */
export function removeIncident(id: string): void {
  worldIncidents = worldIncidents.filter(i => i.id !== id);
  notifyIncidentChange();
}

/**
 * Clear all incidents
 */
export function clearIncidents(): void {
  worldIncidents = [];
  notifyIncidentChange();
}

/**
 * Subscribe to incident changes
 */
export function subscribeToIncidentChanges(callback: () => void): () => void {
  incidentChangeCallbacks.add(callback);
  return () => incidentChangeCallbacks.delete(callback);
}

function notifyIncidentChange(): void {
  incidentChangeCallbacks.forEach((callback) => {
    callback();
  });
}

// ============================================================
// DEMO INCIDENTS
// ============================================================

let demoInterval: NodeJS.Timeout | null = null;

/**
 * Create mock demo incidents for testing
 */
export function createDemoIncidents(): void {
  const tileSize = KINGDOM_CONFIG.tileSize;
  
  clearIncidents();
  
  // Blocked route between planner and builder
  addIncident({
    id: 'demo-blocked-route-1',
    type: 'BLOCKED_ROUTE',
    severity: 'high',
    anchor: {
      type: 'route',
      routeId: 'planner-to-builder',
      routeProgress: 0.5,
    },
    title: 'Pipeline Congestion',
    description: 'Heavy traffic has caused a bottleneck on the main pipeline from Planner to Builder.',
    status: 'active',
    startedAt: Date.now() - 300000, // Started 5 min ago
    lastUpdatedAt: Date.now(),
    affectedRouteId: 'planner-to-builder',
  });
  
  // Runtime fault at builder forge
  addIncident({
    id: 'demo-runtime-fault-1',
    type: 'RUNTIME_FAULT',
    severity: 'critical',
    anchor: {
      type: 'landmark',
      landmarkId: 'builder-forge',
      offsetX: tileSize * 2,
      offsetY: -tileSize * 2,
    },
    title: 'Builder Agent Crash',
    description: 'Master Builder agent encountered an unhandled exception while processing task queue.',
    status: 'investigating',
    startedAt: Date.now() - 120000, // Started 2 min ago
    lastUpdatedAt: Date.now() - 60000,
    affectedAgentId: 'builder',
  });
  
  // Degraded building at library
  addIncident({
    id: 'demo-degraded-building-1',
    type: 'DEGRADED_BUILDING',
    severity: 'medium',
    anchor: {
      type: 'landmark',
      landmarkId: 'library-archives',
    },
    title: 'Library Performance Degraded',
    description: 'The Grand Archives is experiencing slow query response times due to index fragmentation.',
    status: 'mitigating',
    startedAt: Date.now() - 600000, // Started 10 min ago
    lastUpdatedAt: Date.now() - 180000,
  });
  
  // Corruption zone near watchtower
  addIncident({
    id: 'demo-corruption-zone-1',
    type: 'CORRUPTION_ZONE',
    severity: 'high',
    anchor: {
      type: 'point',
      x: 88 * tileSize,
      y: 26 * tileSize,
    },
    title: 'Data Corruption Detected',
    description: 'Anomalous data patterns detected near the observation zone. Integrity checks failing.',
    status: 'active',
    startedAt: Date.now() - 420000, // Started 7 min ago
    lastUpdatedAt: Date.now(),
    impactRadius: tileSize * 3,
  });
  
  // Stalled quest
  addIncident({
    id: 'demo-stalled-quest-1',
    type: 'STALLED_QUEST',
    severity: 'low',
    anchor: {
      type: 'route',
      routeId: 'builder-to-workbench',
      routeProgress: 0.3,
    },
    title: 'Task Stalled',
    description: 'Quest #42 has not progressed for 5 minutes. Awaiting dependency resolution.',
    status: 'active',
    startedAt: Date.now() - 300000,
    lastUpdatedAt: Date.now(),
    affectedQuestId: 'quest-42',
  });
  
  console.log('[IncidentSystem] Created 5 demo incidents');
}

/**
 * Start demo incident cycle (rotating incidents)
 */
export function startDemoIncidentCycle(intervalMs: number = 15000): void {
  stopDemoIncidentCycle();
  
  createDemoIncidents();
  
  let cycleIndex = 0;
  const severities: IncidentSeverity[] = ['low', 'medium', 'high', 'critical'];
  const statuses: IncidentStatus[] = ['active', 'investigating', 'mitigating', 'resolved'];
  
  demoInterval = setInterval(() => {
    cycleIndex++;
    
    // Rotate severities of first incident
    const firstIncident = worldIncidents[0];
    if (firstIncident) {
      const newSeverity = severities[cycleIndex % severities.length];
      updateIncident(firstIncident.id, { severity: newSeverity });
    }
    
    // Rotate status of second incident
    const secondIncident = worldIncidents[1];
    if (secondIncident) {
      const newStatus = statuses[cycleIndex % statuses.length];
      updateIncident(secondIncident.id, { status: newStatus });
    }
    
  }, intervalMs);
  
  console.log('[IncidentSystem] Demo cycle started');
}

/**
 * Stop demo incident cycle
 */
export function stopDemoIncidentCycle(): void {
  if (demoInterval) {
    clearInterval(demoInterval);
    demoInterval = null;
    console.log('[IncidentSystem] Demo cycle stopped');
  }
}

// ============================================================
// INCIDENT SUMMARY UTILITIES
// ============================================================

export interface IncidentSummary {
  total: number;
  byType: Record<IncidentType, number>;
  bySeverity: Record<IncidentSeverity, number>;
  byStatus: Record<IncidentStatus, number>;
  criticalCount: number;
  activeCount: number;
}

/**
 * Get summary statistics for current incidents
 */
export function getIncidentSummary(): IncidentSummary {
  const incidents = worldIncidents;
  
  const byType: Record<IncidentType, number> = {
    BLOCKED_ROUTE: 0,
    RUNTIME_FAULT: 0,
    DEGRADED_BUILDING: 0,
    CORRUPTION_ZONE: 0,
    STALLED_QUEST: 0,
  };
  
  const bySeverity: Record<IncidentSeverity, number> = {
    low: 0,
    medium: 0,
    high: 0,
    critical: 0,
  };
  
  const byStatus: Record<IncidentStatus, number> = {
    active: 0,
    investigating: 0,
    mitigating: 0,
    resolved: 0,
    ignored: 0,
  };
  
  for (const incident of incidents) {
    byType[incident.type]++;
    bySeverity[incident.severity]++;
    byStatus[incident.status]++;
  }
  
  return {
    total: incidents.length,
    byType,
    bySeverity,
    byStatus,
    criticalCount: bySeverity.critical,
    activeCount: byStatus.active + byStatus.investigating + byStatus.mitigating,
  };
}
