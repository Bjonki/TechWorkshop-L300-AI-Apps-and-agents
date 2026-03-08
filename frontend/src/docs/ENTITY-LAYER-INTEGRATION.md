# Entity Layer Integration Guide

## Overview

The Entity Layer (Phase 4.3) provides the foundation for representing the multi-agent system in the Agent Kingdom World visualization. This document describes the architecture and integration points for connecting to a real backend.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        React Components                         │
│  ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐ │
│  │ EntityStatusOverlay│ │LandmarkDetailPanel│ │ SystemStatusBar │ │
│  └────────┬─────────┘ └────────┬─────────┘ └────────┬─────────┘ │
│           │                    │                    │           │
│           └────────────────────┼────────────────────┘           │
│                                ▼                                │
│                     ┌──────────────────────┐                    │
│                     │  WorldEntityContext  │                    │
│                     │  (React Context)     │                    │
│                     └──────────┬───────────┘                    │
│                                │                                │
│                                ▼                                │
│                     ┌──────────────────────┐                    │
│                     │  WorldStateAdapter   │                    │
│                     │  (Interface)         │                    │
│                     └──────────┬───────────┘                    │
│                                │                                │
└────────────────────────────────┼────────────────────────────────┘
                                 │
                     ┌───────────┴───────────┐
                     │                       │
            ┌────────▼────────┐    ┌─────────▼────────┐
            │ MockWorldState  │    │ RealWorldState   │
            │ Adapter (now)   │    │ Adapter (future) │
            └─────────────────┘    └──────────────────┘
                                            │
                                            ▼
                                   ┌─────────────────┐
                                   │ Backend APIs /  │
                                   │ WebSocket       │
                                   └─────────────────┘
```

## Files

| File | Purpose |
|------|---------|
| `src/lib/world-entity-types.ts` | Type definitions for entities |
| `src/lib/world-state-adapter.ts` | Adapter interface + mock implementation |
| `src/context/WorldEntityContext.tsx` | React context provider |
| `src/components/world/ui/EntityStatusOverlay.tsx` | Visual status indicators |

## Type System

### Core Types

```typescript
// Agent domains (maps to landmark IDs)
type AgentDomainType = 'planner' | 'builder' | 'workbench' | 'library' | 'watchtower' | 'marketplace';

// Agent operational status
type AgentStatus = 'active' | 'idle' | 'processing' | 'offline' | 'error';

// Agent presence (runtime state)
interface AgentPresence {
  domainId: AgentDomainType;
  status: AgentStatus;
  activity: AgentActivityType;
  activityLabel: string;
  lastActiveAt: number;
  taskCount: number;
  completedCount: number;
  errorCount: number;
  healthScore: number;  // 0-100
}

// System-wide status
interface WorldStatusState {
  systemHealth: 'healthy' | 'degraded' | 'critical' | 'unknown';
  activeAgents: number;
  totalAgents: number;
  pendingTasks: number;
  activeTasks: number;
  completedTasks: number;
  failedTasks: number;
  lastUpdatedAt: number;
  uptime: number;
}
```

## Backend Integration

### Required API Endpoints

When implementing a real adapter, these endpoints should be provided:

#### REST Endpoints

```
GET /api/agents/status
  Returns: Array of AgentPresence objects

GET /api/agents/{domainId}/presence
  Returns: Single AgentPresence object

GET /api/tasks
  Returns: Array of WorldTaskMarker objects
  Query params: ?state=pending,in-progress&limit=10

GET /api/system/status
  Returns: WorldStatusState object
```

#### WebSocket Subscriptions (Optional, for real-time updates)

```
WS /ws/agents/presence
  Events: { type: 'presence-update', data: AgentPresence }

WS /ws/tasks/updates
  Events: { type: 'task-created' | 'task-updated' | 'task-completed', data: WorldTaskMarker }

WS /ws/system/health
  Events: { type: 'health-update', data: WorldStatusState }
```

### Creating a Real Adapter

```typescript
// src/lib/real-world-state-adapter.ts
import { WorldStateAdapter, StateUpdateCallback } from './world-state-adapter';
import { WorldEntityState, AgentPresence, WorldTaskMarker, WorldStatusState } from './world-entity-types';

export class RealWorldStateAdapter implements WorldStateAdapter {
  private ws: WebSocket | null = null;
  private subscribers: Set<StateUpdateCallback> = new Set();
  private state: WorldEntityState;
  private pollInterval: NodeJS.Timer | null = null;

  async start(): Promise<void> {
    // 1. Initial fetch via REST
    await this.fetchInitialState();
    
    // 2. Connect WebSocket for real-time updates
    await this.connectWebSocket();
    
    // 3. Fallback to polling if WS unavailable
    if (!this.ws) {
      this.startPolling();
    }
  }

  stop(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
  }

  private async fetchInitialState(): Promise<void> {
    const [presences, tasks, status] = await Promise.all([
      fetch('/api/agents/status').then(r => r.json()),
      fetch('/api/tasks').then(r => r.json()),
      fetch('/api/system/status').then(r => r.json()),
    ]);
    
    // Transform and set state...
  }

  private async connectWebSocket(): Promise<void> {
    try {
      this.ws = new WebSocket(`${location.protocol === 'https:' ? 'wss:' : 'ws:'}//${location.host}/ws/agents/presence`);
      
      this.ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        this.handleWebSocketMessage(data);
      };
      
      this.ws.onerror = () => {
        console.warn('WebSocket error, falling back to polling');
        this.ws = null;
        this.startPolling();
      };
    } catch (err) {
      console.warn('WebSocket unavailable, using polling');
    }
  }

  // ... rest of implementation
}
```

### Switching Adapters

Update the factory function in `world-state-adapter.ts`:

```typescript
import { RealWorldStateAdapter } from './real-world-state-adapter';

export function getWorldStateAdapter(): WorldStateAdapter {
  if (!adapterInstance) {
    // Check environment to determine which adapter to use
    if (process.env.NEXT_PUBLIC_USE_REAL_BACKEND === 'true') {
      adapterInstance = new RealWorldStateAdapter();
    } else {
      adapterInstance = new MockWorldStateAdapter();
    }
  }
  return adapterInstance;
}
```

## Domain ↔ Landmark Mapping

The system uses landmark IDs to map between world structures and agent domains:

| Domain | Landmark ID | Visual Name |
|--------|-------------|-------------|
| `planner` | `planner-castle` | Strategium |
| `builder` | `builder-forge` | The Great Forge |
| `workbench` | `workbench-grounds` | Proving Grounds |
| `library` | `library-archives` | Grand Archives |
| `watchtower` | `watchtower` | The Beacon |
| `marketplace` | `marketplace` | The Exchange |

Use `useDomainByLandmark(landmarkId)` hook to get domain data for a landmark.

## Visual State Computation

The `computeVisualState()` function derives visual properties from presence:

```typescript
function computeVisualState(presence: AgentPresence): DomainVisualState {
  return {
    domainId: presence.domainId,
    glowIntensity: presence.status === 'active' ? 0.6 : 0.2,
    pulseRate: presence.status === 'processing' ? 1.5 : 0,
    statusBadge: presence.errorCount > 0 ? 'error' : 
                 presence.taskCount > 0 ? 'task' : 'none',
    statusCount: presence.taskCount || undefined,
    activityIndicator: presence.status === 'active',
  };
}
```

These visual states are consumed by `EntityStatusOverlay` to render indicators.

## Testing

### Manual Testing

1. Navigate to `/kingdom-world`
2. Observe status indicators floating above landmarks
3. See the system status bar in top-right
4. Click on landmarks to see detailed metrics panel
5. Watch states update every 2 seconds (mock adapter)

### Unit Testing Adapters

```typescript
import { MockWorldStateAdapter } from '@/lib/world-state-adapter';

describe('MockWorldStateAdapter', () => {
  let adapter: MockWorldStateAdapter;
  
  beforeEach(() => {
    adapter = new MockWorldStateAdapter();
  });
  
  afterEach(() => {
    adapter.stop();
  });
  
  it('should provide initial state after start', async () => {
    await adapter.start();
    const state = adapter.getState();
    expect(state.presences.size).toBe(6);
    expect(state.worldStatus.totalAgents).toBe(6);
  });
  
  it('should notify subscribers on updates', async () => {
    const callback = jest.fn();
    adapter.subscribe(callback);
    await adapter.start();
    
    // Wait for update cycle
    await new Promise(r => setTimeout(r, 2500));
    
    expect(callback).toHaveBeenCalled();
  });
});
```

## Future Enhancements

1. **Task Flow Visualization**: Show animated lines between landmarks representing tasks moving through the system
2. **Agent Avatar Sprites**: Render actual agent avatars at their landmark positions
3. **Event Notifications**: Pop-up notifications when significant events occur
4. **Historical Metrics**: Show graphs of agent activity over time
5. **Click-to-Interact**: Allow sending commands to agents through the UI
