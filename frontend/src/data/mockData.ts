/**
 * Mock Data for Agent Kingdom Frontend
 * 
 * Provides sample data for development and testing.
 * This will be replaced with real API calls in production.
 */

import { Agent, ZoneDefinition, CouncilMember, CouncilConfig, CouncilInsight } from '@/types';

// Sample agents with kingdom-themed data
export const MOCK_AGENTS: Agent[] = [
  {
    id: 'agent-strategist',
    name: 'Lord Strategist',
    title: 'Royal Advisor',
    role: 'orchestrator',
    avatar: '/avatars/strategist.png',
    description: 'Orchestrates high-level strategy and coordinates multi-agent workflows.',
    status: 'active',
    zone: 'castle',
    icon: '👑',
    themeColor: '#d4a853',
    currentTask: 'Analyzing system metrics',
    stats: {
      tasksCompleted: 142,
      successRate: 94,
      avgResponseTime: 1.2,
    },
  },
  {
    id: 'agent-warrior',
    name: 'Sir Executor',
    title: 'Task Commander',
    role: 'executor',
    avatar: '/avatars/warrior.png',
    description: 'Handles execution of complex operations and battle-tested routines.',
    status: 'busy',
    zone: 'war-room',
    icon: '⚔️',
    themeColor: '#ef4444',
    currentTask: 'Processing batch operations',
    stats: {
      tasksCompleted: 287,
      successRate: 98,
      avgResponseTime: 0.8,
    },
  },
  {
    id: 'agent-smith',
    name: 'Master Builder',
    title: 'Code Artisan',
    role: 'builder',
    avatar: '/avatars/smith.png',
    description: 'Forges code solutions and crafts elegant implementations.',
    status: 'active',
    zone: 'forge',
    icon: '🔨',
    themeColor: '#f59e0b',
    currentTask: 'Generating API endpoints',
    stats: {
      tasksCompleted: 412,
      successRate: 91,
      avgResponseTime: 2.1,
    },
  },
  {
    id: 'agent-scholar',
    name: 'Grand Scholar',
    title: 'Knowledge Keeper',
    role: 'researcher',
    avatar: '/avatars/scholar.png',
    description: 'Manages documentation and retrieves relevant information.',
    status: 'idle',
    zone: 'library',
    icon: '📚',
    themeColor: '#7c3aed',
    stats: {
      tasksCompleted: 89,
      successRate: 96,
      avgResponseTime: 0.5,
    },
  },
  {
    id: 'agent-sentinel',
    name: 'The Watcher',
    title: 'Security Guardian',
    role: 'monitor',
    avatar: '/avatars/sentinel.png',
    description: 'Monitors system health and detects anomalies.',
    status: 'active',
    zone: 'watchtower',
    icon: '👁️',
    themeColor: '#22c55e',
    currentTask: 'Scanning for threats',
    stats: {
      tasksCompleted: 1024,
      successRate: 99,
      avgResponseTime: 0.3,
    },
  },
  {
    id: 'agent-merchant',
    name: 'Trade Master',
    title: 'Integration Broker',
    role: 'integrator',
    avatar: '/avatars/merchant.png',
    description: 'Handles external API integrations and data exchange.',
    status: 'active',
    zone: 'marketplace',
    icon: '📦',
    themeColor: '#06b6d4',
    currentTask: 'Syncing with external APIs',
    stats: {
      tasksCompleted: 567,
      successRate: 93,
      avgResponseTime: 1.5,
    },
  },
];

// Sample zones
export const MOCK_ZONES: ZoneDefinition[] = [
  {
    id: 'castle',
    name: 'The Castle',
    description: 'Central command and orchestration hub.',
    icon: '🏰',
    color: '#d4a853',
    order: 1,
  },
  {
    id: 'war-room',
    name: 'War Room',
    description: 'Strategic operations and task execution center.',
    icon: '⚔️',
    color: '#ef4444',
    order: 2,
  },
  {
    id: 'forge',
    name: 'The Forge',
    description: 'Code generation and solution crafting workshop.',
    icon: '🔥',
    color: '#f59e0b',
    order: 3,
  },
  {
    id: 'library',
    name: 'Grand Library',
    description: 'Knowledge repository and documentation archive.',
    icon: '📜',
    color: '#7c3aed',
    order: 4,
  },
  {
    id: 'watchtower',
    name: 'Watchtower',
    description: 'Security monitoring and system observability.',
    icon: '🗼',
    color: '#22c55e',
    order: 5,
  },
  {
    id: 'marketplace',
    name: 'Marketplace',
    description: 'Integration hub and external service connections.',
    icon: '🏪',
    color: '#06b6d4',
    order: 6,
  },
];

// Sample routes (communication paths between agents)
export const MOCK_ROUTES = [
  {
    id: 'route-1',
    fromAgentId: 'agent-strategist',
    toAgentId: 'agent-warrior',
    status: 'active' as const,
  },
  {
    id: 'route-2',
    fromAgentId: 'agent-strategist',
    toAgentId: 'agent-scholar',
    status: 'idle' as const,
  },
  {
    id: 'route-3',
    fromAgentId: 'agent-warrior',
    toAgentId: 'agent-smith',
    status: 'active' as const,
  },
  {
    id: 'route-4',
    fromAgentId: 'agent-sentinel',
    toAgentId: 'agent-strategist',
    status: 'urgent' as const,
  },
  {
    id: 'route-5',
    fromAgentId: 'agent-merchant',
    toAgentId: 'agent-smith',
    status: 'idle' as const,
  },
  {
    id: 'route-6',
    fromAgentId: 'agent-scholar',
    toAgentId: 'agent-smith',
    status: 'active' as const,
  },
];

// Active routes (currently communicating)
export const MOCK_ACTIVE_ROUTES = ['route-1', 'route-3', 'route-4', 'route-6'];

// Sample activity events
export const MOCK_ACTIVITY_EVENTS = [
  {
    id: 'event-1',
    timestamp: new Date(Date.now() - 30000),
    agentId: 'agent-sentinel',
    type: 'alert' as const,
    message: 'Anomaly detected in API response times',
  },
  {
    id: 'event-2',
    timestamp: new Date(Date.now() - 120000),
    agentId: 'agent-smith',
    type: 'success' as const,
    message: 'Successfully generated 12 API endpoints',
  },
  {
    id: 'event-3',
    timestamp: new Date(Date.now() - 300000),
    agentId: 'agent-warrior',
    type: 'progress' as const,
    message: 'Processing batch task 47/100',
  },
  {
    id: 'event-4',
    timestamp: new Date(Date.now() - 600000),
    agentId: 'agent-strategist',
    type: 'info' as const,
    message: 'Initiated multi-agent workflow for code review',
  },
];

// Council member insights
const COORDINATOR_INSIGHTS: CouncilInsight[] = [
  { id: 'c1', text: 'All systems operational', category: 'status', priority: 8, agentId: 'council-coordinator' },
  { id: 'c2', text: 'Ready to coordinate workflows', category: 'capability', priority: 7, agentId: 'council-coordinator' },
  { id: 'c3', text: 'Monitoring agent health', category: 'awareness', priority: 6, agentId: 'council-coordinator' },
];

const STRATEGIST_INSIGHTS: CouncilInsight[] = [
  { id: 's1', text: 'Analyzing optimal approach', category: 'coordination', priority: 9, agentId: 'council-strategist' },
  { id: 's2', text: 'Dependencies mapped', category: 'status', priority: 7, agentId: 'council-strategist' },
  { id: 's3', text: 'Risk assessment complete', category: 'awareness', priority: 8, agentId: 'council-strategist' },
];

const EXECUTOR_INSIGHTS: CouncilInsight[] = [
  { id: 'e1', text: 'Ready to execute tasks', category: 'capability', priority: 8, agentId: 'council-executor' },
  { id: 'e2', text: 'Pipeline capacity: 94%', category: 'status', priority: 7, agentId: 'council-executor' },
  { id: 'e3', text: 'Build tools optimized', category: 'execution', priority: 6, agentId: 'council-executor' },
];

// Council members
export const MOCK_COUNCIL_MEMBERS: CouncilMember[] = [
  {
    id: 'council-coordinator',
    name: 'Workbench Orchestrator',
    title: 'Royal Coordinator',
    role: 'coordinator',
    description: 'Central coordinator managing agent collaboration and workflow orchestration.',
    status: 'active',
    avatar: '/avatars/orchestrator.png',
    icon: '👑',
    themeColor: '#d4a853',
    councilRole: 'coordinator',
    position: 'center',
    speechStyle: 'authoritative',
    availableInsights: COORDINATOR_INSIGHTS,
    displayedInsights: COORDINATOR_INSIGHTS.slice(0, 3),
  },
  {
    id: 'council-strategist',
    name: 'Planner Agent',
    title: 'Strategic Advisor',
    role: 'strategist',
    description: 'Analyzes requirements and develops optimal execution strategies.',
    status: 'active',
    avatar: '/avatars/planner.png',
    icon: '🎯',
    themeColor: '#7c3aed',
    councilRole: 'strategist',
    position: 'left',
    speechStyle: 'analytical',
    availableInsights: STRATEGIST_INSIGHTS,
    displayedInsights: STRATEGIST_INSIGHTS.slice(0, 3),
  },
  {
    id: 'council-executor',
    name: 'Builder Agent',
    title: 'Master Builder',
    role: 'executor',
    description: 'Executes tasks and constructs solutions with precision.',
    status: 'active',
    avatar: '/avatars/builder.png',
    icon: '🔨',
    themeColor: '#f59e0b',
    councilRole: 'executor',
    position: 'right',
    speechStyle: 'direct',
    availableInsights: EXECUTOR_INSIGHTS,
    displayedInsights: EXECUTOR_INSIGHTS.slice(0, 3),
  },
];

// Council configuration
export const MOCK_COUNCIL_CONFIG: CouncilConfig = {
  id: 'little-council-1',
  name: 'The Little Council',
  description: 'Strategic multi-agent collaboration chamber',
  members: MOCK_COUNCIL_MEMBERS,
  theme: {
    chamberGlow: 'radial-gradient(ellipse at center, rgba(124, 58, 237, 0.15) 0%, transparent 70%)',
    accentColor: '#d4a853',
    ambientAnimation: true,
  },
};

/**
 * Utility to get agent by ID
 */
export function getAgentById(id: string): Agent | undefined {
  return MOCK_AGENTS.find(agent => agent.id === id);
}

/**
 * Utility to get zone by ID
 */
export function getZoneById(id: string): ZoneDefinition | undefined {
  return MOCK_ZONES.find(zone => zone.id === id);
}

/**
 * Utility to get agents in a specific zone
 */
export function getAgentsByZone(zoneId: string): Agent[] {
  return MOCK_AGENTS.filter(agent => agent.zone === zoneId);
}
