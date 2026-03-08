/**
 * Scene Choreography Director
 * 
 * Central coordinator for all scene choreography systems:
 * - Camera Composition (focus zones, framing)
 * - Speaker Focus (active speaker emphasis)
 * - Request Focus (request/advisory treatment)
 * - Agent Staging (spatial positioning)
 * 
 * The director receives choreography updates from the CouncilChoreographer
 * and coordinates all visual systems to create cohesive JRPG-style
 * scene presentation.
 * 
 * ## Integration Flow
 * 
 * ```
 * useCouncilChat (runtime state)
 *        ↓
 * CouncilChoreographer (state mapping)
 *        ↓
 * SceneChoreographyDirector (visual coordination)
 *        ↓
 * ┌──────┴──────┐
 * │ Camera     │ → Container transforms
 * │ Speaker    │ → Agent visual treatment
 * │ Request    │ → Focus effects
 * │ Staging    │ → Agent positions
 * └─────────────┘
 * ```
 * 
 * ## Usage
 * 
 * ```typescript
 * const director = new SceneChoreographyDirector();
 * 
 * // Initialize with scene container
 * director.initialize(sceneContainer, agentContainers);
 * 
 * // On choreography updates:
 * choreographer.subscribe(choreography => {
 *   director.applyChoreography(choreography);
 * });
 * 
 * // Each frame:
 * director.update(deltaMs);
 * ```
 */

import { Container } from 'pixi.js';
import { 
  CameraComposition, 
  mapSceneStateToCameraZone,
  type AgentPosition as CameraAgentPosition,
} from './CameraComposition';
import { 
  SpeakerFocusSystem, 
  mapChoreographyToFocusState,
  type FocusState,
} from './SpeakerFocusSystem';
import { 
  RequestFocusSystem,
  handleSceneStateForRequestFocus,
} from './RequestFocusSystem';
import {
  AgentSpatialStaging,
  mapSceneStateToFormation,
  agentIdToRole,
  type AgentRole,
} from './AgentSpatialStaging';
import { CHAMBER_CONFIG } from './TacticalChamberComposition';

// ============================================================
// TYPES
// ============================================================

/**
 * Choreography input from CouncilChoreographer
 */
export interface ChoreographyInput {
  sceneState: string;
  focusedAgentId?: string;
  agents: Map<string, AgentChoreographyInput>;
  transitionPhase: number;
  timestamp: number;
}

/**
 * Individual agent choreography from CouncilChoreographer
 */
export interface AgentChoreographyInput {
  id: string;
  state: string;
  intensity: number;
}

/**
 * Agent container registration
 */
export interface AgentContainerConfig {
  id: string;
  container: Container;
  role: 'strategist' | 'coordinator' | 'executor';
  position: 'left' | 'center' | 'right';
}

/**
 * Director configuration
 */
export interface DirectorConfig {
  /** Enable camera composition */
  enableCamera: boolean;
  /** Enable speaker focus effects */
  enableSpeakerFocus: boolean;
  /** Enable request focus effects */
  enableRequestFocus: boolean;
  /** Enable spatial staging */
  enableStaging: boolean;
  /** Debug mode (show composition overlays) */
  debug: boolean;
}

// ============================================================
// DEFAULT CONFIG
// ============================================================

const DEFAULT_CONFIG: DirectorConfig = {
  enableCamera: true,
  enableSpeakerFocus: true,
  enableRequestFocus: true,
  enableStaging: true,
  debug: false,
};

// ============================================================
// AGENT ID MAPPING
// ============================================================

/**
 * Maps agent IDs to camera positions
 */
function agentIdToCameraPosition(agentId: string): CameraAgentPosition | undefined {
  if (agentId.includes('planner')) return 'left';
  if (agentId.includes('orchestrator')) return 'center';
  if (agentId.includes('builder')) return 'right';
  return undefined;
}

/**
 * Maps agent ID to role
 */
function agentIdToAgentRole(agentId: string): 'strategist' | 'coordinator' | 'executor' {
  if (agentId.includes('planner')) return 'strategist';
  if (agentId.includes('orchestrator')) return 'coordinator';
  if (agentId.includes('builder')) return 'executor';
  return 'coordinator'; // Default
}

// ============================================================
// SCENE CHOREOGRAPHY DIRECTOR
// ============================================================

/**
 * Coordinates all scene choreography systems
 */
export class SceneChoreographyDirector {
  private config: DirectorConfig;
  
  // Sub-systems
  private camera: CameraComposition;
  private speakerFocus: SpeakerFocusSystem;
  private requestFocus: RequestFocusSystem;
  private staging: AgentSpatialStaging;
  
  // Scene references
  private sceneContainer?: Container;
  private agentContainers: Map<string, AgentContainerConfig> = new Map();
  
  // State tracking
  private previousSceneState?: string;
  private isInitialized: boolean = false;
  
  constructor(config: Partial<DirectorConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    
    // Initialize sub-systems
    this.camera = new CameraComposition();
    this.speakerFocus = new SpeakerFocusSystem();
    this.requestFocus = new RequestFocusSystem();
    this.staging = new AgentSpatialStaging();
  }
  
  /**
   * Initialize with scene container and agents
   */
  initialize(
    sceneContainer: Container,
    agentConfigs: AgentContainerConfig[],
    effectsLayer?: Container
  ): void {
    this.sceneContainer = sceneContainer;
    
    // Register agents
    for (const config of agentConfigs) {
      this.agentContainers.set(config.id, config);
      this.speakerFocus.registerAgent(config.id, config.role);
    }
    
    // Add request focus container to effects layer
    if (effectsLayer && this.config.enableRequestFocus) {
      effectsLayer.addChild(this.requestFocus.getContainer());
    }
    
    this.isInitialized = true;
  }
  
  /**
   * Apply choreography from CouncilChoreographer
   */
  applyChoreography(choreography: ChoreographyInput): void {
    if (!this.isInitialized) return;
    
    const { sceneState, focusedAgentId, agents } = choreography;
    const stateChanged = sceneState !== this.previousSceneState;
    
    // Camera composition
    if (this.config.enableCamera) {
      const cameraZone = mapSceneStateToCameraZone(
        sceneState,
        focusedAgentId ? agentIdToCameraPosition(focusedAgentId) : undefined
      );
      this.camera.setZone(cameraZone.zone, cameraZone.focusedAgent);
    }
    
    // Speaker focus
    if (this.config.enableSpeakerFocus) {
      if (focusedAgentId) {
        // Get the focused agent's choreography state
        const focusedAgent = agents.get(focusedAgentId);
        const focusState = focusedAgent 
          ? mapChoreographyToFocusState(focusedAgent.state, true)
          : 'speaking';
        this.speakerFocus.setActiveSpeaker(focusedAgentId, focusState);
      } else {
        // Update individual agent states
        this.speakerFocus.setActiveSpeaker(undefined);
        agents.forEach((agent, id) => {
          const focusState = mapChoreographyToFocusState(agent.state, false);
          this.speakerFocus.setAgentState(id, focusState);
        });
      }
    }
    
    // Request focus
    if (this.config.enableRequestFocus && stateChanged) {
      handleSceneStateForRequestFocus(
        this.requestFocus,
        sceneState,
        this.previousSceneState
      );
    }
    
    // Spatial staging
    if (this.config.enableStaging) {
      const formation = mapSceneStateToFormation(sceneState);
      this.staging.setFormation(formation);
      
      if (focusedAgentId) {
        const role = agentIdToRole(focusedAgentId);
        if (role) {
          this.staging.setActiveAgent(role);
        }
      } else {
        this.staging.setActiveAgent(undefined);
      }
    }
    
    this.previousSceneState = sceneState;
  }
  
  /**
   * Update all systems (call each frame)
   */
  update(deltaMs: number): void {
    if (!this.isInitialized) return;
    
    // Update sub-systems
    this.camera.update(deltaMs);
    this.speakerFocus.update(deltaMs);
    this.requestFocus.update(deltaMs);
    this.staging.update(deltaMs);
    
    // Apply camera to scene container
    if (this.config.enableCamera && this.sceneContainer) {
      this.camera.applyToContainer(
        this.sceneContainer,
        CHAMBER_CONFIG.width,
        CHAMBER_CONFIG.height
      );
    }
    
    // Apply staging and focus to agent containers
    this.applyAgentTransforms();
  }
  
  /**
   * Apply transforms to all agent containers
   */
  private applyAgentTransforms(): void {
    this.agentContainers.forEach((config, id) => {
      const { container, role, position } = config;
      
      // Get staging position
      if (this.config.enableStaging) {
        const stagingRole = this.positionToStagingRole(position);
        if (stagingRole) {
          this.staging.applyToContainer(container, stagingRole);
        }
      }
      
      // Apply speaker focus (modifies scale, alpha, etc.)
      if (this.config.enableSpeakerFocus) {
        const baseScale = container.scale.x;
        const baseY = container.y;
        this.speakerFocus.applyToAgent(container, id, baseScale, baseY);
      }
    });
  }
  
  /**
   * Map position to staging role
   */
  private positionToStagingRole(position: 'left' | 'center' | 'right'): AgentRole | undefined {
    switch (position) {
      case 'left': return 'planner';
      case 'center': return 'orchestrator';
      case 'right': return 'builder';
      default: return undefined;
    }
  }
  
  // ============================================================
  // DIRECT CONTROL API
  // ============================================================
  
  /**
   * Get camera composition system
   */
  getCamera(): CameraComposition {
    return this.camera;
  }
  
  /**
   * Get speaker focus system
   */
  getSpeakerFocus(): SpeakerFocusSystem {
    return this.speakerFocus;
  }
  
  /**
   * Get request focus system
   */
  getRequestFocus(): RequestFocusSystem {
    return this.requestFocus;
  }
  
  /**
   * Get staging system
   */
  getStaging(): AgentSpatialStaging {
    return this.staging;
  }
  
  /**
   * Update configuration
   */
  setConfig(config: Partial<DirectorConfig>): void {
    this.config = { ...this.config, ...config };
  }
  
  /**
   * Cleanup
   */
  destroy(): void {
    this.speakerFocus.destroy();
    this.requestFocus.destroy();
    this.agentContainers.clear();
    this.isInitialized = false;
  }
}

// ============================================================
// FACTORY
// ============================================================

/**
 * Create a new choreography director
 */
export function createChoreographyDirector(
  config?: Partial<DirectorConfig>
): SceneChoreographyDirector {
  return new SceneChoreographyDirector(config);
}

export default SceneChoreographyDirector;
