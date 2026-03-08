/**
 * Council Types - Data structures for The Little Council
 * 
 * ARCHITECTURE: The council is a premium strategic interface featuring
 * three core engineering agents. The system is data-driven and scalable.
 */

import { Agent, AgentStatus } from './agent';

/**
 * Council positions define where agents sit in the chamber layout
 */
export type CouncilPosition = 'center' | 'left' | 'right';

/**
 * Council role defines the strategic function of each seat
 */
export type CouncilRole = 'coordinator' | 'strategist' | 'executor';

/**
 * Speech bubble content item - represents a single piece of strategic information
 */
export interface CouncilInsight {
  id: string;
  text: string;
  category: 'capability' | 'status' | 'coordination' | 'priority' | 'execution' | 'awareness';
  priority: number; // 1-10, higher = more important
  agentId: string;
  timestamp?: string;
}

/**
 * Council member - extends Agent with council-specific data
 */
export interface CouncilMember {
  // Base agent data
  id: string;
  name: string;
  title: string;
  role: string;
  description: string;
  status: AgentStatus;
  avatar: string;
  icon: string;
  themeColor: string;
  
  // Council-specific data
  councilRole: CouncilRole;
  position: CouncilPosition;
  speechStyle: string;
  
  // Insight system - all available insights for this member
  availableInsights: CouncilInsight[];
  
  // Currently displayed insights (subset of available, typically 3)
  displayedInsights: CouncilInsight[];
}

/**
 * Council configuration - defines the current council composition
 */
export interface CouncilConfig {
  id: string;
  name: string;
  description: string;
  members: CouncilMember[];
  theme: CouncilTheme;
}

/**
 * Council visual theme
 */
export interface CouncilTheme {
  chamberGlow: string;
  accentColor: string;
  ambientAnimation: boolean;
}

/**
 * Council chat message - extends base chat with council context
 */
export interface CouncilMessage {
  id: string;
  role: 'user' | 'council' | 'system';
  content: string;
  timestamp: Date;
  respondingMembers?: string[]; // IDs of council members who contributed
  primaryResponder?: string; // ID of main responding agent
}

/**
 * Council state for hooks
 */
export interface CouncilState {
  config: CouncilConfig;
  isLoading: boolean;
  error: Error | null;
}
