/**
 * View Model Transformations
 * 
 * Transforms raw adapter data into view-specific shapes.
 * Each view (Kingdom, Council, Workbench) has dedicated projections.
 * 
 * Design principle: Frontend derivation over backend rewrites.
 * All view-specific logic lives here, keeping adapters pure data pipes.
 */

import type {
  SystemState,
  AgentState,
  TaskState,
  RouteState,
  LogEntry,
  ThreatState,
  SystemHealth,
} from './adapter-interfaces';

// ============================================================
// KINGDOM VIEW MODELS
// ============================================================

/**
 * District in the Kingdom view
 */
export interface KingdomDistrict {
  id: string;
  name: string;
  domain: 'planner' | 'builder' | 'workbench' | 'neutral';
  bounds: { x: number; y: number; width: number; height: number };
  agents: KingdomAgent[];
  landmarks: KingdomLandmark[];
  weather: 'clear' | 'cloudy' | 'stormy' | 'corrupted';
  health: 'healthy' | 'degraded' | 'critical' | 'offline';
  activityLevel: number; // 0-1 scale
}

/**
 * Agent representation in Kingdom view
 */
export interface KingdomAgent {
  id: string;
  name: string;
  position: { x: number; y: number };
  domain: AgentState['domain'];
  status: AgentState['status'];
  health: AgentState['health'];
  currentTask?: {
    id: string;
    title: string;
    progress?: number;
  };
  silhouette: {
    type: 'knight' | 'mage' | 'archer' | 'merchant' | 'scholar';
    roofShape: 'pointed' | 'flat' | 'domed' | 'gabled';
    scale: number;
  };
}

/**
 * Landmark in Kingdom view
 */
export interface KingdomLandmark {
  id: string;
  name: string;
  type: 'castle' | 'tower' | 'market' | 'forge' | 'library' | 'gate';
  position: { x: number; y: number };
  scale: number;
  glow?: string; // Hex color for emphasis
}

/**
 * Road connecting districts
 */
export interface KingdomRoad {
  id: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
  via?: Array<{ x: number; y: number }>;
  status: 'active' | 'inactive' | 'blocked';
  trafficLevel: number; // 0-1 scale
  messageCount?: number;
}

/**
 * Complete Kingdom view model
 */
export interface KingdomViewModel {
  districts: KingdomDistrict[];
  roads: KingdomRoad[];
  agents: KingdomAgent[];
  globalWeather: 'clear' | 'cloudy' | 'stormy' | 'corrupted';
  systemHealth: 'healthy' | 'degraded' | 'critical' | 'offline';
  timestamp: Date;
}

// ============================================================
// COUNCIL VIEW MODELS
// ============================================================

/**
 * Council member (agent represented in Council)
 */
export interface CouncilMember {
  id: string;
  name: string;
  title: string;
  role: 'chancellor' | 'advisor' | 'commander' | 'scribe' | 'observer';
  domain: AgentState['domain'];
  status: AgentState['status'];
  health: AgentState['health'];
  speaking: boolean;
  mood: 'neutral' | 'pleased' | 'concerned' | 'urgent';
  avatar?: string;
}

/**
 * Speech/decision item in Council
 */
export interface CouncilUtterance {
  id: string;
  memberId: string;
  memberName: string;
  type: 'statement' | 'question' | 'proposal' | 'vote' | 'announcement';
  content: string;
  timestamp: Date;
  reactionCounts?: {
    agree: number;
    disagree: number;
    question: number;
  };
}

/**
 * Active decision/proposal
 */
export interface CouncilDecision {
  id: string;
  title: string;
  description: string;
  proposedBy: string;
  status: 'deliberating' | 'voting' | 'passed' | 'rejected' | 'tabled';
  votes?: {
    for: string[];
    against: string[];
    abstain: string[];
  };
  relatedTaskIds: string[];
  createdAt: Date;
  resolvedAt?: Date;
}

/**
 * Chamber ambience state
 */
export interface CouncilAmbience {
  tension: 'calm' | 'focused' | 'tense' | 'critical';
  activity: 'quiet' | 'discussion' | 'debate' | 'urgent';
  pendingDecisions: number;
  recentActivity: boolean;
}

/**
 * Complete Council view model
 */
export interface CouncilViewModel {
  members: CouncilMember[];
  recentUtterances: CouncilUtterance[];
  activeDecisions: CouncilDecision[];
  ambience: CouncilAmbience;
  timestamp: Date;
}

// ============================================================
// WORKBENCH VIEW MODELS
// ============================================================

/**
 * Task card for Workbench
 */
export interface WorkbenchTask {
  id: string;
  title: string;
  description: string;
  status: TaskState['status'];
  priority: TaskState['priority'];
  assignedAgent?: {
    id: string;
    name: string;
  };
  progress?: number;
  duration?: {
    elapsed: number;
    estimated?: number;
  };
  logs: WorkbenchLogEntry[];
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
}

/**
 * Log entry for Workbench
 */
export interface WorkbenchLogEntry {
  id: string;
  timestamp: Date;
  level: LogEntry['level'];
  source: string;
  message: string;
  details?: string;
  isExpanded?: boolean;
}

/**
 * Route visualization for Workbench
 */
export interface WorkbenchRoute {
  id: string;
  name: string;
  from: { id: string; name: string };
  to: { id: string; name: string };
  status: RouteState['status'];
  metrics: {
    messageCount: number;
    latencyMs?: number;
    throughput?: number;
  };
}

/**
 * Alert/threat for Workbench
 */
export interface WorkbenchAlert {
  id: string;
  severity: ThreatState['severity'];
  title: string;
  description: string;
  category: ThreatState['category'];
  detectedAt: Date;
  affectedComponents: string[];
  isDismissed: boolean;
}

/**
 * System metrics for Workbench
 */
export interface WorkbenchMetrics {
  health: SystemHealth['overall'];
  uptime?: number;
  requestsPerMinute?: number;
  errorRate?: number;
  avgLatencyMs?: number;
  activeAgents: number;
  activeTasks: number;
  pendingTasks: number;
  failedTasks: number;
}

/**
 * Complete Workbench view model
 */
export interface WorkbenchViewModel {
  tasks: WorkbenchTask[];
  routes: WorkbenchRoute[];
  alerts: WorkbenchAlert[];
  logs: WorkbenchLogEntry[];
  metrics: WorkbenchMetrics;
  timestamp: Date;
}

// ============================================================
// TRANSFORMATION FUNCTIONS
// ============================================================

/**
 * Transform agent state to Kingdom agent
 */
export function toKingdomAgent(
  agent: AgentState, 
  tasks: TaskState[]
): KingdomAgent {
  const currentTask = tasks.find(t => t.id === agent.currentTaskId);
  
  // Derive silhouette from domain
  const silhouetteMap: Record<AgentState['domain'], KingdomAgent['silhouette']['type']> = {
    planner: 'mage',
    builder: 'knight',
    workbench: 'scholar',
    neutral: 'merchant',
  };
  
  const roofMap: Record<AgentState['domain'], KingdomAgent['silhouette']['roofShape']> = {
    planner: 'domed',
    builder: 'pointed',
    workbench: 'flat',
    neutral: 'gabled',
  };
  
  return {
    id: agent.id,
    name: agent.name,
    position: agent.position,
    domain: agent.domain,
    status: agent.status,
    health: agent.health,
    currentTask: currentTask ? {
      id: currentTask.id,
      title: currentTask.title,
      progress: currentTask.progress,
    } : undefined,
    silhouette: {
      type: silhouetteMap[agent.domain],
      roofShape: roofMap[agent.domain],
      scale: agent.status === 'active' ? 1.1 : 1.0,
    },
  };
}

/**
 * Transform route state to Kingdom road
 */
export function toKingdomRoad(
  route: RouteState,
  agents: AgentState[]
): KingdomRoad {
  const fromAgent = agents.find(a => a.id === route.fromAgentId);
  const toAgent = agents.find(a => a.id === route.toAgentId);
  
  return {
    id: route.id,
    from: fromAgent?.position ?? { x: 0, y: 0 },
    to: toAgent?.position ?? { x: 0, y: 0 },
    status: route.status === 'error' ? 'blocked' : 
            route.status === 'active' ? 'active' : 'inactive',
    trafficLevel: Math.min(route.messageCount / 100, 1),
    messageCount: route.messageCount,
  };
}

/**
 * Derive weather from system state
 */
export function deriveWeather(state: SystemState): SystemState['weather'] {
  const errorRate = state.health.metrics.errorRate ?? 0;
  const threatCount = state.threats.length;
  const criticalThreats = state.threats.filter(t => t.severity === 'critical').length;
  
  if (criticalThreats > 0 || errorRate > 0.5) return 'corrupted';
  if (threatCount > 3 || errorRate > 0.2) return 'stormy';
  if (threatCount > 0 || errorRate > 0.05) return 'cloudy';
  return 'clear';
}

/**
 * Transform system state to Kingdom view model
 */
export function toKingdomViewModel(state: SystemState): KingdomViewModel {
  const agents = state.agents.map(a => toKingdomAgent(a, state.tasks));
  const roads = state.routes.map(r => toKingdomRoad(r, state.agents));
  
  // Group agents by domain to create districts
  const domainGroups = new Map<AgentState['domain'], AgentState[]>();
  for (const agent of state.agents) {
    const group = domainGroups.get(agent.domain) ?? [];
    group.push(agent);
    domainGroups.set(agent.domain, group);
  }
  
  const districts: KingdomDistrict[] = Array.from(domainGroups.entries()).map(
    ([domain, domainAgents], index) => {
      const districtAgents = agents.filter(a => a.domain === domain);
      const districtHealth = domainAgents.every(a => a.health === 'healthy')
        ? 'healthy'
        : domainAgents.some(a => a.health === 'critical') 
          ? 'critical'
          : 'degraded';
      
      return {
        id: `district-${domain}`,
        name: `${domain.charAt(0).toUpperCase()}${domain.slice(1)} District`,
        domain,
        bounds: {
          x: index * 10,
          y: index * 10,
          width: 20,
          height: 20,
        },
        agents: districtAgents,
        landmarks: [], // Derived from configuration
        weather: state.weather,
        health: districtHealth,
        activityLevel: districtAgents.filter(a => a.status === 'active').length / 
                       Math.max(districtAgents.length, 1),
      };
    }
  );
  
  return {
    districts,
    roads,
    agents,
    globalWeather: state.weather,
    systemHealth: state.health.overall,
    timestamp: state.timestamp,
  };
}

/**
 * Transform agent state to Council member
 */
export function toCouncilMember(agent: AgentState): CouncilMember {
  const roleMap: Record<AgentState['domain'], CouncilMember['role']> = {
    planner: 'chancellor',
    builder: 'commander',
    workbench: 'scribe',
    neutral: 'advisor',
  };
  
  const titleMap: Record<AgentState['domain'], string> = {
    planner: 'Chief Strategist',
    builder: 'Master Builder',
    workbench: 'Technical Scribe',
    neutral: 'Neutral Advisor',
  };
  
  // Derive mood from status and health
  let mood: CouncilMember['mood'] = 'neutral';
  if (agent.health === 'critical') mood = 'urgent';
  else if (agent.health === 'degraded') mood = 'concerned';
  else if (agent.status === 'active') mood = 'pleased';
  
  return {
    id: agent.id,
    name: agent.name,
    title: titleMap[agent.domain],
    role: roleMap[agent.domain],
    domain: agent.domain,
    status: agent.status,
    health: agent.health,
    speaking: agent.status === 'active',
    mood,
  };
}

/**
 * Derive chamber ambience from system state
 */
export function deriveAmbience(state: SystemState): CouncilAmbience {
  const criticalThreats = state.threats.filter(t => t.severity === 'critical').length;
  const highPriorityTasks = state.tasks.filter(t => t.priority === 'critical' || t.priority === 'high').length;
  const activeAgents = state.agents.filter(a => a.status === 'active').length;
  
  let tension: CouncilAmbience['tension'] = 'calm';
  if (criticalThreats > 0) tension = 'critical';
  else if (highPriorityTasks > 3) tension = 'tense';
  else if (state.tasks.some(t => t.status === 'running')) tension = 'focused';
  
  let activity: CouncilAmbience['activity'] = 'quiet';
  if (criticalThreats > 0) activity = 'urgent';
  else if (activeAgents > 3) activity = 'debate';
  else if (activeAgents > 0) activity = 'discussion';
  
  return {
    tension,
    activity,
    pendingDecisions: state.tasks.filter(t => t.status === 'pending').length,
    recentActivity: activeAgents > 0,
  };
}

/**
 * Transform system state to Council view model
 */
export function toCouncilViewModel(state: SystemState): CouncilViewModel {
  const members = state.agents.map(toCouncilMember);
  
  // Convert recent logs to utterances
  const recentUtterances: CouncilUtterance[] = state.logs
    .slice(-10)
    .map(log => ({
      id: log.id,
      memberId: log.source,
      memberName: state.agents.find(a => a.id === log.source)?.name ?? log.source,
      type: log.level === 'error' ? 'announcement' as const : 'statement' as const,
      content: log.message,
      timestamp: log.timestamp,
    }));
  
  // Convert tasks to decisions
  const activeDecisions: CouncilDecision[] = state.tasks
    .filter(t => t.status === 'pending' || t.status === 'running')
    .map(task => ({
      id: task.id,
      title: task.title,
      description: task.description,
      proposedBy: task.assignedAgentId ?? 'system',
      status: task.status === 'running' ? 'deliberating' as const : 'voting' as const,
      relatedTaskIds: [task.id],
      createdAt: task.createdAt,
    }));
  
  return {
    members,
    recentUtterances,
    activeDecisions,
    ambience: deriveAmbience(state),
    timestamp: state.timestamp,
  };
}

/**
 * Transform task state to Workbench task
 */
export function toWorkbenchTask(
  task: TaskState,
  agents: AgentState[],
  logs: LogEntry[]
): WorkbenchTask {
  const assignedAgent = agents.find(a => a.id === task.assignedAgentId);
  const taskLogs = logs.filter(l => l.taskId === task.id);
  
  const elapsed = task.startedAt 
    ? (task.completedAt ?? new Date()).getTime() - task.startedAt.getTime()
    : 0;
  
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    assignedAgent: assignedAgent ? {
      id: assignedAgent.id,
      name: assignedAgent.name,
    } : undefined,
    progress: task.progress,
    duration: {
      elapsed,
      estimated: elapsed * (1 / Math.max(task.progress ?? 0.01, 0.01)),
    },
    logs: taskLogs.map(l => ({
      id: l.id,
      timestamp: l.timestamp,
      level: l.level,
      source: l.source,
      message: l.message,
      details: l.details,
    })),
    createdAt: task.createdAt,
    startedAt: task.startedAt,
    completedAt: task.completedAt,
  };
}

/**
 * Transform route to Workbench route
 */
export function toWorkbenchRoute(route: RouteState, agents: AgentState[]): WorkbenchRoute {
  const fromAgent = agents.find(a => a.id === route.fromAgentId);
  const toAgent = agents.find(a => a.id === route.toAgentId);
  
  return {
    id: route.id,
    name: route.name,
    from: {
      id: route.fromAgentId,
      name: fromAgent?.name ?? 'Unknown',
    },
    to: {
      id: route.toAgentId,
      name: toAgent?.name ?? 'Unknown',
    },
    status: route.status,
    metrics: {
      messageCount: route.messageCount,
      latencyMs: route.latencyMs,
    },
  };
}

/**
 * Transform threat to Workbench alert
 */
export function toWorkbenchAlert(threat: ThreatState): WorkbenchAlert {
  return {
    id: threat.id,
    severity: threat.severity,
    title: threat.title,
    description: threat.description,
    category: threat.category,
    detectedAt: threat.detectedAt,
    affectedComponents: [...threat.affectedAgentIds, ...threat.affectedTaskIds],
    isDismissed: false,
  };
}

/**
 * Transform system state to Workbench view model
 */
export function toWorkbenchViewModel(state: SystemState): WorkbenchViewModel {
  const tasks = state.tasks.map(t => toWorkbenchTask(t, state.agents, state.logs));
  const routes = state.routes.map(r => toWorkbenchRoute(r, state.agents));
  const alerts = state.threats.map(toWorkbenchAlert);
  
  const logs: WorkbenchLogEntry[] = state.logs.slice(-100).map(l => ({
    id: l.id,
    timestamp: l.timestamp,
    level: l.level,
    source: l.source,
    message: l.message,
    details: l.details,
  }));
  
  const metrics: WorkbenchMetrics = {
    health: state.health.overall,
    uptime: state.health.metrics.uptime,
    requestsPerMinute: state.health.metrics.requestsPerMinute,
    errorRate: state.health.metrics.errorRate,
    avgLatencyMs: state.health.metrics.avgLatencyMs,
    activeAgents: state.agents.filter(a => a.status === 'active').length,
    activeTasks: state.tasks.filter(t => t.status === 'running').length,
    pendingTasks: state.tasks.filter(t => t.status === 'pending' || t.status === 'queued').length,
    failedTasks: state.tasks.filter(t => t.status === 'failed').length,
  };
  
  return {
    tasks,
    routes,
    alerts,
    logs,
    metrics,
    timestamp: state.timestamp,
  };
}
