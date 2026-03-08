/**
 * Council Decision Types
 * 
 * Type definitions for the focused decision-layer Council view.
 * This is the human-agent coordination surface for strategic decisions.
 * 
 * The Council focuses on:
 * - Agent seats/presence
 * - Recommendation cards
 * - Action options
 * - Decision feed
 */

// ============================================================
// AGENT SEAT TYPES
// ============================================================

export type CouncilSeatPosition = 'left' | 'center' | 'right';
export type AgentPresenceState = 'active' | 'listening' | 'thinking' | 'speaking' | 'processing' | 'idle' | 'offline';
export type CouncilConnectionStatus = 'connected' | 'connecting' | 'disconnected' | 'error';

export interface CouncilSeat {
  position: CouncilSeatPosition;
  agentId: string;
  agentName: string;
  agentTitle: string;
  agentIcon: string;
  agentColor: string;
  presenceState: AgentPresenceState;
  lastActivity?: string;
}

// ============================================================
// FEED TYPES
// ============================================================

export type FeedItemType = 
  | 'message'           // Agent speaks
  | 'recommendation'    // Agent suggests action
  | 'action'            // User-triggered action
  | 'status'            // System status update
  | 'decision'          // User made a decision
  | 'task-update';      // Task progress

export type RecommendationPriority = 'critical' | 'high' | 'medium' | 'low';
export type ActionState = 'pending' | 'accepted' | 'rejected' | 'completed';

export interface CouncilFeedItem {
  id: string;
  type: FeedItemType;
  timestamp: Date;
  agentId?: string;        // Which agent contributed
  content: string;
  metadata?: Record<string, unknown>;
}

export interface CouncilRecommendation extends CouncilFeedItem {
  type: 'recommendation';
  title: string;
  description: string;
  priority: RecommendationPriority;
  actions: RecommendationAction[];
  reasoning?: string;
  relatedLandmark?: string; // Kingdom landmark ID for context
}

export interface RecommendationAction {
  id: string;
  label: string;
  variant: 'primary' | 'secondary' | 'danger';
  action: string;          // Action identifier
  disabled?: boolean;      // Whether action is disabled
}

export interface CouncilDecision extends CouncilFeedItem {
  type: 'decision';
  recommendationId: string;
  actionTaken: string;
  outcome?: string;
}

// ============================================================
// MESSAGE TYPES (extends existing)
// ============================================================

export interface CouncilContribution {
  id: string;
  agentId: string;
  content: string;
  timestamp: Date;
  type: 'insight' | 'response' | 'question' | 'suggestion';
}

export interface CouncilConversation {
  id: string;
  startedAt: Date;
  topic?: string;
  participants: string[];   // Agent IDs
  contributions: CouncilContribution[];
  status: 'active' | 'resolved' | 'paused';
}

// ============================================================
// CONTEXT TYPES
// ============================================================

/** Context passed from Kingdom when entering Council */
export interface CouncilEntryContext {
  sourceLandmark?: string;  // ID of landmark user came from
  sourceDomain?: string;    // planner | builder | workbench
  initialTopic?: string;    // Pre-fill conversation topic
}

// ============================================================
// STATE TYPES
// ============================================================

export interface CouncilViewState {
  seats: CouncilSeat[];
  feed: CouncilFeedItem[];
  activeConversation: CouncilConversation | null;
  entryContext: CouncilEntryContext | null;
  isProcessing: boolean;
  connectionStatus: CouncilConnectionStatus;
}

// ============================================================
// COLORS & STYLING
// ============================================================

export const PRESENCE_COLORS: Record<AgentPresenceState, string> = {
  active: '#22c55e',
  listening: '#3b82f6',
  thinking: '#f59e0b',
  speaking: '#8b5cf6',
  processing: '#a855f7',
  idle: '#9ca3af',
  offline: '#6b7280',
};

export const PRIORITY_COLORS: Record<RecommendationPriority, string> = {
  critical: '#dc2626',
  high: '#ef4444',
  medium: '#f59e0b',
  low: '#6b7280',
};

export const FEED_TYPE_ICONS: Record<FeedItemType, string> = {
  message: '💬',
  recommendation: '💡',
  action: '⚡',
  status: 'ℹ️',
  decision: '✅',
  'task-update': '📋',
};
