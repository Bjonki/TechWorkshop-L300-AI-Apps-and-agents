# Scene Architecture Implementation Summary

## Overview

This document describes the hybrid React + PixiJS scene architecture implemented for the Agentic Engineering Workbench. The architecture enables tactical pixel-world rendering while preserving React/Next.js for the product shell, HUD, overlays, and routing.

## Architecture Goals Achieved

1. **Dual-Runtime Separation**: PixiJS handles canvas rendering; React handles DOM overlays
2. **Additive Changes**: All changes are modular additions, no existing routes modified
3. **Configuration-Driven**: Scene types defined via config presets
4. **Clean Layer Separation**: Scene/canvas, HUD/overlay, and data/state are distinct layers
5. **Rollback-Friendly**: Entire `src/scene/` module can be removed without breaking existing code

## Module Structure

```
frontend/src/scene/
├── index.ts                    # Main module exports
├── types/
│   ├── index.ts
│   ├── scene-types.ts          # Core type definitions
│   └── scene-config.ts         # Scene configuration presets
├── core/
│   ├── index.ts
│   ├── SceneHost.tsx           # Main scene container component
│   ├── scene-context.tsx       # React context for scene state
│   └── scene-registry.ts       # Renderer registration system
├── hud/
│   ├── index.ts
│   ├── SceneLoadingOverlay.tsx # Loading state UI
│   ├── HUDContainer.tsx        # Grid-based HUD positioning
│   └── EntityOverlay.tsx       # Entity-anchored overlays
├── state-mappers/
│   ├── index.ts
│   ├── mapper-types.ts         # Mapper type definitions
│   ├── council-mapper.ts       # Council state → scene state
│   └── kingdom-mapper.ts       # Kingdom state → scene state
├── council-scene/
│   ├── index.ts
│   └── CouncilSceneShell.tsx   # Council scene wrapper
├── kingdom-scene/
│   ├── index.ts
│   └── KingdomSceneShell.tsx   # Kingdom scene wrapper
└── pixel-assets/
    ├── index.ts
    └── asset-config.ts         # Asset manifest & bundles
```

## Key Components

### SceneHost

The central component that:
- Creates and manages PixiJS Application lifecycle
- Optionally creates a pixi-viewport for pan/zoom
- Provides SceneContext to children
- Handles resize and cleanup
- Renders HUD/overlay children over the canvas

```tsx
<SceneHost
  config={KINGDOM_WORLD_SCENE_CONFIG}
  state={worldState}
  stateMapper={mapKingdomToSceneState}
  onSceneEvent={handleEvent}
>
  <KingdomHUD />
</SceneHost>
```

### HUD Composition System

Grid-based positioning system for HUD elements:

```tsx
<HUDContainer>
  <HUDSlotWrapper slot="top-right">
    <Minimap />
  </HUDSlotWrapper>
  <HUDSlotWrapper slot="bottom-center">
    <ActionBar />
  </HUDSlotWrapper>
</HUDContainer>
```

Available slots: `top-left`, `top-center`, `top-right`, `left-center`, `center`, `right-center`, `bottom-left`, `bottom-center`, `bottom-right`, `fullscreen`

### State Mappers

Transform application state into scene-renderable format:

```tsx
const stateMapper = createCouncilStateMapper();
const sceneState = stateMapper(councilHookData);
// Returns: CouncilSceneState with entities, agents, sessionPhase, etc.
```

### Scene Shells

Pre-configured scene wrappers with common HUD slots:

```tsx
<CouncilSceneShell
  councilState={councilData}
  enableCanvas={true}
  footerContent={<CouncilInputBar />}
>
  <CouncilChatFeed />
</CouncilSceneShell>

<KingdomSceneShell
  kingdomState={worldState}
  showMinimap={true}
  showStatusBar={true}
  onEntitySelect={handleSelect}
/>
```

## Configuration Presets

| Scene Type | Render Mode | Viewport | Primary Use |
|------------|-------------|----------|-------------|
| `kingdom-world` | hybrid | Yes (pan/zoom) | Overview map |
| `little-council` | hybrid | No | Council chamber |
| `agent-domain` | hybrid | Yes | Agent workspace |
| `quest-journey` | canvas | Yes | Quest visualization |
| `workbench` | overlay | No | Orchestration view |

## Tactical Chamber Composition

The council scene uses a layered composition system inspired by classic SNES tactical RPGs
(Chrono Trigger, Final Fantasy VI). This creates a spatially enclosed chamber feel.

### Layer Hierarchy (back to front)

```
┌────────────────────────────────────────────────────────┐
│ Layer 0: Background Wall                               │
│   - Stone wall texture, torches, hanging banners       │
├────────────────────────────────────────────────────────┤
│ Layer 1: Architecture                                   │
│   - Pillars, arches, structural shadows                │
├────────────────────────────────────────────────────────┤
│ Layer 2-3: Floor Plane                                  │
│   - Perspective-corrected checkered tiles              │
│   - Grid lines converging toward horizon               │
├────────────────────────────────────────────────────────┤
│ Layer 4-5: Platform                                     │
│   - Council dais with arcane circle                    │
│   - Seat markers for agent positions                   │
├────────────────────────────────────────────────────────┤
│ Layer 6-8: Entity Plane                                 │
│   - Agent sprites (back, main, front sorting)         │
├────────────────────────────────────────────────────────┤
│ Layer 9: Effects                                        │
│   - Particles, glow effects                            │
├────────────────────────────────────────────────────────┤
│ Layer 10: Foreground                                    │
│   - Side column framing, vignette overlay              │
│   - HUD anchors                                        │
└────────────────────────────────────────────────────────┘
```

### Composition Module

Located at `src/scene/council-scene/composition/`:

```typescript
import { 
  TacticalChamberComposition,
  ChamberBackgroundLayer,
  ChamberArchitectureLayer,
  ChamberFloorLayer,
  ChamberForegroundLayer,
  CHAMBER_CONFIG,
  CHAMBER_PALETTE,
} from './composition';

// Create composition and layer renderers
const composition = new TacticalChamberComposition();
const layers = composition.getLayers();

const background = new ChamberBackgroundLayer();
background.initialize(layers.backgroundWall);

// ... initialize other layers
```

### Placeholder Art Status

All composition layers use **procedural PixiJS Graphics** as placeholders:

| Layer | Current State | Final Asset Needed |
|-------|--------------|-------------------|
| Background Wall | Gradient + block pattern | Pixel art tileset |
| Banners | Procedural shapes | Animated sprites |
| Torches | Graphics ellipses + glow | Animated fire sprites |
| Pillars | Graphics rectangles | Pillar sprite sheet |
| Arches | Quadratic curves | Arch tile assets |
| Floor Tiles | Checkered pattern | Tile texture atlas |
| Platform | Ellipse gradients | Platform sprite |
| Seat Markers | Ellipse shapes | Seat texture |
| Agents | Colored rectangles | Character sprites |
| Vignette | Blur-filtered overlays | Shader or texture |

See [PIXEL-ASSET-PIPELINE.md](pixel-assets/PIXEL-ASSET-PIPELINE.md) for specs.

## Integration With Existing Routes

The scene shells are designed as drop-in enhancements:

1. **Little Council** (`/little-council`): Wrap existing `LittleCouncilScreen` content with `CouncilSceneShell`
2. **Kingdom World** (`/kingdom-world`): Wrap existing tilemap with `KingdomSceneShell`

Existing route contracts, session behavior, and API calls remain unchanged.

## Scene Lifecycle

1. `initializing` - PixiJS Application being created
2. `loading` - Assets loading (show loading overlay)
3. `ready` - Scene ready for interaction
4. `transitioning` - State transition in progress
5. `paused` - Tab hidden, loop paused
6. `disposed` - Scene destroyed

## Adding New Scene Types

1. Define config in `scene-config.ts`
2. Create state mapper in `state-mappers/`
3. Optionally create SceneRenderer implementation
4. Create scene shell wrapper
5. Register renderer with `registerSceneRenderer()`

## Dependencies Used

- `pixi.js` ^8.16.0 - Canvas rendering
- `@pixi/react` ^8.0.5 - React integration (optional)
- `pixi-viewport` ^6.0.3 - Pan/zoom camera

All dependencies were already present in the project.

## Future Enhancements

- Implement custom SceneRenderer classes for specific scene types
- Add asset preloading integration
- Implement scene transitions
- Add minimap rendering
- Connect to existing PixiJS components (KingdomTilemapCanvas, PixiWorldCanvas)

## Shared Infrastructure Evolution

The scene architecture is evolving toward a unified "tactical pixel-world shell" 
that enables consistent rendering and entity behavior across all scenes.

### Shared Module (`src/scene/shared/`)

```
shared/
├── SharedSceneConfig.ts    # Render config, colors, timing
├── SharedEntityTypes.ts    # Agent/entity definitions
├── SharedAtmosphere.ts     # Atmosphere presets
└── index.ts
```

### Integration Phases

| Phase | Status | Council | Kingdom |
|-------|--------|---------|---------|
| Phase 1: Separate Scenes | Complete | TacticalCouncilScene | KingdomSceneShell |
| Phase 2: Shared Config | In Progress | Uses shared | Imports available |
| Phase 3: Unified Entities | Planned | Council agents | World agents |
| Phase 4: Seamless Transitions | Planned | ↔ Navigation ↔ | ↔ Navigation ↔ |

### Shared Entity Model

Agents can appear in both council and kingdom contexts:

```tsx
// Shared agent entity
const agent: AgentEntity = {
  id: 'planner-agent',
  name: 'Strategus',
  role: 'strategist',
  context: {
    council: { seatIndex: 1, isSpeaking: false },
    kingdom: { zone: 'planning-quarter', onQuest: false },
  },
};

// In council: seated at table
// In kingdom: marker on world map
```

### Shared Atmosphere System

Both scenes use the same atmosphere infrastructure with scene-specific presets:

```tsx
// Council: intimate, focused
import { COUNCIL_ATMOSPHERE_PRESET } from '@/scene/shared';

// Kingdom: open, expansive
import { KINGDOM_ATMOSPHERE_PRESET } from '@/scene/shared';
```

### Migration Path

1. **Import shared config** (no breaking changes)
2. **Use shared entity types** (gradual adoption)
3. **Add shared atmosphere layer** (new component)
4. **Enable cross-scene navigation** (future feature)

---

## Council Agent Characters

### Character System Overview

The Little Council features three distinct agent characters rendered as JRPG-style tactical sprites. These characters are procedurally generated using the `characters/` module within `entities/`, designed for easy replacement with final Aseprite sprite sheets.

```
src/scene/entities/characters/
├── index.ts                   # Module exports
├── CharacterConstants.ts      # Dimensions, palettes, timing
├── CharacterTypes.ts          # Type definitions
├── PixelCharacterBase.ts      # Abstract base renderer
├── StrategusCharacter.ts      # Planner/strategist
├── OrchestronCharacter.ts     # Coordinator/leader
├── FabriciusCharacter.ts      # Builder/engineer
└── CharacterFactory.ts        # Factory functions & legacy bridge
```

### Character Profiles

| Character | Role | Theme | Visual Identity |
|-----------|------|-------|-----------------|
| **Strategus** | Planner/Strategist | Blue | Robed scholar with hood, monocle, scroll |
| **Orchestron** | Coordinator/Leader | Purple | Royal regalia with cape, crown, scepter |
| **Fabricius** | Builder/Engineer | Green | Work clothes with apron, goggles, tools |

### Animation States

Each character supports 6 animation states (4 frames each by default):

| State | Description | Visual Indicators |
|-------|-------------|-------------------|
| `idle` | Default standing | Subtle breathing, occasional blink |
| `speaking` | Active speech | Mouth animation, gestures |
| `thinking` | Processing/planning | Eyes up, thought bubbles |
| `active` | Focused attention | Alert eyes, diamond indicator |
| `working` | Executing task | Active movement, gear indicator |
| `error` | Problem state | Alarm, warning triangle |

### Character Visual Features

**Strategus (Blue Scheme)**
- Flowing blue robes with gold trim
- Scholar's hood/cowl
- Silver hair (wisdom motif)
- Monocle and chain
- Held scroll/tome accessory

**Orchestron (Purple Scheme)**
- Regal purple attire with cape
- Gold shoulder pauldrons with gems
- Three-peaked golden crown
- Command scepter with gem
- Royal sash and belt

**Fabricius (Green Scheme)**
- Green work tunic and pants
- Brown leather apron with pocket
- Tool belt with wrench/hammer silhouettes
- Spiky energetic hair
- Work goggles on forehead
- Work gloves

### Integration with Entity System

The character renderers integrate with `PixelAgentEntity` via the legacy bridge:

```typescript
// Automatic for council agents (strategus, orchestron, fabricius)
// In PixelAgentEntity.initializePlaceholders():
generatePlaceholderSprites({
  visuals: this.definition.visuals,
  sprite: this.definition.sprite,
  framesPerState: 4,
  agentId: this.definition.id, // Triggers enhanced rendering
});
```

### Placeholder vs Final Asset Status

| Asset | Status | Notes |
|-------|--------|-------|
| Strategus frames | **Procedural** | Ready for sprite replacement |
| Orchestron frames | **Procedural** | Ready for sprite replacement |
| Fabricius frames | **Procedural** | Ready for sprite replacement |
| Animation timing | Final-ready | Configurable in `council-agents.ts` |
| Color palettes | Final-ready | Defined in `CharacterConstants.ts` |
| Entity integration | Final | Automatic via agentId check |

### Sprite Sheet Replacement Path

When final Aseprite assets are ready:

1. Export sprite sheet as PNG + JSON (Aseprite array format)
2. Place in `/public/pixel-assets/agents/{characterId}/`
3. Update agent definition in `council-agents.ts`:
   ```typescript
   sprite: {
     imagePath: '/pixel-assets/agents/strategus/sprite.png',
     jsonPath: '/pixel-assets/agents/strategus/sprite.json',
     frameWidth: 32,
     frameHeight: 48,
   }
   ```
4. System automatically uses loaded sprites instead of procedural

### Character Dimensions

Following SNES tactical RPG conventions:

| Property | Value | Notes |
|----------|-------|-------|
| Frame size | 32×48 px | Standard for tactical sprites |
| Head ratio | 35% | JRPG chibi proportions |
| Body ratio | 45% | Visible clothing/armor |
| Legs ratio | 20% | Boots and lower body |
| Scale factor | 2× default | Crisp pixel rendering |

---

## Architecture Review Status

**Last Reviewed:** 2025-01-XX (Tactical Pixel-World Integration)

---

## Tactical Product HUD

The Little Council features a JRPG-inspired tactical HUD system that translates classic battle UI patterns into productive engineering interfaces. This provides clear visual feedback while maintaining productivity focus.

### HUD Component Mapping

| JRPG Pattern | Product Implementation | Component |
|--------------|----------------------|-----------|
| Battle Header | Current Objective/Active Request | `TacticalObjectiveBar` |
| Party Member List | Agent Roster with Status Bars | `TacticalAgentRoster` |
| HP/MP Bars | Readiness (RDY) / Confidence (CNF) | `StatusBar` |
| ATB Gauge | Response Progress (PRG) | `StatusBar` (animated) |
| Command Menu | Plan / Build / Review / Ask controls | `TacticalCommandConsole` |
| Turn Indicator | Active Speaking Agent | `ActiveFocusIndicator` |
| Battle Log | Message History | `TacticalMessagePanel` |
| Target Focus | Current Task/Objective | `CompactObjectiveBar` |

### New Components

#### TacticalObjectiveBar
Top-of-screen banner showing session state:
- **Turn number**: Message pair counter
- **Objective**: Current user request (truncated)
- **Phase indicator**: idle → thinking → deliberating → responding → complete
- **Progress bar**: Visual progress during response generation
- **Elapsed time**: Session duration tracking

```
Location: src/components/council/tactical-hud/TacticalObjectiveBar.tsx
```

#### TacticalAgentRoster
Party-style agent display with productivity metrics:
- **Layouts**: vertical (card grid), horizontal (row), compact (icons)
- **Status bars**: RDY (readiness), CNF (confidence), PRG (progress)
- **Visual states**: idle, speaking, thinking, waiting, error
- **Active highlighting**: Glow/animation for speaking agent

```
Location: src/components/council/tactical-hud/TacticalAgentRoster.tsx
```

#### ActiveFocusIndicator
Turn indicator for the currently active agent:
- **Variants**: prominent (large card), compact (badge), minimal (pill)
- **Features**: Avatar, status, specialization, current task, progress
- **Animations**: Bounce, glow, ping effects for attention

```
Location: src/components/council/tactical-hud/ActiveFocusIndicator.tsx
```

### Session Phase States

```typescript
type SessionPhase = 
  | 'idle'           // Waiting for input
  | 'receiving'      // Input being typed
  | 'thinking'       // Council analyzing
  | 'deliberating'   // Council discussing
  | 'responding'     // Generating response
  | 'complete'       // Response delivered
  | 'error';         // Error state
```

### Agent Roster Entry

```typescript
interface AgentRosterEntry {
  id: string;
  name: string;
  shortName?: string;        // 3-4 letter abbreviation
  icon: string;
  themeColor: string;
  status: AgentStatus;
  readiness: number;         // 0-100, availability metric
  confidence: number;        // 0-100, certainty metric
  progress?: number;         // 0-100, task completion
  specialization?: string;   // Role/class label
  isActiveSpeaker?: boolean;
}
```

### Integration Points

The tactical HUD integrates with `TacticalLittleCouncilScreen`:

1. **Header**: Navigation + TacticalObjectiveBar
2. **Scene**: PixiJS tactical chamber (existing)
3. **Footer**: 
   - ActiveFocusIndicator (when agent is responding)
   - TacticalAgentRoster (always visible)
   - CommandSummaryPanel (when recommendation available)
   - TacticalMessagePanel (message history)
   - TacticalCommandConsole (input + quick actions)

### Design Principles

1. **Productive, not gamified**: Useful metrics over decoration
2. **Clear readability**: Status visible at a glance
3. **Non-intrusive animation**: Inform without distracting
4. **Preserved contracts**: Same hooks, same backend behavior
5. **Modular addition**: Can disable without breaking existing UI

---

### Validation Summary

| Check | Status |
|-------|--------|
| Routes work (little-council, kingdom-world) | ✅ |
| Backend contracts unchanged | ✅ |
| Dual-runtime separation intact | ✅ |
| No TypeScript errors | ✅ |
| No dead/experiment files | ✅ |
| Export conflicts resolved | ✅ |
| Placeholder assets documented | ✅ |
| Feature flag rollback path | ✅ |

### Known Technical Debt

1. **Particle velocity storage** ([CouncilChamberRenderer.ts](council-scene/CouncilChamberRenderer.ts#L331))
   - Currently stores velocity in `Graphics.label` as JSON string
   - Consider: Create a proper `Particle` class or use a `Map<Graphics, VelocityData>`
   - Risk: Low (works correctly, just not idiomatic)

### Missing Final Assets

Agent characters use enhanced procedural rendering (JRPG-style). Final pixel art needed:

| Asset | Location | Placeholder | Ready for Replacement |
|-------|----------|-------------|----------------------|
| Strategus sprites | `/public/pixel-assets/agents/strategus/` | Procedural (`StrategusCharacter.ts`) | ✅ |
| Orchestron sprites | `/public/pixel-assets/agents/orchestron/` | Procedural (`OrchestronCharacter.ts`) | ✅ |
| Fabricius sprites | `/public/pixel-assets/agents/fabricius/` | Procedural (`FabriciusCharacter.ts`) | ✅ |
| Council tiles | `/public/pixel-assets/council/` | CSS gradients | ✅ |
| Effect sprites | `/public/pixel-assets/effects/` | PixiJS Graphics | ✅ |

See [PIXEL-ASSET-PIPELINE.md](pixel-assets/PIXEL-ASSET-PIPELINE.md) for specifications.
