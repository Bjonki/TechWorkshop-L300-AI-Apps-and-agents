# Agent Kingdom City Layout

> **Version**: 1.0  
> **Status**: Canonical Spatial Design  
> **Effective Date**: 2026-03-08  
> **Source of Truth**: [AGENT-KINGDOM-DESIGN-DOCTRINE.md](./AGENT-KINGDOM-DESIGN-DOCTRINE.md)

---

## 1. Core Principle

The Agent Kingdom city is a **spatial model of the agent pipeline**. Every district, building, road, and marker corresponds directly to a component in the multi-agent engineering system.

This is not a game world with arbitrary fantasy geography. It is a **spatial orchestration interface** where the physical layout mirrors the logical flow of work through the agentic system.

### Governing Rules

1. **Pipeline = Geography**: Work flows spatially through the city, from intake to delivery
2. **Position = Role**: Where something is placed indicates its function in the system
3. **Adjacency = Dependency**: Connected districts have data handoff relationships
4. **Movement = Progress**: Tasks move geographically as they advance through the pipeline

> If you can trace a task's journey through the city, you understand the system's workflow.

---

## 2. Representation Mapping

Every visual element in the Kingdom maps to a technical concept. This mapping is canonical and non-negotiable.

```
╔══════════════════════════════════════════════════════════════════════════════╗
║                      CITY ELEMENT → SYSTEM CONCEPT                            ║
╠════════════════════╦═════════════════════════════════════════════════════════╣
║ CITY ELEMENT       ║ SYSTEM CONCEPT                                           ║
╠════════════════════╬═════════════════════════════════════════════════════════╣
║ District           ║ Work domain — a functional area of system capability     ║
║                    ║ (e.g., Planning, Building, Testing)                      ║
╠════════════════════╬═════════════════════════════════════════════════════════╣
║ Building           ║ Durable system capability — a persistent service or      ║
║                    ║ function that exists independently of active tasks       ║
╠════════════════════╬═════════════════════════════════════════════════════════╣
║ Agent              ║ Specialist worker — an AI agent capable of specific      ║
║                    ║ work types (planning, coding, testing, etc.)             ║
╠════════════════════╬═════════════════════════════════════════════════════════╣
║ Road               ║ Pipeline / dependency — a data handoff path between      ║
║                    ║ districts or buildings where work transfers              ║
╠════════════════════╬═════════════════════════════════════════════════════════╣
║ Quest Marker       ║ Task — a unit of work in progress, pinned to the         ║
║                    ║ location where it's currently being processed            ║
╠════════════════════╬═════════════════════════════════════════════════════════╣
║ Weather            ║ System health — atmospheric state reflecting overall     ║
║                    ║ system condition (clear = healthy, storm = degraded)     ║
╠════════════════════╬═════════════════════════════════════════════════════════╣
║ Threat / Corruption║ Failure or incident — a blocker, error, or system        ║
║                    ║ problem that requires attention                          ║
╠════════════════════╬═════════════════════════════════════════════════════════╣
║ Treasure / Artifact║ Deliverable — completed output (code, document, plan)    ║
║                    ║ that emerges when a task completes successfully          ║
╚════════════════════╩═════════════════════════════════════════════════════════╝
```

---

## 3. Agent Pipeline

### Pipeline Flow

Work moves through the Agent Kingdom following a defined geographic path. The pipeline represents the standard engineering workflow:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         AGENT PIPELINE FLOW                                  │
│                                                                              │
│   ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐  │
│   │  IDEA   │───▶│ PLANNER │───▶│ BUILDER │───▶│  TEST   │───▶│ DEPLOY  │  │
│   │         │    │         │    │         │    │         │    │         │  │
│   │ Human   │    │ Plan &  │    │ Code &  │    │ Review  │    │ Ship &  │  │
│   │ Request │    │ Design  │    │ Build   │    │ Verify  │    │ Monitor │  │
│   └─────────┘    └─────────┘    └─────────┘    └─────────┘    └─────────┘  │
│        │              │              │              │              │        │
│        ▼              ▼              ▼              ▼              ▼        │
│   ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐  │
│   │Architect│    │ Planner │    │ Builder │    │ Testing │    │ Deploy  │  │
│   │  Keep   │    │ District│    │ District│    │ Grounds │    │  Gate   │  │
│   └─────────┘    └─────────┘    └─────────┘    └─────────┘    └─────────┘  │
│                                                                              │
│   WEST ◀─────────────────────────────────────────────────────────────▶ EAST │
│   (Intake)                                                        (Delivery)│
└─────────────────────────────────────────────────────────────────────────────┘
```

### Geographic Work Movement

Work enters the city from the **west** (Architect Keep) and exits to the **east** (Deployment Gate). This left-to-right flow mirrors typical workflow diagrams and makes the pipeline direction intuitive.

| Pipeline Stage | City Location | Primary Agent Type |
|----------------|---------------|-------------------|
| Idea / Request | Architect Keep (West) | Human orchestrator |
| Plan / Design | Planner District | PlannerAgent, StrategistAgent |
| Build / Code | Builder District | BuilderAgent, CoderAgent |
| Execute / Interact | Workbench Hall | WorkbenchAgent |
| Test / Review | Testing Grounds | ReviewerAgent, TesterAgent |
| Deploy / Ship | Deployment Gate (East) | DeployAgent |

### Pipeline Principles

1. **No Teleportation**: Tasks don't jump across the map. They move through adjacent districts.
2. **Visible Progress**: A task's position indicates its current stage.
3. **Backflow = Rework**: Tasks moving west indicate revisions or failures.
4. **Parallel Paths**: Multiple tasks can be at different stages simultaneously.

---

## 4. Capital District Layout

### Overview Map

The initial city layout consists of the **Capital Districts** — the core functional areas required for basic agentic engineering operations.

```
╔═══════════════════════════════════════════════════════════════════════════════════════╗
║                              AGENT KINGDOM - CAPITAL CITY                              ║
║                                    (Top-Down View)                                     ║
╠═══════════════════════════════════════════════════════════════════════════════════════╣
║                                                                                        ║
║          NORTH                                                                         ║
║            ▲                                                                           ║
║            │                                                                           ║
║    ┌───────┴───────────────────────────────────────────────────────────────────┐      ║
║    │                                                                            │      ║
║    │     ┌─────────────────┐                    ┌─────────────────┐            │      ║
║    │     │                 │                    │                 │            │      ║
║    │     │   ARCHIVE       │                    │   OBSERVABILITY │            │      ║
║    │     │   LIBRARY       │                    │   TOWER         │            │      ║
║    │     │   (Future)      │                    │   (Future)      │            │      ║
║    │     │                 │                    │                 │            │      ║
║    │     └────────┬────────┘                    └────────┬────────┘            │      ║
║    │              │                                      │                     │      ║
║    │              │ ════════════════════════════════════ │                     │      ║
║    │              │           KNOWLEDGE ROAD             │                     │      ║
║    │              │ ════════════════════════════════════ │                     │      ║
║    │              │                                      │                     │      ║
║    │ ┌────────────┴────────────┐    ┌───────────────────┴──────────────────┐  │      ║
║    │ │                         │    │                                      │  │      ║
║    │ │   🏰 ARCHITECT KEEP     │    │        🔨 BUILDER DISTRICT           │  │      ║
║    │ │                         │    │                                      │  │      ║
║    │ │   ┌───────────────┐    │    │    ┌───────────────┐                 │  │      ║
║    │ │   │  Orchestrator │    │    │    │  Builder      │                 │  │      ║
║    │ │   │  Chamber      │    │════│════│  Forge        │                 │  │      ║
║    │ │   └───────────────┘    │    │    └───────────────┘                 │  │      ║
║    │ │                         │    │                                      │  │      ║
║    │ │   (Human command hub)   │    │    (Code implementation)             │  │      ║
║    │ │                         │    │                                      │  │      ║
║    │ └────────────┬────────────┘    └───────────────────┬──────────────────┘  │      ║
║    │              │                                      │                     │      ║
║    │              │ ════════════════════════════════════ │                     │      ║
║    │              │           MAIN PIPELINE              │                     │      ║
║    │              │ ════════════════════════════════════ │                     │      ║
║    │              │                                      │                     │      ║
║    │ ┌────────────┴────────────┐    ┌───────────────────┴──────────────────┐  │      ║
║    │ │                         │    │                                      │  │      ║
║    │ │   📜 PLANNER DISTRICT   │    │        ⚒️ WORKBENCH DISTRICT         │  │      ║
║    │ │                         │    │                                      │  │      ║
║    │ │   ┌───────────────┐    │    │    ┌───────────────┐                 │  │      ║
║    │ │   │  Planner      │    │    │    │  Workbench    │                 │  │      ║
║    │ │   │  Tower        │    │════│════│  Hall         │                 │  │      ║
║    │ │   └───────────────┘    │    │    └───────────────┘                 │  │      ║
║    │ │                         │    │                                      │  │      ║
║    │ │   (Strategy & design)   │    │    (Execution & interaction)         │  │      ║
║    │ │                         │    │                                      │  │      ║
║    │ └────────────┬────────────┘    └───────────────────┬──────────────────┘  │      ║
║    │              │                                      │                     │      ║
║    │              │ ════════════════════════════════════ │                     │      ║
║    │              │           REVIEW ROAD                │                     │      ║
║    │              │ ════════════════════════════════════ │                     │      ║
║    │              │                                      │                     │      ║
║    │     ┌────────┴────────┐                    ┌────────┴────────┐            │      ║
║    │     │                 │                    │                 │            │      ║
║    │     │   TESTING       │                    │   DEPLOYMENT    │            │      ║
║    │     │   GROUNDS       │                    │   GATE          │            │      ║
║    │     │   (Future)      │                    │   (Future)      │            │      ║
║    │     │                 │                    │                 │            │      ║
║    │     └─────────────────┘                    └─────────────────┘            │      ║
║    │                                                                            │      ║
║    └───────────────────────────────────────────────────────────────────────────┘      ║
║            │                                                                           ║
║            ▼                                                                           ║
║          SOUTH                                                                         ║
║                                                                                        ║
║   WEST ◀────────────────────────────────────────────────────────────────────────▶ EAST║
║   (Intake)                                                                   (Delivery)║
╚═══════════════════════════════════════════════════════════════════════════════════════╝
```

### District Definitions

| District | Position | System Role | Status |
|----------|----------|-------------|--------|
| **Architect Keep** | Northwest | Human orchestrator hub; task intake | Active |
| **Planner District** | Southwest | Strategy, design, task decomposition | Active |
| **Builder District** | Northeast | Code implementation, building | Active |
| **Workbench District** | Southeast | Execution, interaction, chat | Active |
| Testing Grounds | South-center | Quality assurance, review | Future |
| Deployment Gate | East | Release, ship, monitor | Future |
| Archive Library | North | Documentation, knowledge | Future |
| Observability Tower | North-east | Monitoring, metrics, alerts | Future |

---

## 5. Building Definitions

Each building represents a **durable system capability** — a persistent function that exists whether or not there are active tasks.

### 5.1 Architect Keep — Orchestrator Chamber

```
┌─────────────────────────────────────────┐
│           🏰 ARCHITECT KEEP             │
├─────────────────────────────────────────┤
│                                         │
│    ┌─────────────────────────────┐     │
│    │    ORCHESTRATOR CHAMBER     │     │
│    │    ─────────────────────    │     │
│    │    • Human command hub      │     │
│    │    • Task intake            │     │
│    │    • Decision authority     │     │
│    │    • Council convening      │     │
│    └─────────────────────────────┘     │
│                                         │
└─────────────────────────────────────────┘
```

| Aspect | Description |
|--------|-------------|
| **System Concept** | Entry point for human-initiated tasks |
| **Agents Present** | OrchestratorAgent (coordinates all work) |
| **Input** | User requests, feature requirements |
| **Output** | Structured tasks dispatched to other districts |
| **Visual** | Central keep with command table |

### 5.2 Planner District — Planner Tower

```
┌─────────────────────────────────────────┐
│          📜 PLANNER DISTRICT            │
├─────────────────────────────────────────┤
│                                         │
│    ┌─────────────────────────────┐     │
│    │       PLANNER TOWER         │     │
│    │    ─────────────────────    │     │
│    │    • Strategy formulation   │     │
│    │    • Task decomposition     │     │
│    │    • Dependency mapping     │     │
│    │    • Priority ranking       │     │
│    └─────────────────────────────┘     │
│                                         │
└─────────────────────────────────────────┘
```

| Aspect | Description |
|--------|-------------|
| **System Concept** | Strategic planning and design |
| **Agents Present** | PlannerAgent, StrategistAgent, ArchitectAgent |
| **Input** | High-level requirements from Architect Keep |
| **Output** | Structured plans, task breakdowns, technical designs |
| **Visual** | Tall tower with scrolls and planning tables |

### 5.3 Builder District — Builder Forge

```
┌─────────────────────────────────────────┐
│          🔨 BUILDER DISTRICT            │
├─────────────────────────────────────────┤
│                                         │
│    ┌─────────────────────────────┐     │
│    │        BUILDER FORGE        │     │
│    │    ─────────────────────    │     │
│    │    • Code implementation    │     │
│    │    • File generation        │     │
│    │    • Refactoring            │     │
│    │    • Integration            │     │
│    └─────────────────────────────┘     │
│                                         │
└─────────────────────────────────────────┘
```

| Aspect | Description |
|--------|-------------|
| **System Concept** | Code production and modification |
| **Agents Present** | BuilderAgent, CoderAgent, RefactorAgent |
| **Input** | Plans and specifications from Planner Tower |
| **Output** | Source code, configuration files, artifacts |
| **Visual** | Forge with anvil, glowing metal, tools |

### 5.4 Workbench District — Workbench Hall

```
┌─────────────────────────────────────────┐
│         ⚒️ WORKBENCH DISTRICT           │
├─────────────────────────────────────────┤
│                                         │
│    ┌─────────────────────────────┐     │
│    │       WORKBENCH HALL        │     │
│    │    ─────────────────────    │     │
│    │    • Direct execution       │     │
│    │    • Human-agent chat       │     │
│    │    • Real-time streaming    │     │
│    │    • Artifact preview       │     │
│    └─────────────────────────────┘     │
│                                         │
└─────────────────────────────────────────┘
```

| Aspect | Description |
|--------|-------------|
| **System Concept** | Interactive execution and user engagement |
| **Agents Present** | WorkbenchAgent (current active agent) |
| **Input** | Built artifacts, user interaction |
| **Output** | Streaming responses, completed deliverables |
| **Visual** | Workshop with tools, benches, active displays |

---

## 6. Road/Pipeline Model

Roads are not decorative paths. They represent **pipeline dependencies** — the data handoff channels between districts.

### Road Types

| Road Type | Visual | Purpose |
|-----------|--------|---------|
| **Main Pipeline** | Wide stone road | Primary task flow between districts |
| **Knowledge Road** | Narrow cobbled path | Documentation/context sharing |
| **Review Road** | Checkered path | Quality assurance loops |
| **Emergency Lane** | Red-tinged path | Incident response routes |

### Pipeline Visualization

```
                        ┌─────────────────────┐
                        │   ARCHITECT KEEP    │
                        └──────────┬──────────┘
                                   │
                          ┌────────▼────────┐
                          │ Main Pipeline   │
                          │ (Task dispatch) │
                          └────────┬────────┘
                                   │
              ┌────────────────────┼────────────────────┐
              │                    │                    │
              ▼                    ▼                    ▼
     ┌────────────────┐   ┌────────────────┐   ┌────────────────┐
     │ PLANNER TOWER  │──▶│  BUILDER FORGE │──▶│ WORKBENCH HALL │
     └────────────────┘   └────────────────┘   └────────────────┘
              │                    │                    │
              │     ◀──────────────┼────────────────────┤
              │      (Review Road - rework loop)        │
              │                                         │
              └─────────────────────────────────────────┘
```

### Road Behavior

| State | Visual Treatment |
|-------|-----------------|
| **Idle** | Static tiles, muted color |
| **Task flowing** | Animated particles moving along road |
| **Blocked** | Red corruption marks, stopped particles |
| **High traffic** | Brighter glow, faster particles |

### Task Handoff

When a task moves between districts:

1. Quest marker moves along the road
2. Particles animate in the direction of flow
3. Receiving building pulses when task arrives
4. Road highlight fades after transfer completes

---

## 7. Quest Model

Quests are **tasks in progress**. They appear as markers in the city, pinned to the location where work is happening.

### Quest Lifecycle

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           QUEST LIFECYCLE                                    │
│                                                                              │
│   ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐            │
│   │ CREATED  │───▶│ ASSIGNED │───▶│  ACTIVE  │───▶│ COMPLETE │            │
│   │          │    │          │    │          │    │          │            │
│   │ Marker   │    │ Marker   │    │ Marker   │    │ Treasure │            │
│   │ appears  │    │ moves to │    │ pulses   │    │ appears  │            │
│   │ at Keep  │    │ district │    │ at agent │    │ at site  │            │
│   └──────────┘    └──────────┘    └──────────┘    └──────────┘            │
│                                          │                                  │
│                                          ▼                                  │
│                                   ┌──────────┐                              │
│                                   │  FAILED  │                              │
│                                   │          │                              │
│                                   │ Threat   │                              │
│                                   │ marker   │                              │
│                                   └──────────┘                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Quest Marker Appearance

| Quest State | Marker Visual | Location |
|-------------|--------------|----------|
| **Created** | Blue quest icon | Architect Keep |
| **In Planning** | Blue quest icon | Planner Tower |
| **Building** | Yellow quest icon | Builder Forge |
| **Executing** | Yellow pulsing icon | Workbench Hall |
| **Complete** | Green treasure icon | Final district |
| **Failed** | Red threat icon | Failure location |

### Quest Information

Hovering on a quest marker reveals:

- Task title/description
- Current assignee (agent)
- Progress indicator
- Time elapsed
- Priority level

---

## 8. Failure Model

System failures appear spatially as **threats** or **corruption** in the city.

### Failure Types

| Failure Type | Visual | Location |
|--------------|--------|----------|
| **Agent Error** | Red corruption ring | Around affected agent |
| **Task Failure** | Red quest marker | At failure location |
| **Pipeline Block** | Red road segment | On blocked road |
| **System Degradation** | Storm weather | City-wide overlay |
| **District Offline** | Grayed building | Affected building |

### Failure Visualization

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           FAILURE STATES                                     │
│                                                                              │
│   HEALTHY                  DEGRADED                   FAILURE                │
│   ────────                 ────────                   ───────                │
│                                                                              │
│   ┌─────────┐             ┌─────────┐               ┌─────────┐            │
│   │         │             │  ⚠️    │               │  ❌     │            │
│   │  🏛️    │             │  🏛️    │               │  🏛️    │            │
│   │         │             │         │               │  ███    │            │
│   └─────────┘             └─────────┘               └─────────┘            │
│     Clear                   Warning                   Error                  │
│     building                badge                     corruption             │
│                                                                              │
│   ═══════════             ═══⚡════                 ═══🔴═══              │
│     Active                  Slow                      Blocked               │
│     road                    road                      road                  │
│                                                                              │
│   ☀️ Clear                 🌧️ Storm                 🌩️ Severe              │
│     weather                 weather                   weather               │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Failure Response

When a failure occurs:

1. **Immediate**: Red marker appears at failure location
2. **Propagation**: If downstream is blocked, road shows backup
3. **Escalation**: Persistent failures trigger weather change
4. **Resolution**: Clearing failure restores normal visuals

---

## 9. Growth Model

The city can grow as the system expands. New districts are added **organically** based on system capability needs.

### Expansion Zones

| District | Purpose | Trigger for Addition |
|----------|---------|---------------------|
| **Testing Grounds** | QA automation | When automated testing is integrated |
| **Archive Library** | Documentation | When knowledge management is needed |
| **Deployment Gate** | CI/CD | When deployment automation is added |
| **Observability Tower** | Monitoring | When metrics/alerting is integrated |
| **Security Bastion** | Security scanning | When security agents are added |
| **Research Lab** | Experimentation | When R&D capabilities are added |

### Growth Principles

1. **Demand-Driven**: Districts appear when capabilities are added, not before
2. **Pipeline Extension**: New districts connect to existing roads
3. **Spatial Logic**: Position reflects role in the pipeline
4. **No Decorative Growth**: Empty buildings don't exist

### Future City Layout

```
                              ┌─────────────────┐
                              │  OBSERVABILITY  │
                              │     TOWER       │
                              └────────┬────────┘
                                       │
     ┌─────────────────┐               │               ┌─────────────────┐
     │   ARCHIVE       │═══════════════╪═══════════════│   SECURITY      │
     │   LIBRARY       │               │               │   BASTION       │
     └────────┬────────┘               │               └────────┬────────┘
              │                        │                        │
              │    ┌───────────────────┼───────────────────┐    │
              │    │                   │                   │    │
     ┌────────┴────┴────┐    ┌────────┴────────┐    ┌────┴────┴────────┐
     │  ARCHITECT KEEP  │════│  BUILDER DISTRICT│════│   DEPLOYMENT    │
     │                  │    │                  │    │      GATE       │
     └────────┬─────────┘    └────────┬─────────┘    └────────┬────────┘
              │                       │                        │
              │    ┌──────────────────┼────────────────────┐   │
              │    │                  │                    │   │
     ┌────────┴────┴────┐    ┌────────┴────────┐    ┌─────┴───┴────────┐
     │ PLANNER DISTRICT │════│    WORKBENCH    │════│     TESTING      │
     │                  │    │    DISTRICT     │    │     GROUNDS      │
     └──────────────────┘    └─────────────────┘    └──────────────────┘
```

---

## 10. Design Rules

These rules are non-negotiable. They preserve the operational meaning of the Kingdom.

### 10.1 Every Object Must Map

> Every visible element in the city must correspond to a real system concept.

| Check | Pass | Fail |
|-------|------|------|
| Can you name the technical concept? | ✅ Include | ❌ Remove |
| Does it answer an operational question? | ✅ Include | ❌ Remove |
| Would removing it lose system information? | ✅ Include | ❌ Remove |

### 10.2 No Decorative Fantasy

> Avoid fantasy elements that have no operational meaning.

**Allowed:**
- Castle = Orchestrator hub (has meaning)
- Forge = Build system (has meaning)
- Quest marker = Task (has meaning)

**Not Allowed:**
- Decorative fountains (no meaning)
- NPCs wandering (no meaning)
- Trees/flowers for aesthetics (no meaning)

### 10.3 Zoom-Out Readability

> The map must be readable when zoomed out to see the full city.

| Element | At Full Zoom | At City Overview |
|---------|--------------|------------------|
| Buildings | Full detail | Clear silhouette |
| Agents | Full sprite | Status dot only |
| Roads | Tile detail | Connection line |
| Quests | Full icon | Colored dot |
| Failures | Full marker | Red indicator |

### 10.4 Animation Restraint

> Do not overload the map with animation.

| Animation Type | Appropriate | Excessive |
|----------------|-------------|-----------|
| Agent idle | Subtle 2-frame loop | Complex movement |
| Road flow | Occasional particles | Continuous streams |
| Quest pulse | Slow breathing | Rapid flashing |
| Weather | Gentle overlay | Screen-shaking effects |

### 10.5 Information Density

> Balance detail with clarity.

```
TOO SPARSE                    BALANCED                      TOO DENSE
──────────                    ────────                      ─────────

┌─────────────┐              ┌─────────────┐              ┌─────────────┐
│             │              │  🏛️ ●●●    │              │🏛️●●●⚡🔥💥🌟│
│     🏛️     │              │  ═══════   │              │═══●●●═══●●●│
│             │              │  ●   ●   ● │              │●●●🏠●●●🏠●●●│
└─────────────┘              └─────────────┘              └─────────────┘

Missing status               Clear at a glance            Overwhelming
```

---

## Appendix A: Mermaid Diagram

```mermaid
graph LR
    subgraph Intake
        AK[🏰 Architect Keep]
    end
    
    subgraph Planning
        PT[📜 Planner Tower]
    end
    
    subgraph Building
        BF[🔨 Builder Forge]
    end
    
    subgraph Execution
        WH[⚒️ Workbench Hall]
    end
    
    subgraph Future
        TG[🧪 Testing Grounds]
        DG[🚀 Deployment Gate]
        AL[📚 Archive Library]
        OT[👁️ Observability Tower]
    end
    
    AK -->|Main Pipeline| PT
    PT -->|Main Pipeline| BF
    BF -->|Main Pipeline| WH
    WH -->|Review Road| PT
    WH -.->|Future| TG
    TG -.->|Future| DG
    AK -.->|Knowledge Road| AL
    WH -.->|Future| OT
```

---

## Appendix B: Tile Specifications

| Element | Tile Size | Sprite Count | Animation |
|---------|-----------|--------------|-----------|
| Ground terrain | 32×32 | 8-16 variants | None |
| Building footprint | 64×64 or 96×96 | 1 per building | None |
| Agent marker | 32×32 | 4 directional | 2-frame idle |
| Quest marker | 16×16 | 1 per state | Subtle pulse |
| Road tile | 32×32 | 8 directional | Optional flow |

---

## Related Documents

- [AGENT-KINGDOM-DESIGN-DOCTRINE.md](./AGENT-KINGDOM-DESIGN-DOCTRINE.md) — Core design principles
- [AGENT-KINGDOM-UI-BLUEPRINT.md](./AGENT-KINGDOM-UI-BLUEPRINT.md) — Component specifications
- [PIXEL-ASSET-PIPELINE-PLAN.md](./PIXEL-ASSET-PIPELINE-PLAN.md) — Aseprite workflow
- [RIVE-INTEGRATION-PLAN.md](./RIVE-INTEGRATION-PLAN.md) — Council animations (separate from Kingdom)

---

*This document is version-controlled. Updates require team review.*
