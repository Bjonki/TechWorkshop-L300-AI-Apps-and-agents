/**
 * Chat Types for the Communication Panel
 * 
 * These types support agent-aware conversations where users can
 * engage specific agents or let the orchestrator route requests.
 */

export type MessageRole = 'user' | 'agent' | 'system';

/**
 * The orchestration source indicates which part of the system
 * generated the response - enabling transparency in the UX.
 */
export type OrchestrationSource = 
  | 'orchestrator'     // Central WorkbenchOrchestrator
  | 'builder'          // BuilderAgent
  | 'reviewer'         // ReviewerAgent  
  | 'planner'          // PlannerAgent
  | 'direct'           // User addressed agent directly
  | 'unknown';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  agentId?: string;           // Which agent sent/received the message
  agentName?: string;         // Display name of the responding agent
  agentRole?: string;         // Role (builder, planner, reviewer)
  orchestrationSource?: OrchestrationSource;  // How was this routed
  isStreaming?: boolean;      // Is this message still being streamed
  metadata?: Record<string, unknown>;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
  activeAgentId?: string;     // Currently engaged agent (if any)
}

export interface SendMessagePayload {
  content: string;
  targetAgent?: string;       // Optional: direct to specific agent
  sessionId?: string;         // Session for conversation continuity
}

/**
 * Backend API response format (matches Python ChatResponse model)
 */
export interface BackendChatResponse {
  response: string;
  session_id: string;
  is_complete: boolean;
  requires_input: boolean;
}

/**
 * Agent engagement context - passed when starting a conversation
 * with a specific agent from their card.
 */
export interface AgentEngagementContext {
  agentId: string;
  agentName: string;
  agentRole: string;
  initialPrompt?: string;     // Pre-filled prompt when engaging
}
