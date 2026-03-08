# Frontend Primary Path Audit Report

**Audit Date**: 2026-03-08  
**Scope**: Frontend Convergence Analysis  
**Assumption**: Agent Kingdom / Visual World frontend is strategic primary direction  
**Auditor**: System  

---

## Executive Summary

| Aspect | Finding |
|--------|---------|
| **Active Frontends** | 3 distinct UI paths in production |
| **Intended Primary** | `/kingdom-world` (PixiJS 2D world) is strategic future |
| **Current Production** | `/` (Dashboard + KingdomMap) is current default |
| **Migration Status** | Phase 4.x complete; Rive integration not started |
| **Contract Violations** | 0 — All API/DOM contracts preserved |
| **Duplications Found** | 2 — Parallel PixiJS implementations exist |
| **Stale Paths** | `/legacy` (deprecated), `/kingdom-demo` (demo-only) |
| **Recommended Action** | Consolidate `/kingdom` into `/kingdom-world` |

**Overall Assessment**: Frontend architecture is sound with clear documentation. Two PixiJS-based implementations exist for the Kingdom view (`/kingdom` and `/kingdom-world`) which should be consolidated. The strategic direction is well-documented but implementation is split across multiple paths.

---

## 1. Active Frontend(s)

### 1.1 Production Routes (Currently Functional)

| Route | Name | Technology | Status | Purpose |
|-------|------|------------|--------|---------|
| `/` | Dashboard | React + KingdomMap (zones) | **CURRENT DEFAULT** | Zone-based agent grid + Chat |
| `/kingdom` | Kingdom Map | PixiJS + KingdomTilemapCanvas | Active Development | Top-down tilemap overview |
| `/kingdom-world` | Kingdom World | PixiJS + PixiWorldCanvas | **STRATEGIC PRIMARY** | Full 2D world with phases 4.4-4.7 |
| `/council` | Council | React DOM | Active Development | Decision/routing interface |
| `/workbench` | Workbench | React DOM | Active Development | Task execution workspace |
| `/little-council` | Little Council | React DOM | Active | Intimate council chamber |
| `/kingdom-demo` | Kingdom Demo | SVG + WorldMap | Demo Only | AppShell showcase |
| `/legacy` | Legacy UI | Jinja2 + Vanilla JS | **DEPRECATED** | Archived workbench |

### 1.2 Backend Integration Point

| Service | URL | Status |
|---------|-----|--------|
| FastAPI Backend | `http://localhost:8001` | Required for `/api/*` |
| Frontend Dev | `http://localhost:3000` | Next.js dev server |
| Root Redirect | `GET /` → `http://localhost:3000` | ✅ Active |
| Legacy Access | `GET /legacy` | ✅ Preserved (deprecated) |

---

## 2. Intended Primary Frontend

### 2.1 Strategic Direction (per Documentation)

Based on documentation precedence analysis:

| Source Document | Stated Direction |
|-----------------|------------------|
| SYSTEM-BLUEPRINT.md | "Primary Frontend: Next.js App Router (`frontend/`) — Agent Kingdom Workbench" |
| FRONTEND_CONVERGENCE_REPORT.md | "Agent Kingdom frontend is now the **primary user-facing frontend**" |
| AGENT-KINGDOM-UI-BLUEPRINT.md | Tri-view model: Kingdom → Council → Workbench |
| AGENT-KINGDOM-WORLD-ARCHITECTURE.md | PixiJS world at `/kingdom-world` is Phase 4+ target |
| PIXI-WORLD-PREFLIGHT-REPORT.md | "Selected Strategy: Add `/kingdom-world` route" |

### 2.2 Intended Navigation Model (per AGENT-KINGDOM-UI-BLUEPRINT.md)

```
┌─────────────────────────────────────────────────────────────────────┐
│                     INTENDED PRIMARY NAVIGATION                      │
├─────────────────────────────────────────────────────────────────────┤
│   [ 🗺️ Kingdom ]    [ 🏛️ Council ]    [ ⚒️ Workbench ]             │
│                                                                      │
│   /kingdom-world        /council          /workbench                │
│   (PixiJS World)        (Decision Table)  (Execution Desk)          │
└─────────────────────────────────────────────────────────────────────┘
```

### 2.3 Expected Primary Route Mapping

| View | Documentation Says | Current Implementation |
|------|-------------------|----------------------|
| Kingdom | `/kingdom` (PixiJS tilemap) | SPLIT: `/kingdom` and `/kingdom-world` |
| Council | `/council` | ✅ `/council` |
| Workbench | `/workbench` | ✅ `/workbench` |

**Finding**: The Kingdom view is split across two implementations.

---

## 3. Migration Status

### 3.1 Phase Completion Status

| Phase | Description | Status | Evidence |
|-------|-------------|--------|----------|
| Phase 1 | Next.js scaffold, Tailwind, types | ✅ Complete | `package.json`, components exist |
| Phase 1b | Motion + Floating UI | ✅ Complete | `framer-motion` in deps |
| Phase 2 | Animation polish | 🔲 Partial | Some motion components exist |
| Phase 3 | Rive integration | ❌ **Not Started** | No `.riv` files, no `@rive-app` dep |
| Phase 4.1 | Tile world foundation | ✅ Complete | `PHASE_4.1_TILE_WORLD_COMPLETE.md` |
| Phase 4.2 | Asset pipeline | 🔲 Partial | `public/world/` structure exists |
| Phase 4.3 | Interactions | ✅ Complete | Click/hover on landmarks |
| Phase 4.4 | Agent entities | ✅ Complete | `AgentEntityHoverCard`, `AgentEntityDetailPanel` |
| Phase 4.5 | Quest movement | ✅ Complete | `QuestHoverCard`, `QuestDetailPanel` |
| Phase 4.6 | Health/weather | ✅ Complete | `HealthStatusIndicator`, `WeatherDemoControls` |
| Phase 4.7 | Incident overlay | ✅ Complete | `IncidentHoverCard`, `IncidentDetailPanel` |

### 3.2 Dependency Status

| Dependency | Required By | Installed |
|------------|-------------|-----------|
| `pixi.js` | Kingdom World | ✅ v8.16.0 |
| `@pixi/react` | Kingdom World | ✅ v8.0.5 |
| `pixi-viewport` | Kingdom World | ✅ v6.0.3 |
| `@pixi/tilemap` | Kingdom World | ✅ v5.0.2 |
| `framer-motion` | Motion | ✅ v12.35.1 |
| `@floating-ui/react` | Hover cards | ✅ v0.27.19 |
| `@rive-app/react-canvas` | Council animations | ❌ **Not Installed** |

---

## 4. Contract Verification

### 4.1 Backend API Contracts (PRESERVED ✅)

| Endpoint | Method | Status | Used By |
|----------|--------|--------|---------|
| `/api/chat/message` | POST | 🔒 FROZEN | Chat components |
| `/api/chat/stream` | POST | 🔒 FROZEN | Chat streaming |
| `/api/chat/sessions` | GET | 🔒 FROZEN | Session management |
| `/health` | GET | 🔒 FROZEN | Health checks |
| `/agent-card` | GET | 🔒 FROZEN | A2A discovery |
| `/a2a/*` | * | 🔒 FROZEN | A2A protocol |

### 4.2 Legacy DOM IDs (PRESERVED ✅)

Legacy frontend at `/legacy` preserves these DOM IDs:

| DOM ID | Present in Legacy | Used By |
|--------|-------------------|---------|
| `message-input` | ✅ | `chat.js` |
| `send-button` | ✅ | `chat.js` |
| `messages` | ✅ | `chat.js` |
| `typing-indicator` | ✅ | `chat.js` |
| `welcome-message` | ✅ | `chat.js` |
| `status-indicator` | ✅ | `chat.js` |
| `status-text` | ✅ | `chat.js` |
| `char-count` | ✅ | `chat.js` |
| `new-conversation-btn` | ✅ | `chat.js` |

### 4.3 Modern Frontend Data Contracts

| Contract | Component | Status |
|----------|-----------|--------|
| Agent shape | `types/agent.ts` | ✅ Stable |
| Zone shape | `types/zone.ts` | ✅ Stable |
| Chat message shape | `types/chat.ts` | ✅ Stable |
| API response shape | `lib/api-client.ts` | ✅ Stable |
| Mock data fallback | `lib/mock-data.ts` | ✅ Active |

---

## 5. Duplicate/Conflicting Frontend Paths

### 5.1 PixiJS Canvas Duplication ⚠️

**Finding**: Two parallel PixiJS world implementations exist.

| Component | Location | Lines | Features |
|-----------|----------|-------|----------|
| `KingdomTilemapCanvas` | `components/kingdom/` | 304 | Basic tilemap, adapter-based agents |
| `PixiWorldCanvas` | `components/world/canvas/` | 785 | Full feature set (4.4-4.7) |

**Difference Analysis**:

| Feature | KingdomTilemapCanvas | PixiWorldCanvas |
|---------|---------------------|-----------------|
| Tilemap rendering | ✅ | ✅ |
| Landmark interaction | ✅ | ✅ |
| Agent entities | ✅ (via adapter) | ✅ (Phase 4.4) |
| Quest movement | ❌ | ✅ (Phase 4.5) |
| Road visualization | ❌ | ✅ (Phase 4.5) |
| Weather/health | ❌ | ✅ (Phase 4.6) |
| Incident overlay | ❌ | ✅ (Phase 4.7) |

**Recommendation**: Consolidate into `PixiWorldCanvas` as the single implementation.

### 5.2 World Map SVG vs PixiJS ✅ (Not a Conflict)

| Component | Purpose | Route |
|-----------|---------|-------|
| `WorldMap` (SVG) | Strategic overview visualization | `/kingdom-demo` |
| `PixiWorldCanvas` | Immersive 2D world | `/kingdom-world` |

These serve different purposes and can coexist if `/kingdom-demo` is demo-only.

### 5.3 KingdomMap vs Kingdom Routes ⚠️

| Component | Purpose | Used On |
|-----------|---------|---------|
| `KingdomMap` (zones) | Agent grid by zone | `/` (dashboard) |
| `KingdomTilemapCanvas` | PixiJS top-down | `/kingdom` |
| `PixiWorldCanvas` | PixiJS 2D world | `/kingdom-world` |

**Issue**: Three different "Kingdom" visualizations with different implementations.

---

## 6. Stale Files/Components/Assets

### 6.1 Stale Routes

| Route | Reason | Recommendation |
|-------|--------|----------------|
| `/legacy` | Deprecated, banner shown | ✅ Keep for rollback |
| `/kingdom-demo` | Demo-only, uses mock data | Archive or merge |
| `/kingdom` | Subset of `/kingdom-world` features | Merge into `/kingdom-world` |

### 6.2 Potentially Stale Components

| Component | Location | Reason | Recommendation |
|-----------|----------|--------|----------------|
| `KingdomTilemapCanvas` | `components/kingdom/` | Duplicate of PixiWorldCanvas | Merge or deprecate |
| `KingdomTilemapContext` | `components/kingdom/` | Parallel context system | Merge |
| `KingdomHUD` (kingdom) | `components/kingdom/` | Duplicate of WorldHUD | Merge |
| `LandmarkDetailPanel` (kingdom) | `components/kingdom/` | Duplicate of world version | Merge |
| `LandmarkHoverCard` (kingdom) | `components/kingdom/` | Duplicate of world version | Merge |

### 6.3 Stale/Unused Files

| File/Folder | Evidence | Recommendation |
|-------------|----------|----------------|
| `frontend/src/docs/` | Internal docs, not user-facing | Keep (development reference) |
| `frontend/public/avatars/` | Unknown usage | Verify usage |
| `frontend/public/patterns/` | Unknown usage | Verify usage |

### 6.4 Missing/Planned Assets

| Asset | Documented In | Status |
|-------|---------------|--------|
| `public/rive/portraits/*.riv` | RIVE-INTEGRATION-PLAN.md | ❌ Not created |
| `public/rive/seals/*.riv` | RIVE-INTEGRATION-PLAN.md | ❌ Not created |
| `public/rive/ambient/*.riv` | RIVE-INTEGRATION-PLAN.md | ❌ Not created |
| `frontend/src/components/rive/` | RIVE-INTEGRATION-PLAN.md | ❌ Not created |

---

## 7. Safe Cleanup Recommendations

### 7.1 Safe Actions (No Risk)

| Action | Target | Impact |
|--------|--------|--------|
| ✅ Keep | `/legacy` route | Rollback preserved |
| ✅ Keep | Mock data fallback | Graceful degradation |
| ✅ Keep | All API contracts | Backend compatibility |
| ✅ Keep | `/kingdom-world` | Strategic primary |
| ✅ Keep | `/council`, `/workbench` | Tri-view navigation |

### 7.2 Recommended Consolidations

| Action | Source | Target | Risk |
|--------|--------|--------|------|
| Merge | `KingdomTilemapCanvas` | `PixiWorldCanvas` | 🟡 Medium |
| Merge | `components/kingdom/` | `components/world/` | 🟡 Medium |
| Deprecate | `/kingdom` | Redirect to `/kingdom-world` | 🟢 Low |
| Archive | `/kingdom-demo` | Remove or hide in nav | 🟢 Low |

### 7.3 Future Actions (When Ready)

| Action | Trigger | Notes |
|--------|---------|-------|
| Add Rive | Council polish needed | Install `@rive-app/react-canvas` |
| Rename routes | Navigation finalized | `/kingdom-world` → `/kingdom` |
| Production build | Feature complete | `npm run build` verification |

---

## 8. Recommended Frontend Priority Order

### 8.1 For Next Version

| Priority | Route | Role | Notes |
|----------|-------|------|-------|
| **1** | `/kingdom-world` | Strategic Primary | Full Phase 4 features |
| **2** | `/council` | Council View | Needs Rive integration |
| **3** | `/workbench` | Execution View | Minimal animation, ready |
| **4** | `/` (Dashboard) | Entry Point | May redirect to `/kingdom-world` |
| **5** | `/little-council` | Alternative Council | Specific use case |
| 🔽 | `/kingdom` | Deprecate | Merge into `/kingdom-world` |
| 🔽 | `/kingdom-demo` | Archive | Demo-only |
| 🔽 | `/legacy` | Preserve Hidden | Rollback only |

### 8.2 Navigation Structure Recommendation

```
┌─────────────────────────────────────────────────────────────────────┐
│                    RECOMMENDED NAVIGATION                           │
├─────────────────────────────────────────────────────────────────────┤
│   /                  → Redirect to /kingdom-world (or dashboard)    │
│   /kingdom-world     → PRIMARY: PixiJS 2D World (rename to /kingdom)│
│   /council          → Council decision interface                    │
│   /workbench        → Task execution workspace                      │
│   /little-council   → Alternative council (optional in nav)        │
│                                                                      │
│   HIDDEN:                                                            │
│   /legacy           → Rollback (not in nav)                         │
│   /kingdom-demo     → Archive (remove from nav)                     │
│   /kingdom          → Redirect to /kingdom-world (then remove)      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 9. World/Visual System Readiness

### 9.1 Agent Presence in World

| Feature | Status | Evidence |
|---------|--------|----------|
| Agent markers on map | ✅ Ready | `AgentEntityHoverCard`, `AgentEntityDetailPanel` |
| Agent status indicators | ✅ Ready | `STATUS_COLORS` in world-constants |
| Agent hover/select | ✅ Ready | `WorldInteractionContext` |
| Agent-to-zone mapping | ✅ Ready | `world-agent-entities.ts` |

### 9.2 Quest Movement

| Feature | Status | Evidence |
|---------|--------|----------|
| Quest markers | ✅ Ready | `QuestHoverCard`, `QuestDetailPanel` |
| Quest routes | ✅ Ready | `road-renderer.ts` |
| Animated movement | ✅ Ready | `quest-entity-renderer.ts` |
| Route visualization | ✅ Ready | `world-quest-system.ts` |

### 9.3 Weather/Health Overlays

| Feature | Status | Evidence |
|---------|--------|----------|
| Weather states | ✅ Ready | `world-health-weather.ts` |
| Weather rendering | ✅ Ready | `weather-layer-renderer.ts` |
| Health indicators | ✅ Ready | `HealthStatusIndicator` component |
| Demo controls | ✅ Ready | `WeatherDemoControls` component |

### 9.4 Incident/Failure Overlays

| Feature | Status | Evidence |
|---------|--------|----------|
| Incident markers | ✅ Ready | `IncidentHoverCard`, `IncidentDetailPanel` |
| Incident rendering | ✅ Ready | `incident-layer-renderer.ts` |
| Incident summary | ✅ Ready | `IncidentSummaryBar` component |
| Demo controls | ✅ Ready | `IncidentDemoControls` component |

### 9.5 Incremental Evolution Readiness

| Capability | Status | Next Step |
|------------|--------|-----------|
| Rive animations | ❌ Not Started | Add `@rive-app/react-canvas`, create `.riv` files |
| Council premium feel | 🔲 Planned | Implement Rive portraits and seals |
| Asset pipeline | 🔲 Partial | Create sprite sheets for tilesets |
| Real-time updates | ❌ Not Started | WebSocket integration |

---

## 10. Documentation vs Implementation Conflicts

### 10.1 Identified Conflicts

| Conflict | Documentation Says | Implementation Has | Recommendation |
|----------|-------------------|-------------------|----------------|
| Kingdom Route | `/kingdom` is primary | `/kingdom-world` has full features | Update docs OR rename `/kingdom-world` to `/kingdom` |
| Rive Status | "Ready to Implement" | Not installed | Update RIVE-INTEGRATION-PLAN.md status |
| Navigation Bar | Tri-view persistent nav | No persistent nav bar | Implement persistent navigation |

### 10.2 Resolution Recommendations

| Conflict | Resolution | Action |
|----------|------------|--------|
| Kingdom route split | Implementation leads | Rename `/kingdom-world` to `/kingdom` |
| Rive status | Update docs | Mark as "Pending" not "Ready" |
| Navigation bar | Implementation needed | Add persistent nav component |

---

## 11. Files Inspected

### Documentation Files
- `DOCS-SOURCE-OF-TRUTH.md`
- `SYSTEM-BLUEPRINT.md`
- `FRONTEND_CONVERGENCE_REPORT.md`
- `QA-REPORT.md`
- `docs/FRONTEND-MODERNIZATION-PLAN.md`
- `docs/FRONTEND-MIGRATION-CHECKLIST.md`
- `docs/FRONTEND-COMPONENT-MAP.md`
- `docs/AGENT-KINGDOM-UI-BLUEPRINT.md`
- `docs/AGENT-KINGDOM-WORLD-ARCHITECTURE.md`
- `docs/AGENT-KINGDOM-CITY-LAYOUT.md`
- `docs/KINGDOM-WORLD-STATE-MODEL.md`
- `docs/PIXI-WORLD-PREFLIGHT-REPORT.md`
- `docs/RIVE-INTEGRATION-PLAN.md`
- `docs/HEALTH-WEATHER-SYSTEM.md`
- `docs/QUEST-MOVEMENT-SYSTEM.md`
- `frontend/docs/ADAPTER-ARCHITECTURE.md`
- `frontend/docs/SHARED-STATE-ARCHITECTURE.md`
- `frontend/docs/VISUAL-SYSTEM-ARCHITECTURE.md`
- `frontend/docs/PHASE_4.1_TILE_WORLD_COMPLETE.md`

### Implementation Files
- `frontend/package.json`
- `frontend/src/app/page.tsx`
- `frontend/src/app/layout.tsx`
- `frontend/src/app/kingdom/page.tsx`
- `frontend/src/app/kingdom/KingdomViewContent.tsx`
- `frontend/src/app/kingdom-world/page.tsx`
- `frontend/src/app/council/page.tsx`
- `frontend/src/app/workbench/page.tsx`
- `frontend/src/app/little-council/page.tsx`
- `frontend/src/app/kingdom-demo/page.tsx`
- `frontend/src/components/index.ts`
- `frontend/src/components/zones/KingdomMap.tsx`
- `frontend/src/components/map/WorldMap.tsx`
- `frontend/src/components/kingdom/KingdomTilemapCanvas.tsx`
- `frontend/src/components/kingdom/index.ts`
- `frontend/src/components/world/canvas/PixiWorldCanvas.tsx`
- `frontend/src/components/world/index.ts`
- `src/a2a/main.py`
- `src/a2a/templates/legacy/index.html`
- `src/a2a/static/js/chat.js`

---

## 12. Files Modified

None — This is an audit report.

---

## 13. Files Recommended for Rename/Archive/Delete

### Rename

| Current Path | Recommended | Reason |
|--------------|-------------|--------|
| `/kingdom-world` route | `/kingdom` | Strategic primary should have canonical name |
| `/kingdom` route | Remove (redirect) | Will be superseded |

### Archive

| Path | Reason |
|------|--------|
| `frontend/src/app/kingdom-demo/` | Demo-only, not part of navigation |
| `frontend/src/components/kingdom/` | Duplicate of `components/world/` after merge |

### Delete

None recommended at this time — prefer archival and redirects.

---

## 14. Assumptions Made

1. **Strategic direction is accurate**: The Agent Kingdom / PixiJS world is the intended primary frontend (confirmed by multiple documents)
2. **Phase 4 is complete**: The `/kingdom-world` route has fully implemented phases 4.1-4.7
3. **Rive is delayed, not cancelled**: The RIVE-INTEGRATION-PLAN.md is still valid, just not started
4. **Mock data is acceptable**: Frontend gracefully degrades to mock data when backend unavailable
5. **Legacy preservation is intentional**: The `/legacy` route is kept for rollback, not accidental

---

## 15. Preserved Contracts/Invariants

### API Contracts (FROZEN)
- `POST /api/chat/message` — Chat message handling
- `POST /api/chat/stream` — Streaming response
- `GET /health` — Health check
- `GET /agent-card` — A2A agent card
- `/a2a/*` — A2A protocol endpoints

### DOM Contracts (Legacy Only)
- All `getElementById` references in `chat.js` are preserved in `/legacy` template
- No DOM ID contracts exist for modern React frontend

### Data Shape Contracts
- `Agent` type in `types/agent.ts`
- `Zone` type in `types/zone.ts`
- `ChatMessage` type in `types/chat.ts`
- `ChatResponse` from backend

### Architectural Contracts
- FastAPI backend on port 8001
- Next.js frontend on port 3000
- Root redirect from backend to frontend

---

## Appendix A: Route Summary Matrix

| Route | Tech | Has Agents | Has Chat | Has Quests | Has Weather | Status |
|-------|------|------------|----------|------------|-------------|--------|
| `/` | React | Zone grid | ✅ | ✅ | ❌ | Current Default |
| `/kingdom` | PixiJS | ✅ | ❌ | ❌ | ❌ | Active Dev |
| `/kingdom-world` | PixiJS | ✅ | ❌ | ✅ | ✅ | **Strategic** |
| `/council` | React | ✅ | ❌ | ❌ | ❌ | Active Dev |
| `/workbench` | React | ✅ | ✅ | ✅ | ❌ | Active Dev |
| `/little-council` | React | ✅ | ✅ | ❌ | ❌ | Active |
| `/kingdom-demo` | SVG | ✅ | ❌ | ❌ | ❌ | Demo Only |
| `/legacy` | Jinja2 | Limited | ✅ | ❌ | ❌ | Deprecated |

---

## Appendix B: Component Ownership

| Component Folder | Owner View | Shared |
|------------------|------------|--------|
| `components/zones/` | Dashboard (`/`) | ❌ |
| `components/map/` | Demo (`/kingdom-demo`) | ❌ |
| `components/kingdom/` | Kingdom (`/kingdom`) | ⚠️ Duplicate |
| `components/world/` | Kingdom World (`/kingdom-world`) | ❌ |
| `components/council/` | Council + Little Council | ✅ |
| `components/workbench/` | Workbench | ❌ |
| `components/chat/` | Dashboard, Little Council, Workbench | ✅ |
| `components/agents/` | Multiple views | ✅ |
| `components/shared/` | All views | ✅ |
| `components/motion/` | All views | ✅ |
| `components/activity/` | Dashboard | ❌ |
| `components/quests/` | Dashboard, Workbench | ✅ |
| `components/shell/` | App shell | ✅ |
| `components/dashboard/` | Dashboard | ❌ |

---

*End of Report*
