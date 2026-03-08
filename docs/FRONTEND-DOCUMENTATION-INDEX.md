# Frontend Documentation Index

---
**Title:** Frontend Documentation Index  
**Version:** 1.0.0  
**Status:** Active  
**Owner:** Platform Team  
**Last Updated:** 2026-03-08  
**Source of Truth:** DOCS-SOURCE-OF-TRUTH.md  
---

## Purpose

This index provides navigation to all frontend-related documentation for the Agent Kingdom / Visual World frontend. Documents are organized by category for easy discovery.

---

## Quick Navigation

| Category | Jump To |
|----------|---------|
| **Architecture** | [Agent Kingdom Architecture](#agent-kingdom-architecture) |
| **Implementation** | [Frontend Implementation](#frontend-implementation) |
| **Planning** | [Planning & Migration](#planning--migration) |
| **Systems** | [Feature Systems](#feature-systems) |
| **Validation** | [Validation Reports](#validation-reports) |

---

## Agent Kingdom Architecture (docs/)

Core architectural documents defining the Agent Kingdom visual world design.

| Document | Purpose |
|----------|---------|
| [AGENT-KINGDOM-WORLD-ARCHITECTURE.md](AGENT-KINGDOM-WORLD-ARCHITECTURE.md) | PixiJS world design specification |
| [AGENT-KINGDOM-UI-BLUEPRINT.md](AGENT-KINGDOM-UI-BLUEPRINT.md) | UI layout specification (tri-view model) |
| [AGENT-KINGDOM-CITY-LAYOUT.md](AGENT-KINGDOM-CITY-LAYOUT.md) | City and zone layout design |
| [AGENT-KINGDOM-DESIGN-DOCTRINE.md](AGENT-KINGDOM-DESIGN-DOCTRINE.md) | Design philosophy and principles |
| [AGENT-KINGDOM-VISIBLE-ENTITIES.md](AGENT-KINGDOM-VISIBLE-ENTITIES.md) | Visual entity listing (agents, quests, etc.) |
| [AGENT-KINGDOM-WORLD-COMPONENT-MAP.md](AGENT-KINGDOM-WORLD-COMPONENT-MAP.md) | Component structure and dependencies |
| [AGENT-KINGDOM-WORLD-SETUP.md](AGENT-KINGDOM-WORLD-SETUP.md) | Setup and configuration instructions |

---

## Frontend Implementation (frontend/)

Documents specific to the Next.js frontend implementation.

| Document | Location | Purpose |
|----------|----------|---------|
| [README.md](../frontend/README.md) | `frontend/` | Frontend project overview |
| [AGENT_KINGDOM_UI_ARCHITECTURE.md](../frontend/AGENT_KINGDOM_UI_ARCHITECTURE.md) | `frontend/` | Data-driven UI architecture |
| [AGENT_UI_ALIGNMENT_REPORT.md](../frontend/AGENT_UI_ALIGNMENT_REPORT.md) | `frontend/` | Agent-to-UI mapping validation |
| [LITTLE_COUNCIL_VALIDATION_REPORT.md](../frontend/LITTLE_COUNCIL_VALIDATION_REPORT.md) | `frontend/` | Little Council validation |

### Frontend Technical Docs (frontend/docs/)

| Document | Purpose |
|----------|---------|
| [ADAPTER-ARCHITECTURE.md](../frontend/docs/ADAPTER-ARCHITECTURE.md) | Adapter pattern design |
| [INCIDENT-SYSTEM.md](../frontend/docs/INCIDENT-SYSTEM.md) | Incident handling system |
| [SHARED-STATE-ARCHITECTURE.md](../frontend/docs/SHARED-STATE-ARCHITECTURE.md) | State management architecture |
| [VISUAL-SYSTEM-ARCHITECTURE.md](../frontend/docs/VISUAL-SYSTEM-ARCHITECTURE.md) | Visual system design |
| [PHASE_4.1_TILE_WORLD_COMPLETE.md](../frontend/docs/PHASE_4.1_TILE_WORLD_COMPLETE.md) | Phase 4.1 completion report |

---

## Planning & Migration

Documents covering frontend modernization and migration planning.

| Document | Location | Purpose |
|----------|----------|---------|
| [FRONTEND-MODERNIZATION-PLAN.md](FRONTEND-MODERNIZATION-PLAN.md) | `docs/` | Migration strategy |
| [FRONTEND-COMPONENT-MAP.md](FRONTEND-COMPONENT-MAP.md) | `docs/` | Component mapping |
| [FRONTEND-MIGRATION-CHECKLIST.md](FRONTEND-MIGRATION-CHECKLIST.md) | `docs/` | Migration checklist |
| [FRONTEND-FUTURE-TECH.md](FRONTEND-FUTURE-TECH.md) | `docs/` | Future technology plans |
| [RIVE-INTEGRATION-PLAN.md](RIVE-INTEGRATION-PLAN.md) | `docs/` | Rive animation integration |
| [PIXEL-ASSET-PIPELINE-PLAN.md](PIXEL-ASSET-PIPELINE-PLAN.md) | `docs/` | Asset pipeline design |
| [AGENT-KINGDOM-WORLD-IMPLEMENTATION-CHECKLIST.md](AGENT-KINGDOM-WORLD-IMPLEMENTATION-CHECKLIST.md) | `docs/` | Implementation checklist |

---

## Feature Systems

Documents describing specific frontend feature systems.

| Document | Location | Purpose |
|----------|----------|---------|
| [KINGDOM-WORLD-STATE-MODEL.md](KINGDOM-WORLD-STATE-MODEL.md) | `docs/` | State management model |
| [HEALTH-WEATHER-SYSTEM.md](HEALTH-WEATHER-SYSTEM.md) | `docs/` | Agent health visualization |
| [QUEST-MOVEMENT-SYSTEM.md](QUEST-MOVEMENT-SYSTEM.md) | `docs/` | Quest mechanics |

---

## Validation Reports

Preflight checks and validation reports for frontend readiness.

| Document | Location | Purpose |
|----------|----------|---------|
| [PIXI-WORLD-PREFLIGHT-REPORT.md](PIXI-WORLD-PREFLIGHT-REPORT.md) | `docs/` | PixiJS readiness check |
| [LIVING-AI-CITY-PREFLIGHT-REPORT.md](LIVING-AI-CITY-PREFLIGHT-REPORT.md) | `docs/` | Preflight validation |
| [AGENT_KINGDOM_VALIDATION_REPORT.md](../AGENT_KINGDOM_VALIDATION_REPORT.md) | Root | Frontend validation checklist |
| [FRONTEND_CONVERGENCE_REPORT.md](../FRONTEND_CONVERGENCE_REPORT.md) | Root | Frontend consolidation report |

---

## Related QA Reports

| Report | Location | Purpose |
|--------|----------|---------|
| [QA-FRONTEND-PRIMARY-PATH-vNEXT.md](qa/QA-FRONTEND-PRIMARY-PATH-vNEXT.md) | `docs/qa/` | Frontend convergence analysis |

---

## Route Map

Current frontend routes and their status.

| Route | Name | Status | Purpose |
|-------|------|--------|---------|
| `/` | Dashboard | **Current Default** | Zone-based agent grid + Chat |
| `/kingdom-world` | Kingdom World | **Strategic Primary** | Full 2D world (Phase 4+ features) |
| `/kingdom` | Kingdom Map | Secondary/Transition | Alternative tilemap view |
| `/council` | Council | Active | Decision/routing interface |
| `/workbench` | Workbench | Active | Task execution workspace |
| `/little-council` | Little Council | Active | Council chamber |
| `/kingdom-demo` | Kingdom Demo | Demo Only | AppShell showcase (SVG) |
| `/legacy` | Legacy UI | **Deprecated** | Rollback to original workbench |

### Route Status Legend

- **Strategic Primary**: Target endpoint for future releases
- **Current Default**: Production default route
- **Secondary/Transition**: Functional but may be consolidated
- **Active**: Stable production route
- **Demo Only**: Not for production use
- **Deprecated**: Preserved for rollback, will be removed

---

## Technology Stack

| Layer | Technology | Version |
|-------|------------|---------|
| Framework | Next.js | 14.x |
| Rendering | PixiJS | 8.16.0 |
| React Bindings | @pixi/react | 8.0.5 |
| Viewport | pixi-viewport | 6.0.3 |
| Tilemap | @pixi/tilemap | 5.0.2 |
| Animation | framer-motion | 12.35.1 |
| UI Positioning | @floating-ui/react | 0.27.19 |
| Animations (Future) | @rive-app/react-canvas | **Not Installed** |

---

*Part of [DOCS-SOURCE-OF-TRUTH.md](../DOCS-SOURCE-OF-TRUTH.md)*
