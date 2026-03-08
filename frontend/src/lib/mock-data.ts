/**
 * Mock Data for Development
 * 
 * ARCHITECTURE: This file provides mock data when the backend is unavailable.
 * The mock data structure matches the API response format exactly.
 * 
 * ALIGNMENT: Agents are aligned with AGENT_REGISTRY.md
 * Real system agents are represented across zones.
 * 
 * Agent Categories:
 * - System Agents (A2A Runtime): WorkbenchOrchestrator, HandoffAgent
 * - Engineering Agents (A2A Runtime): PlannerAgent, BuilderAgent, ReviewerAgent
 * - Domain Agents (Foundry Runtime): Knowledge, Governance, Provisioning, Planning (Interior Design)
 * - External Agents: ChatGPT (Architecture), Copilot (Implementation)
 */

import { AgentRuntime, AgentEvent, Quest, ZoneDefinition, AgentsResponse, ZonesResponse } from '@/types';

/**
 * Real system agents mapped to zones
 * Aligned with AGENT_REGISTRY.md and AGENT_CAPABILITY_MAP.md
 */
export function getMockAgentsResponse(): AgentsResponse {
  return {
    agents: [
      // ═══════════════════════════════════════════════════════════════════════
      // CASTLE ZONE - System Orchestration (A2A Runtime)
      // ═══════════════════════════════════════════════════════════════════════
      {
        id: 'workbench-orchestrator',
        name: 'Orchestron',
        role: 'Workbench Orchestrator',
        zone: 'castle',
        status: 'active',
        currentTask: 'Coordinating engineering workflow for current session',
        capabilities: ['intent-classification', 'task-routing', 'agent-coordination', 'workflow-orchestration'],
        stats: { tasksCompleted: 1247, successRate: 99, avgResponseTime: 0.3 },
        metadata: { runtime: 'A2A', category: 'system', location: 'src/a2a/agent/orchestrator.py' },
      },
      {
        id: 'handoff-agent',
        name: 'Routicus',
        role: 'Handoff Agent',
        zone: 'castle',
        status: 'active',
        currentTask: 'Classifying incoming request intent',
        capabilities: ['intent-classification', 'domain-routing'],
        stats: { tasksCompleted: 892, successRate: 97, avgResponseTime: 0.2 },
        metadata: { runtime: 'Foundry', category: 'system', location: 'src/app/agents/handoff_agent_initializer.py' },
      },
      
      // ═══════════════════════════════════════════════════════════════════════
      // WAR ROOM ZONE - Engineering Planning (A2A Runtime)
      // ═══════════════════════════════════════════════════════════════════════
      {
        id: 'planner-agent',
        name: 'Strategus',
        role: 'Planner Agent',
        zone: 'war-room',
        status: 'busy',
        currentTask: 'Breaking down authentication feature into tasks',
        capabilities: ['task-decomposition', 'engineering-plans', 'priority-management', 'workflow-structuring'],
        stats: { tasksCompleted: 456, successRate: 95, avgResponseTime: 1.8 },
        metadata: { runtime: 'A2A', category: 'engineering', location: 'src/a2a/agent/orchestrator.py' },
      },
      
      // ═══════════════════════════════════════════════════════════════════════
      // FORGE ZONE - Implementation (A2A & Foundry Runtime)
      // ═══════════════════════════════════════════════════════════════════════
      {
        id: 'builder-agent',
        name: 'Fabricius',
        role: 'Builder Agent',
        zone: 'forge',
        status: 'active',
        currentTask: 'Designing code structure for user service module',
        capabilities: ['implementation-reasoning', 'code-structure-design', 'module-architecture'],
        stats: { tasksCompleted: 678, successRate: 94, avgResponseTime: 3.2 },
        metadata: { runtime: 'A2A', category: 'engineering', location: 'src/a2a/agent/orchestrator.py' },
      },
      {
        id: 'provisioning-agent',
        name: 'Provius',
        role: 'Provisioning Agent',
        zone: 'forge',
        status: 'idle',
        capabilities: ['cart-management', 'purchase-flows', 'item-operations'],
        stats: { tasksCompleted: 234, successRate: 98, avgResponseTime: 0.5 },
        metadata: { runtime: 'Foundry', category: 'domain', location: 'src/app/agents/provisioning_agent_initializer.py' },
      },
      
      // ═══════════════════════════════════════════════════════════════════════
      // LIBRARY ZONE - Knowledge & Inventory (Foundry Runtime)
      // ═══════════════════════════════════════════════════════════════════════
      {
        id: 'knowledge-agent',
        name: 'Cognitus',
        role: 'Knowledge Agent',
        zone: 'library',
        status: 'active',
        currentTask: 'Querying product inventory for availability check',
        capabilities: ['inventory-queries', 'product-availability', 'stock-validation'],
        stats: { tasksCompleted: 567, successRate: 99, avgResponseTime: 0.8 },
        metadata: { runtime: 'Foundry', category: 'domain', location: 'src/app/agents/knowledge_agent_initializer.py' },
      },
      
      // ═══════════════════════════════════════════════════════════════════════
      // WATCHTOWER ZONE - Review & Governance (A2A & Foundry Runtime)
      // ═══════════════════════════════════════════════════════════════════════
      {
        id: 'reviewer-agent',
        name: 'Criticus',
        role: 'Reviewer Agent',
        zone: 'watchtower',
        status: 'busy',
        currentTask: 'Reviewing architecture decision for API gateway',
        capabilities: ['architecture-review', 'technical-debt-detection', 'quality-validation'],
        stats: { tasksCompleted: 234, successRate: 99, avgResponseTime: 4.5 },
        metadata: { runtime: 'A2A', category: 'engineering', location: 'src/a2a/agent/orchestrator.py' },
      },
      {
        id: 'governance-agent',
        name: 'Regulon',
        role: 'Governance Agent',
        zone: 'watchtower',
        status: 'active',
        currentTask: 'Calculating loyalty discount for customer order',
        capabilities: ['discount-calculation', 'pricing-policies', 'eligibility-validation'],
        stats: { tasksCompleted: 345, successRate: 100, avgResponseTime: 0.3 },
        metadata: { runtime: 'Foundry', category: 'domain', location: 'src/app/agents/governance_agent_initializer.py' },
      },
      
      // ═══════════════════════════════════════════════════════════════════════
      // MARKETPLACE ZONE - Domain & External Agents
      // ═══════════════════════════════════════════════════════════════════════
      {
        id: 'planning-agent-domain',
        name: 'Designus',
        role: 'Interior Design Agent',
        zone: 'marketplace',
        status: 'idle',
        capabilities: ['design-improvements', 'product-recommendations', 'project-planning', 'visualizations'],
        stats: { tasksCompleted: 189, successRate: 93, avgResponseTime: 5.2 },
        metadata: { runtime: 'Foundry', category: 'domain', location: 'src/app/agents/planning_agent_initializer.py' },
      },
      {
        id: 'chatgpt-agent',
        name: 'Archimedes',
        role: 'Architecture Advisor',
        zone: 'marketplace',
        status: 'active',
        currentTask: 'Providing architectural guidance for microservice design',
        capabilities: ['architecture-design', 'pattern-recommendations', 'design-review'],
        stats: { tasksCompleted: 312, successRate: 96, avgResponseTime: 8.5 },
        metadata: { runtime: 'External', category: 'external', location: 'ChatGPT API' },
      },
      {
        id: 'copilot-agent',
        name: 'Copilon',
        role: 'Implementation Partner',
        zone: 'marketplace',
        status: 'busy',
        currentTask: 'Generating code for authentication middleware',
        capabilities: ['code-generation', 'refactoring', 'implementation-assistance'],
        stats: { tasksCompleted: 1456, successRate: 92, avgResponseTime: 2.1 },
        metadata: { runtime: 'External', category: 'external', location: 'GitHub Copilot' },
      },
    ],
    timestamp: new Date().toISOString(),
  };
}

/**
 * Mock zones configuration
 */
export function getMockZonesResponse(): ZonesResponse {
  return {
    zones: [
      {
        id: 'castle',
        name: 'The Castle',
        description: 'Leadership and high-level architecture decisions',
        icon: '🏰',
        color: '#8b5cf6',
        order: 1,
      },
      {
        id: 'war-room',
        name: 'War Room',
        description: 'Strategic planning and task coordination',
        icon: '⚔️',
        color: '#3b82f6',
        order: 2,
      },
      {
        id: 'forge',
        name: 'The Forge',
        description: 'Code implementation and building',
        icon: '🔨',
        color: '#22c55e',
        order: 3,
      },
      {
        id: 'library',
        name: 'The Library',
        description: 'Documentation and knowledge management',
        icon: '📚',
        color: '#f59e0b',
        order: 4,
      },
      {
        id: 'watchtower',
        name: 'Watchtower',
        description: 'Code review and quality monitoring',
        icon: '🗼',
        color: '#ef4444',
        order: 5,
      },
      {
        id: 'marketplace',
        name: 'Marketplace',
        description: 'External integrations and APIs',
        icon: '🏪',
        color: '#06b6d4',
        order: 6,
      },
    ],
  };
}

/**
 * Mock quests
 */
export function getMockQuests(): Quest[] {
  return [
    {
      id: 'quest-001',
      title: 'Implement User Authentication',
      description: 'Create secure login/logout functionality with JWT tokens',
      status: 'in_progress',
      priority: 'high',
      category: 'implementation',
      assignedAgents: ['builder', 'reviewer'],
      createdAt: new Date('2026-03-06'),
      updatedAt: new Date('2026-03-07'),
      progress: 65,
    },
    {
      id: 'quest-002',
      title: 'Design API Gateway Architecture',
      description: 'Create architecture for centralized API management',
      status: 'review',
      priority: 'critical',
      category: 'architecture',
      assignedAgents: ['architect'],
      createdAt: new Date('2026-03-05'),
      updatedAt: new Date('2026-03-07'),
      progress: 90,
    },
    {
      id: 'quest-003',
      title: 'Refactor Database Access Layer',
      description: 'Optimize queries and implement connection pooling',
      status: 'pending',
      priority: 'medium',
      category: 'refactoring',
      assignedAgents: [],
      createdAt: new Date('2026-03-07'),
      updatedAt: new Date('2026-03-07'),
      progress: 0,
    },
    {
      id: 'quest-004',
      title: 'Security Audit for Payment Module',
      description: 'Comprehensive security review of payment processing code',
      status: 'in_progress',
      priority: 'critical',
      category: 'testing',
      assignedAgents: ['security', 'reviewer'],
      createdAt: new Date('2026-03-04'),
      updatedAt: new Date('2026-03-07'),
      progress: 40,
    },
    {
      id: 'quest-005',
      title: 'Update API Documentation',
      description: 'Document all new endpoints and update existing docs for v2.0',
      status: 'in_progress',
      priority: 'medium',
      category: 'documentation',
      assignedAgents: ['documenter'],
      createdAt: new Date('2026-03-06'),
      updatedAt: new Date('2026-03-07'),
      progress: 30,
    },
  ];
}

/**
 * Mock agent events for activity feed
 */
export function getMockEvents(): AgentEvent[] {
  const now = Date.now();
  return [
    {
      id: 'evt-001',
      agentId: 'builder',
      agentName: 'Fabricius',
      type: 'agent_started_task',
      message: 'Started implementing OAuth2 authentication flow',
      timestamp: new Date(now - 5 * 60000).toISOString(),
      relatedQuestId: 'quest-001',
    },
    {
      id: 'evt-002',
      agentId: 'architect',
      agentName: 'Archimedes',
      type: 'agent_insight',
      message: 'Recommending rate limiting at gateway level',
      details: 'Based on traffic analysis, implementing rate limiting will improve system stability by 40%',
      timestamp: new Date(now - 12 * 60000).toISOString(),
      relatedQuestId: 'quest-002',
    },
    {
      id: 'evt-003',
      agentId: 'coordinator',
      agentName: 'Tacticus',
      type: 'agent_collaboration',
      message: 'Assigned Reviewer to authentication quest',
      timestamp: new Date(now - 20 * 60000).toISOString(),
      relatedQuestId: 'quest-001',
    },
    {
      id: 'evt-004',
      agentId: 'reviewer',
      agentName: 'Criticus',
      type: 'agent_finished_task',
      message: 'Completed security review of login endpoint',
      details: 'Found 2 minor issues, created follow-up tasks',
      timestamp: new Date(now - 45 * 60000).toISOString(),
    },
    {
      id: 'evt-005',
      agentId: 'security',
      agentName: 'Vigilantus',
      type: 'agent_warning',
      message: 'Detected potential SQL injection vulnerability',
      details: 'In file: src/services/user-service.ts line 47',
      timestamp: new Date(now - 60 * 60000).toISOString(),
      relatedQuestId: 'quest-004',
    },
    {
      id: 'evt-006',
      agentId: 'coder',
      agentName: 'Scriptus',
      type: 'agent_generated_code',
      message: 'Generated 15 unit tests for UserService',
      timestamp: new Date(now - 90 * 60000).toISOString(),
    },
    {
      id: 'evt-007',
      agentId: 'documenter',
      agentName: 'Scribonius',
      type: 'agent_finished_task',
      message: 'Updated OpenAPI spec for authentication endpoints',
      timestamp: new Date(now - 120 * 60000).toISOString(),
      relatedQuestId: 'quest-005',
    },
    {
      id: 'evt-008',
      agentId: 'integrator',
      agentName: 'Connexus',
      type: 'agent_started_task',
      message: 'Connecting to Stripe payment gateway API',
      timestamp: new Date(now - 150 * 60000).toISOString(),
    },
  ];
}

/**
 * Helper to get mock agents as runtime data (simple array)
 */
export function getMockAgents(): AgentRuntime[] {
  return getMockAgentsResponse().agents;
}

/**
 * Helper to get mock zones (simple array)
 */
export function getMockZones(): ZoneDefinition[] {
  return getMockZonesResponse().zones;
}
