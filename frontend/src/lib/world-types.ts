/**
 * World Layer Type Definitions
 * 
 * Types for the PixiJS Agent Kingdom World layer.
 * Part of Phase 4 (World Visualization).
 */

/** Building/zone types in the kingdom */
export type BuildingType = 
  | 'castle' 
  | 'forge' 
  | 'library' 
  | 'war-room' 
  | 'watchtower' 
  | 'marketplace';

/** Agent operational status */
export type AgentStatus = 'active' | 'idle' | 'busy' | 'offline';

/** A zone/building in the world */
export interface WorldZone {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  buildingType: BuildingType;
  color: number;
}

/** An agent positioned in the world */
export interface WorldAgent {
  id: string;
  name: string;
  zone: string;
  x: number;
  y: number;
  status: AgentStatus;
  sprite?: string;
}

/** Complete world state */
export interface WorldState {
  zones: WorldZone[];
  agents: WorldAgent[];
}

/** Camera/viewport position and zoom */
export interface CameraState {
  x: number;
  y: number;
  zoom: number;
}

/** Selection state for world interactions */
export interface SelectionState {
  agentId: string | null;
  zoneId: string | null;
}

/** World loading states */
export type WorldLoadingState = 'loading' | 'ready' | 'error';
