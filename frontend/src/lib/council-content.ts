/**
 * Council Content Data Source
 * 
 * This module provides structured content for The Little Council agents.
 * Content is derived from:
 * - AGENT_REGISTRY.md
 * - AGENT_CAPABILITY_MAP.md
 * - AGENT_ORCHESTRATION_FLOW.md
 * 
 * ARCHITECTURE: Content is organized as a larger pool of insights that
 * can be sampled/filtered for display. The UI shows 3 items at a time
 * from this larger pool.
 */

import { CouncilMember, CouncilInsight, CouncilConfig, CouncilRole, CouncilPosition } from '@/types';

/**
 * Generate unique insight ID
 */
function insightId(agentId: string, index: number): string {
  return `${agentId}-insight-${index}`;
}

/**
 * Workbench Orchestrator insights
 * Source: AGENT_REGISTRY.md, AGENT_ORCHESTRATION_FLOW.md
 * Role: Central coordinator, receives requests, classifies intent, coordinates workflows
 */
const WORKBENCH_INSIGHTS: CouncilInsight[] = [
  {
    id: insightId('workbench-orchestrator', 1),
    text: 'Task routing active — analyzing incoming requests for optimal agent delegation.',
    category: 'coordination',
    priority: 10,
    agentId: 'workbench-orchestrator',
  },
  {
    id: insightId('workbench-orchestrator', 2),
    text: 'Multi-agent workflow orchestration standing by. Ready to coordinate complex engineering tasks.',
    category: 'capability',
    priority: 9,
    agentId: 'workbench-orchestrator',
  },
  {
    id: insightId('workbench-orchestrator', 3),
    text: 'Intent classification system operational. Requests will be routed to specialized agents.',
    category: 'status',
    priority: 8,
    agentId: 'workbench-orchestrator',
  },
  {
    id: insightId('workbench-orchestrator', 4),
    text: 'Response aggregation pipeline ready. Will synthesize outputs from all council members.',
    category: 'coordination',
    priority: 7,
    agentId: 'workbench-orchestrator',
  },
  {
    id: insightId('workbench-orchestrator', 5),
    text: 'Monitoring all active agents across kingdom zones. System health nominal.',
    category: 'awareness',
    priority: 8,
    agentId: 'workbench-orchestrator',
  },
  {
    id: insightId('workbench-orchestrator', 6),
    text: 'Hub-and-spoke orchestration model engaged. Central coordination with specialized delegation.',
    category: 'capability',
    priority: 6,
    agentId: 'workbench-orchestrator',
  },
  {
    id: insightId('workbench-orchestrator', 7),
    text: 'Workflow state management active. Tracking all in-progress engineering sessions.',
    category: 'status',
    priority: 7,
    agentId: 'workbench-orchestrator',
  },
  {
    id: insightId('workbench-orchestrator', 8),
    text: 'Agent coordination protocols established. Ready for multi-step engineering workflows.',
    category: 'coordination',
    priority: 9,
    agentId: 'workbench-orchestrator',
  },
];

/**
 * Planner Agent insights
 * Source: AGENT_REGISTRY.md, AGENT_CAPABILITY_MAP.md
 * Role: Engineering planning, task structuring, prioritization
 */
const PLANNER_INSIGHTS: CouncilInsight[] = [
  {
    id: insightId('planner-agent', 1),
    text: 'Task decomposition ready — can break complex objectives into structured engineering plans.',
    category: 'capability',
    priority: 10,
    agentId: 'planner-agent',
  },
  {
    id: insightId('planner-agent', 2),
    text: 'Priority analysis engaged. Ready to sequence work for optimal development flow.',
    category: 'priority',
    priority: 9,
    agentId: 'planner-agent',
  },
  {
    id: insightId('planner-agent', 3),
    text: 'Development roadmap capabilities active. Can structure multi-phase project timelines.',
    category: 'capability',
    priority: 8,
    agentId: 'planner-agent',
  },
  {
    id: insightId('planner-agent', 4),
    text: 'Architecture suggestion mode available. Ready to recommend structural improvements.',
    category: 'capability',
    priority: 7,
    agentId: 'planner-agent',
  },
  {
    id: insightId('planner-agent', 5),
    text: 'Constraint analysis operational. Will identify blockers and dependencies in proposed work.',
    category: 'awareness',
    priority: 8,
    agentId: 'planner-agent',
  },
  {
    id: insightId('planner-agent', 6),
    text: 'Workflow structuring engaged. Can design multi-step development processes.',
    category: 'priority',
    priority: 6,
    agentId: 'planner-agent',
  },
  {
    id: insightId('planner-agent', 7),
    text: 'Engineering plan templates ready. Prepared for feature planning, refactoring, or debugging.',
    category: 'status',
    priority: 7,
    agentId: 'planner-agent',
  },
  {
    id: insightId('planner-agent', 8),
    text: 'Sprint decomposition available. Can break epics into actionable development tasks.',
    category: 'priority',
    priority: 8,
    agentId: 'planner-agent',
  },
];

/**
 * Builder Agent insights
 * Source: AGENT_REGISTRY.md, AGENT_CAPABILITY_MAP.md
 * Role: Implementation reasoning, code structures, module architecture
 */
const BUILDER_INSIGHTS: CouncilInsight[] = [
  {
    id: insightId('builder-agent', 1),
    text: 'Implementation reasoning online — ready to design code structures and propose solutions.',
    category: 'capability',
    priority: 10,
    agentId: 'builder-agent',
  },
  {
    id: insightId('builder-agent', 2),
    text: 'Module architecture analysis available. Can suggest optimal code organization patterns.',
    category: 'capability',
    priority: 9,
    agentId: 'builder-agent',
  },
  {
    id: insightId('builder-agent', 3),
    text: 'Code construction assistance ready. Prepared to help with implementation details.',
    category: 'execution',
    priority: 8,
    agentId: 'builder-agent',
  },
  {
    id: insightId('builder-agent', 4),
    text: 'Design pattern library loaded. Can recommend appropriate patterns for your use case.',
    category: 'capability',
    priority: 7,
    agentId: 'builder-agent',
  },
  {
    id: insightId('builder-agent', 5),
    text: 'Service logic expertise engaged. Ready to assist with backend implementation.',
    category: 'execution',
    priority: 8,
    agentId: 'builder-agent',
  },
  {
    id: insightId('builder-agent', 6),
    text: 'Feature implementation mode active. Can guide through end-to-end feature development.',
    category: 'execution',
    priority: 9,
    agentId: 'builder-agent',
  },
  {
    id: insightId('builder-agent', 7),
    text: 'Technical debt awareness enabled. Will flag potential issues during implementation.',
    category: 'awareness',
    priority: 6,
    agentId: 'builder-agent',
  },
  {
    id: insightId('builder-agent', 8),
    text: 'Code quality standards loaded. Ready to ensure implementations meet best practices.',
    category: 'status',
    priority: 7,
    agentId: 'builder-agent',
  },
];

/**
 * Select top N insights by priority for display
 */
function selectTopInsights(insights: CouncilInsight[], count: number = 3): CouncilInsight[] {
  return [...insights]
    .sort((a, b) => b.priority - a.priority)
    .slice(0, count);
}

/**
 * Create council member from base data
 */
function createCouncilMember(
  id: string,
  name: string,
  title: string,
  role: string,
  description: string,
  councilRole: CouncilRole,
  position: CouncilPosition,
  speechStyle: string,
  icon: string,
  themeColor: string,
  insights: CouncilInsight[]
): CouncilMember {
  return {
    id,
    name,
    title,
    role,
    description,
    status: 'active',
    avatar: `/avatars/${id}.svg`,
    icon,
    themeColor,
    councilRole,
    position,
    speechStyle,
    availableInsights: insights,
    displayedInsights: selectTopInsights(insights, 3),
  };
}

/**
 * The three core council members for The Little Council
 */
export const COUNCIL_MEMBERS: Record<string, CouncilMember> = {
  'workbench-orchestrator': createCouncilMember(
    'workbench-orchestrator',
    'Orchestron',
    'Workbench Orchestrator',
    'Primary System Coordinator',
    'Central orchestrator. Receives requests, classifies intent, coordinates workflows, and aggregates responses from all agents.',
    'coordinator',
    'center',
    'commanding, decisive, speaks in workflows and coordination',
    '👑',
    '#8b5cf6',
    WORKBENCH_INSIGHTS
  ),
  'planner-agent': createCouncilMember(
    'planner-agent',
    'Strategus',
    'Planner Agent',
    'Strategic Planning Voice',
    'Engineering planning and task structuring. Breaks complex objectives into tasks, creates engineering plans, and prioritizes work.',
    'strategist',
    'left',
    'tactical, decisive, uses structured planning language',
    '🎯',
    '#3b82f6',
    PLANNER_INSIGHTS
  ),
  'builder-agent': createCouncilMember(
    'builder-agent',
    'Fabricius',
    'Builder Agent',
    'Implementation & Execution Voice',
    'Implementation reasoning. Designs code structures, proposes module architecture, and assists in code construction.',
    'executor',
    'right',
    'technical but concise, speaks in implementation patterns',
    '🔨',
    '#22c55e',
    BUILDER_INSIGHTS
  ),
};

/**
 * The Little Council configuration
 */
export const LITTLE_COUNCIL_CONFIG: CouncilConfig = {
  id: 'little-council',
  name: 'The Little Council',
  description: 'A private strategic council for software engineering. Three voices: coordination, strategy, and execution.',
  members: [
    COUNCIL_MEMBERS['workbench-orchestrator'],
    COUNCIL_MEMBERS['planner-agent'],
    COUNCIL_MEMBERS['builder-agent'],
  ],
  theme: {
    chamberGlow: 'radial-gradient(ellipse at center, rgba(139, 92, 246, 0.1) 0%, transparent 70%)',
    accentColor: '#d4a853',
    ambientAnimation: true,
  },
};

/**
 * Get council member by ID
 */
export function getCouncilMember(id: string): CouncilMember | undefined {
  return COUNCIL_MEMBERS[id];
}

/**
 * Get all council members as array
 */
export function getAllCouncilMembers(): CouncilMember[] {
  return Object.values(COUNCIL_MEMBERS);
}

/**
 * Refresh displayed insights for a member (rotate to different items)
 */
export function rotateInsights(member: CouncilMember): CouncilMember {
  const current = member.displayedInsights.map(i => i.id);
  const available = member.availableInsights.filter(i => !current.includes(i.id));
  
  if (available.length === 0) {
    // All insights have been shown, reset to top priority
    return {
      ...member,
      displayedInsights: selectTopInsights(member.availableInsights, 3),
    };
  }
  
  // Replace one insight with a new one
  const newInsight = available[Math.floor(Math.random() * available.length)];
  const newDisplayed = [...member.displayedInsights.slice(1), newInsight];
  
  return {
    ...member,
    displayedInsights: newDisplayed,
  };
}

/**
 * Get council config
 */
export function getCouncilConfig(): CouncilConfig {
  return LITTLE_COUNCIL_CONFIG;
}
