/**
 * State Mapper Types
 * 
 * Type definitions for the state mapper system.
 * Mappers transform application state into scene-renderable format.
 */

import { SceneEntity } from '../types';

// ============================================================
// MAPPER TYPES
// ============================================================

/**
 * Generic state mapper function type
 */
export type StateMapper<TInput, TOutput> = (input: TInput) => TOutput;

/**
 * Entity mapper - transforms source data into SceneEntity format
 */
export type EntityMapper<T> = (data: T, index: number) => SceneEntity;

/**
 * Mapped scene state - what the scene renderer receives
 */
export interface MappedSceneState {
  entities: SceneEntity[];
  metadata?: Record<string, unknown>;
  timestamp?: number;
}

// ============================================================
// COUNCIL SCENE STATE
// ============================================================

/**
 * Council agent data (from useCouncil hook)
 */
export interface CouncilAgentData {
  id: string;
  name: string;
  role: string;
  status: 'idle' | 'thinking' | 'speaking' | 'listening';
  avatarUrl?: string;
  position?: { x: number; y: number };
}

/**
 * Council scene mapped state
 */
export interface CouncilSceneState extends MappedSceneState {
  agents: CouncilAgentData[];
  currentSpeaker: string | null;
  sessionPhase: 'waiting' | 'deliberating' | 'concluding';
  atmosphere?: {
    intensity: number;
    effects: string[];
  };
}

// ============================================================
// KINGDOM SCENE STATE
// ============================================================

/**
 * Kingdom landmark data
 */
export interface KingdomLandmarkData {
  id: string;
  name: string;
  type: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  status: 'normal' | 'active' | 'alert' | 'inactive';
  agentCount?: number;
}

/**
 * Kingdom agent entity data
 */
export interface KingdomAgentData {
  id: string;
  name: string;
  type: string;
  position: { x: number; y: number };
  status: 'idle' | 'working' | 'traveling' | 'alert';
  assignedLandmark?: string;
}

/**
 * Kingdom quest data
 */
export interface KingdomQuestData {
  id: string;
  name: string;
  status: 'pending' | 'active' | 'completed' | 'failed';
  route?: Array<{ x: number; y: number }>;
  currentPosition?: { x: number; y: number };
  progress: number;
}

/**
 * Kingdom scene mapped state
 */
export interface KingdomSceneState extends MappedSceneState {
  landmarks: KingdomLandmarkData[];
  agents: KingdomAgentData[];
  quests: KingdomQuestData[];
  weather?: {
    condition: string;
    intensity: number;
  };
  timeOfDay?: 'dawn' | 'day' | 'dusk' | 'night';
}

// ============================================================
// WORKBENCH SCENE STATE
// ============================================================

/**
 * Workbench task data
 */
export interface WorkbenchTaskData {
  id: string;
  name: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  assignedAgent?: string;
  progress: number;
}

/**
 * Workbench scene mapped state
 */
export interface WorkbenchSceneState extends MappedSceneState {
  tasks: WorkbenchTaskData[];
  activeWorkflows: number;
  systemStatus: 'nominal' | 'busy' | 'degraded';
}
