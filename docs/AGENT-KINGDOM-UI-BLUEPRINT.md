# Agent Kingdom UI Blueprint

> **Version**: 1.0  
> **Status**: Implementation Reference  
> **Source of Truth**: [AGENT-KINGDOM-DESIGN-DOCTRINE.md](./AGENT-KINGDOM-DESIGN-DOCTRINE.md)  
> **Date**: 2026-03-08

---

## 1. Primary Navigation Model

The interface uses a tri-view navigation structure. Each view is a distinct route with clear responsibilities.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           NAVIGATION BAR                                     │
│                                                                              │
│   [ 🗺️ Kingdom ]    [ 🏛️ Council ]    [ ⚒️ Workbench ]      [ ⚙️ ]        │
│        ▲                                                                     │
│        │                                                                     │
│   Active indicator shows current view                                        │
└─────────────────────────────────────────────────────────────────────────────┘
```

| View | Route | Purpose | Entry Condition |
|------|-------|---------|-----------------|
| **Kingdom** | `/kingdom` | System overview, spatial map | Default landing view |
| **Council** | `/council` | Task routing, agent assignment | Click district or deliberate routing task |
| **Workbench** | `/workbench` | Active execution, chat, streaming | Engage agent or start task |

### Navigation Principles

- Navigation bar is **persistent** across all views
- Current view is highlighted; others are accessible with single click
- Browser back/forward works predictably
- URL is shareable (view state reflected in URL params)

---

## 2. Transition Model

Users flow between views via deliberate actions. Each transition has a clear trigger.

### 2.1 Kingdom → Council

| Trigger | Action |
|---------|--------|
| Click on district building | Opens Council with that zone's agents pre-filtered |
| Click "Route Task" button | Opens Council in task assignment mode |
| Click agent marker | Opens agent quick-panel; "View in Council" link available |

### 2.2 Council → Workbench

| Trigger | Action |
|---------|--------|
| Click "Engage" on agent card | Opens Workbench with that agent in focus |
| Click "Start Task" on task card | Opens Workbench with task context loaded |
| Click "Execute" on routing decision | Opens Workbench in streaming mode |

### 2.3 Workbench → Council / Kingdom

| Trigger | Action |
|---------|--------|
| Click "Back to Council" | Returns to Council, preserving filter state |
| Click "Back to Kingdom" | Returns to Kingdom at last viewport position |
| Click Kingdom/Council in nav bar | Direct navigation (no special context preserved) |
| Task completes | Toast notification with "View in Kingdom" link |

### 2.4 Transition Diagram

```
                    ┌────────────────────┐
          ┌────────▶│      KINGDOM       │◀────────┐
          │         │   (System Map)     │         │
          │         └────────┬───────────┘         │
          │                  │                      │
          │     Click district, agent, or task     │
          │                  ▼                      │
          │         ┌────────────────────┐         │
          │         │      COUNCIL       │─────────┘
          │         │  (Decision Table)  │    Back to Kingdom
          │         └────────┬───────────┘
          │                  │
          │         Engage agent or start task
          │                  ▼
          │         ┌────────────────────┐
          └─────────│     WORKBENCH      │
      Back to       │  (Execution Desk)  │
      Kingdom       └────────────────────┘
```

---

## 3. Screen Responsibilities

### 3.1 Kingdom View — "The Map"

**Technology:** PixiJS 8.x with `@pixi/tilemap`, `pixi-viewport`  
**Art Production:** Aseprite (32×32 pixel-art tiles, PNG spritesheets)  
**Animation:** Sprite sheet frames, procedural effects, CSS overlays (NOT Rive)

**MUST Show:**
- Top-down tile grid of the entire system
- All 6 district buildings with clear footprints
- Roads/pipelines connecting districts (showing data flow paths)
- Agent markers at their current positions (inside buildings or on roads)
- Quest markers for active tasks (pinned to relevant buildings/agents)
- Weather overlay indicating system health (clear/storm/night)
- Mini health bar or status ring per district
- Pan/zoom camera controls

**MUST NOT Do:**
- Execute tasks (that's Workbench)
- Assign agents (that's Council)
- Show detailed chat history
- Display full agent configurations
- Require immediate decisions before exploration

### 3.2 Council View — "The Table"

**Technology:** React DOM, Tailwind CSS  
**Animation:** Rive (agent portraits, zone seals), Framer Motion (page transitions, hover states)  
**Art Production:** Rive Editor (`.riv` files), static SVG fallbacks

**MUST Show:**
- Agent cards grouped by zone/role
- Task queue with pending items
- Assignment interface (drag-drop or select)
- Consensus indicators for multi-agent decisions
- Routing path preview (which agents will handle a task)
- Decision timeline (what was decided, when)
- Zone filter controls

**MUST NOT Do:**
- Render the spatial tilemap (that's Kingdom)
- Execute streaming chat (that's Workbench)
- Display full system geography
- Replace the orchestration logic (UI only)

### 3.3 Workbench View — "The Desk"

**Technology:** React DOM, Tailwind CSS  
**Animation:** Minimal Framer Motion, CSS transitions only (NO Rive)  
**Philosophy:** Readability and precision override decorative motion

**MUST Show:**
- Chat panel with message input
- Active agent indicator (who you're talking to)
- Real-time streaming output
- Activity stream (agent events)
- Artifact preview panel (code, plans, documents)
- Current task/quest context
- Navigation back to Council/Kingdom

**MUST NOT Do:**
- Show all agents simultaneously (focus on active session)
- Render the full spatial map
- Handle bulk task routing
- Display system-wide health (summary only)

---

## 4. Tool Ownership by View

Each view has explicitly assigned rendering, animation, and art production technologies. This separation prevents technical conflicts and clarifies responsibilities.

### 4.1 Technology Matrix

| View | Rendering | Animation | Art Production | Animation Intensity |
|------|-----------|-----------|----------------|--------------------|
| **Kingdom** | PixiJS 8.x, @pixi/tilemap | Sprite sheets, CSS | Aseprite (32×32 tiles) | Minimal (functional) |
| **Council** | React DOM, Tailwind | Rive, Framer Motion | Rive Editor, SVG | Medium (premium feel) |
| **Workbench** | React DOM, Tailwind | Minimal Motion, CSS | Static icons/SVG | Very Low (readability) |

### 4.2 Kingdom: PixiJS + Aseprite

The Kingdom view is a **top-down, tile-based, PixiJS-rendered** environment.

| Concern | Tool | Notes |
|---------|------|-------|
| Terrain tiles | Aseprite → PNG | 32×32px, indexed color |
| Building footprints | Aseprite → PNG | 64×64 or 96×96px |
| Agent sprites | Aseprite → PNG | 32×32px spritesheet (4-frame walk) |
| Roads/paths | Aseprite → PNG | Directional variants |
| Tile rendering | PixiJS + @pixi/tilemap | GPU-accelerated compositing |
| Camera control | pixi-viewport | Pan/zoom/bounds |
| Idle animations | Sprite sheet frames | NOT Rive |
| Environment effects | CSS overlays / shaders | Weather, glow |

**Rive is NOT used in Kingdom.** The tilemap uses pixel-art sprites; vector animations would conflict with the aesthetic.

### 4.3 Council: React + Rive + Motion

The Council view uses premium **Rive animations** for agent portraits and zone seals.

| Concern | Tool | Notes |
|---------|------|-------|
| Agent portraits | Rive | State machines: idle, thinking, speaking |
| Zone seals/crests | Rive | Hover-reactive animations |
| Chamber ambient | Rive | Mood-driven particle overlays |
| Page transitions | Framer Motion | AnimatedEntrance, FadeTransition |
| Card hover states | Framer Motion | Subtle transforms |
| Fallback icons | Static SVG | When `.riv` unavailable |

**Rive is the premium animation layer for Council.** All Rive components must gracefully fall back to static SVGs.

### 4.4 Workbench: React + Minimal Motion (No Rive)

The Workbench prioritizes **readability and precision** over decorative motion.

| Concern | Tool | Notes |
|---------|------|-------|
| Panel transitions | Framer Motion | Subtle (150ms) |
| Loading indicators | CSS | Minimal pulse |
| Message appear | CSS fade | Very subtle |
| Streaming indicator | CSS pulse | Unobtrusive |

**What Workbench does NOT have:**
- ❌ Rive animations
- ❌ Complex particle effects
- ❌ Ambient glow overlays
- ❌ Avatar animation state machines

**Rationale:** Users in the Workbench are actively executing tasks and reading agent output. Motion should never compete with content.

### 4.5 Cross-View Design Hierarchy

| Priority | Concern | Description |
|----------|---------|-------------|
| **1** | World readability | System state must be instantly legible |
| **2** | Operational meaning | Every visual element maps to real data |
| **3** | Responsive feedback | Interactions feel responsive |
| **4** | Ambient polish | Council may have mood; Kingdom stays crisp |
| **5** | Decorative motion | Never at the expense of readability |

> **Governing Rule:** World readability and operational meaning override decorative motion in all views.

---

## 5. Component Inventory

### 5.1 Kingdom Components

| Component | Responsibility |
|-----------|----------------|
| `KingdomCanvas` | PixiJS container; holds tilemap and all world objects |
| `TileGrid` | Renders base terrain tiles (Aseprite 32×32 PNGs) |
| `DistrictBuilding` | Renders building footprint with zone identity |
| `RoadPath` | Renders tile-based roads connecting buildings |
| `AgentMarker` | Sprite showing agent position with status indicator |
| `QuestMarker` | Icon showing active task at location |
| `WeatherOverlay` | Full-canvas overlay tinting for health state |
| `CameraController` | Handles pan/zoom/bounds for viewport |
| `MiniMap` | Small corner overlay showing full map with viewport rect |
| `KingdomHUD` | Contains health summary, legend, quick actions |

### 5.2 Council Components

| Component | Responsibility |
|-----------|----------------|
| `CouncilLayout` | Grid/flex layout for agent cards and task queue |
| `AgentCardGrid` | Displays agent cards grouped by zone |
| `AgentCard` | Individual agent with avatar, status, engage action |
| `RiveAgentPortrait` | Animated agent portrait (Rive state machine) |
| `RiveSeal` | Animated zone seal/crest (Rive hover states) |
| `TaskQueue` | List of pending tasks awaiting assignment |
| `TaskCard` | Single task with description, urgency, actions |
| `AssignmentPanel` | Interface for routing task to agent(s) |
| `RoutingPreview` | Visual showing which agents will handle task |
| `DecisionTimeline` | Historical list of routing decisions |
| `ZoneFilter` | Dropdown/tabs to filter by zone |
| `ConsensusIndicator` | Shows agent agreement state on decisions |

### 5.3 Workbench Components

| Component | Responsibility |
|-----------|----------------|
| `WorkbenchLayout` | Two/three-column layout: chat + activity + artifacts |
| `ChatPanel` | Message list with streaming support |
| `MessageInput` | Text input with send button, char count |
| `ActiveAgentBadge` | Shows which agent is engaged |
| `ActivityStream` | Real-time event feed from agents |
| `ArtifactPreview` | Renders code, markdown, or plan in progress |
| `TaskContextBar` | Shows current quest/task being worked |
| `BackNavigation` | Links back to Council/Kingdom |
| `StreamingIndicator` | Typing/processing indicator |

---

## 6. Interaction Principles

### 6.1 Core Interactions

| Interaction | Where | Result |
|-------------|-------|--------|
| **Hover** | Agent marker (Kingdom) | Show status tooltip with name, role, current task |
| **Hover** | Building (Kingdom) | Highlight building footprint, show zone label |
| **Hover** | Road segment (Kingdom) | Highlight full path, show pipeline name |
| **Click** | Agent marker (Kingdom) | Open quick-panel: status, "View in Council", "Engage" |
| **Click** | Building (Kingdom) | Navigate to Council filtered to that zone |
| **Click** | Quest marker (Kingdom) | Open task detail panel; option to view in Workbench |
| **Click** | Agent card (Council) | Expand card for full details; "Engage" button |
| **Click** | Task card (Council) | Open assignment interface |
| **Drag** | Task to agent (Council) | Assign task to that agent |
| **Focus** | Message input (Workbench) | Clear placeholder, enable send |

### 6.2 Drill-Down Pattern

```
LEVEL 1: Spatial overview (Kingdom tilemap)
    │
    ▼ Click/hover
LEVEL 2: Quick panel (inline overlay, minimal)
    │
    ▼ "View Details"
LEVEL 3: Full panel (slide-in or modal with complete info)
    │
    ▼ "Engage" / "Start Task"
LEVEL 4: Execution context (Workbench)
```

### 6.3 How Tasks/Health/Failures Appear

| State | Kingdom | Council | Workbench |
|-------|---------|---------|-----------|
| **Active Task** | Quest marker on building/agent | Task card highlighted | Task context bar visible |
| **Healthy System** | Clear weather, green glows | Normal card colors | Normal indicators |
| **Degraded System** | Storm overlay, yellow buildings | Warning badges on agents | Warning banner |
| **Failure/Error** | Red corruption marker, rain | Red badge on affected agent | Error message in stream |
| **Agent Busy** | Pulsing marker | "Busy" status on card | Queue position shown |
| **Agent Offline** | Grayed marker | Grayed card | "Unavailable" message |

---

## 7. Visual Hierarchy Guidance

### 7.1 Attention Priority

| Priority | Elements | Treatment |
|----------|----------|-----------|
| **1 - Primary** | Active failures, blocked tasks | Red color, animation pulse, top-layer z-index |
| **2 - High** | Current quests, busy agents | Bright accent, quest marker icons |
| **3 - Medium** | Building footprints, roads, idle agents | Standard palette, full opacity |
| **4 - Low** | Terrain tiles, decorative elements | Muted palette, lower contrast |
| **5 - Background** | Grid lines, weather effects | Very low opacity, never demands attention |

### 7.2 What Attracts Attention First

```
┌───────────────────────────────────────────────────────────────────────────┐
│                                                                           │
│  ★ ERRORS/FAILURES         (red pulse, unmissable)                       │
│  ◆ ACTIVE QUESTS           (bright markers, visible from any zoom)        │
│  ● BUSY AGENTS             (subtle animation, draws eye on movement)      │
│  ■ BUILDINGS               (solid, static, grounding)                     │
│  ─ ROADS                   (connecting, secondary)                        │
│  · TERRAIN                 (background, ignorable)                        │
│                                                                           │
└───────────────────────────────────────────────────────────────────────────┘
```

### 7.3 What Stays Secondary

- Terrain texture and decorative tiles
- Agent idle animations
- Road/path tiles when nothing is flowing
- Mini-map (useful but not attention-grabbing)
- Weather when healthy (clear = invisible)

### 7.4 Status Communication

| Status Type | Visual Treatment |
|-------------|-----------------|
| **Agent Status** | Color ring around marker + status icon (checkmark, hourglass, X) |
| **Building Health** | Subtle glow/shadow around footprint |
| **Pipeline Activity** | Directional dots flowing along road tiles |
| **System Health** | Weather overlay (clear/storm/night) |
| **Quest Progress** | Progress arc on quest marker |

---

## 8. Mobile / Responsive Considerations

### 8.1 Design Philosophy

**Desktop-first richness** — The full experience is designed for desktop/laptop screens (1280px+). Mobile is a fallback, not a primary target.

### 8.2 Breakpoint Behavior

| Breakpoint | Layout |
|------------|--------|
| **≥1280px** | Full three-column Workbench; Kingdom with mini-map; Council with side panel |
| **1024–1279px** | Two-column Workbench; Kingdom full-width; Council stacked |
| **768–1023px** | Single-column Workbench; Kingdom with HUD overlay; Council single-column |
| **<768px** | Simplified view; Kingdom shows zone cards (no tilemap); Council list view |

### 8.3 Mobile Fallbacks

| Feature | Desktop | Mobile Fallback |
|---------|---------|------------------|
| Kingdom tilemap | Full PixiJS canvas | Static zone grid (card-based) |
| Pan/zoom | Mouse drag + scroll | Touch gestures (limited) |
| Hover interactions | Full tooltips | Tap-to-reveal |
| Rive animations | Full Rive canvas | Static SVG fallback |
| Council drag-drop | Full drag-drop | Button-based assignment |
| Workbench panels | Side-by-side | Stacked with tabs |

### 8.4 What Mobile Must Preserve

- Ability to see system health at a glance
- Ability to view agent status
- Ability to send chat messages
- Ability to navigate between views

### 8.5 What Mobile May Omit

- Full tilemap rendering (performance)
- Road flow animations
- Weather effects
- Mini-map
- Rive animations (fall back to static)

---

## 9. Risk Notes

### 9.1 Mock-Data-First Development

The following must be implemented with **mock data first** before connecting to live APIs:

| Component | Why Mock First |
|-----------|---------------|
| Kingdom tilemap | Requires position data not in current API |
| Quest markers | Task-to-location mapping not in API |
| Road flow animation | Pipeline state not exposed |
| Weather overlay | System health aggregation not available |
| Routing preview | Orchestrator decision path not exposed |
| Consensus indicators | Multi-agent voting not in API |

**Implementation approach:**
```
1. Create MockKingdomStateProvider with hardcoded data
2. Build all UI against mock provider
3. Create KingdomStateAdapter interface
4. Implement RealKingdomStateProvider when API is ready
5. Swap providers via configuration
```

### 9.2 Backend Contracts — Do Not Touch

These endpoints are **frozen**. UI must adapt to their current response shape.

| Endpoint | Contract Status |
|----------|----------------|
| `POST /api/chat/message` | Frozen |
| `POST /api/chat/stream` | Frozen |
| `GET /health` | Frozen |
| `GET /agent-card` | Frozen |
| `/* /a2a/*` | Frozen |

**If UI needs data not in these endpoints:**
- Use client-side adapters to derive state
- Use mock data for development
- Propose optional new endpoint (not modifying existing)

### 9.3 Risk Matrix

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| PixiJS performance on low-end devices | Medium | Medium | Implement quality settings; fallback to static view |
| Agent position data not available | High | High | Design with mock-first; map agent zone to building position |
| Quest-location mapping unclear | High | Medium | Default quests to zone building; allow override |
| Mobile experience too sparse | Medium | Low | Accept mobile as secondary; preserve core functions |
| Team builds before doctrine alignment | Medium | High | Block implementation on doctrine approval |
| Rive WASM fails on browser | Low | Medium | Graceful fallback to static SVG |
| Aseprite assets delayed | Medium | Medium | Use placeholder procedural tiles |

---

## 10. Implementation Summary

### Phase 1: Shell & Navigation
- Create `/kingdom`, `/council`, `/workbench` routes
- Implement persistent navigation bar
- Set up view switching with URL state
- **No backend changes**

### Phase 2: Kingdom (Mock Data) — PixiJS + Aseprite
- Implement `KingdomCanvas` with PixiJS
- Create `TileGrid` with placeholder terrain (procedural until Aseprite assets ready)
- Add `DistrictBuilding` footprints for 6 zones
- Add `RoadPath` connections
- Implement `CameraController` for pan/zoom
- Use `MockKingdomStateProvider`
- **No backend changes**

### Phase 3: Agent Markers & Interaction
- Add `AgentMarker` sprites at mock positions
- Implement hover tooltips
- Implement click quick-panel
- Add `QuestMarker` for mock tasks
- **No backend changes**

### Phase 4: Council View — React + Rive
- Implement `CouncilLayout` with zone filtering
- Create `AgentCardGrid` from existing `AgentCard`
- Add mock `TaskQueue` and `TaskCard`
- Implement `RiveAgentPortrait` with static fallbacks
- Implement drill-down to Workbench
- **No backend changes**

### Phase 5: Workbench Enhancement — Minimal Motion
- Refine existing chat components
- Add `TaskContextBar`
- Integrate back-navigation
- Keep animations minimal for readability
- Connect to existing `/api/chat/*` endpoints
- **Consumes existing endpoints only**

### Phase 6: State Adapters
- Define `KingdomStateAdapter` interface
- Map `/api/agents` response to marker positions
- Create health aggregation from available signals
- Replace mock providers incrementally

---

### Files Created
- `docs/AGENT-KINGDOM-UI-BLUEPRINT.md` — This document

### Files Modified
- None

### Risks Introduced
- None (documentation only)

### Next Recommended Step
**Phase 1: Create routing shell** — Implement the three view routes (`/kingdom`, `/council`, `/workbench`) with persistent navigation and placeholder content. Validate navigation flow before implementing view internals.
