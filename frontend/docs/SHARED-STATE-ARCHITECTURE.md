# Shared Semantic State Architecture

This document explains how shared semantic state flows through the three views (Kingdom, Council, Workbench) in the Living AI City frontend.

## Overview

The system maintains a **single source of truth** for all semantic state through a shared adapter layer. Each view projects this state into its own visual representation while maintaining consistency with the others.

```
┌─────────────────────────────────────────────────────────────────────┐
│                    Shared Semantic State                             │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────────────┐│
│  │ Domains │ │Presences│ │ Quests  │ │ Routes  │ │Weather/Threats  ││
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────────────┘│
└───────────────────────────┬─────────────────────────────────────────┘
                            │
                   ┌────────┴────────┐
                   │ Shared Adapter  │
                   │ (Single Source) │
                   └────────┬────────┘
                            │
         ┌──────────────────┼──────────────────┐
         │                  │                  │
         ▼                  ▼                  ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│ Kingdom View    │ │ Council View    │ │ Workbench View  │
│ (Spatial State) │ │ (Decision Ctx)  │ │ (Technical)     │
└─────────────────┘ └─────────────────┘ └─────────────────┘
```

## Core Models

### AgentDomain
Defines an agent's specialization and capabilities.

| Field | Purpose | Kingdom | Council | Workbench |
|-------|---------|---------|---------|-----------|
| `type` | Domain type (orchestration, commerce, etc.) | Building assignment | Council seat role | Domain category |
| `capabilities` | What agent can do | Not shown | Decision options | Capability metrics |
| `kingdomZone` | Mapped zone | Agent's home building | Context link | Zone reference |
| `color` | Visual color | Entity color | Seat accent | Not shown |

### AgentPresence
Where an agent is and what it's doing.

| Field | Purpose | Kingdom | Council | Workbench |
|-------|---------|---------|---------|-----------|
| `activity` | Current activity | Animation state | Presence indicator | Status badge |
| `location` | Current position | Tile position | Not shown | Location data |
| `destination` | Where moving to | Movement path | Not shown | Route debugging |
| `currentTaskId` | Active task | Quest marker | Activity context | Task linkage |
| `healthScore` | Agent health | Health indicator | Health bar | Metric graph |

### TaskQuest
A task represented as a quest/mission.

| Field | Purpose | Kingdom | Council | Workbench |
|-------|---------|---------|---------|-----------|
| `phase` | Quest phase | Quest marker style | Decision status | Task status |
| `priority` | Importance | Icon style (⭐🔮💎📜) | Priority badge | Priority filter |
| `progress` | Completion % | Progress ring | Progress bar | % complete |
| `kingdomObjective` | In-world goal | Tooltip text | Not shown | Task description |
| `councilRecommendationId` | Linked decision | Not shown | Integration | Cross-reference |

### PipelineRoute
Data flow paths between agents.

| Field | Purpose | Kingdom | Council | Workbench |
|-------|---------|---------|---------|-----------|
| `health` | Route health | Road color | Status indicator | Health metric |
| `isActive` | Currently active | Animation on road | Not shown | Active badge |
| `avgLatencyMs` | Response time | Not shown | Not shown | Latency graph |
| `errorRate` | Error percentage | Not shown | Health warning | Error metric |
| `kingdomRoadId` | Mapped road | Road ID | Not shown | Debug reference |

### HealthWeatherState
System health represented as weather.

| Field | Purpose | Kingdom | Council | Workbench |
|-------|---------|---------|---------|-----------|
| `condition` | Weather type | Sky effect + overlays | Status banner | Condition name |
| `affectedZoneIds` | Impacted areas | Zone weather | Alert context | Zone list |
| `overallScore` | Health score | Not shown | Score display | Gauge value |
| `trend` | Direction | Not shown | Trend arrow | Trend indicator |

### FailureThreat
Errors and failures represented as threats.

| Field | Purpose | Kingdom | Council | Workbench |
|-------|---------|---------|---------|-----------|
| `severity` | Threat level | Pulse effect color | Alert priority | Severity badge |
| `sourceZoneId` | Origin | Zone overlay | Context link | Zone reference |
| `suggestedActions` | Remediation | Not shown | Action cards | Action list |
| `isResolved` | Fixed? | Remove overlay | Remove alert | Status toggle |

## View Projections

### Kingdom Projection (Spatial State)
The Kingdom view interprets shared state as spatial entities on a tilemap world.

```typescript
interface KingdomProjection {
  agents: KingdomAgentEntity[];    // Entities on tiles
  roads: KingdomRoadState[];       // Road connections between zones
  zoneWeather: KingdomZoneWeather[]; // Weather overlays per zone
  questMarkers: KingdomQuestMarker[]; // Quest icons on zones
  threats: KingdomThreatOverlay[];  // Threat pulse effects
  globalWeather: {                  // Sky state
    condition: WeatherCondition;
    icon: string;
    skyTint: string;
  };
}
```

**Visual Mappings:**
- Agent activity → Animation state (moving, working, idle, offline)
- Quest priority → Icon (⭐ legendary, 🔮 epic, 💎 rare, 📜 common)
- Route health → Road color (green/yellow/red/gray)
- Weather condition → Sky effect + zone overlays
- Threat severity → Pulse color intensity

### Council Projection (Decision Context)
The Council view interprets shared state as decision-making context.

```typescript
interface CouncilProjection {
  seats: CouncilAgentSeat[];       // Agent seats around table
  pendingQuests: CouncilQuestBrief[]; // Quests needing decision
  activeQuests: CouncilQuestBrief[];  // In-progress quests
  systemStatus: CouncilSystemStatus;   // Health summary
  routeSummary: CouncilRouteSummary;   // Connection overview
}
```

**Visual Mappings:**
- Agent activity → Presence state (active, listening, thinking, speaking)
- Quest phase → Decision status (pending vs active)
- Quest priority → Badge color
- Weather condition → Banner message
- Threat → Alert notification

### Workbench Projection (Technical Detail)
The Workbench view interprets shared state as technical metrics and diagnostics.

```typescript
interface WorkbenchProjection {
  agents: WorkbenchAgentMetrics[];   // Per-agent metrics
  tasks: WorkbenchTaskDetail[];      // Task execution details
  routes: WorkbenchRouteDetail[];    // Communication metrics
  threats: WorkbenchThreatDetail[];  // Incident details
  diagnostics: WorkbenchSystemDiagnostics; // System health
}
```

**Visual Mappings:**
- All fields shown as data
- Metrics displayed as numbers, graphs, badges
- No metaphor translation - direct technical representation

## File Structure

```
src/lib/
├── shared-semantic-types.ts   # Core domain models
├── shared-adapter.ts          # Mock data adapter (replaceable)
├── shared-projections.ts      # View-specific transformations
└── use-shared-state.ts        # React hooks for consumption

src/components/
├── kingdom/                   # Kingdom-specific components
├── council/                   # Council-specific components
└── workbench/                 # Workbench-specific components
```

## Usage

### Basic Hook Usage

```tsx
// In Kingdom view
import { useKingdomProjection } from '@/lib/use-shared-state';

function KingdomMap() {
  const projection = useKingdomProjection();
  
  return (
    <>
      {projection.agents.map(agent => (
        <AgentEntity key={agent.id} {...agent} />
      ))}
    </>
  );
}
```

```tsx
// In Council view
import { useCouncilProjection } from '@/lib/use-shared-state';

function CouncilSeats() {
  const projection = useCouncilProjection();
  
  return (
    <>
      {projection.seats.map(seat => (
        <AgentSeat key={seat.agentId} {...seat} />
      ))}
    </>
  );
}
```

```tsx
// In Workbench view
import { useWorkbenchProjection } from '@/lib/use-shared-state';

function WorkbenchDashboard() {
  const projection = useWorkbenchProjection();
  
  return (
    <div>
      <DiagnosticsPanel data={projection.diagnostics} />
      <TaskList tasks={projection.tasks} />
    </div>
  );
}
```

### Cross-View Inspection

```tsx
import { useInspection } from '@/lib/use-shared-state';

function AgentCard({ agentId }: { agentId: string }) {
  const { actions } = useInspection();
  
  // Clicking opens Workbench with this agent selected
  const handleInspect = () => {
    actions.inspectAgent(agentId, 'kingdom');
    router.push('/workbench');
  };
  
  return (
    <button onClick={handleInspect}>Inspect</button>
  );
}
```

### Simulation for Demo

```tsx
import { useSimulation } from '@/lib/use-shared-state';

function SimulationControls() {
  const { isRunning, toggle } = useSimulation();
  
  return (
    <button onClick={toggle}>
      {isRunning ? 'Stop' : 'Start'} Simulation
    </button>
  );
}
```

## Replacing the Adapter

The adapter is designed to be replaceable. To connect to a real backend:

1. Create a new adapter implementing `SemanticAdapterInterface`
2. Replace the export in `shared-adapter.ts`

```typescript
// shared-adapter.ts

// Option 1: Mock adapter (current)
export const sharedSemanticAdapter = new SharedSemanticAdapter();

// Option 2: API adapter (future)
// export const sharedSemanticAdapter = new ApiSemanticAdapter(config);

// Option 3: WebSocket adapter (future)
// export const sharedSemanticAdapter = new WebSocketSemanticAdapter(wsUrl);
```

The interface guarantees that view code remains unchanged.

## Cross-View Navigation Flow

```
┌─────────────┐    inspectAgent()    ┌─────────────────┐
│   Kingdom   │ ─────────────────────▶│   Workbench     │
│ Click agent │                       │ Agent details   │
└─────────────┘                       └─────────────────┘
       │
       │ inspectQuest()
       ▼
┌─────────────┐    inspectQuest()    ┌─────────────────┐
│   Council   │ ─────────────────────▶│   Workbench     │
│ Quest card  │                       │ Task execution  │
└─────────────┘                       └─────────────────┘
```

## State Update Flow

```
1. User action or simulation tick
       │
       ▼
2. Adapter updates internal state
       │
       ▼
3. Adapter calls notifySubscribers()
       │
       ▼
4. useSharedSemanticState hooks receive new state
       │
       ▼
5. useMemo recomputes projection (only if state changed)
       │
       ▼
6. Component re-renders with new projection
```

## Best Practices

1. **Use view-specific hooks** instead of the base `useSharedSemanticState` hook
2. **Memoize derived data** to avoid unnecessary re-renders
3. **Use inspection actions** for cross-view navigation
4. **Keep view components pure** - they receive projected data, no direct state access
5. **Test projections separately** - they're pure functions
