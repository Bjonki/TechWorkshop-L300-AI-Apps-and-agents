/**
 * Shared Semantic Adapter
 * 
 * Single source of truth for semantic state across all views.
 * This adapter is designed to be replaceable - swap out mock data
 * for real API calls without changing view code.
 * 
 * Pattern:
 * - Views import the adapter singleton
 * - Call getState() or specific getters
 * - Subscribe to updates via onChange
 * 
 * Future: Replace with WebSocket/API adapter implementing same interface.
 */

import {
  AgentDomain,
  AgentDomainType,
  AgentPresence,
  PresenceActivityType,
  TaskQuest,
  QuestPhase,
  QuestPriority,
  PipelineRoute,
  RouteFlowType,
  RouteHealthStatus,
  HealthWeatherState,
  WeatherCondition,
  FailureThreat,
  ThreatSeverity,
  ThreatType,
  WorkbenchInspectionTarget,
  SharedSemanticState,
  DOMAIN_COLORS,
} from './shared-semantic-types';

// ============================================================
// ADAPTER INTERFACE
// ============================================================

export interface SemanticAdapterInterface {
  // State access
  getState(): SharedSemanticState;
  
  // Entity getters
  getDomains(): AgentDomain[];
  getDomain(id: string): AgentDomain | undefined;
  getPresences(): AgentPresence[];
  getPresence(agentId: string): AgentPresence | undefined;
  getQuests(): TaskQuest[];
  getQuest(id: string): TaskQuest | undefined;
  getRoutes(): PipelineRoute[];
  getRoute(id: string): PipelineRoute | undefined;
  getWeather(): HealthWeatherState;
  getThreats(): FailureThreat[];
  getThreat(id: string): FailureThreat | undefined;
  
  // Filtered queries
  getActiveQuests(): TaskQuest[];
  getQuestsByAgent(agentId: string): TaskQuest[];
  getRoutesByAgent(agentId: string): PipelineRoute[];
  getActiveThreats(): FailureThreat[];
  
  // Inspection
  setInspectionTarget(target: WorkbenchInspectionTarget | undefined): void;
  getInspectionTarget(): WorkbenchInspectionTarget | undefined;
  
  // Subscriptions
  subscribe(callback: (state: SharedSemanticState) => void): () => void;
  
  // Simulation (for demo)
  startSimulation(): void;
  stopSimulation(): void;
}

// ============================================================
// MOCK DATA
// ============================================================

const MOCK_DOMAINS: AgentDomain[] = [
  {
    id: 'orchestrator',
    type: 'orchestration',
    name: 'Sovereign Orchestrator',
    description: 'Coordinates all agent activities and task delegation',
    capabilities: ['task-routing', 'agent-coordination', 'workflow-management'],
    color: DOMAIN_COLORS.orchestration,
    icon: '👑',
    kingdomZone: 'castle',
  },
  {
    id: 'product-advisor',
    type: 'commerce',
    name: 'Product Advisor',
    description: 'Manages product recommendations and inventory queries',
    capabilities: ['product-search', 'recommendations', 'inventory-check'],
    color: DOMAIN_COLORS.commerce,
    icon: '🛒',
    kingdomZone: 'marketplace',
  },
  {
    id: 'knowledge-keeper',
    type: 'knowledge',
    name: 'Knowledge Keeper',
    description: 'Retrieves and synthesizes information from knowledge bases',
    capabilities: ['document-search', 'qa', 'summarization'],
    color: DOMAIN_COLORS.knowledge,
    icon: '📚',
    kingdomZone: 'library',
  },
  {
    id: 'builder-agent',
    type: 'integration',
    name: 'Master Builder',
    description: 'Constructs and integrates system components',
    capabilities: ['code-generation', 'system-integration', 'deployment'],
    color: DOMAIN_COLORS.integration,
    icon: '⚒️',
    kingdomZone: 'forge',
  },
  {
    id: 'sentinel',
    type: 'security',
    name: 'Sentinel Guardian',
    description: 'Monitors security and validates system integrity',
    capabilities: ['threat-detection', 'access-control', 'audit'],
    color: DOMAIN_COLORS.security,
    icon: '🛡️',
    kingdomZone: 'watchtower',
  },
  {
    id: 'strategist',
    type: 'analytics',
    name: 'Royal Strategist',
    description: 'Analyzes data and provides strategic insights',
    capabilities: ['data-analysis', 'trend-detection', 'forecasting'],
    color: DOMAIN_COLORS.analytics,
    icon: '🎯',
    kingdomZone: 'war-room',
  },
];

const MOCK_PRESENCES: AgentPresence[] = [
  {
    agentId: 'orchestrator',
    activity: 'processing',
    location: { zoneId: 'castle', position: { x: 400, y: 300 } },
    currentTaskId: 'quest-001',
    startedAt: new Date(Date.now() - 3600000),
    lastActivityAt: new Date(),
    message: 'Coordinating product search workflow',
    healthScore: 98,
  },
  {
    agentId: 'product-advisor',
    activity: 'executing',
    location: { zoneId: 'marketplace', position: { x: 600, y: 400 } },
    currentTaskId: 'quest-002',
    startedAt: new Date(Date.now() - 1800000),
    lastActivityAt: new Date(),
    message: 'Searching product catalog',
    healthScore: 95,
  },
  {
    agentId: 'knowledge-keeper',
    activity: 'idle',
    location: { zoneId: 'library', position: { x: 200, y: 400 } },
    startedAt: new Date(Date.now() - 7200000),
    lastActivityAt: new Date(Date.now() - 300000),
    message: 'Awaiting knowledge queries',
    healthScore: 100,
  },
  {
    agentId: 'builder-agent',
    activity: 'executing',
    location: { zoneId: 'forge', position: { x: 700, y: 200 } },
    currentTaskId: 'quest-003',
    startedAt: new Date(Date.now() - 900000),
    lastActivityAt: new Date(),
    message: 'Building API integration',
    healthScore: 92,
  },
  {
    agentId: 'sentinel',
    activity: 'processing',
    location: { zoneId: 'watchtower', position: { x: 100, y: 200 } },
    startedAt: new Date(Date.now() - 600000),
    lastActivityAt: new Date(),
    message: 'Scanning for threats',
    healthScore: 100,
  },
  {
    agentId: 'strategist',
    activity: 'reviewing',
    location: { zoneId: 'war-room', position: { x: 400, y: 500 } },
    currentTaskId: 'quest-004',
    startedAt: new Date(Date.now() - 2400000),
    lastActivityAt: new Date(),
    message: 'Analyzing sales trends',
    healthScore: 88,
  },
];

const MOCK_QUESTS: TaskQuest[] = [
  {
    id: 'quest-001',
    title: 'Customer Product Discovery',
    description: 'Help customer find wireless headphones matching their preferences',
    phase: 'in-progress',
    priority: 'epic',
    assignedAgentIds: ['orchestrator', 'product-advisor'],
    createdAt: new Date(Date.now() - 3600000),
    acceptedAt: new Date(Date.now() - 3500000),
    startedAt: new Date(Date.now() - 3400000),
    progress: 65,
    estimatedMinutes: 5,
    tags: ['customer-service', 'product-search'],
    kingdomObjective: 'Retrieve treasure from Marketplace',
    councilRecommendationId: 'rec-001',
  },
  {
    id: 'quest-002',
    title: 'Inventory Sync',
    description: 'Synchronize product inventory with external supplier system',
    phase: 'in-progress',
    priority: 'rare',
    assignedAgentIds: ['product-advisor', 'builder-agent'],
    createdAt: new Date(Date.now() - 1800000),
    startedAt: new Date(Date.now() - 1700000),
    progress: 40,
    estimatedMinutes: 15,
    tags: ['integration', 'inventory'],
    kingdomObjective: 'Forge supply chain links',
  },
  {
    id: 'quest-003',
    title: 'API Gateway Enhancement',
    description: 'Build new API gateway endpoint for mobile app',
    phase: 'in-progress',
    priority: 'epic',
    assignedAgentIds: ['builder-agent'],
    createdAt: new Date(Date.now() - 86400000),
    acceptedAt: new Date(Date.now() - 86000000),
    startedAt: new Date(Date.now() - 85000000),
    progress: 78,
    estimatedMinutes: 120,
    actualMinutes: 95,
    tags: ['development', 'api'],
    kingdomObjective: 'Construct new bridge to Mobile Realm',
  },
  {
    id: 'quest-004',
    title: 'Weekly Analytics Report',
    description: 'Generate comprehensive weekly sales and engagement analytics',
    phase: 'in-progress',
    priority: 'common',
    assignedAgentIds: ['strategist'],
    createdAt: new Date(Date.now() - 7200000),
    startedAt: new Date(Date.now() - 7000000),
    progress: 25,
    estimatedMinutes: 30,
    tags: ['analytics', 'reporting'],
    kingdomObjective: 'Map the Kingdom\'s prosperity',
  },
  {
    id: 'quest-005',
    title: 'Security Audit Scan',
    description: 'Perform scheduled security vulnerability scan',
    phase: 'completed',
    priority: 'legendary',
    assignedAgentIds: ['sentinel'],
    createdAt: new Date(Date.now() - 172800000),
    acceptedAt: new Date(Date.now() - 172700000),
    startedAt: new Date(Date.now() - 172600000),
    completedAt: new Date(Date.now() - 86400000),
    progress: 100,
    estimatedMinutes: 60,
    actualMinutes: 52,
    tags: ['security', 'audit'],
    kingdomObjective: 'Patrol all Kingdom borders',
  },
  {
    id: 'quest-006',
    title: 'Knowledge Base Update',
    description: 'Update product documentation with new feature guides',
    phase: 'proposed',
    priority: 'rare',
    assignedAgentIds: ['knowledge-keeper'],
    createdAt: new Date(),
    progress: 0,
    estimatedMinutes: 45,
    tags: ['documentation', 'knowledge'],
    kingdomObjective: 'Inscribe new scrolls in the Library',
    councilRecommendationId: 'rec-002',
  },
];

const MOCK_ROUTES: PipelineRoute[] = [
  {
    id: 'route-001',
    name: 'Orchestrator → Product Advisor',
    fromAgentId: 'orchestrator',
    toAgentId: 'product-advisor',
    flowType: 'request',
    health: 'healthy',
    isActive: true,
    lastMessageAt: new Date(),
    messageCount: 1247,
    avgLatencyMs: 45,
    errorRate: 0.002,
    throughputPerMinute: 12,
    kingdomRoadId: 'castle-to-marketplace',
  },
  {
    id: 'route-002',
    name: 'Product Advisor → Orchestrator',
    fromAgentId: 'product-advisor',
    toAgentId: 'orchestrator',
    flowType: 'response',
    health: 'healthy',
    isActive: true,
    lastMessageAt: new Date(),
    messageCount: 1245,
    avgLatencyMs: 38,
    errorRate: 0.001,
    throughputPerMinute: 12,
    kingdomRoadId: 'marketplace-to-castle',
  },
  {
    id: 'route-003',
    name: 'Orchestrator → Knowledge Keeper',
    fromAgentId: 'orchestrator',
    toAgentId: 'knowledge-keeper',
    flowType: 'request',
    health: 'healthy',
    isActive: false,
    lastMessageAt: new Date(Date.now() - 300000),
    messageCount: 523,
    avgLatencyMs: 62,
    errorRate: 0.005,
    throughputPerMinute: 0,
    kingdomRoadId: 'castle-to-library',
  },
  {
    id: 'route-004',
    name: 'Builder → Orchestrator',
    fromAgentId: 'builder-agent',
    toAgentId: 'orchestrator',
    flowType: 'handoff',
    health: 'degraded',
    isActive: true,
    lastMessageAt: new Date(),
    messageCount: 89,
    avgLatencyMs: 156,
    errorRate: 0.08,
    throughputPerMinute: 2,
    kingdomRoadId: 'forge-to-castle',
  },
  {
    id: 'route-005',
    name: 'Sentinel → Strategist',
    fromAgentId: 'sentinel',
    toAgentId: 'strategist',
    flowType: 'broadcast',
    health: 'healthy',
    isActive: true,
    lastMessageAt: new Date(),
    messageCount: 412,
    avgLatencyMs: 28,
    errorRate: 0,
    throughputPerMinute: 5,
    kingdomRoadId: 'watchtower-to-warroom',
  },
];

const MOCK_WEATHER: HealthWeatherState = {
  id: 'weather-current',
  condition: 'cloudy',
  trend: 'improving',
  affectedZoneIds: ['forge'],
  affectedAgentIds: ['builder-agent'],
  overallScore: 87,
  latencyScore: 78,
  errorScore: 92,
  availabilityScore: 91,
  message: 'Mild turbulence in the Forge district - integration delays',
  startedAt: new Date(Date.now() - 1800000),
  estimatedResolutionAt: new Date(Date.now() + 900000),
  activeIncidentIds: ['threat-001'],
  impactedQuestIds: ['quest-003'],
};

const MOCK_THREATS: FailureThreat[] = [
  {
    id: 'threat-001',
    type: 'timeout',
    severity: 'moderate',
    title: 'External API Latency',
    description: 'Third-party supplier API responding slowly',
    sourceAgentId: 'builder-agent',
    sourceZoneId: 'forge',
    affectedRouteIds: ['route-004'],
    affectedQuestIds: ['quest-003'],
    detectedAt: new Date(Date.now() - 1800000),
    isAcknowledged: true,
    acknowledgedAt: new Date(Date.now() - 1700000),
    isResolved: false,
    suggestedActions: [
      'Enable request caching',
      'Increase timeout threshold',
      'Contact supplier support',
    ],
    metadata: { avgLatencyMs: 1250, timeoutCount: 3 },
  },
  {
    id: 'threat-002',
    type: 'error',
    severity: 'minor',
    title: 'Validation Warning',
    description: 'Intermittent schema validation errors in product data',
    sourceAgentId: 'product-advisor',
    sourceZoneId: 'marketplace',
    affectedRouteIds: [],
    affectedQuestIds: [],
    detectedAt: new Date(Date.now() - 86400000),
    isAcknowledged: true,
    acknowledgedAt: new Date(Date.now() - 86300000),
    isResolved: true,
    resolvedAt: new Date(Date.now() - 43200000),
    suggestedActions: [],
  },
];

// ============================================================
// MOCK ADAPTER IMPLEMENTATION
// ============================================================

class SharedSemanticAdapter implements SemanticAdapterInterface {
  private state: SharedSemanticState;
  private subscribers: Set<(state: SharedSemanticState) => void> = new Set();
  private simulationInterval?: ReturnType<typeof setInterval>;
  
  constructor() {
    this.state = this.buildInitialState();
  }
  
  private buildInitialState(): SharedSemanticState {
    const domains = new Map<string, AgentDomain>();
    MOCK_DOMAINS.forEach(d => domains.set(d.id, d));
    
    const presences = new Map<string, AgentPresence>();
    MOCK_PRESENCES.forEach(p => presences.set(p.agentId, p));
    
    const quests = new Map<string, TaskQuest>();
    MOCK_QUESTS.forEach(q => quests.set(q.id, q));
    
    const routes = new Map<string, PipelineRoute>();
    MOCK_ROUTES.forEach(r => routes.set(r.id, r));
    
    const threats = new Map<string, FailureThreat>();
    MOCK_THREATS.forEach(t => threats.set(t.id, t));
    
    return {
      domains,
      presences,
      quests,
      routes,
      weather: MOCK_WEATHER,
      threats,
      lastUpdated: new Date(),
      version: 1,
    };
  }
  
  // State access
  getState(): SharedSemanticState {
    return this.state;
  }
  
  // Entity getters
  getDomains(): AgentDomain[] {
    return Array.from(this.state.domains.values());
  }
  
  getDomain(id: string): AgentDomain | undefined {
    return this.state.domains.get(id);
  }
  
  getPresences(): AgentPresence[] {
    return Array.from(this.state.presences.values());
  }
  
  getPresence(agentId: string): AgentPresence | undefined {
    return this.state.presences.get(agentId);
  }
  
  getQuests(): TaskQuest[] {
    return Array.from(this.state.quests.values());
  }
  
  getQuest(id: string): TaskQuest | undefined {
    return this.state.quests.get(id);
  }
  
  getRoutes(): PipelineRoute[] {
    return Array.from(this.state.routes.values());
  }
  
  getRoute(id: string): PipelineRoute | undefined {
    return this.state.routes.get(id);
  }
  
  getWeather(): HealthWeatherState {
    return this.state.weather;
  }
  
  getThreats(): FailureThreat[] {
    return Array.from(this.state.threats.values());
  }
  
  getThreat(id: string): FailureThreat | undefined {
    return this.state.threats.get(id);
  }
  
  // Filtered queries
  getActiveQuests(): TaskQuest[] {
    return this.getQuests().filter(q => 
      q.phase === 'in-progress' || q.phase === 'accepted' || q.phase === 'blocked'
    );
  }
  
  getQuestsByAgent(agentId: string): TaskQuest[] {
    return this.getQuests().filter(q => q.assignedAgentIds.includes(agentId));
  }
  
  getRoutesByAgent(agentId: string): PipelineRoute[] {
    return this.getRoutes().filter(r => 
      r.fromAgentId === agentId || r.toAgentId === agentId
    );
  }
  
  getActiveThreats(): FailureThreat[] {
    return this.getThreats().filter(t => !t.isResolved);
  }
  
  // Inspection
  setInspectionTarget(target: WorkbenchInspectionTarget | undefined): void {
    this.state = {
      ...this.state,
      inspectionTarget: target,
      lastUpdated: new Date(),
      version: this.state.version + 1,
    };
    this.notifySubscribers();
  }
  
  getInspectionTarget(): WorkbenchInspectionTarget | undefined {
    return this.state.inspectionTarget;
  }
  
  // Subscriptions
  subscribe(callback: (state: SharedSemanticState) => void): () => void {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }
  
  private notifySubscribers(): void {
    this.subscribers.forEach(cb => cb(this.state));
  }
  
  // Simulation for demo
  startSimulation(): void {
    if (this.simulationInterval) return;
    
    this.simulationInterval = setInterval(() => {
      this.tickSimulation();
    }, 2000);
  }
  
  stopSimulation(): void {
    if (this.simulationInterval) {
      clearInterval(this.simulationInterval);
      this.simulationInterval = undefined;
    }
  }
  
  private tickSimulation(): void {
    // Update quest progress
    const quests = new Map(this.state.quests);
    quests.forEach((quest, id) => {
      if (quest.phase === 'in-progress' && quest.progress < 100) {
        const delta = Math.random() * 5;
        const newProgress = Math.min(100, quest.progress + delta);
        quests.set(id, {
          ...quest,
          progress: Math.round(newProgress),
        });
      }
    });
    
    // Update presences
    const presences = new Map(this.state.presences);
    presences.forEach((presence, agentId) => {
      presences.set(agentId, {
        ...presence,
        lastActivityAt: new Date(),
      });
    });
    
    // Update route message counts
    const routes = new Map(this.state.routes);
    routes.forEach((route, id) => {
      if (route.isActive) {
        routes.set(id, {
          ...route,
          messageCount: route.messageCount + Math.floor(Math.random() * 3),
          lastMessageAt: new Date(),
        });
      }
    });
    
    this.state = {
      ...this.state,
      quests,
      presences,
      routes,
      lastUpdated: new Date(),
      version: this.state.version + 1,
    };
    
    this.notifySubscribers();
  }
}

// ============================================================
// EXPORT SINGLETON
// ============================================================

export const sharedSemanticAdapter = new SharedSemanticAdapter();

// Re-export types for convenience
export type {
  AgentDomain,
  AgentPresence,
  TaskQuest,
  PipelineRoute,
  HealthWeatherState,
  FailureThreat,
  WorkbenchInspectionTarget,
  SharedSemanticState,
} from './shared-semantic-types';
