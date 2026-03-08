/**
 * Council Scene Choreography System
 * 
 * Connects runtime council state to tactical scene visuals.
 * 
 * @example
 * ```tsx
 * import { 
 *   useCouncilChoreography, 
 *   useAttentionCoordination,
 *   buildRuntimeState,
 *   toLegacyAgentState,
 *   toLegacyChamberState,
 * } from '@/scene/council-scene/choreography';
 * 
 * function TacticalCouncilScene() {
 *   const { messages, isLoading, connectionStatus, sessionId } = useCouncilChat();
 *   
 *   // Build runtime state from hook values
 *   const runtime = buildRuntimeState({ messages, isLoading, connectionStatus, sessionId });
 *   
 *   // Get choreography
 *   const choreography = useCouncilChoreography(runtime, { isTyping, hasFocus });
 *   const attention = useAttentionCoordination(choreography);
 *   
 *   // Apply to renderer
 *   const chamberState = {
 *     agents: Array.from(choreography.agents.values()).map(agent => ({
 *       id: agent.id,
 *       state: toLegacyAgentState(agent.state),
 *       // ... other props
 *     })),
 *     chamberState: toLegacyChamberState(choreography.sceneState),
 *   };
 * }
 * ```
 */

// Core choreographer
export {
  // Types
  type SceneState,
  type AgentChoreographyState,
  type AttentionTarget,
  type AgentChoreography,
  type SceneChoreography,
  type CouncilRuntimeState,
  type UserInteractionState,
  
  // Constants
  CHOREOGRAPHY_TIMINGS,
  DEFAULT_AGENT_CONFIGS,
  
  // Functions
  deriveSceneState,
  deriveAgentChoreography,
  toLegacyAgentState,
  toLegacyChamberState,
  buildRuntimeState,
  
  // Class
  CouncilChoreographer,
  
  // Hook
  useCouncilChoreography,
} from './CouncilChoreographer';

// Attention system
export {
  // Types
  type AttentionPosition,
  type AttentionConfig,
  type AgentAttentionState,
  
  // Constants
  ATTENTION_ANCHORS,
  DEFAULT_ATTENTION_CONFIG,
  AGENT_POSITIONS,
  
  // Functions
  resolveAttentionPosition,
  calculateIdleDrift,
  
  // Class
  AttentionCoordinator,
  
  // Hook
  useAttentionCoordination,
} from './AttentionSystem';

// Integration hook (primary entry point)
export {
  // Types
  type CouncilMessage,
  type CouncilMember,
  type ChoreographyIntegrationInput,
  type ChoreographyIntegrationOutput,
  type LegacyCouncilAgent,
  type LegacyChamberState,
  
  // Hook
  useChoreographyIntegration,
} from './useChoreographyIntegration';
