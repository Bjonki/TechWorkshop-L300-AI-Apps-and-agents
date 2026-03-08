# Agent Kingdom Visible Entities

## Overview

This document describes the implementation of visible agent entities in the Agent Kingdom world visualization. These entities represent the AI agents as top-down map characters tied to landmarks and the world state layer.

Part of **Phase 4.4 (Entity Layer - Visible Agents)**.

## Architecture

### Data Flow

```
world-agent-entities.ts (types & data)
         ↓
agent-entity-renderer.ts (PixiJS rendering)
         ↓
PixiWorldCanvas.tsx (scene integration)
         ↓
WorldInteractionContext.tsx (hover/select state)
         ↓
AgentEntityHoverCard / AgentEntityDetailPanel (UI overlays)
```

### Key Files

| File | Purpose |
|------|---------|
| `lib/world-agent-entities.ts` | Agent entity types, roles, initial data, and accessors |
| `lib/agent-entity-renderer.ts` | PixiJS rendering functions for agent tokens |
| `context/WorldInteractionContext.tsx` | Extended with agent entity hover/select support |
| `components/world/ui/AgentEntityHoverCard.tsx` | Floating tooltip on hover |
| `components/world/ui/AgentEntityDetailPanel.tsx` | Side panel when selected |
| `components/world/canvas/PixiWorldCanvas.tsx` | Scene integration |

## Agent Entity Types

### WorldAgentEntity

The core type representing an agent visible in the world:

```typescript
interface WorldAgentEntity {
  id: string;                    // Unique identifier
  name: string;                  // Display name
  title: string;                 // Full title
  role: AgentRole;               // sage | knight | engineer | scholar | sentinel | merchant
  visualClass: AgentVisualClass; // For sprite selection
  domain: AgentDomainType;       // Associated domain
  landmarkId: string;            // Associated landmark
  tileX: number;                 // Tile position X
  tileY: number;                 // Tile position Y
  tileOffsetX?: number;          // Fine-tune position (0-1)
  tileOffsetY?: number;
  status: AgentStatus;           // active | idle | processing | offline | error
  activity: AgentActivityType;   // Current activity
  activityLabel: string;         // Human-readable activity
  direction: AgentDirection;     // Facing direction (for sprites)
  primaryColor: number;          // Theme color (hex)
  accentColor: number;
  description: string;           // Agent description
  currentState: string;          // Current mock state
  
  // Future asset pipeline fields
  spritesheet?: string;          // Spritesheet reference
  spriteFrame?: string;          // Specific frame
  hasSprite?: boolean;           // Whether real art exists
}
```

### Agent Roles

| Role | Visual Class | Icon | Color | Shape |
|------|--------------|------|-------|-------|
| `sage` | mage | crown | Purple | Diamond |
| `knight` | warrior | hammer | Amber | Shield |
| `engineer` | artisan | flask | Red | Hexagon |
| `scholar` | scribe | book | Blue | Circle |
| `sentinel` | ranger | eye | Green | Diamond |
| `merchant` | trader | store | Gold | Circle |

## Initial Agents

The Capital District includes three initial visible agents:

### Planner Sage
- **Location**: Near Planner Tower (The Strategium)
- **Role**: Orchestrates kingdom operations and routes tasks
- **Domain**: planner
- **Visual**: Purple diamond token with crown motif

### Builder Knight  
- **Location**: Near Builder Forge (The Great Forge)
- **Role**: Constructs solutions using tools and knowledge
- **Domain**: builder
- **Visual**: Amber shield token with hammer motif

### Workbench Engineer
- **Location**: Near Workbench Hall (The Proving Grounds)
- **Role**: Validates creations through testing
- **Domain**: workbench
- **Visual**: Red hexagon token with flask motif

## Visual Styling

### Token Design

Agents are rendered as styled top-down tokens with:

1. **Role-Specific Shape** - Diamond, Shield, Hexagon, or Circle
2. **Halo/Presence Glow** - Subtle outer glow showing agent presence
3. **Role-Colored Trim** - Primary color matching the domain
4. **Status Indicator** - Small dot showing current status (green/amber/gray/red)
5. **Name Label** - Text label below the token
6. **Badge** - Small icon badge for role identification

### Animation Effects

- **Idle Pulse** - Subtle scale/alpha pulse (0.8 cycles/sec)
- **Active Glow** - Enhanced pulse intensity when active/processing
- **Hover Highlight** - White outline when hovered
- **Selection Ring** - Gold ring when selected

### Configuration

Visual settings can be adjusted via `AgentEntityVisualConfig`:

```typescript
const DEFAULT_AGENT_VISUAL_CONFIG = {
  tokenRadius: 20,           // Base token size
  haloOffset: 6,            // Halo size offset
  haloAlpha: 0.4,           // Halo transparency
  selectionRingWidth: 3,    // Selection highlight width
  hoverIntensity: 0.6,      // Hover highlight intensity
  idlePulseSpeed: 0.8,      // Pulses per second
  idlePulseAmplitude: 0.15, // Pulse scale range
  showRoleBadge: true,      // Show role badge
  badgeSize: 10,            // Badge size
  showNameLabel: true,      // Show name label
  labelFontSize: 11,        // Label font size
};
```

## Interaction Model

### Hover Behavior
1. Move cursor over agent
2. Agent receives hover highlight
3. `AgentEntityHoverCard` displays:
   - Agent name and role
   - Current status
   - Activity description
   - "Click to inspect" hint

### Selection Behavior
1. Click on agent
2. Agent receives selection ring
3. Landmark selection clears (mutual exclusivity)
4. `AgentEntityDetailPanel` displays:
   - Full name and title
   - Role and status badge
   - Current activity and state
   - Associated landmark
   - Description

### Context API

```typescript
// From WorldInteractionContext
const {
  selectedAgentEntityId,
  hoveredAgentEntityId,
  selectAgentEntity,
  hoverAgentEntity,
  getAgentEntityInfo,
  // ...
} = useWorldInteraction();
```

## Asset Pipeline Compatibility

The implementation is structured for future sprite replacement:

### Sprite Slot Specification

```typescript
const AGENT_ENTITY_SPRITE_SLOTS = {
  tokenSize: 48,                    // Expected sprite size
  anchor: { x: 0.5, y: 0.5 },      // Center anchor
  directionFrames: {                // Spritesheet frame offsets
    south: 0,
    east: 1,
    north: 2,
    west: 3,
  },
  idleFrameCount: 4,               // Frames per idle animation
  frameDuration: 200,              // ms per frame
  sheetNaming: 'agent_{role}_{direction}_{frame}.png',
};
```

### Migration Path

1. Create Aseprite sprites following the slot specification
2. Export spritesheets with proper naming
3. Update `world-agent-entities.ts` to set `hasSprite: true`
4. Implement sprite loading in `agent-entity-renderer.ts`
5. Replace procedural Graphics with Sprite rendering

### Placeholder Quality

Current procedural tokens are designed to be:
- Visually intentional (not placeholder-looking)
- Readable at multiple zoom levels
- Role-distinctive via shape and color
- Ready for seamless sprite replacement

## World State Integration

### Data Source

Currently uses `INITIAL_WORLD_AGENTS` from `world-agent-entities.ts`.

Future integration points:
- `WorldStateContext` agents array
- `WorldEntityContext` presences map
- Backend API via world-state-adapter

### Position Calculation

Agents are positioned relative to their associated landmark:

```typescript
function getAgentPositionNearLandmark(landmarkId, offsetX, offsetY) {
  const landmark = KINGDOM_LANDMARKS.find(l => l.id === landmarkId);
  const entrance = landmark.entrances?.[0];
  return {
    tileX: landmark.tileX + entrance.tileX + offsetX,
    tileY: landmark.tileY + entrance.tileY + offsetY,
  };
}
```

## Performance Considerations

1. **Layer Sorting** - Agent containers have zIndex based on Y position
2. **Animation Updates** - Efficient per-frame updates via ticker
3. **Screen Position Caching** - Positions update only on viewport change
4. **Interaction State** - Graphics rebuilt only when hover/select changes

## Extending the System

### Adding New Agents

1. Add entry to `INITIAL_WORLD_AGENTS` array:
```typescript
{
  id: 'agent-new-scholar',
  name: 'Archive Keeper',
  title: 'Keeper of Ancient Records',
  role: 'scholar',
  visualClass: 'scribe',
  domain: 'library',
  landmarkId: 'library-archives',
  ...getAgentPositionNearLandmark('library-archives'),
  // ... other fields
}
```

2. Agent will automatically render and be interactive

### Adding New Roles

1. Add to `AgentRole` type
2. Add to `ROLE_THEMES` mapping
3. Add icon mapping in UI components
4. Add color mapping in UI components

## Known Limitations

1. **No Movement** - Agents are stationary (by design for Phase 4.4)
2. **Mock State** - Activity/state is static mock data
3. **No Sprites** - Using procedural tokens (ready for sprites)
4. **Limited Agents** - Only 3 agents in Capital District

## Next Recommended Steps

1. **Add More Agents** - Populate other districts with visible agents
2. **Integrate Live State** - Connect to WorldEntityContext presences
3. **Create Sprites** - Develop Aseprite art for agent tokens
4. **Add Idle Animations** - Frame-based idle cycles when sprites exist
5. **Agent Movement** - Optional patrol or roaming behavior
