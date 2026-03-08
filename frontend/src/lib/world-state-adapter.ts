/**
 * World State Adapter (Mock Implementation)
 * 
 * Provides simulated agent state for the world visualization.
 * This is a MOCK adapter designed to be replaced with real backend
 * integration in a future phase.
 * 
 * Part of Phase 4.3 (Entity Layer).
 * 
 * INTEGRATION NOTES:
 * -----------------
 * When connecting to a real backend, this adapter should:
 * 
 * 1. Replace `generateMockPresence()` with actual API calls to:
 *    - GET /api/agents/status
 *    - GET /api/agents/{domainId}/presence
 * 
 * 2. Replace `generateMockTasks()` with actual API calls to:
 *    - GET /api/tasks
 *    - WS subscription to /ws/tasks/updates
 * 
 * 3. Replace `generateMockWorldStatus()` with:
 *    - GET /api/system/status
 *    - WS subscription to /ws/system/health
 * 
 * 4. Implement proper connection management:
 *    - WebSocket connection with reconnect logic
 *    - Polling fallback if WS unavailable
 *    - Proper error handling and circuit breakers
 * 
 * The interface (WorldStateAdapter) should remain stable.
 */

import { 
  AgentDomainType, 
  AgentPresence, 
  AgentStatus, 
  AgentActivityType,
  WorldTaskMarker,
  WorldStatusState,
  DomainVisualState,
  WorldEntityState,
  TaskState,
  AGENT_DOMAINS,
  computeVisualState,
} from './world-entity-types';

// ============================================================
// ADAPTER INTERFACE
// ============================================================

/**
 * Subscriber callback for state updates
 */
export type StateUpdateCallback = (state: WorldEntityState) => void;

/**
 * Interface for the world state adapter
 * Implementations must provide these methods
 */
export interface WorldStateAdapter {
  /**
   * Start the adapter (connect to backend, start polling, etc.)
   */
  start(): Promise<void>;
  
  /**
   * Stop the adapter (disconnect, stop polling)
   */
  stop(): void;
  
  /**
   * Get current state snapshot
   */
  getState(): WorldEntityState;
  
  /**
   * Subscribe to state updates
   * Returns unsubscribe function
   */
  subscribe(callback: StateUpdateCallback): () => void;
  
  /**
   * Force refresh all data
   */
  refresh(): Promise<void>;
}

// ============================================================
// MOCK IMPLEMENTATION
// ============================================================

/**
 * Mock adapter that generates simulated agent states
 * Updates periodically to show "life" in the world
 */
export class MockWorldStateAdapter implements WorldStateAdapter {
  private state: WorldEntityState;
  private subscribers: Set<StateUpdateCallback> = new Set();
  private updateInterval: ReturnType<typeof setInterval> | null = null;
  private taskIdCounter = 0;
  private readonly UPDATE_INTERVAL_MS = 2000;
  
  constructor() {
    this.state = this.createInitialState();
  }
  
  async start(): Promise<void> {
    // Initial population
    await this.refresh();
    
    // Start update loop
    this.updateInterval = setInterval(() => {
      this.updateState();
    }, this.UPDATE_INTERVAL_MS);
  }
  
  stop(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }
  
  getState(): WorldEntityState {
    return this.state;
  }
  
  subscribe(callback: StateUpdateCallback): () => void {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }
  
  async refresh(): Promise<void> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Generate fresh state
    const presences = this.generateAllPresences();
    const tasks = this.generateMockTasks();
    const worldStatus = this.generateWorldStatus(presences, tasks);
    const visuals = this.computeAllVisuals(presences);
    
    this.state = {
      ...this.state,
      presences,
      tasks,
      worldStatus,
      visuals,
      lastPresenceUpdate: Date.now(),
      lastTaskUpdate: Date.now(),
      lastStatusUpdate: Date.now(),
    };
    
    this.notifySubscribers();
  }
  
  // --------------------------------------------------------
  // PRIVATE METHODS
  // --------------------------------------------------------
  
  private createInitialState(): WorldEntityState {
    const domains = new Map<AgentDomainType, typeof AGENT_DOMAINS[AgentDomainType]>();
    for (const [key, value] of Object.entries(AGENT_DOMAINS)) {
      domains.set(key as AgentDomainType, value);
    }
    
    return {
      domains,
      presences: new Map(),
      tasks: [],
      worldStatus: {
        systemHealth: 'unknown',
        activeAgents: 0,
        totalAgents: 6,
        pendingTasks: 0,
        activeTasks: 0,
        completedTasks: 0,
        failedTasks: 0,
        lastUpdatedAt: Date.now(),
        uptime: 0,
      },
      visuals: new Map(),
      lastPresenceUpdate: 0,
      lastTaskUpdate: 0,
      lastStatusUpdate: 0,
    };
  }
  
  private updateState(): void {
    // Randomly update some presences
    const presences = new Map(this.state.presences);
    
    // Pick 1-2 domains to update
    const domainsToUpdate = this.pickRandomDomains(1 + Math.floor(Math.random() * 2));
    
    for (const domainId of domainsToUpdate) {
      const existing = presences.get(domainId);
      if (existing) {
        presences.set(domainId, this.evolvePresence(existing));
      }
    }
    
    // Maybe add/remove/update a task
    const tasks = this.evolveTasks([...this.state.tasks]);
    
    // Recompute derived state
    const worldStatus = this.generateWorldStatus(presences, tasks);
    const visuals = this.computeAllVisuals(presences);
    
    this.state = {
      ...this.state,
      presences,
      tasks,
      worldStatus,
      visuals,
      lastPresenceUpdate: Date.now(),
      lastTaskUpdate: Date.now(),
      lastStatusUpdate: Date.now(),
    };
    
    this.notifySubscribers();
  }
  
  private generateAllPresences(): Map<AgentDomainType, AgentPresence> {
    const presences = new Map<AgentDomainType, AgentPresence>();
    
    for (const domainId of Object.keys(AGENT_DOMAINS) as AgentDomainType[]) {
      presences.set(domainId, this.generateMockPresence(domainId));
    }
    
    return presences;
  }
  
  private generateMockPresence(domainId: AgentDomainType): AgentPresence {
    const statusWeights: [AgentStatus, number][] = [
      ['active', 0.4],
      ['idle', 0.35],
      ['processing', 0.2],
      ['offline', 0.03],
      ['error', 0.02],
    ];
    
    const activityMap: Record<AgentDomainType, AgentActivityType[]> = {
      planner: ['routing', 'thinking', 'idle'],
      builder: ['building', 'thinking', 'idle'],
      workbench: ['testing', 'idle'],
      library: ['searching', 'idle'],
      watchtower: ['monitoring', 'idle'],
      marketplace: ['routing', 'idle'],
    };
    
    const activityLabels: Record<AgentActivityType, string[]> = {
      thinking: ['Analyzing request...', 'Evaluating options...', 'Planning approach...'],
      building: ['Constructing solution...', 'Assembling components...', 'Forging output...'],
      testing: ['Running validation...', 'Checking quality...', 'Verifying results...'],
      searching: ['Querying archives...', 'Retrieving knowledge...', 'Scanning records...'],
      routing: ['Dispatching tasks...', 'Coordinating agents...', 'Managing flow...'],
      monitoring: ['Watching metrics...', 'Tracking health...', 'Observing patterns...'],
      idle: ['Awaiting tasks...', 'Ready for work...', 'Standing by...'],
      error: ['Recovering...', 'Handling exception...', 'Retrying...'],
    };
    
    const status = this.weightedRandom(statusWeights);
    const possibleActivities = activityMap[domainId];
    const activity = status === 'idle' ? 'idle' : 
                     status === 'error' ? 'error' :
                     possibleActivities[Math.floor(Math.random() * possibleActivities.length)];
    const labels = activityLabels[activity];
    
    return {
      domainId,
      status,
      activity,
      activityLabel: labels[Math.floor(Math.random() * labels.length)],
      lastActiveAt: Date.now() - Math.floor(Math.random() * 60000),
      taskCount: Math.floor(Math.random() * 5),
      completedCount: Math.floor(Math.random() * 50),
      errorCount: status === 'error' ? 1 + Math.floor(Math.random() * 3) : 0,
      healthScore: status === 'error' ? 30 + Math.random() * 30 : 
                   status === 'offline' ? 0 : 
                   70 + Math.random() * 30,
    };
  }
  
  private evolvePresence(prev: AgentPresence): AgentPresence {
    // Small chance to change status
    if (Math.random() < 0.3) {
      return this.generateMockPresence(prev.domainId);
    }
    
    // Otherwise just update timestamps and maybe task counts
    return {
      ...prev,
      lastActiveAt: Date.now(),
      taskCount: Math.max(0, prev.taskCount + Math.floor(Math.random() * 3) - 1),
      completedCount: prev.completedCount + (Math.random() < 0.3 ? 1 : 0),
    };
  }
  
  private generateMockTasks(): WorldTaskMarker[] {
    const taskCount = 2 + Math.floor(Math.random() * 4);
    const tasks: WorldTaskMarker[] = [];
    
    const domains: AgentDomainType[] = ['planner', 'builder', 'workbench', 'library'];
    
    for (let i = 0; i < taskCount; i++) {
      const targetIdx = Math.floor(Math.random() * domains.length);
      const sourceIdx = Math.random() < 0.7 ? 0 : Math.floor(Math.random() * domains.length);
      
      tasks.push({
        id: `task-${++this.taskIdCounter}`,
        title: this.generateTaskTitle(),
        sourceDomain: sourceIdx === targetIdx ? null : domains[sourceIdx],
        targetDomain: domains[targetIdx],
        state: this.weightedRandom([
          ['pending', 0.2],
          ['in-progress', 0.5],
          ['completed', 0.2],
          ['failed', 0.05],
          ['cancelled', 0.05],
        ]),
        priority: this.weightedRandom([
          ['low', 0.2],
          ['normal', 0.5],
          ['high', 0.25],
          ['critical', 0.05],
        ]),
        progress: Math.floor(Math.random() * 100),
        startedAt: Date.now() - Math.floor(Math.random() * 300000),
      });
    }
    
    return tasks;
  }
  
  private evolveTasks(tasks: WorldTaskMarker[]): WorldTaskMarker[] {
    // Remove completed/failed/cancelled tasks occasionally
    const filtered = tasks.filter(t => {
      if (t.state === 'completed' || t.state === 'failed' || t.state === 'cancelled') {
        return Math.random() > 0.3;
      }
      return true;
    });
    
    // Progress existing tasks
    const evolved: WorldTaskMarker[] = filtered.map(t => {
      if (t.state === 'in-progress') {
        const newProgress = Math.min(100, t.progress + Math.floor(Math.random() * 20));
        if (newProgress >= 100) {
          const finalState: TaskState = Math.random() > 0.1 ? 'completed' : 'failed';
          return { ...t, progress: 100, state: finalState };
        }
        return { ...t, progress: newProgress };
      }
      if (t.state === 'pending' && Math.random() < 0.3) {
        return { ...t, state: 'in-progress' as TaskState };
      }
      return t;
    });
    
    // Maybe add a new task
    if (Math.random() < 0.2 && evolved.length < 6) {
      const domains: AgentDomainType[] = ['planner', 'builder', 'workbench', 'library'];
      const targetIdx = Math.floor(Math.random() * domains.length);
      
      evolved.push({
        id: `task-${++this.taskIdCounter}`,
        title: this.generateTaskTitle(),
        sourceDomain: 'planner',
        targetDomain: domains[targetIdx],
        state: 'pending',
        priority: 'normal',
        progress: 0,
        startedAt: Date.now(),
      });
    }
    
    return evolved;
  }
  
  private generateTaskTitle(): string {
    const actions = ['Build', 'Test', 'Analyze', 'Validate', 'Process', 'Generate', 'Deploy'];
    const targets = ['component', 'module', 'feature', 'report', 'configuration', 'artifact'];
    const action = actions[Math.floor(Math.random() * actions.length)];
    const target = targets[Math.floor(Math.random() * targets.length)];
    return `${action} ${target}`;
  }
  
  private generateWorldStatus(
    presences: Map<AgentDomainType, AgentPresence>,
    tasks: WorldTaskMarker[]
  ): WorldStatusState {
    let activeCount = 0;
    let errorCount = 0;
    
    presences.forEach((presence) => {
      if (presence.status === 'active' || presence.status === 'processing') {
        activeCount++;
      }
      if (presence.status === 'error') {
        errorCount++;
      }
    });
    
    const pending = tasks.filter(t => t.state === 'pending').length;
    const active = tasks.filter(t => t.state === 'in-progress').length;
    const completed = tasks.filter(t => t.state === 'completed').length;
    const failed = tasks.filter(t => t.state === 'failed').length;
    
    let health: WorldStatusState['systemHealth'] = 'healthy';
    if (errorCount > 0) {
      health = errorCount > 2 ? 'critical' : 'degraded';
    } else if (activeCount < 2) {
      health = 'degraded';
    }
    
    return {
      systemHealth: health,
      activeAgents: activeCount,
      totalAgents: presences.size,
      pendingTasks: pending,
      activeTasks: active,
      completedTasks: completed,
      failedTasks: failed,
      lastUpdatedAt: Date.now(),
      uptime: Math.floor((Date.now() - this.state.lastStatusUpdate) / 1000) + (this.state.worldStatus.uptime || 0),
    };
  }
  
  private computeAllVisuals(
    presences: Map<AgentDomainType, AgentPresence>
  ): Map<AgentDomainType, DomainVisualState> {
    const visuals = new Map<AgentDomainType, DomainVisualState>();
    
    presences.forEach((presence, domainId) => {
      visuals.set(domainId, computeVisualState(presence));
    });
    
    return visuals;
  }
  
  private pickRandomDomains(count: number): AgentDomainType[] {
    const all = Object.keys(AGENT_DOMAINS) as AgentDomainType[];
    const shuffled = [...all].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }
  
  private weightedRandom<T>(weights: [T, number][]): T {
    const total = weights.reduce((sum, w) => sum + w[1], 0);
    let rand = Math.random() * total;
    
    for (let i = 0; i < weights.length; i++) {
      const [value, weight] = weights[i];
      rand -= weight;
      if (rand <= 0) return value;
    }
    
    return weights[0][0];
  }
  
  private notifySubscribers(): void {
    this.subscribers.forEach((callback) => {
      try {
        callback(this.state);
      } catch (e) {
        console.error('Error in world state subscriber:', e);
      }
    });
  }
}

// ============================================================
// FACTORY & SINGLETON
// ============================================================

let adapterInstance: WorldStateAdapter | null = null;

/**
 * Get the world state adapter singleton
 * Uses mock implementation for now
 */
export function getWorldStateAdapter(): WorldStateAdapter {
  if (!adapterInstance) {
    adapterInstance = new MockWorldStateAdapter();
  }
  return adapterInstance;
}

/**
 * Reset adapter (for testing)
 */
export function resetWorldStateAdapter(): void {
  if (adapterInstance) {
    adapterInstance.stop();
    adapterInstance = null;
  }
}
