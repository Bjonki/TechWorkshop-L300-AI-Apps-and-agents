# Quest Movement System (Phase 4.5)

This document describes the Quest Movement Layer implementation for the Agent Kingdom world visualization.

## Overview

The Quest Movement System visualizes tasks flowing through the agent pipeline as animated markers traveling along road paths between kingdom buildings. This creates a "living city" feel where work visibly moves through the workflow.

## Architecture

### State-Driven Design

Quests are **view models** for workflow visualization:
- Position is derived from `route + progress` values
- Not hard-coded scene animation
- Enables future backend integration

### Key Files

| File | Purpose |
|------|---------|
| `lib/world-quest-system.ts` | Core types, routes, mock quests, movement logic |
| `lib/quest-entity-renderer.ts` | PixiJS rendering for quest scroll markers |
| `lib/road-renderer.ts` | PixiJS rendering for kingdom roads |
| `context/WorldInteractionContext.tsx` | Quest interaction state (hover, select) |
| `components/world/ui/QuestHoverCard.tsx` | Floating tooltip on hover |
| `components/world/ui/QuestDetailPanel.tsx` | Side panel on selection |

## Route System

### Route Definition

Routes connect landmarks via waypoints:

```typescript
interface RoadRoute {
  id: string;
  name: string;
  fromLandmarkId: string;
  toLandmarkId: string;
  waypoints: RouteWaypoint[];
  totalLength: number;
  roadType: 'main-pipeline' | 'knowledge-road' | 'review-road' | 'emergency-lane';
}
```

### Pre-defined Routes

| Route ID | From | To | Type |
|----------|------|-----|------|
| `intake-to-planner` | Architect Keep | Planner Castle | main-pipeline |
| `planner-to-builder` | Planner Castle | Builder Forge | main-pipeline |
| `builder-to-workbench` | Builder Forge | Workbench Grounds | main-pipeline |
| `planner-to-library` | Planner Castle | Library Archives | knowledge-road |
| `workbench-to-watchtower` | Workbench Grounds | Watchtower | review-road |

### Route Creation

Routes are auto-initialized with `initializeKingdomRoutes()`:
- Gets entrance positions from landmarks
- Creates linear paths between buildings
- Calculates total length for speed normalization

## Quest Entities

### Quest Definition

```typescript
interface WorldQuest {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: QuestStatus; // 'queued' | 'in-transit' | 'arrived' | 'processing' | 'completed'
  routeId: string;
  routeProgress: number; // 0-1 position along route
  speed: number; // Progress per second
  createdAt: number;
  startedAt?: number;
  direction: number; // Radians, for visual rotation
}
```

### Mock Quests (Demo)

Three demo quests are initialized:

1. **Plan frontend shell** - Architect → Planner (planning priority)
2. **Build kingdom route** - Planner → Builder (normal priority)
3. **Inspect integration state** - Builder → Workbench (investigation priority)

## Visual Design

### Quest Marker

- **Shape**: Glowing scroll (parchment with rolled ends)
- **Colors**: Priority-based glow colors from `QUEST_PRIORITY_COLORS`
- **Animation**: Gentle bob (±2px) and pulse glow
- **Trail**: Fading trail effect showing movement direction

### Road Enhancement

- **Base roads**: Semi-transparent paths between buildings
- **Active roads**: Brighter glow when quests are in transit
- **Selected roads**: Highlighted when quest selected
- **Road types**: Different dash patterns/colors

## Interaction

### Hover Behavior

- Quest marker shows hover glow
- `QuestHoverCard` appears near cursor
- Shows: title, route, status, priority, progress

### Selection Behavior

- Click to select/deselect
- `QuestDetailPanel` slides in from right
- Shows: full details, route visualization, elapsed time
- Click elsewhere or close button to deselect

### Context Methods

```typescript
// From useWorldInteraction()
selectQuest(id: string | null): void
hoverQuest(id: string | null): void
getQuestInfo(id: string): QuestInfo | null
selectedQuestState: QuestInteractionState
hoveredQuestState: QuestInteractionState
```

## Animation Loop

The animation loop in `PixiWorldCanvas.tsx` handles:

1. **Quest progress** - `updateAllQuests(deltaTime)`
   - Moves quests along routes
   - Handles arrival/reset (demo loops)

2. **Quest rendering** - `updateQuestLayer(...)`
   - Updates marker positions
   - Applies hover/select effects
   - Updates trail rendering

3. **Road rendering** - `updateRoadLayer(...)`
   - Highlights active routes
   - Pulses roads with quests

## Demo Behavior

In the current implementation:
- Quests loop continuously for demonstration
- After arriving at destination, wait 3 seconds, then reset to start
- No external API integration yet

## Future Extensions

### Backend Integration

Replace mock quests with real task data:

```typescript
// Future: fetch from API
const quests = await fetchActiveQuests();
initializeQuests(quests);
```

### Additional Route Types

- Multi-waypoint routes (curved paths)
- Branching routes (fork/join)
- Priority lanes (express vs normal)

### Quest Events

- Visual effects on arrival
- Sound cues
- Notification integration

## Usage

The quest system is automatically active on the `/kingdom-world` route. No additional setup required.

To modify demo quests, edit `INITIAL_WORLD_QUESTS` in `world-quest-system.ts`.

To add new routes, add to `KINGDOM_ROUTES` array and call `initializeKingdomRoutes()`.
