# Scene Choreography Architecture

## Overview

The Little Council scene uses a multi-layered choreography system inspired by classic JRPG battle presentation. This document describes the camera composition, focus treatment, and spatial staging systems.

## System Overview

```
┌──────────────────────────────────────────────────────────────┐
│                    useCouncilChat Hook                       │
│              (Runtime state from backend)                    │
└──────────────────────────┬───────────────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────────────┐
│                  CouncilChoreographer                        │
│         (Maps runtime state to choreography state)           │
│                                                              │
│  Scene States: intro → awaiting_input → prompt_submitted     │
│                → thinking → deliberating → responding        │
│                → advisory_reveal → idle                      │
└──────────────────────────┬───────────────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────────────┐
│              SceneChoreographyDirector                       │
│         (Coordinates all visual choreography)                │
├──────────────────────────────────────────────────────────────┤
│  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐    │
│  │    Camera     │  │   Speaker     │  │   Request     │    │
│  │  Composition  │  │    Focus      │  │    Focus      │    │
│  └───────────────┘  └───────────────┘  └───────────────┘    │
│           │                  │                  │            │
│           ▼                  ▼                  ▼            │
│  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐    │
│  │    Agent      │  │    Visual     │  │    Target     │    │
│  │   Staging     │  │   Treatment   │  │    Effects    │    │
│  └───────────────┘  └───────────────┘  └───────────────┘    │
└──────────────────────────────────────────────────────────────┘
```

## Camera Composition System

**File:** `composition/CameraComposition.ts`

Manages JRPG-style camera framing with focus zones:

### Camera Zones

| Zone | Description | Zoom | Use Case |
|------|-------------|------|----------|
| `wide` | Full chamber view | 1.0x | Intro, idle |
| `center` | Centered, slight tightening | 1.05x | Awaiting input |
| `agent_focus` | Push toward active agent | 1.12x | Agent speaking |
| `user_attention` | Pull toward input area | 1.02x | User typing |
| `dramatic` | Tight focus for reveals | 1.2x | Advisory reveal |

### Agent Focus Offsets

When focusing on an agent, the camera shifts to frame them properly:

- **Left Agent (Planner):** Camera shifts right (-0.08x offset)
- **Center Agent (Orchestrator):** Minimal shift
- **Right Agent (Builder):** Camera shifts left (+0.08x offset)

### Composition Principles

1. **Rule of Thirds:** Agent positions align with power points
2. **Depth Layers:** Background, mid-ground, foreground establish space
3. **Focus Pull:** Camera eases toward points of interest
4. **Breathing Room:** Active agent gets composition space

## Speaker Focus System

**File:** `composition/SpeakerFocusSystem.ts`

Provides visual emphasis for the active speaker:

### Focus States

| State | Scale | Brightness | Glow | Use |
|-------|-------|------------|------|-----|
| `none` | 1.0x | 0 | 0 | Default |
| `attentive` | 1.0x | +5% | 15% | Listening |
| `thinking` | 1.02x | +10% | 30% | Processing |
| `speaking` | 1.08x | +20% | 60% | Active speaker |
| `reacting` | 1.05x | +15% | 50% | Brief reaction |
| `working` | 1.03x | +8% | 25% | Executing |
| `dimmed` | 0.98x | -15% | 0 | Background |

### Visual Treatment

- **Glow Ring:** Colored ring based on agent role
- **Ground Glow:** Ellipse at agent's feet
- **Scale Pulse:** Subtle breathing animation
- **Position Shift:** Forward step for active speaker

### Role Colors

- **Strategist (Planner):** Blue (#3b82f6)
- **Coordinator (Orchestrator):** Purple (#8b5cf6)
- **Executor (Builder):** Green (#10b981)

## Request Focus System

**File:** `composition/RequestFocusSystem.ts`

Visual treatment for user requests and council responses:

### Focus States

| State | Visual | Duration |
|-------|--------|----------|
| `idle` | None | - |
| `request_flash` | Blue screen flash + reticle | 400ms |
| `processing` | Spinning indicator | Until response |
| `advisory_incoming` | Converging reticle | 500ms |
| `advisory_reveal` | Starburst effect | 800ms |
| `advisory_active` | Subtle pulse | Persistent |

### Visual Elements

1. **Target Reticle:** Battle-style targeting brackets
2. **Flash Overlay:** Brief screen tint on submission
3. **Processing Indicator:** Rotating arc segments
4. **Advisory Reveal:** Starburst/sunburst effect

## Agent Spatial Staging

**File:** `composition/AgentSpatialStaging.ts`

JRPG-style formation positioning for the three agents:

### Formations

```
TRIANGLE (Default)           DELIBERATION (Thinking)
                             
     [O]                          [O]
    /   \                        /   \
   /     \                      /     \
 [P]     [B]                  [P]     [B]
                              (closer together)


PRESENTING (Speaking)         DISPERSED (Error/Idle)
                              
    [O] ←                          [O]
   /   \     speaker               /   \
  /     \    forward              /     \
[P]     [B]                    [P]       [B]
(pushed back)                  (spread out)
```

### Position Properties

Each agent position includes:
- **x, y:** Scene coordinates (640×480 space)
- **scale:** Size modifier
- **rotation:** Facing angle
- **depth:** Z-ordering (0-1, lower = further back)
- **facing:** Direction vector

### Speaker Adjustments

When an agent is speaking, they receive:
- Forward step (negative Y offset)
- Scale increase
- Subtle rotation toward audience

## Scene State Mapping

| Scene State | Camera Zone | Formation | Speaker Treatment |
|-------------|-------------|-----------|-------------------|
| `intro` | wide | triangle | All attentive |
| `awaiting_input` | user_attention | triangle | All attentive |
| `prompt_submitted` | center | focused | All reacting |
| `thinking` | center | deliberation | Thinker highlighted |
| `deliberating` | center | deliberation | Primary thinking |
| `responding` | agent_focus | presenting | Speaker highlighted |
| `advisory_reveal` | dramatic | presenting | Speaker emphasized |
| `idle` | wide | triangle | All idle |
| `error` | wide | dispersed | All error |

## Integration Example

```typescript
import { 
  SceneChoreographyDirector,
  createChoreographyDirector 
} from './composition';

// Create director
const director = createChoreographyDirector({
  enableCamera: true,
  enableSpeakerFocus: true,
  enableRequestFocus: true,
  enableStaging: true,
});

// Initialize with scene
director.initialize(sceneContainer, [
  { id: 'planner-agent', container: plannerSprite, role: 'strategist', position: 'left' },
  { id: 'workbench-orchestrator', container: orchestratorSprite, role: 'coordinator', position: 'center' },
  { id: 'builder-agent', container: builderSprite, role: 'executor', position: 'right' },
], effectsLayer);

// Connect to choreographer
choreographer.subscribe(choreography => {
  director.applyChoreography({
    sceneState: choreography.sceneState,
    focusedAgentId: choreography.focusedAgentId,
    agents: choreography.agents,
    transitionPhase: choreography.transitionPhase,
    timestamp: choreography.timestamp,
  });
});

// Update loop
function update(deltaMs: number) {
  director.update(deltaMs);
}
```

## Design Inspiration

### Classic JRPG References

1. **Chrono Trigger**
   - Senate/trial scenes with character focus
   - Dramatic camera during dialogue
   - Character positioning hierarchy

2. **Final Fantasy VI**
   - War room council scenes
   - Battle formation staging
   - Active character emphasis

3. **Tactics Ogre**
   - Council chamber aesthetics
   - Turn-based visual feedback
   - Formation-based positioning

4. **Persona**
   - Speaker portrait emphasis
   - Dramatic transitions
   - Color-coded character treatment

## Performance Considerations

- All systems use eased interpolation (no physics)
- Transition durations are tunable
- Systems can be individually disabled
- No continuous particle effects (only state-triggered)

## Future Enhancements

1. **Camera Shake:** Brief shake on dramatic moments
2. **Depth of Field:** Blur non-focused elements (if needed)
3. **Character Animations:** Integrate with sprite animation states
4. **Sound Cues:** Coordinate with audio system
5. **Debug Overlay:** Composition grid visualization for development
