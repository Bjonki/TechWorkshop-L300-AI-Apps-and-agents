# Phase 4.7: Incident/Failure Overlay System

## Overview

The Incident System introduces a **localized failure/incident overlay** layer to the Kingdom World visualization. This system makes operational problems spatially visible, turning abstract failures into intuitive, inspectable visual elements anchored to specific locations.

This is the first true **"threat" layer** of the Living AI City, communicating where work is blocked and what requires attention.

## Architecture

### Files Created

| File | Purpose |
|------|---------|
| `lib/world-incident-system.ts` | Core state model, incident types, CRUD operations, demo functions |
| `lib/incident-layer-renderer.ts` | PixiJS rendering layer with particle effects and visual feedback |
| `components/world/ui/IncidentOverlays.tsx` | React UI components for hover/detail/summary |

### Files Modified

| File | Changes |
|------|---------|
| `context/WorldInteractionContext.tsx` | Added incident interaction state, actions, and info getters |
| `components/world/index.ts` | Added incident component exports |
| `components/world/canvas/PixiWorldCanvas.tsx` | Integrated incident layer, animation loop, position tracking |
| `app/kingdom-world/page.tsx` | Added incident UI overlays and demo controls |

## Incident Types

The system supports 5 incident types that map to common operational scenarios:

| Type | Description | Visual |
|------|-------------|--------|
| `BLOCKED_ROUTE` | Road/path obstruction blocking agent movement | Red X barrier |
| `RUNTIME_FAULT` | Processing error in a building/domain | Lightning bolt + sparks |
| `DEGRADED_BUILDING` | Building performance degradation | Warning triangle + smoke |
| `CORRUPTION_ZONE` | Data integrity issues in an area | Hex pattern + corruption particles |
| `STALLED_QUEST` | Quest execution halted | Pause icon |

## Severity System

Incidents have 4 severity levels that affect visual rendering:

| Severity | Scale | Glow | Pulse | Color |
|----------|-------|------|-------|-------|
| `low` | 0.8x | 0.5x | 0.8x | Yellow |
| `medium` | 1.0x | 1.0x | 1.0x | Orange |
| `high` | 1.2x | 1.3x | 1.2x | Orange-Red |
| `critical` | 1.5x | 1.6x | 1.5x | Red |

## Status Lifecycle

Incidents progress through these states:

```
ACTIVE → INVESTIGATING → MITIGATING → RESOLVED
                ↘ IGNORED
```

| Status | Description |
|--------|-------------|
| `active` | New, unaddressed incident |
| `investigating` | Being analyzed |
| `mitigating` | Fix in progress |
| `resolved` | Successfully addressed |
| `ignored` | Accepted/deferred |

## Visual Effects

### Base Rendering
- **Glow layer**: Severity-based blur and opacity
- **Danger ring**: Pulsing ring with severity modifiers
- **Icon**: Type-specific shape (X, bolt, triangle, hex, pause)
- **Labels**: Status badges positioned below marker

### Particle Systems
- **Sparks**: Shoot outward from runtime faults
- **Smoke**: Rise from degraded buildings
- **Corruption**: Orbit around corruption zones

## Anchor System

Incidents can be anchored to different world elements:

| Anchor Type | Usage |
|-------------|-------|
| `landmark` | Building incidents (degraded, corruption) |
| `route` | Path incidents (blocked route) |
| `point` | Arbitrary world coordinates |
| `quest` | Quest-related incidents (stalled quest) |

## API Reference

### State Management

```typescript
// Get all incidents
getWorldIncidents(): WorldIncident[]

// Add new incident
addIncident(incident: Omit<WorldIncident, 'id' | 'reportedAt' | 'updatedAt'>): WorldIncident

// Update incident
updateIncident(id: string, updates: Partial<WorldIncident>): void

// Remove incident
removeIncident(id: string): void

// Clear all
clearIncidents(): void

// Get summary statistics
getIncidentSummary(): IncidentSummary
```

### Demo Functions

```typescript
// Create sample incidents
createDemoIncidents(): void

// Start automatic incident cycling (adds/removes incidents)
startDemoIncidentCycle(intervalMs?: number): () => void

// Stop cycling
stopDemoIncidentCycle(): void
```

### Rendering

```typescript
// Create incident layer
createIncidentLayer(): IncidentLayerState

// Update each frame
updateIncidentLayer(state: IncidentLayerState, deltaSeconds: number): void

// Set up hover/select interactions
setupIncidentInteraction(
  state: IncidentLayerState,
  onHover: (id: string | null) => void,
  onSelect: (id: string | null) => void
): void
```

## UI Components

### IncidentHoverCard
Compact tooltip showing basic incident info on hover. Positioned near cursor.

### IncidentDetailPanel
Expanded panel for selected incident showing:
- Type icon and title
- Severity and status badges
- Description
- Affected entities
- Timestamps

### IncidentSummaryBar
Bottom-left status bar showing:
- Active incident count
- Critical/high severity badges
- Expandable list by type

### IncidentDemoControls
Development-only controls for testing:
- Create demo incidents
- Clear all incidents
- Toggle auto-cycle

## Layer Ordering

The incident layer sits in this visual hierarchy:

```
Top:    Highlight Layer
        Effects Layer
        Incident Layer    ← Phase 4.7
        Quest Layer
        Agent Entity Layer
        Road Layer
        Structures Layer
        Terrain Layer
        Weather Layer
Bottom: Background Layer
```

## Usage Example

```typescript
import { addIncident, getWorldIncidents } from '@/lib/world-incident-system';

// Add a blocked route incident
addIncident({
  type: 'BLOCKED_ROUTE',
  severity: 'high',
  status: 'active',
  title: 'Route Blocked: Main Street',
  description: 'Traffic jam blocking delivery agents',
  anchor: { type: 'route', routeId: 'route-001', position: 0.5 },
  affectedEntities: ['agent-1', 'agent-2'],
  metadata: { cause: 'construction' },
});

// Get summary
const summary = getIncidentSummary();
console.log(`${summary.activeCount} active incidents`);
```

## Configuration

### IncidentLayerConfig

| Property | Default | Description |
|----------|---------|-------------|
| `markerSize` | 24 | Base incident marker radius |
| `glowRadius` | 48 | Glow effect radius |
| `pulseSpeed` | 1.5 | Animation pulse speed |
| `particleSpeed` | 30 | Particle movement speed |
| `maxParticles` | 50 | Maximum particles per incident |
| `animationSpeed` | 1.0 | Overall animation multiplier |

## Future Enhancements (Not Yet Implemented)

Per user direction, these are planned but not yet added:

- **Live backend integration**: Connect to real monitoring/APM
- **Auto-recovery flows**: Trigger remediation from incident panel
- **Advanced particle effects**: More sophisticated corruption/damage visuals
- **Incident clustering**: Group nearby incidents to reduce visual noise
- **Sound effects**: Audio feedback for severity changes

## Testing

In development mode, use the IncidentDemoControls component (bottom-left of kingdom-world page):

1. Click "Create Demo" to spawn sample incidents
2. Click "Auto Cycle" to continuously add/remove incidents
3. Hover over incidents to see tooltip
4. Click incidents to open detail panel
5. Click "Clear" to remove all incidents

## Related Documentation

- [WEATHER-LAYER-SYSTEM.md](./WEATHER-LAYER-SYSTEM.md) - Phase 4.6 health/weather system
- [WORLD-INTERACTION-ARCHITECTURE.md](./WORLD-INTERACTION-ARCHITECTURE.md) - Context patterns
- [AGENT-KINGDOM-WORLD-ARCHITECTURE.md](./AGENT-KINGDOM-WORLD-ARCHITECTURE.md) - Overall world architecture
