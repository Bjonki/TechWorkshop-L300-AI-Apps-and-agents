# Kingdom World State Model

> **Version**: 1.0  
> **Status**: Implementation Specification  
> **Effective Date**: 2026-03-08  
> **Source of Truth**: [AGENT-KINGDOM-DESIGN-DOCTRINE.md](./AGENT-KINGDOM-DESIGN-DOCTRINE.md)

---

## 1. Overview

The Kingdom World State Model is a structured data layer that drives the Kingdom map visualization. It provides typed models for all entities visible in the Kingdom view, including agents, tasks, pipelines, landmarks, and failures.

### Core Principle

> The World State is the single source of truth for what appears on the Kingdom map.

Every visual element in the Kingdom view — buildings, agents, task markers, roads, status indicators — is derived from this state model. The renderer does not create entities; it renders entities that exist in state.

### Current Implementation Status

| Feature | Status |
|---------|--------|
| Typed Models | ✅ Complete |
| Mock State Provider | ✅ Complete |
| State Context | ✅ Complete |
| Renderer Adapter | ✅ Complete |
| Backend Integration | ⏳ Future |
| Real-time Updates | ⏳ Future |

---

## 2. Data Structures

### 2.1 AgentEntity

Represents a specialist worker in the Kingdom.

```typescript
interface AgentEntity {
  id: string;
  name: string;
  title: string;         // Display title (e.g., "Planner Sage")
  domain: AgentDomain;   // 'planner' | 'builder' | 'workbench' | 'neutral'
  role: AgentRole;       // Capability classification
  
  // Location
  locationId: string;    // ID of landmark where agent is stationed
  locationName: string;
  
  // Visual
  icon: string;
  avatarUrl?: string;
  
  // Operational State
  status: AgentStatus;   // 'idle' | 'working' | 'waiting' | 'blocked' | 'offline'
  currentTaskId: string | null;
  taskCount: number;
  
  // Metadata
  description: string;
  capabilities: string[];
  lastActive: Date;
}
```

**Visual Mapping:**
- Agents appear as colored circles inside landmark buildings
- Status indicator (small dot) shows current state
- Domain determines color palette
- Labels appear on hover or at sufficient zoom

### 2.2 TaskQuest

Represents a unit of work in the system.

```typescript
interface TaskQuest {
  id: string;
  title: string;
  description: string;
  
  // Location and Assignment
  locationId: string;        // Landmark where task is being processed
  assignedAgentId: string | null;
  assignedAgentName: string | null;
  domain: AgentDomain;
  
  // Status
  status: TaskStatus;        // Pipeline stage
  priority: TaskPriority;    // 'low' | 'medium' | 'high' | 'critical'
  progress: number;          // 0-100 percentage
  
  // Visual
  icon: string;
  markerType: 'task' | 'quest' | 'alert' | 'error' | 'success';
  
  // Pipeline Tracking
  startedAt: Date | null;
  completedAt: Date | null;
  estimatedDuration: number;
  
  // Metadata
  tags: string[];
  errorMessage?: string;
}
```

**Visual Mapping:**
- Tasks appear as markers above landmarks
- Marker type determines icon and color
- Priority indicator shown as corner badge
- Progress bar shown for in-progress tasks

### 2.3 PipelineRoute

Represents a data handoff path between districts.

```typescript
interface PipelineRoute {
  id: string;
  name: string;
  
  // Connections
  fromLandmarkId: string;
  fromLandmarkName: string;
  toLandmarkId: string;
  toLandmarkName: string;
  
  // Route Definition
  path: Array<{ x: number; y: number }>;  // Tile coordinates
  width: number;
  
  // Operational State
  status: PipelineStatus;    // 'active' | 'idle' | 'congested' | 'blocked'
  direction: PipelineDirection;
  
  // Traffic
  activeTaskCount: number;
  throughputRate: number;
  
  // Visual
  style: 'main' | 'secondary' | 'knowledge' | 'review';
  color: number;
}
```

**Visual Mapping:**
- Pipelines render as roads on the map
- Style determines visual treatment (width, color)
- Status affects opacity/animation
- Traffic indicators show active task count

### 2.4 Landmark

Represents a building/location in the Kingdom.

```typescript
interface Landmark {
  id: string;
  name: string;
  domain: AgentDomain;
  description: string;
  
  // Position (tile coordinates)
  tileX: number;
  tileY: number;
  tileWidth: number;
  tileHeight: number;
  
  // Visual Style
  icon: string;
  buildingColor: number;
  roofColor: number;
  
  // Operational State
  health: HealthState;       // 'healthy' | 'degraded' | 'critical' | 'offline'
  activity: ActivityState;   // 'idle' | 'active' | 'busy' | 'processing'
  
  // Contained Entities
  agentIds: string[];
  agents: AgentEntity[];
  taskIds: string[];
  tasks: TaskQuest[];
  connectionIds: string[];
  connections: PipelineRoute[];
  
  // Statistics
  activeTaskCount: number;
  errorCount: number;
  throughput: number;
}
```

**Visual Mapping:**
- Buildings rendered at tile positions
- Domain determines color palette
- Health/activity shown via status indicators
- Hover shows contained agents and tasks

### 2.5 FailureThreat

Represents a system error or problem.

```typescript
interface FailureThreat {
  id: string;
  type: FailureType;
  severity: FailureSeverity;  // 'warning' | 'error' | 'critical' | 'fatal'
  
  // Location
  locationId: string;
  locationName: string;
  
  // Details
  title: string;
  message: string;
  stackTrace?: string;
  
  // Impact
  affectedAgentIds: string[];
  affectedTaskIds: string[];
  
  // Timing
  occurredAt: Date;
  resolvedAt: Date | null;
  isResolved: boolean;
  
  // Visual
  icon: string;
  markerType: 'alert' | 'error';
}
```

**Visual Mapping:**
- Failures appear as alert markers at landmarks
- Severity determines color intensity
- Unresolved failures pulse (future animation)

### 2.6 SystemHealth

System-wide health state.

```typescript
interface SystemHealth {
  state: SystemHealthState;  // 'clear' | 'cloudy' | 'stormy' | 'critical'
  message: string;
  timestamp: Date;
  affectedDomains: AgentDomain[];
}
```

**Visual Mapping:**
- Maps to weather overlay on the Kingdom
- 'clear' = sunny, healthy
- 'stormy' = dark clouds, problems
- Future: animated weather effects

### 2.7 KingdomWorldState

Root state object containing all entities.

```typescript
interface KingdomWorldState {
  version: number;
  lastUpdated: Date;
  
  // System State
  systemHealth: SystemHealth;
  
  // Entity Arrays
  agents: AgentEntity[];
  tasks: TaskQuest[];
  pipelines: PipelineRoute[];
  landmarks: Landmark[];
  failures: FailureThreat[];
  
  // Lookup Maps
  agentMap: Map<string, AgentEntity>;
  taskMap: Map<string, TaskQuest>;
  pipelineMap: Map<string, PipelineRoute>;
  landmarkMap: Map<string, Landmark>;
  failureMap: Map<string, FailureThreat>;
  
  // Statistics
  stats: {
    totalAgents: number;
    activeAgents: number;
    totalTasks: number;
    activeTasks: number;
    completedTasks: number;
    failedTasks: number;
    errorCount: number;
  };
}
```

---

## 3. How State Drives the Map

### Data Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           STATE → MAP FLOW                                   │
│                                                                              │
│   ┌──────────────────┐                                                       │
│   │  Mock Provider   │──────┐                                                │
│   │  (current)       │      │                                                │
│   └──────────────────┘      │                                                │
│                             ▼                                                │
│   ┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐      │
│   │  Backend API     │───▶│  World State     │───▶│  State Context   │      │
│   │  (future)        │    │  (singleton)     │    │  (React)         │      │
│   └──────────────────┘    └──────────────────┘    └──────────────────┘      │
│                                                            │                 │
│                                                            ▼                 │
│   ┌──────────────────────────────────────────────────────────────────────┐  │
│   │                         STATE ADAPTER                                 │  │
│   │                                                                       │  │
│   │   adaptLandmarksFromState()  →  landmarks for tilemap renderer       │  │
│   │   renderAgentsFromState()    →  agent markers on canvas              │  │
│   │   renderTasksFromState()     →  task markers on canvas               │  │
│   │   renderPipelinesFromState() →  roads with traffic                   │  │
│   │   renderFailuresFromState()  →  failure indicators                   │  │
│   │                                                                       │  │
│   └──────────────────────────────────────────────────────────────────────┘  │
│                                    │                                         │
│                                    ▼                                         │
│   ┌──────────────────────────────────────────────────────────────────────┐  │
│   │                         PIXI.JS CANVAS                                │  │
│   │                                                                       │  │
│   │   Background Layer  →  terrain, districts                            │  │
│   │   Road Layer        →  rendered from pipelines                       │  │
│   │   Building Layer    →  rendered from landmarks                       │  │
│   │   Agent Layer       →  rendered from agents                          │  │
│   │   Task Layer        →  rendered from tasks                           │  │
│   │   Failure Layer     →  rendered from failures                        │  │
│   │   UI Overlay        →  hover cards, detail panels                    │  │
│   │                                                                       │  │
│   └──────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Rendering Rules

1. **Landmarks from State**: The renderer uses `state.landmarks` to position buildings. Each landmark's `tileX`, `tileY`, `tileWidth`, `tileHeight` define its footprint.

2. **Agents from State**: Agents are rendered at their `locationId` landmark. Position within the building is calculated from the landmark bounds.

3. **Tasks from State**: Task markers are positioned above their `locationId` landmark. Multiple tasks stack horizontally.

4. **Pipelines from State**: Roads are drawn along the `path` coordinates. Traffic indicators show `activeTaskCount`.

5. **Failures from State**: Failure markers appear at affected landmarks when `isResolved === false`.

6. **System Health**: Affects global visual treatment (future: weather overlay).

---

## 4. Usage

### Accessing State in Components

```tsx
import { useKingdomWorldState } from '@/lib/kingdom-world-state-context';

function MyComponent() {
  const { 
    agents, 
    tasks, 
    landmarks,
    getAgentById,
    getTasksAtLandmark,
    systemHealth,
    stats,
  } = useKingdomWorldState();
  
  return (
    <div>
      <p>Active Agents: {stats.activeAgents}</p>
      <p>System Health: {systemHealth.state}</p>
    </div>
  );
}
```

### Wrapping with Provider

```tsx
import { KingdomWorldStateProvider } from '@/lib/kingdom-world-state-context';

function App() {
  return (
    <KingdomWorldStateProvider options={{ mode: 'mock' }}>
      <KingdomView />
    </KingdomWorldStateProvider>
  );
}
```

### Rendering State Layers

```tsx
import { 
  renderWorldStateLayers, 
  WorldStateRenderOptions 
} from '@/lib/kingdom-world-state-adapter';

const options: WorldStateRenderOptions = {
  tileSize: 32,
  showAgents: true,
  showTasks: true,
  showPipelines: true,
  selectedLandmarkId: null,
  hoveredLandmarkId: null,
  selectedAgentId: null,
  hoveredAgentId: null,
  zoomLevel: 1.0,
};

const layers = renderWorldStateLayers(worldState, options);
viewport.addChild(layers.pipelinesLayer);
viewport.addChild(layers.agentsLayer);
viewport.addChild(layers.tasksLayer);
viewport.addChild(layers.failuresLayer);
```

---

## 5. Mock State Example

The current mock state includes:

### Agents (7 total)

| Agent | Title | Location | Status |
|-------|-------|----------|--------|
| Planner Sage | Lord Strategist | Planner Tower | Working |
| Architecture Sage | System Architect | Planner Tower | Idle |
| Builder Knight | Master Builder | Builder Forge | Working |
| Code Smith | Junior Builder | Builder Forge | Working |
| Workbench Engineer | Execution Master | Workbench Hall | Working |
| Test Guardian | Quality Keeper | Workbench Hall | Idle |
| Message Courier | Communication Herald | Message Tower | Working |

### Tasks (5 total)

| Task | Status | Location | Priority |
|------|--------|----------|----------|
| Plan frontend shell | Planning | Planner Tower | High |
| Implement Pixi world | Building | Builder Forge | High |
| Inspect agent registry | Executing | Workbench Hall | Medium |
| Archive documentation | Queued | Archive Library | Low |
| Deploy preview build | Queued | Builder Forge | Medium |

### Pipelines (4 total)

| Pipeline | From → To | Status |
|----------|-----------|--------|
| Main Pipeline | Planner Tower → Builder Forge | Active |
| Execution Pipeline | Builder Forge → Workbench Hall | Active |
| Knowledge Road | Planner Tower → Archive Library | Idle |
| Communication Network | Message Tower → Planner Tower | Active |

### System Health

```
State: CLEAR
Message: "All systems operational"
Failures: None
```

---

## 6. Future Backend Integration

When backend integration is added, the state layer will:

### API Contract (Planned)

```
GET /api/kingdom/state
  → Returns: KingdomWorldState JSON

GET /api/kingdom/agents
  → Returns: AgentEntity[]

GET /api/kingdom/tasks
  → Returns: TaskQuest[]

WS /api/kingdom/updates
  → Real-time state updates
```

### Integration Steps

1. **Replace Mock Provider**: Swap `getMockWorldState()` with API fetch
2. **Add WebSocket**: Subscribe to `/api/kingdom/updates` for real-time changes
3. **Implement Actions**: Connect UI actions to backend mutations
4. **Add Optimistic Updates**: Update local state before server confirmation
5. **Handle Reconnection**: Gracefully handle connection drops

### State Sync Pattern

```typescript
// Future implementation
const { worldState, refresh } = useKingdomWorldState({ 
  mode: 'live',
  endpoint: '/api/kingdom/state',
  websocket: '/api/kingdom/updates',
  refreshInterval: 30000, // fallback polling
});
```

---

## 7. File Index

| File | Purpose |
|------|---------|
| [kingdom-world-state-types.ts](../frontend/src/lib/kingdom-world-state-types.ts) | Type definitions for all state models |
| [kingdom-world-state-provider.ts](../frontend/src/lib/kingdom-world-state-provider.ts) | Mock data and state builder |
| [kingdom-world-state-context.tsx](../frontend/src/lib/kingdom-world-state-context.tsx) | React context and hooks |
| [kingdom-world-state-adapter.ts](../frontend/src/lib/kingdom-world-state-adapter.ts) | Rendering adapters |

---

## 8. Next Steps

1. **Integrate with Canvas**: Update `KingdomTilemapCanvas` to use state-driven rendering
2. **Add State to Context**: Wrap Kingdom view with `KingdomWorldStateProvider`
3. **Implement Agent Tooltips**: Show agent details from state on hover
4. **Add Pipeline Animation**: Visualize task flow along pipelines
5. **Backend Integration**: Connect to real agent system data
