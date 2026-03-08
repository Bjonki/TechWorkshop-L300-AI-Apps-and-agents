/**
 * Shared State Projections
 * 
 * Transforms shared semantic state into view-specific representations.
 * 
 * Each view interprets the same underlying state differently:
 * - Kingdom: Spatial state (agents as entities on tiles, routes as roads)
 * - Council: Decision context (recommendations, priorities, activity)
 * - Workbench: Technical detail (metrics, logs, diagnostics)
 * 
 * These projections are pure functions that can be memoized.
 */

import {
  SharedSemanticState,
  AgentDomain,
  AgentPresence,
  TaskQuest,
  PipelineRoute,
  HealthWeatherState,
  FailureThreat,
  QuestPhase,
  QuestPriority,
  PresenceActivityType,
  WeatherCondition,
  ThreatSeverity,
  RouteHealthStatus,
  DOMAIN_COLORS,
  WEATHER_COLORS,
  QUEST_PRIORITY_COLORS,
  THREAT_SEVERITY_COLORS,
  ROUTE_HEALTH_COLORS,
} from './shared-semantic-types';

// ============================================================
// KINGDOM PROJECTIONS - Spatial State
// ============================================================

export interface KingdomAgentEntity {
  id: string;
  name: string;
  icon: string;
  color: string;
  zoneId: string;
  position: { x: number; y: number };
  tileCoords?: { col: number; row: number };
  activityState: 'moving' | 'working' | 'idle' | 'offline';
  destination?: { x: number; y: number };
  healthIndicator: 'good' | 'warn' | 'critical';
  currentQuestTitle?: string;
}

export interface KingdomRoadState {
  id: string;
  fromZone: string;
  toZone: string;
  isActive: boolean;
  flowDirection: 'forward' | 'backward' | 'both' | 'none';
  trafficLevel: 'high' | 'medium' | 'low' | 'none';
  healthColor: string;
}

export interface KingdomZoneWeather {
  zoneId: string;
  weatherIcon: string;
  weatherEffect: 'clear' | 'clouds' | 'rain' | 'storm';
  opacity: number;
}

export interface KingdomQuestMarker {
  id: string;
  zoneId: string;
  icon: string;
  priority: QuestPriority;
  title: string;
  progress: number;
}

export interface KingdomThreatOverlay {
  id: string;
  zoneId: string;
  severity: ThreatSeverity;
  pulseColor: string;
  icon: string;
}

export interface KingdomProjection {
  agents: KingdomAgentEntity[];
  roads: KingdomRoadState[];
  zoneWeather: KingdomZoneWeather[];
  questMarkers: KingdomQuestMarker[];
  threats: KingdomThreatOverlay[];
  globalWeather: {
    condition: WeatherCondition;
    icon: string;
    skyTint: string;
  };
}

export function projectKingdomState(state: SharedSemanticState): KingdomProjection {
  const domains = Array.from(state.domains.values());
  const presences = Array.from(state.presences.values());
  const quests = Array.from(state.quests.values());
  const routes = Array.from(state.routes.values());
  const threats = Array.from(state.threats.values()).filter(t => !t.isResolved);
  
  // Project agents
  const agents: KingdomAgentEntity[] = presences.map(presence => {
    const domain = state.domains.get(presence.agentId);
    const currentQuest = presence.currentTaskId 
      ? state.quests.get(presence.currentTaskId)
      : undefined;
    
    return {
      id: presence.agentId,
      name: domain?.name || presence.agentId,
      icon: domain?.icon || '🤖',
      color: domain?.color || '#8B5CF6',
      zoneId: presence.location.zoneId,
      position: presence.location.position,
      tileCoords: presence.location.tileCoords,
      activityState: mapActivityToKingdom(presence.activity),
      destination: presence.destination?.position,
      healthIndicator: presence.healthScore >= 90 ? 'good' : presence.healthScore >= 70 ? 'warn' : 'critical',
      currentQuestTitle: currentQuest?.kingdomObjective || currentQuest?.title,
    };
  });
  
  // Project roads
  const roads: KingdomRoadState[] = routes.map(route => {
    const fromDomain = domains.find(d => d.id === route.fromAgentId);
    const toDomain = domains.find(d => d.id === route.toAgentId);
    
    return {
      id: route.id,
      fromZone: fromDomain?.kingdomZone || 'castle',
      toZone: toDomain?.kingdomZone || 'marketplace',
      isActive: route.isActive,
      flowDirection: route.isActive ? 'forward' : 'none',
      trafficLevel: route.throughputPerMinute > 10 ? 'high' : route.throughputPerMinute > 5 ? 'medium' : route.throughputPerMinute > 0 ? 'low' : 'none',
      healthColor: ROUTE_HEALTH_COLORS[route.health],
    };
  });
  
  // Project zone weather
  const affectedZones = new Set(state.weather.affectedZoneIds);
  const zoneWeather: KingdomZoneWeather[] = domains.map(domain => ({
    zoneId: domain.kingdomZone,
    weatherIcon: affectedZones.has(domain.kingdomZone) ? getWeatherIcon(state.weather.condition) : '☀️',
    weatherEffect: affectedZones.has(domain.kingdomZone) ? mapWeatherToEffect(state.weather.condition) : 'clear',
    opacity: affectedZones.has(domain.kingdomZone) ? 0.7 : 0,
  }));
  
  // Project quest markers
  const questMarkers: KingdomQuestMarker[] = quests
    .filter(q => q.phase === 'in-progress' || q.phase === 'accepted')
    .map(quest => {
      const assignedDomain = state.domains.get(quest.assignedAgentIds[0]);
      return {
        id: quest.id,
        zoneId: assignedDomain?.kingdomZone || 'castle',
        icon: getQuestIcon(quest.priority),
        priority: quest.priority,
        title: quest.kingdomObjective || quest.title,
        progress: quest.progress,
      };
    });
  
  // Project threat overlays
  const threatOverlays: KingdomThreatOverlay[] = threats.map(threat => ({
    id: threat.id,
    zoneId: threat.sourceZoneId || 'castle',
    severity: threat.severity,
    pulseColor: THREAT_SEVERITY_COLORS[threat.severity],
    icon: getThreatIcon(threat.severity),
  }));
  
  return {
    agents,
    roads,
    zoneWeather,
    questMarkers,
    threats: threatOverlays,
    globalWeather: {
      condition: state.weather.condition,
      icon: getWeatherIcon(state.weather.condition),
      skyTint: WEATHER_COLORS[state.weather.condition],
    },
  };
}

// ============================================================
// COUNCIL PROJECTIONS - Decision Context
// ============================================================

export interface CouncilAgentSeat {
  agentId: string;
  name: string;
  title: string;
  icon: string;
  color: string;
  presenceState: 'active' | 'listening' | 'thinking' | 'speaking' | 'idle' | 'offline';
  currentActivity?: string;
  healthScore: number;
  activeQuestCount: number;
}

export interface CouncilQuestBrief {
  id: string;
  title: string;
  priority: QuestPriority;
  priorityColor: string;
  phase: QuestPhase;
  assignedAgents: string[];
  progress: number;
  isPendingDecision: boolean;
  recommendedAction?: string;
}

export interface CouncilSystemStatus {
  overallHealth: number;
  weatherCondition: WeatherCondition;
  weatherMessage: string;
  activeThreats: number;
  criticalThreats: number;
  trendDirection: 'improving' | 'stable' | 'worsening';
}

export interface CouncilRouteSummary {
  activeRoutes: number;
  totalRoutes: number;
  healthyRoutes: number;
  degradedRoutes: number;
}

export interface CouncilProjection {
  seats: CouncilAgentSeat[];
  pendingQuests: CouncilQuestBrief[];
  activeQuests: CouncilQuestBrief[];
  systemStatus: CouncilSystemStatus;
  routeSummary: CouncilRouteSummary;
}

export function projectCouncilState(state: SharedSemanticState): CouncilProjection {
  const domains = Array.from(state.domains.values());
  const presences = Array.from(state.presences.values());
  const quests = Array.from(state.quests.values());
  const routes = Array.from(state.routes.values());
  const threats = Array.from(state.threats.values()).filter(t => !t.isResolved);
  
  // Project agent seats
  const seats: CouncilAgentSeat[] = presences.map(presence => {
    const domain = state.domains.get(presence.agentId);
    const agentQuests = quests.filter(q => 
      q.assignedAgentIds.includes(presence.agentId) && 
      (q.phase === 'in-progress' || q.phase === 'accepted')
    );
    
    return {
      agentId: presence.agentId,
      name: domain?.name || presence.agentId,
      title: domain?.description || 'Agent',
      icon: domain?.icon || '🤖',
      color: domain?.color || '#8B5CF6',
      presenceState: mapActivityToCouncil(presence.activity),
      currentActivity: presence.message,
      healthScore: presence.healthScore,
      activeQuestCount: agentQuests.length,
    };
  });
  
  // Project quests
  const allQuestBriefs: CouncilQuestBrief[] = quests.map(quest => ({
    id: quest.id,
    title: quest.title,
    priority: quest.priority,
    priorityColor: QUEST_PRIORITY_COLORS[quest.priority],
    phase: quest.phase,
    assignedAgents: quest.assignedAgentIds,
    progress: quest.progress,
    isPendingDecision: quest.phase === 'proposed',
    recommendedAction: quest.councilRecommendationId ? 'Review recommendation' : undefined,
  }));
  
  const pendingQuests = allQuestBriefs.filter(q => q.isPendingDecision);
  const activeQuests = allQuestBriefs.filter(q => 
    q.phase === 'in-progress' || q.phase === 'accepted' || q.phase === 'blocked'
  );
  
  // System status
  const systemStatus: CouncilSystemStatus = {
    overallHealth: state.weather.overallScore,
    weatherCondition: state.weather.condition,
    weatherMessage: state.weather.message,
    activeThreats: threats.length,
    criticalThreats: threats.filter(t => t.severity === 'catastrophic' || t.severity === 'severe').length,
    trendDirection: state.weather.trend,
  };
  
  // Route summary
  const routeSummary: CouncilRouteSummary = {
    activeRoutes: routes.filter(r => r.isActive).length,
    totalRoutes: routes.length,
    healthyRoutes: routes.filter(r => r.health === 'healthy').length,
    degradedRoutes: routes.filter(r => r.health === 'degraded' || r.health === 'failing').length,
  };
  
  return {
    seats,
    pendingQuests,
    activeQuests,
    systemStatus,
    routeSummary,
  };
}

// ============================================================
// WORKBENCH PROJECTIONS - Technical Detail
// ============================================================

export interface WorkbenchAgentMetrics {
  agentId: string;
  name: string;
  domain: string;
  status: string;
  healthScore: number;
  currentTaskId?: string;
  taskCount: number;
  inboundRoutes: number;
  outboundRoutes: number;
  avgLatencyMs: number;
  errorRate: number;
  lastActivityMs: number;
}

export interface WorkbenchTaskDetail {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  assignedAgents: string[];
  progress: number;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  estimatedMinutes?: number;
  actualMinutes?: number;
  tags: string[];
  errorMessage?: string;
}

export interface WorkbenchRouteDetail {
  id: string;
  name: string;
  fromAgent: string;
  toAgent: string;
  flowType: string;
  health: RouteHealthStatus;
  healthColor: string;
  isActive: boolean;
  messageCount: number;
  avgLatencyMs: number;
  errorRate: number;
  throughputPerMinute: number;
  lastMessageAt?: Date;
}

export interface WorkbenchThreatDetail {
  id: string;
  type: string;
  severity: ThreatSeverity;
  severityColor: string;
  title: string;
  description: string;
  sourceAgent?: string;
  sourceZone?: string;
  detectedAt: Date;
  acknowledgedAt?: Date;
  isAcknowledged: boolean;
  isResolved: boolean;
  suggestedActions: string[];
  affectedRoutes: string[];
  affectedTasks: string[];
}

export interface WorkbenchSystemDiagnostics {
  overallScore: number;
  latencyScore: number;
  errorScore: number;
  availabilityScore: number;
  weatherCondition: WeatherCondition;
  weatherTrend: string;
  activeIncidents: number;
  totalAgents: number;
  activeAgents: number;
  totalRoutes: number;
  activeRoutes: number;
  totalTasks: number;
  activeTasks: number;
  completedTasks: number;
  failedTasks: number;
}

export interface WorkbenchProjection {
  agents: WorkbenchAgentMetrics[];
  tasks: WorkbenchTaskDetail[];
  routes: WorkbenchRouteDetail[];
  threats: WorkbenchThreatDetail[];
  diagnostics: WorkbenchSystemDiagnostics;
}

export function projectWorkbenchState(state: SharedSemanticState): WorkbenchProjection {
  const domains = Array.from(state.domains.values());
  const presences = Array.from(state.presences.values());
  const quests = Array.from(state.quests.values());
  const routes = Array.from(state.routes.values());
  const threats = Array.from(state.threats.values());
  
  // Project agent metrics
  const agents: WorkbenchAgentMetrics[] = presences.map(presence => {
    const domain = state.domains.get(presence.agentId);
    const agentRoutes = routes.filter(r => 
      r.fromAgentId === presence.agentId || r.toAgentId === presence.agentId
    );
    const inbound = routes.filter(r => r.toAgentId === presence.agentId);
    const outbound = routes.filter(r => r.fromAgentId === presence.agentId);
    const taskCount = quests.filter(q => q.assignedAgentIds.includes(presence.agentId)).length;
    
    return {
      agentId: presence.agentId,
      name: domain?.name || presence.agentId,
      domain: domain?.type || 'unknown',
      status: presence.activity,
      healthScore: presence.healthScore,
      currentTaskId: presence.currentTaskId,
      taskCount,
      inboundRoutes: inbound.length,
      outboundRoutes: outbound.length,
      avgLatencyMs: agentRoutes.length > 0 
        ? Math.round(agentRoutes.reduce((sum, r) => sum + r.avgLatencyMs, 0) / agentRoutes.length)
        : 0,
      errorRate: agentRoutes.length > 0
        ? agentRoutes.reduce((sum, r) => sum + r.errorRate, 0) / agentRoutes.length
        : 0,
      lastActivityMs: Date.now() - presence.lastActivityAt.getTime(),
    };
  });
  
  // Project task details
  const tasks: WorkbenchTaskDetail[] = quests.map(quest => ({
    id: quest.id,
    title: quest.title,
    description: quest.description,
    status: quest.phase,
    priority: quest.priority,
    assignedAgents: quest.assignedAgentIds,
    progress: quest.progress,
    createdAt: quest.createdAt,
    startedAt: quest.startedAt,
    completedAt: quest.completedAt,
    estimatedMinutes: quest.estimatedMinutes,
    actualMinutes: quest.actualMinutes,
    tags: quest.tags,
    errorMessage: quest.errorMessage,
  }));
  
  // Project route details
  const routeDetails: WorkbenchRouteDetail[] = routes.map(route => ({
    id: route.id,
    name: route.name,
    fromAgent: route.fromAgentId,
    toAgent: route.toAgentId,
    flowType: route.flowType,
    health: route.health,
    healthColor: ROUTE_HEALTH_COLORS[route.health],
    isActive: route.isActive,
    messageCount: route.messageCount,
    avgLatencyMs: route.avgLatencyMs,
    errorRate: route.errorRate,
    throughputPerMinute: route.throughputPerMinute,
    lastMessageAt: route.lastMessageAt,
  }));
  
  // Project threat details
  const threatDetails: WorkbenchThreatDetail[] = threats.map(threat => ({
    id: threat.id,
    type: threat.type,
    severity: threat.severity,
    severityColor: THREAT_SEVERITY_COLORS[threat.severity],
    title: threat.title,
    description: threat.description,
    sourceAgent: threat.sourceAgentId,
    sourceZone: threat.sourceZoneId,
    detectedAt: threat.detectedAt,
    acknowledgedAt: threat.acknowledgedAt,
    isAcknowledged: threat.isAcknowledged,
    isResolved: threat.isResolved,
    suggestedActions: threat.suggestedActions,
    affectedRoutes: threat.affectedRouteIds,
    affectedTasks: threat.affectedQuestIds,
  }));
  
  // System diagnostics
  const activeTasks = quests.filter(q => q.phase === 'in-progress' || q.phase === 'accepted');
  const completedTasks = quests.filter(q => q.phase === 'completed');
  const failedTasks = quests.filter(q => q.phase === 'failed');
  const activeAgents = presences.filter(p => p.activity !== 'offline' && p.activity !== 'idle');
  
  const diagnostics: WorkbenchSystemDiagnostics = {
    overallScore: state.weather.overallScore,
    latencyScore: state.weather.latencyScore,
    errorScore: state.weather.errorScore,
    availabilityScore: state.weather.availabilityScore,
    weatherCondition: state.weather.condition,
    weatherTrend: state.weather.trend,
    activeIncidents: threats.filter(t => !t.isResolved).length,
    totalAgents: presences.length,
    activeAgents: activeAgents.length,
    totalRoutes: routes.length,
    activeRoutes: routes.filter(r => r.isActive).length,
    totalTasks: quests.length,
    activeTasks: activeTasks.length,
    completedTasks: completedTasks.length,
    failedTasks: failedTasks.length,
  };
  
  return {
    agents,
    tasks,
    routes: routeDetails,
    threats: threatDetails,
    diagnostics,
  };
}

// ============================================================
// HELPER FUNCTIONS
// ============================================================

function mapActivityToKingdom(activity: PresenceActivityType): 'moving' | 'working' | 'idle' | 'offline' {
  switch (activity) {
    case 'traveling':
      return 'moving';
    case 'processing':
    case 'executing':
    case 'reviewing':
    case 'communicating':
      return 'working';
    case 'offline':
      return 'offline';
    default:
      return 'idle';
  }
}

function mapActivityToCouncil(activity: PresenceActivityType): 'active' | 'listening' | 'thinking' | 'speaking' | 'idle' | 'offline' {
  switch (activity) {
    case 'executing':
    case 'processing':
      return 'active';
    case 'waiting':
      return 'listening';
    case 'reviewing':
      return 'thinking';
    case 'communicating':
      return 'speaking';
    case 'offline':
      return 'offline';
    default:
      return 'idle';
  }
}

function getWeatherIcon(condition: WeatherCondition): string {
  switch (condition) {
    case 'clear': return '☀️';
    case 'cloudy': return '⛅';
    case 'rainy': return '🌧️';
    case 'stormy': return '⛈️';
    case 'hazardous': return '🌪️';
  }
}

function mapWeatherToEffect(condition: WeatherCondition): 'clear' | 'clouds' | 'rain' | 'storm' {
  switch (condition) {
    case 'clear': return 'clear';
    case 'cloudy': return 'clouds';
    case 'rainy': return 'rain';
    case 'stormy':
    case 'hazardous':
      return 'storm';
  }
}

function getQuestIcon(priority: QuestPriority): string {
  switch (priority) {
    case 'legendary': return '⭐';
    case 'epic': return '🔮';
    case 'rare': return '💎';
    case 'common': return '📜';
  }
}

function getThreatIcon(severity: ThreatSeverity): string {
  switch (severity) {
    case 'catastrophic': return '💀';
    case 'severe': return '🔥';
    case 'moderate': return '⚠️';
    case 'minor': return '💡';
  }
}
