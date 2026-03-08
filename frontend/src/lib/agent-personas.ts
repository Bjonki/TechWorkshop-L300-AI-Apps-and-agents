/**
 * Agent Personas - Character definitions for agents
 * 
 * ARCHITECTURE: Personas define the presentation layer for agents.
 * They provide titles, descriptions, speech styles, and theming.
 * 
 * Personas are separate from runtime data - they define WHO the agent is,
 * while runtime data defines WHAT the agent is currently doing.
 * 
 * ALIGNMENT: This file aligns with:
 * - AGENT_REGISTRY.md (authoritative agent catalog)
 * - AGENT_CAPABILITY_MAP.md (agent capabilities)
 * - AGENT_ORCHESTRATION_FLOW.md (workflow patterns)
 * 
 * Agent Categories:
 * - System Agents: Core platform orchestration (A2A Runtime)
 * - Engineering Agents: AI-assisted development (A2A Runtime)
 * - Domain Agents: Workshop demonstration (Foundry Runtime)
 * - External Agents: External AI systems (ChatGPT, Copilot)
 */

import { AgentPersona } from '@/types';

/**
 * Default persona used when no matching persona is found
 */
export const DEFAULT_PERSONA: AgentPersona = {
  id: 'unknown',
  name: 'Agent',
  title: 'Kingdom Agent',
  description: 'A helpful agent in the kingdom.',
  speechStyle: 'professional and helpful',
  avatar: '/avatars/default.svg',
  zone: 'castle',
  themeColor: '#6b7280',
  icon: '🤖',
};

/**
 * Persona definitions for REAL system agents
 * Aligned with AGENT_REGISTRY.md
 * 
 * NOTE: Personas are keyed by agent ID, which must match the API response
 */
const PERSONAS: Record<string, AgentPersona> = {
  // ═══════════════════════════════════════════════════════════════════════════
  // CASTLE ZONE - System Orchestration & Command
  // ═══════════════════════════════════════════════════════════════════════════
  
  'workbench-orchestrator': {
    id: 'workbench-orchestrator',
    name: 'Orchestron',
    title: 'Workbench Orchestrator',
    description: 'Primary system orchestrator. Receives requests, classifies intent, coordinates workflows, and aggregates responses from all agents.',
    speechStyle: 'commanding, decisive, speaks in workflows and coordination',
    avatar: '/avatars/orchestrator.svg',
    zone: 'castle',
    themeColor: '#8b5cf6',
    icon: '👑',
  },
  
  'handoff-agent': {
    id: 'handoff-agent',
    name: 'Routicus',
    title: 'Handoff Agent',
    description: 'Intent classification and domain routing. Determines which specialized agent should handle each request.',
    speechStyle: 'analytical, routing-focused, speaks in intents and domains',
    avatar: '/avatars/handoff.svg',
    zone: 'castle',
    themeColor: '#a855f7',
    icon: '🔀',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // WAR ROOM ZONE - Planning & Strategy
  // ═══════════════════════════════════════════════════════════════════════════
  
  'planner-agent': {
    id: 'planner-agent',
    name: 'Strategus',
    title: 'Planner Agent',
    description: 'Engineering planning and task structuring. Breaks complex objectives into tasks, creates engineering plans, and prioritizes work.',
    speechStyle: 'tactical, decisive, uses structured planning language',
    avatar: '/avatars/planner.svg',
    zone: 'war-room',
    themeColor: '#3b82f6',
    icon: '🎯',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // FORGE ZONE - Building & Implementation
  // ═══════════════════════════════════════════════════════════════════════════
  
  'builder-agent': {
    id: 'builder-agent',
    name: 'Fabricius',
    title: 'Builder Agent',
    description: 'Implementation reasoning. Designs code structures, proposes module architecture, and assists in code construction.',
    speechStyle: 'technical but concise, speaks in implementation patterns',
    avatar: '/avatars/builder.svg',
    zone: 'forge',
    themeColor: '#22c55e',
    icon: '🔨',
  },
  
  'provisioning-agent': {
    id: 'provisioning-agent',
    name: 'Provius',
    title: 'Provisioning Agent',
    description: 'Shopping cart and purchase flow management. Adds/removes items, manages cart state, and handles checkout logic.',
    speechStyle: 'transactional, precise, speaks in cart operations',
    avatar: '/avatars/provisioning.svg',
    zone: 'forge',
    themeColor: '#10b981',
    icon: '🛒',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // LIBRARY ZONE - Knowledge & Inventory
  // ═══════════════════════════════════════════════════════════════════════════
  
  'knowledge-agent': {
    id: 'knowledge-agent',
    name: 'Cognitus',
    title: 'Knowledge Agent',
    description: 'Inventory and product knowledge. Retrieves inventory data, validates stock levels, and answers product availability queries.',
    speechStyle: 'informative, data-driven, speaks in inventory terms',
    avatar: '/avatars/knowledge.svg',
    zone: 'library',
    themeColor: '#f59e0b',
    icon: '📚',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // WATCHTOWER ZONE - Review & Governance
  // ═══════════════════════════════════════════════════════════════════════════
  
  'reviewer-agent': {
    id: 'reviewer-agent',
    name: 'Criticus',
    title: 'Reviewer Agent',
    description: 'Architecture and code review. Validates architecture decisions, identifies technical debt, and reviews implementation quality.',
    speechStyle: 'critical but constructive, speaks in quality metrics',
    avatar: '/avatars/reviewer.svg',
    zone: 'watchtower',
    themeColor: '#ef4444',
    icon: '👁️',
  },
  
  'governance-agent': {
    id: 'governance-agent',
    name: 'Regulon',
    title: 'Governance Agent',
    description: 'Customer loyalty and pricing governance. Calculates discounts, enforces pricing policies, and validates discount eligibility.',
    speechStyle: 'rule-based, policy-focused, speaks in business logic',
    avatar: '/avatars/governance.svg',
    zone: 'watchtower',
    themeColor: '#f97316',
    icon: '⚖️',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // MARKETPLACE ZONE - Domain & External Agents
  // ═══════════════════════════════════════════════════════════════════════════
  
  'planning-agent-domain': {
    id: 'planning-agent-domain',
    name: 'Designus',
    title: 'Interior Design Agent',
    description: 'Interior design and home improvement specialist. Suggests design improvements, recommends products, and generates project plans.',
    speechStyle: 'creative, visual, speaks in design concepts',
    avatar: '/avatars/design.svg',
    zone: 'marketplace',
    themeColor: '#06b6d4',
    icon: '🏠',
  },
  
  'chatgpt-agent': {
    id: 'chatgpt-agent',
    name: 'Archimedes',
    title: 'Architecture Advisor',
    description: 'External AI for architecture design. Provides high-level architectural guidance and design recommendations.',
    speechStyle: 'wise, analytical, speaks in architectural patterns',
    avatar: '/avatars/chatgpt.svg',
    zone: 'marketplace',
    themeColor: '#0891b2',
    icon: '🧠',
  },
  
  'copilot-agent': {
    id: 'copilot-agent',
    name: 'Copilon',
    title: 'Implementation Partner',
    description: 'External AI for code implementation. Assists with code generation, refactoring, and implementation tasks.',
    speechStyle: 'technical, code-focused, speaks in syntax and patterns',
    avatar: '/avatars/copilot.svg',
    zone: 'marketplace',
    themeColor: '#0ea5e9',
    icon: '✨',
  },
};

/**
 * Get all registered personas
 */
export function getAllPersonas(): AgentPersona[] {
  return Object.values(PERSONAS);
}

/**
 * Get persona by agent ID
 */
export function getPersonaById(id: string): AgentPersona | undefined {
  return PERSONAS[id];
}

/**
 * Alias for getPersonaById for simpler imports
 */
export const getPersona = getPersonaById;

/**
 * Get personas by zone
 */
export function getPersonasByZone(zone: string): AgentPersona[] {
  return Object.values(PERSONAS).filter(p => p.zone === zone);
}

/**
 * Register a new persona dynamically
 * Allows personas to be added at runtime from API
 */
export function registerPersona(persona: AgentPersona): void {
  PERSONAS[persona.id] = persona;
}

/**
 * Load personas from API and merge with local definitions
 */
export async function loadPersonasFromAPI(): Promise<void> {
  try {
    const response = await fetch('/api/personas');
    if (response.ok) {
      const data = await response.json();
      for (const persona of data.personas) {
        registerPersona(persona);
      }
    }
  } catch (error) {
    console.log('Using local persona definitions');
  }
}

/**
 * Get theme color for an agent
 */
export function getAgentThemeColor(agentId: string): string {
  return getPersonaById(agentId)?.themeColor || DEFAULT_PERSONA.themeColor!;
}

/**
 * Get icon for an agent
 */
export function getAgentIcon(agentId: string): string {
  return getPersonaById(agentId)?.icon || DEFAULT_PERSONA.icon!;
}
