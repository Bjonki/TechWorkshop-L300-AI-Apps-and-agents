# Agent Kingdom Design Doctrine

> **Version**: 1.0  
> **Status**: Canonical Design Direction  
> **Effective Date**: 2026-03-08  
> **Supersedes**: Side-view concepts in prior documents  
> **Author**: Architecture Team

---

## 1. Product Thesis

### 1.1 What Agent Kingdom Is

Agent Kingdom is a **spatial orchestration interface for multi-agent software work**. It transforms the complexity of AI agent collaboration into a legible, navigable environment where technical systems become places you can see, explore, and direct.

The interface expresses computational reality through spatial grammar. Buildings are not decorations—they are persistent services. Roads are not aesthetics—they are data handoffs. Agents are not characters for entertainment—they are specialists performing measurable work.

### 1.2 What Agent Kingdom Is Not

**Explicitly rejected:**

| Anti-Pattern | Why It's Rejected |
|--------------|-------------------|
| "Fantasy skin only" | Theming without operational meaning adds cognitive overhead without adding understanding |
| "Game for its own sake" | Gameplay systems that don't map to real work create confusion, not engagement |
| "Dashboard in costume" | Decorative wrappers around cards/tables defeat the purpose of spatial representation |
| "Tech demo spectacle" | Animation and visual complexity that obscures system state is anti-operational |

### 1.3 Governing Principle

> Every pixel of the Agent Kingdom must answer a question someone operating a multi-agent system would actually ask.

If a visual element doesn't help you understand, coordinate, or debug the agentic system—it doesn't belong.

---

## 2. Core UX Flow

The interface supports a four-phase operational rhythm:

```
┌───────────────────────────────────────────────────────────────────────────┐
│                                                                           │
│    EXPLORE  ──▶  INSPECT  ──▶  COORDINATE  ──▶  EXECUTE                   │
│       │            │              │               │                       │
│       ▼            ▼              ▼               ▼                       │
│   See the       Understand     Assign work     Watch work                 │
│   whole         specific       and route       complete                   │
│   system        components     decisions       with clarity               │
│                                                                           │
└───────────────────────────────────────────────────────────────────────────┘
```

| Phase | User Question | Agent Kingdom Answer |
|-------|---------------|---------------------|
| **Explore** | "What is the state of my system?" | Kingdom view: top-down tilemap of all zones, agents, and paths |
| **Inspect** | "What is this agent doing? What failed?" | Hover/click reveals agent details, logs, task history |
| **Coordinate** | "Who should handle this task? What's the routing?" | Council view: decision-making and assignment panel |
| **Execute** | "Show me the work in progress" | Workbench view: real-time execution, chat, task streaming |

Every session can flow through these phases in any order. The UI must never trap users in a single mode.

---

## 3. The Three Views

Agent Kingdom operates through three integrated interface layers. Each view serves a distinct operational purpose. No view is decorative.

```
╔═══════════════════════════════════════════════════════════════════════════╗
║                                THE THREE VIEWS                             ║
╠═══════════════════════════════════════════════════════════════════════════╣
║                                                                            ║
║   ┌─────────────────────────────────────────────────────────────────────┐  ║
║   │                        KINGDOM VIEW                                  │  ║
║   │   (Overview Layer — "The Map")                                       │  ║
║   │   • Top-down tilemap of the entire system                           │  ║
║   │   • Buildings, roads, agents, environmental state                    │  ║
║   │   • Pan/zoom navigation • Region selection                           │  ║
║   └─────────────────────────────────────────────────────────────────────┘  ║
║                              │                                             ║
║                              ▼                                             ║
║   ┌─────────────────────────────────────────────────────────────────────┐  ║
║   │                        COUNCIL VIEW                                  │  ║
║   │   (Decision Layer — "The Table")                                     │  ║
║   │   • Agent selection and assignment                                   │  ║
║   │   • Task prioritization • Routing decisions                          │  ║
║   │   • Consensus visualization • Conflict resolution                    │  ║
║   └─────────────────────────────────────────────────────────────────────┘  ║
║                              │                                             ║
║                              ▼                                             ║
║   ┌─────────────────────────────────────────────────────────────────────┐  ║
║   │                       WORKBENCH VIEW                                 │  ║
║   │   (Execution Layer — "The Desk")                                     │  ║
║   │   • Chat interface • Real-time task streaming                        │  ║
║   │   • Agent output panels • Artifact preview                           │  ║
║   │   • Current session focus                                            │  ║
║   └─────────────────────────────────────────────────────────────────────┘  ║
║                                                                            ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

### 3.1 Kingdom View (Overview Layer)

**Purpose:** See the whole system at a glance. Identify health, activity, and structure.

**Visual Form:** A **top-down tilemap** inspired by:
- *The Legend of Zelda* overworld (tile-based regions, readable iconography)
- *RimWorld* colony view (functional zones, worker positions, status indicators)
- Classic tile-based strategy maps (clear grid, logical adjacency)

**Key Characteristics:**
- 2D orthographic/top-down perspective (NOT side-view)
- Tile grid defines spatial positions
- Buildings have clear footprints (not decorative art)
- Roads connect buildings visually (showing data flow)
- Agents appear as markers inside buildings or on roads
- Environmental effects indicate system-wide state

### 3.2 Council View (Decision Layer)

**Purpose:** Make decisions about work routing, agent assignment, and conflict resolution.

**Visual Form:** A council table or war-room layout where agents are represented around a central decision focus.

**Key Characteristics:**
- Agent cards arranged by role/zone
- Task cards that can be assigned/rejected
- Voting or consensus indicators
- Timeline of pending decisions
- Direct connection to routing/orchestration logic

### 3.3 Workbench View (Execution Layer)

**Purpose:** Execute work. Chat with agents. See streaming results.

**Visual Form:** Focused single-task interface with chat panel, agent activity stream, and artifact output.

**Key Characteristics:**
- Chat panel (replaces or evolves from current ChatPanel)
- Activity stream (real-time agent events)
- Artifact panels (code, documents, plans in progress)
- Current task focus with navigation back to Kingdom/Council

---

## 4. Representation Mapping

Every visual element in Agent Kingdom must map to a real technical concept. This table is canonical.

```
┌──────────────────────────────────────────────────────────────────────────┐
│                     VISUAL → TECHNICAL MAPPING                            │
├──────────────────┬───────────────────────────────────────────────────────┤
│ VISUAL           │ TECHNICAL MEANING                                      │
├──────────────────┼───────────────────────────────────────────────────────┤
│ Building         │ Durable function or service zone                       │
│                  │ (e.g., Castle = Architecture, Forge = Code Building)   │
├──────────────────┼───────────────────────────────────────────────────────┤
│ Agent            │ Specialist/official capable of specific work           │
│                  │ (e.g., BuilderAgent, PlannerAgent, ReviewerAgent)      │
├──────────────────┼───────────────────────────────────────────────────────┤
│ Road             │ Handoff path / data pipeline / message route           │
│                  │ (e.g., Orchestrator → Agent → Orchestrator flow)       │
├──────────────────┼───────────────────────────────────────────────────────┤
│ Quest Marker     │ Task / work item / user request in progress            │
│                  │ Appears at relevant building or on assigned agent      │
├──────────────────┼───────────────────────────────────────────────────────┤
│ Weather          │ System health / overall environment state              │
│                  │ Clear = healthy, Storm = degraded, Night = maintenance │
├──────────────────┼───────────────────────────────────────────────────────┤
│ Monster/         │ Failure / incident / blocker / error condition         │
│ Corruption       │ Appears at affected building or road segment           │
├──────────────────┼───────────────────────────────────────────────────────┤
│ Treasure/Loot    │ Completed artifact / deliverable / output              │
│                  │ Appears when task completes successfully               │
├──────────────────┼───────────────────────────────────────────────────────┤
│ Tile Glow        │ Activity indicator (agent working, data flowing)       │
│                  │ Subtle pulse or highlight on active tiles              │
└──────────────────┴───────────────────────────────────────────────────────┘
```

### Zone Mapping (Canonical)

| Zone ID | Building Name | Technical Function |
|---------|---------------|-------------------|
| `castle` | The Castle | Leadership, Architecture, Orchestration |
| `war-room` | War Room | Planning, Strategy, Task Decomposition |
| `forge` | The Forge | Code Implementation, Building |
| `library` | The Library | Documentation, Research, Knowledge |
| `watchtower` | Watchtower | Review, Quality, Validation |
| `marketplace` | Marketplace | Integration, APIs, External Services |

---

## 5. Design Principles

These principles govern all design decisions. When in doubt, apply in order.

### 5.1 Game Grammar, Enterprise Meaning

Use visual vocabulary from games (tiles, characters, quests, buildings) but only when it maps directly to real operational concepts. Never add game elements that don't answer an operational question.

**Test:** "What technical concept does this element represent?" If no answer → remove it.

### 5.2 Operational Clarity Over Gimmick

The first job of the interface is to make the system legible. Clarity always beats novelty. If a flashy effect makes state harder to read, remove it.

**Test:** "Can a stressed operator glance at this and know what's happening?" If no → simplify.

### 5.3 Spatial Meaning Over Decorative Fantasy

Space is used to encode information (position = role, adjacency = relationship, path = data flow). Space is not used for atmosphere alone.

**Test:** "If I move this element, does it change meaning?" If yes → correct. If no → the space is decorative.

### 5.4 Readable First, Magical Second

Make every element clearly identifiable before making it beautiful. Text labels > icon-only. Obvious state > subtle state. Polish comes after clarity.

**Test:** "Would a new user understand this without a tutorial?" Aim for yes.

### 5.5 Additive Evolution, Not Destructive Rewrite

Add capability through new routes and optional layers. Never break what works. The existing system must remain operational throughout.

**Test:** "Can I ship this change without touching frozen contracts?" If no → redesign.

---

## 6. Visual Style

### 6.1 Perspective: TOP-DOWN Tilemap

**Required:** The Kingdom view uses a **top-down orthographic tilemap perspective**.

**Rendering Technology:** PixiJS 8.x with `@pixi/tilemap` for tile compositing and `pixi-viewport` for camera controls.

**Art Production Tool:** Aseprite is the canonical tool for pixel-art tile, sprite, and icon production.

**Visual Inspirations:**
- *The Legend of Zelda* (NES/SNES overworld)
- *RimWorld* (colony management view)
- *Dwarf Fortress: Graphical Tileset* (functional tile clarity)
- Tile-based strategy games (clear grid, logical regions)

**Prohibited:** Side-view perspectives (Terraria, platformer-style). The world is viewed from above, not from the side.

```
╔═══════════════════════════════════════════════════════════════════════════╗
║                        TOP-DOWN KINGDOM LAYOUT                             ║
║                                                                            ║
║      ╔═════════════════╗               ╔═════════════════╗                ║
║      ║  🏰  CASTLE     ║───────────────║  ⚔️  WAR ROOM   ║                ║
║      ║  [Orchestrator] ║               ║  [Planner]      ║                ║
║      ╚════════╤════════╝               ╚════════╤════════╝                ║
║               │                                  │                         ║
║               │            MAIN ROAD             │                         ║
║               ├──────────────────────────────────┤                         ║
║               │                                  │                         ║
║      ╔════════╧════════╗               ╔════════╧════════╗                ║
║      ║  🔨  FORGE      ║               ║  📚  LIBRARY    ║                ║
║      ║  [Builder]      ║               ║  [Knowledge]    ║                ║
║      ╚════════╤════════╝               ╚════════╤════════╝                ║
║               │                                  │                         ║
║               └──────────────┬───────────────────┘                         ║
║                              │                                             ║
║                     ╔════════╧════════╗                                   ║
║                     ║  🗼  WATCHTOWER ║                                   ║
║                     ║  [Reviewer]     ║                                   ║
║                     ╚═════════════════╝                                   ║
║                                                                            ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

### 6.2 Aesthetic Tone: Pixel-Operational Fantasy

| Attribute | Direction |
|-----------|-----------|
| Pixel Art | Clean, readable 32×32 tiles. Produced in **Aseprite**. No excessive detail. |
| Color Palette | Restrained fantasy palette. Zones have distinct colors. Status colors are standardized. |
| Animation | Minimal, purposeful. Idle animations via **sprite sheet frames** (subtle loops). Activity via readable pulses/directional flow. |
| Typography | Readable first. Pixel fonts acceptable but must be legible at small sizes. |
| Fantasy Level | "Operational fantasy" — medieval motif serves clarity, not immersion for its own sake. |
| Premium UI Animation | Council view may use **Rive** for portraits/seals. Workbench avoids heavy animation. |

### 6.3 Interaction Hierarchy

```
1. ESSENTIAL    – Always visible: Building footprints, agent positions, roads
2. READABLE     – On hover: Agent status, task labels, route highlights
3. DETAILED     – On click: Full agent card, task history, configuration
4. ADVANCED     – In panel: Logs, metrics, debug data
```

### 6.4 Color Semantics (Canonical)

| Status | Color | Hex | Usage |
|--------|-------|-----|-------|
| Healthy/Active | Green | `#22c55e` | Agent working, path active |
| Idle/Ready | Blue | `#3b82f6` | Agent waiting, path available |
| Warning/Busy | Yellow/Amber | `#f59e0b` | Agent at capacity, queue building |
| Error/Blocked | Red | `#ef4444` | Failure, incident, corruption |
| Offline/Disabled | Gray | `#6b7280` | Agent offline, path disconnected |

---

## 7. Tool Ownership by View

Each view has explicitly assigned rendering and animation technologies. This separation prevents technical conflicts and clarifies production responsibilities.

### 7.1 Technology Matrix

```
╔═══════════════════════════════════════════════════════════════════════════════════════╗
║                          TOOL OWNERSHIP BY VIEW                                        ║
╠═══════════════╦═══════════════════╦═══════════════════╦═══════════════════════════════╣
║     VIEW      ║   RENDERING       ║   ANIMATION       ║   ART PRODUCTION              ║
╠═══════════════╬═══════════════════╬═══════════════════╬═══════════════════════════════╣
║   KINGDOM     ║ PixiJS 8.x        ║ Sprite sheets     ║ Aseprite (pixel art)          ║
║   (The Map)   ║ @pixi/tilemap     ║ CSS (ambient)     ║ 32x32 tiles                   ║
║               ║ pixi-viewport     ║ Procedural tweens ║ PNG spritesheets              ║
╠═══════════════╬═══════════════════╬═══════════════════╬═══════════════════════════════╣
║   COUNCIL     ║ React DOM         ║ Rive (portraits)  ║ Rive Editor (.riv)            ║
║   (The Table) ║ Tailwind CSS      ║ Rive (seals)      ║ SVG static fallbacks          ║
║               ║                   ║ Framer Motion     ║                               ║
╠═══════════════╬═══════════════════╬═══════════════════╬═══════════════════════════════╣
║   WORKBENCH   ║ React DOM         ║ Minimal Motion    ║ Static icons/SVGs             ║
║   (The Desk)  ║ Tailwind CSS      ║ CSS transitions   ║ No Rive                       ║
║               ║                   ║ NO Rive           ║                               ║
╚═══════════════╩═══════════════════╩═══════════════════╩═══════════════════════════════╝
```

### 7.2 Kingdom: PixiJS + Aseprite

**Rendering Engine:** PixiJS 8.x with `@pixi/tilemap` for tile compositing, `pixi-viewport` for camera.

**Art Production Tool:** Aseprite is the **primary** tool for all Kingdom pixel art.

| Asset Type | Art Tool | Tile Size | Export Format |
|------------|----------|-----------|---------------|
| Terrain tiles | Aseprite | 32×32px | PNG (indexed color) |
| Building footprints | Aseprite | 64×64 / 96×96px | PNG spritesheet |
| Agent sprites | Aseprite | 32×32px | PNG spritesheet (4-frame walk) |
| Road tiles | Aseprite | 32×32px | PNG (directional variants) |
| Quest markers | Aseprite | 16×16px | PNG |
| Weather overlays | Procedural/CSS | — | Canvas shaders |

**Animation in Kingdom:**
- Idle loops via **sprite sheet frames** (not Rive)
- Road flow via **procedural particle systems** or tile cycling
- Environment effects via **CSS overlays** on the PixiJS canvas container

**Rive is NOT used in Kingdom.** The tilemap is sprite-based; vector animations would conflict with pixel aesthetic.

### 7.3 Council: React + Rive + Motion

**Rendering Engine:** Standard React DOM with Tailwind CSS.

**Premium Animation:** Rive is the **primary** tool for animated agent portraits and zone seals.

| Asset Type | Art Tool | Format | State Machine |
|------------|----------|--------|---------------|
| Agent portraits | Rive Editor | `.riv` | idle, thinking, speaking, error |
| Zone seals/crests | Rive Editor | `.riv` | idle, hover, active |
| Chamber ambient effects | Rive Editor | `.riv` | mood-driven overlays |
| Fallback icons | Static SVG | `.svg` | — |

**Framer Motion Usage:**
- Page entrance animations
- Card hover states
- Panel slide transitions
- Speech bubble pop-in

**Rive Usage:**
- Agent portrait state machines (idle → thinking → speaking)
- Zone seal hover reactions
- Chamber glow and particle overlays

### 7.4 Workbench: React + Minimal Motion (No Rive)

**Rendering Engine:** Standard React DOM with Tailwind CSS.

**Animation Philosophy:** Workbench prioritizes **readability and precision** over decorative motion. Users are focused on execution and need minimal visual distraction.

| Animation Type | Technology | Intensity |
|----------------|------------|----------|
| Panel transitions | Framer Motion | Subtle (150ms) |
| Loading indicators | CSS animations | Minimal |
| Message appear | CSS fade | Very subtle |
| Streaming indicator | CSS pulse | Unobtrusive |

**What Workbench does NOT have:**
- ❌ Rive animations (not needed for chat/execution context)
- ❌ Complex particle effects
- ❌ Ambient glow overlays
- ❌ Avatar animation state machines

**Rationale:** When a user is in the Workbench, they are actively executing tasks and reading agent output. Motion should never compete with content. Precision and clarity override all decorative concerns.

### 7.5 Cross-View Hierarchy

| Concern | Priority | Rationale |
|---------|----------|----------|
| **World readability** | Highest | If you can't read the state, the UI fails |
| **Operational meaning** | Highest | Every animation must have technical meaning |
| **Responsive feedback** | High | Interactive elements should feel responsive |
| **Ambient polish** | Medium | Council may have mood; Kingdom stays crisp |
| **Decorative motion** | Lowest | Never at the expense of readability |

> **Governing Rule:** World readability and operational meaning override decorative motion in all views.

---

## 8. Architectural Guardrails

These constraints are non-negotiable. They preserve system stability during evolution.

### 8.1 Preserve Backend Contracts

The following endpoints are **frozen** and must not be modified:

| Endpoint | Status |
|----------|--------|
| `POST /api/chat/message` | Frozen |
| `POST /api/chat/stream` | Frozen |
| `GET /health` | Frozen |
| `GET /agent-card` | Frozen |
| `/* /a2a/*` | Frozen |

Frontend may consume these endpoints. Frontend may not require backend changes to function.

### 8.2 Preserve A2A/Session Integrity

- Agent-to-Agent protocol contracts must remain stable
- Session management (connected/disconnected state) must remain intact
- WebSocket event contracts must not break existing consumers

### 8.3 Use Parallel Frontend Shell (Strangler-Fig Pattern)

The modern frontend (`frontend/`) runs in parallel with legacy routes. Changes are additive:

```
/                   → Proxies to Next.js frontend (modern)
/legacy             → Serves legacy static HTML/JS (frozen)
/kingdom-world      → New route for Kingdom tilemap view
```

New features are added as new routes. Old routes are not removed until full migration is validated.

### 8.4 Use Adapters Instead of Backend Rewrites

Frontend state requirements that don't match current API responses must be solved with:
- Client-side adapters/transformers
- Optional BFF (Backend-for-Frontend) layer
- Mock data injection for development

Backend core logic is not rewritten to serve UI needs.

### 8.5 Avoid Touching Legacy Fallback Unless Needed

`src/a2a/static/` and `src/a2a/templates/legacy/` contain frozen code. Do not modify unless:
- Critical bug fix is required
- Security vulnerability must be patched

If touched, frozen DOM IDs must remain stable:
- `message-input`, `send-button`, `messages`, `typing-indicator`
- `welcome-message`, `status-indicator`, `status-text`, `char-count`
- `new-conversation-btn`

---

## 9. Non-Goals

These are explicitly **out of scope** for Agent Kingdom:

| Non-Goal | Rationale |
|----------|-----------|
| Full game | We are not building a game. We are building an operational interface with game-inspired clarity. |
| Unnecessary gameplay systems | No combat, leveling, inventory, or mechanics that don't map to real work. |
| Over-animation | No parallax, particle effects, or motion that distracts from state reading. Rive reserved for Council only. |
| Fantasy that hides technical truth | If an agent failed, show failure. Do not hide errors behind narrative ("the knight is resting"). |
| Real-time physics simulation | No physics engines. Tile positions are logical, not physical. |
| Audio/music systems | Audio is out of scope for initial implementation. |
| Avatar customization | Agents have fixed visual identities tied to their roles. |

---

## 10. Implementation Order

This is the canonical implementation sequence. Each phase depends on prior phases.

```
┌────────────────────────────────────────────────────────────────────────────┐
│                         IMPLEMENTATION PHASES                               │
├──────┬─────────────────────────────────────────────────────────────────────┤
│ 1    │ DOCTRINE                                                             │
│      │ • Publish this document                                              │
│      │ • Align team on design direction                                     │
│      │ • Deprecate conflicting side-view documents                          │
├──────┼─────────────────────────────────────────────────────────────────────┤
│ 2    │ SHELL                                                                │
│      │ • Confirm frontend Next.js shell is functional                       │
│      │ • Establish routing structure for three views                        │
│      │ • Set up shared layout with view navigation                          │
├──────┼─────────────────────────────────────────────────────────────────────┤
│ 3    │ KINGDOM (Top-Down Tilemap) — PixiJS + Aseprite                        │
│      │ • Implement /kingdom-world route with PixiJS                         │
│      │ • Create tilemap grid with zone building footprints                  │
│      │ • Render roads as path tiles connecting buildings                    │
│      │ • Add static agent markers at positions                              │
│      │ • Implement pan/zoom camera controls                                 │
│      │ • Assets: Aseprite 32×32 tiles, PNG spritesheets                      │
├──────┼─────────────────────────────────────────────────────────────────────┤
│ 4    │ COUNCIL — React + Rive + Motion                                      │
│      │ • Create council view route                                          │
│      │ • Agent selection and assignment panel                               │
│      │ • Task routing interface                                             │
│      │ • Decision history display                                           │
│      │ • Integrate Rive agent portraits and zone seals                      │
├──────┼─────────────────────────────────────────────────────────────────────┤
│ 5    │ WORKBENCH — React + Minimal Motion (No Rive)                         │
│      │ • Enhance existing chat/activity UI                                  │
│      │ • Integrate with Kingdom/Council navigation                          │
│      │ • Add artifact preview panels                                        │
│      │ • Keep animations minimal for readability                            │
├──────┼─────────────────────────────────────────────────────────────────────┤
│ 6    │ INTERACTION                                                          │
│      │ • Hover states on tiles, agents, roads                               │
│      │ • Click-to-inspect agent details                                     │
│      │ • Quest marker interaction                                           │
│      │ • Cross-view navigation (Kingdom → Council → Workbench)              │
├──────┼─────────────────────────────────────────────────────────────────────┤
│ 7    │ MOCK STATE                                                           │
│      │ • Implement mock adapter for agent positions                         │
│      │ • Simulate quest/task markers                                        │
│      │ • Simulate weather/health states                                     │
│      │ • Enable full visual testing without live backend                    │
├──────┼─────────────────────────────────────────────────────────────────────┤
│ 8    │ ADAPTER INTEGRATION                                                  │
│      │ • Connect tilemap state to real /api/agents endpoint                 │
│      │ • Connect tasks to /api/chat/stream responses                        │
│      │ • Implement real-time update via existing WebSocket                  │
├──────┼─────────────────────────────────────────────────────────────────────┤
│ 9    │ VISUAL REFINEMENT                                                    │
│      │ • Replace placeholder tiles with pixel art assets                    │
│      │ • Implement minimal animations (agent activity, road flow)           │
│      │ • Polish hover/selection states                                      │
│      │ • Color palette finalization                                         │
└──────┴─────────────────────────────────────────────────────────────────────┘
```

---

## 11. Decision Standard

Before adding any element to Agent Kingdom, apply this test:

> **"Does this screen, component, or feature improve understanding, coordination, or debugging of the agentic system?"**

| Answer | Action |
|--------|--------|
| **Yes** | Include it. Ensure the mapping is documented. |
| **No** | Reject it. It does not belong in Agent Kingdom. |
| **Maybe** | Prototype it. Test with real operational scenarios. Decide based on evidence. |

This standard applies to:
- Every new component
- Every animation choice
- Every visual element
- Every interaction pattern
- Every piece of fantasy vocabulary

---

## 12. Document Governance

### Superseded Documents

The following concepts from prior documents are **superseded** by this doctrine:

| Document | Superseded Aspect |
|----------|------------------|
| `docs/AGENT-KINGDOM-WORLD-ARCHITECTURE.md` | "Terraria-style 2D side-view" perspective → replaced with top-down tilemap |
| Any reference to "side-view" | All side-view visual concepts are replaced |

The technical implementation details in those documents (PixiJS setup, library choices, data adapters) remain valid. Only the perspective direction changes.

### Update Process

This document is the canonical design direction. Changes require:
1. Proposal with rationale
2. Impact assessment against guardrails
3. Team alignment
4. Version increment and changelog update

---

## Appendix A: Visual Reference Comparison

### Correct: Top-Down Tilemap
```
       ┌─────┬─────┬─────┬─────┬─────┐
       │     │     │     │     │     │
       │ 🏰  │ ─── │ ─── │ ─── │ ⚔️  │
       │     │     │     │     │     │
       ├─────┼─────┼─────┼─────┼─────┤
       │  │  │     │     │     │  │  │
       │  │  │     │     │     │  │  │
       │  │  │     │     │     │  │  │
       ├─────┼─────┼─────┼─────┼─────┤
       │     │     │     │     │     │
       │ 🔨  │ ─── │ 🗼  │ ─── │ 📚  │
       │     │     │     │     │     │
       └─────┴─────┴─────┴─────┴─────┘
       
       Looking DOWN at the world
```

### Incorrect: Side-View (Rejected)
```
       Sky
       ─────────────────────────────
       🏰      🔨      📚
       ███     ███     ███
       ███     ███     ███
       ─────────────────────────────
       Ground
       
       Looking from the SIDE (NOT this)
```

---

## Appendix B: Glossary

| Term | Definition |
|------|------------|
| **Agent** | An AI specialist capable of performing specific work (BuilderAgent, PlannerAgent, etc.) |
| **Building** | Visual representation of a durable service zone on the tilemap |
| **Council** | Decision-making view for task routing and agent assignment |
| **Kingdom** | Top-down overview map of the entire system |
| **Quest** | A task or work item represented as a marker in the world |
| **Road** | Visual connection between buildings representing handoff paths |
| **Tile** | Basic spatial unit of the top-down grid |
| **Workbench** | Execution view for chat, streaming, and artifact generation |
| **Zone** | Logical grouping of agents by function (Castle, Forge, etc.) |

---

*End of Document*
