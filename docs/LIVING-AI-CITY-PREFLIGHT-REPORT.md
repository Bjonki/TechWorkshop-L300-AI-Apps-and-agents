# Living AI City Preflight Report

> **Version**: 1.0  
> **Status**: Preflight Assessment Complete  
> **Date**: 2026-03-08  
> **Scope**: Kingdom / Council / Workbench view insertion strategy

---

## Executive Summary

**Assessment Result**: ✅ **GREEN LIGHT** — The frontend architecture fully supports a PixiJS top-down tilemap world.

### Key Findings

| Area | Status | Notes |
|------|--------|-------|
| PixiJS Dependencies | ✅ Already installed | `pixi.js@8.16.0`, `@pixi/tilemap@5.0.2`, `pixi-viewport@6.0.3` |
| Next.js Shell | ✅ Operational | Next.js 14 with App Router |
| Kingdom Route | ✅ Exists | `/kingdom-world` with working PixiJS canvas |
| Council Route | ✅ Exists | `/little-council` with chamber UI |
| Workbench Components | ✅ Exists | `ChatPanel`, dashboard layout on `/` |
| Tile System | ✅ Implemented | `tile-types.ts`, `tile-palette.ts`, `world-renderer.ts` |
| Context Providers | ✅ Implemented | `WorldStateContext`, `WorldInteractionContext`, `WorldEntityContext` |

### Critical Finding: Perspective Mismatch

The existing `/kingdom-world` implementation uses a **side-view (Terraria-style)** perspective.

The new [AGENT-KINGDOM-DESIGN-DOCTRINE.md](./AGENT-KINGDOM-DESIGN-DOCTRINE.md) mandates a **top-down (Zelda/RimWorld-style)** perspective.

**This is a rendering transformation, not an architectural rewrite.**

---

## 1. Current Frontend Topology

### 1.1 Technology Stack

| Component | Version | Purpose |
|-----------|---------|---------|
| Next.js | 14.2.0 | App Router, SSR/CSR hybrid |
| React | 18.2.0 | UI framework |
| TypeScript | 5.x | Type safety |
| Tailwind CSS | 3.4.0 | Styling |
| PixiJS | 8.16.0 | WebGL 2D canvas |
| @pixi/react | 8.0.5 | React bindings for PixiJS |
| @pixi/tilemap | 5.0.2 | Efficient tilemap rendering |
| pixi-viewport | 6.0.3 | Pan/zoom camera controls |
| Framer Motion | 12.35.1 | React animations |
| @floating-ui/react | 0.27.19 | Tooltip/popover positioning |
| Lucide React | 0.359.0 | Icon library |

### 1.2 Directory Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Main dashboard (/)
│   │   ├── kingdom-demo/         # SVG-based map demo
│   │   │   └── page.tsx
│   │   ├── kingdom-world/        # PixiJS world (ACTIVE)
│   │   │   └── page.tsx
│   │   ├── little-council/       # Council chamber view
│   │   │   └── page.tsx
│   │   ├── layout.tsx            # Root layout
│   │   └── globals.css
│   ├── components/
│   │   ├── world/                # PixiJS world components
│   │   │   ├── canvas/
│   │   │   │   └── PixiWorldCanvas.tsx
│   │   │   └── ui/
│   │   │       ├── WorldHUD.tsx
│   │   │       ├── WorldLoadingScreen.tsx
│   │   │       ├── LandmarkHoverCard.tsx
│   │   │       ├── LandmarkDetailPanel.tsx
│   │   │       ├── EntityStatusOverlay.tsx
│   │   │       └── DomainChamberOverlay.tsx
│   │   ├── council/              # Council chamber components
│   │   │   ├── CouncilChamber.tsx
│   │   │   ├── CouncilChatBar.tsx
│   │   │   └── CouncilMemberCard.tsx
│   │   ├── chat/                 # Chat components
│   │   │   └── ChatPanel.tsx
│   │   ├── zones/                # Zone-based map components
│   │   ├── agents/               # Agent card components
│   │   └── dashboard/            # Dashboard layout
│   ├── context/
│   │   ├── WorldStateContext.tsx
│   │   ├── WorldInteractionContext.tsx
│   │   └── WorldEntityContext.tsx
│   ├── lib/
│   │   ├── tile-types.ts         # Tile system types
│   │   ├── tile-palette.ts       # Tile definitions
│   │   ├── kingdom-world-data.ts # World map data (941 lines)
│   │   ├── world-renderer.ts     # Layer renderers (607 lines)
│   │   ├── world-adapter.ts      # Mock data adapter
│   │   ├── world-types.ts        # World state types
│   │   ├── world-constants.ts    # Configuration
│   │   └── world-visual-effects.ts
│   ├── hooks/
│   │   ├── useAgentKingdom.ts
│   │   └── useCouncil.ts
│   └── types/
└── package.json
```

### 1.3 Build Status

| Check | Status |
|-------|--------|
| `npm run build` | ✅ PASSES |
| TypeScript compilation | ✅ PASSES |
| ESLint | ✅ PASSES |

---

## 2. Modern Frontend Shell — Confirmed

### 2.1 Shell Verification

The Next.js frontend IS the modern shell as defined in [FRONTEND-MODERNIZATION-PLAN.md](./FRONTEND-MODERNIZATION-PLAN.md).

| Requirement | Status |
|-------------|--------|
| React 18+ | ✅ `react@18.2.0` |
| Next.js App Router | ✅ `next@14.2.0` |
| TypeScript | ✅ `typescript@5.x` |
| Tailwind CSS | ✅ `tailwindcss@3.4.0` |
| Route isolation | ✅ Each view is a separate route |
| Dynamic imports (SSR-safe) | ✅ PixiJS loaded with `dynamic()` |

### 2.2 Existing Layout System

```tsx
// frontend/src/app/layout.tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-kingdom-bg">
        {children}
      </body>
    </html>
  );
}
```

**Assessment**: Minimal root layout allows each route to define its own full-page experience.

---

## 3. Safest Insertion Points for Living AI City Views

### 3.1 Kingdom View

| Aspect | Recommendation |
|--------|----------------|
| **Route** | `/kingdom` (rename from `/kingdom-world`) |
| **Location** | `frontend/src/app/kingdom/page.tsx` |
| **Strategy** | Refactor existing `/kingdom-world` to use top-down perspective |
| **Risk** | 🟢 LOW — Code transformation, not rewrite |

**Existing Code to Transform:**
- `PixiWorldCanvas.tsx` — Change render perspective from side-view to top-down
- `kingdom-world-data.ts` — Update landmark positions for top-down layout
- `world-renderer.ts` — Modify terrain/building rendering for aerial view

### 3.2 Council View

| Aspect | Recommendation |
|--------|----------------|
| **Route** | `/council` (rename from `/little-council`) |
| **Location** | `frontend/src/app/council/page.tsx` |
| **Strategy** | Enhance existing council chamber to match UI Blueprint |
| **Risk** | 🟢 LOW — Evolution of existing code |

**Existing Code to Enhance:**
- `CouncilChamber.tsx` — Already renders council member layout
- `CouncilMemberCard.tsx` — Agent cards for council members
- `CouncilChatBar.tsx` — Chat input for council communication

### 3.3 Workbench View

| Aspect | Recommendation |
|--------|----------------|
| **Route** | `/workbench` |
| **Location** | `frontend/src/app/workbench/page.tsx` |
| **Strategy** | Extract workbench logic from `/` into dedicated route |
| **Risk** | 🟢 LOW — Component extraction, main dashboard preserved |

**Existing Code to Reuse:**
- `ChatPanel.tsx` — Core chat interface
- `DashboardLayout` — Can be adapted for workbench layout
- `ActivityStream` — Real-time event display
- `QuestLog` — Task tracking

---

## 4. Safest Route Strategy

### 4.1 Current Routes

| Route | Status | Maps To |
|-------|--------|---------|
| `/` | ✅ Active | Main dashboard (workbench-like) |
| `/kingdom-demo` | 📦 Demo | SVG-based kingdom map |
| `/kingdom-world` | ✅ Active | PixiJS world canvas |
| `/little-council` | ✅ Active | Council chamber |
| `/legacy` (backend) | 🧊 Frozen | Legacy HTML UI |

### 4.2 Recommended Route Mapping

| Target View | New Route | Source |
|-------------|-----------|--------|
| **Kingdom** | `/kingdom` | Renamed from `/kingdom-world` |
| **Council** | `/council` | Renamed from `/little-council` |
| **Workbench** | `/workbench` | NEW — extracted from `/` |
| **Dashboard** | `/` | Simplified landing with nav to three views |

### 4.3 Migration Path

```
PHASE 1: Create new routes (non-destructive)
/kingdom     ← Copy from /kingdom-world (with perspective fix)
/council     ← Copy from /little-council
/workbench   ← Extract from /

PHASE 2: Add persistent navigation
Update layout.tsx with tri-view nav bar

PHASE 3: Deprecate old routes (optional)
/kingdom-world → redirect to /kingdom
/little-council → redirect to /council

PHASE 4: Remove deprecated routes (after validation)
```

### 4.4 Route Conflict Analysis

| Check | Result |
|-------|--------|
| `/kingdom` conflicts | ❌ No existing `/kingdom` route |
| `/council` conflicts | ❌ No existing `/council` route |
| `/workbench` conflicts | ❌ No existing `/workbench` route |
| Backend routes affected | ❌ Frontend routes don't touch backend |

---

## 5. Safest Dependency Boundary

### 5.1 PixiJS Isolation

PixiJS is already isolated with proper SSR handling:

```tsx
// Dynamic import prevents SSR errors
const PixiWorldCanvas = dynamic(
  () => import('@/components/world/canvas/PixiWorldCanvas'),
  { 
    ssr: false,
    loading: () => <WorldLoadingScreen message="Loading world engine..." />
  }
);
```

### 5.2 Dependency Tree

```
Kingdom View
└── PixiWorldCanvas (client-only)
    ├── pixi.js
    ├── pixi-viewport
    └── @pixi/tilemap (for future batch tile rendering)

Council View
└── React components (SSR-safe)
    ├── CouncilChamber
    ├── CouncilMemberCard
    └── @floating-ui/react

Workbench View
└── React components (SSR-safe)
    ├── ChatPanel
    ├── ActivityStream
    └── framer-motion
```

### 5.3 Dependency Recommendations

| Package | Status | Action |
|---------|--------|--------|
| `pixi.js@8.16.0` | ✅ Installed | Keep |
| `@pixi/tilemap@5.0.2` | ✅ Installed | Keep (not fully utilized yet) |
| `pixi-viewport@6.0.3` | ✅ Installed | Keep |
| `@pixi/react@8.0.5` | ✅ Installed | Keep (optional, using native API) |

**No new dependencies required.**

---

## 6. Safest Adapter Boundary

### 6.1 Current Adapter Layer

```
┌───────────────────────────────────────────────────────────────┐
│                       FRONTEND                                 │
│                                                                │
│  ┌────────────────┐    ┌────────────────┐    ┌──────────────┐ │
│  │ world-adapter  │    │ agent-adapter  │    │ api-client   │ │
│  │ (mock data)    │    │ (transforms)   │    │ (REST calls) │ │
│  └───────┬────────┘    └───────┬────────┘    └──────┬───────┘ │
│          │                     │                     │         │
│          └─────────────────────┼─────────────────────┘         │
│                                │                               │
└────────────────────────────────┼───────────────────────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │     BACKEND (FROZEN)    │
                    │  POST /api/chat/message │
                    │  POST /api/chat/stream  │
                    │  GET /health            │
                    │  GET /agent-card        │
                    └─────────────────────────┘
```

### 6.2 Adapter Files

| File | Purpose | Status |
|------|---------|--------|
| `world-adapter.ts` | Mock world state for tilemap | ✅ Exists |
| `agent-adapter.ts` | Transform API response to UI models | ✅ Exists |
| `world-state-adapter.ts` | Future real-time state integration | ✅ Exists |
| `api-client.ts` | REST API calls | ✅ Exists |

### 6.3 Adapter Strategy

**Rule**: Frontend adapters consume frozen backend contracts. They must never require backend changes.

```typescript
// CORRECT: Adapter transforms backend data to UI needs
const worldAgents = backendAgents.map(a => ({
  ...a,
  position: mapZoneToTilePosition(a.zone) // Derived position
}));

// WRONG: Expecting backend to provide tile positions
const worldAgents = await fetch('/api/agents/positions'); // ❌
```

---

## 7. Rollback Strategy

### 7.1 Rollback Levels

| Level | Scope | How to Rollback |
|-------|-------|-----------------|
| **L1** | Single component | Revert component file |
| **L2** | Single route | Delete route folder |
| **L3** | New routes only | Delete `/kingdom`, `/council`, `/workbench` folders |
| **L4** | All Kingdom features | Revert to commit before Living AI City work |

### 7.2 Rollback Commands

```powershell
# L1: Revert single file
git checkout HEAD~1 -- frontend/src/components/world/canvas/PixiWorldCanvas.tsx

# L2: Delete new route (example: /kingdom)
Remove-Item -Recurse -Force frontend/src/app/kingdom

# L3: Delete all new routes
Remove-Item -Recurse -Force frontend/src/app/kingdom
Remove-Item -Recurse -Force frontend/src/app/council
Remove-Item -Recurse -Force frontend/src/app/workbench

# L4: Full revert (replace COMMIT_HASH with safety commit)
git reset --hard COMMIT_HASH
```

### 7.3 Safety Commits

Before each phase of work, create a tagged commit:

```powershell
git add -A
git commit -m "SAFETY: Before Living AI City Phase X"
git tag safety-pre-living-city-phase-x
```

---

## 8. Validation Checkpoints

### 8.1 Pre-Implementation Checklist

| Check | Command | Expected |
|-------|---------|----------|
| Build passes | `npm run build` | Exit code 0, no errors |
| Dev server runs | `npm run dev` | Server starts on :3000 |
| Kingdom route loads | Visit `/kingdom-world` | Canvas renders |
| Council route loads | Visit `/little-council` | Chamber renders |
| Main dashboard loads | Visit `/` | Dashboard renders |
| No TypeScript errors | `npx tsc --noEmit` | Exit code 0 |

### 8.2 Post-Phase Checkpoints

**After Phase 1 (Routes Created):**
- [ ] `/kingdom` route exists and loads placeholder
- [ ] `/council` route exists and loads placeholder
- [ ] `/workbench` route exists and loads placeholder
- [ ] Navigation bar appears on all views
- [ ] Browser back/forward works

**After Phase 2 (Kingdom Top-Down):**
- [ ] `/kingdom` renders top-down tilemap
- [ ] Buildings visible with correct footprints
- [ ] Pan/zoom works
- [ ] Agent markers appear at correct positions
- [ ] Hover state shows tooltip
- [ ] Click navigates to Council

**After Phase 3 (Council Enhancement):**
- [ ] `/council` shows agent cards by zone
- [ ] Task queue displays mock tasks
- [ ] Agent engagement navigates to Workbench
- [ ] Back navigation returns to Kingdom

**After Phase 4 (Workbench):**
- [ ] `/workbench` shows chat panel
- [ ] Chat integration with backend works
- [ ] Activity stream displays events
- [ ] Navigation returns to Council/Kingdom

---

## 9. Perspective Transformation Plan

### 9.1 Current (Side-View) vs Target (Top-Down)

| Aspect | Current (Side-View) | Target (Top-Down) |
|--------|--------------------|--------------------|
| Camera | Looking from side | Looking from above |
| Buildings | Vertical facades | Horizontal footprints |
| Ground | Horizontal floor | Full terrain grid |
| Y-axis | Vertical position | Depth/north-south |
| Sky | At top of canvas | Not visible |
| Landmarks | Stacked vertically | Spread across map |

### 9.2 Code Changes Required

| File | Change |
|------|--------|
| `kingdom-world-data.ts` | Update `KINGDOM_LANDMARKS` positions for top-down grid |
| `world-renderer.ts` | Modify `renderBackgroundLayer()` to draw terrain, not sky |
| `world-renderer.ts` | Modify `renderStructureLayer()` for aerial building footprints |
| `PixiWorldCanvas.tsx` | Remove sky gradient, add terrain grid |
| `tile-palette.ts` | Add terrain tiles (grass, stone, water, road) |

### 9.3 What Stays the Same

- Viewport pan/zoom mechanics (pixi-viewport)
- Context providers (WorldState, WorldInteraction, WorldEntity)
- UI overlays (HoverCard, DetailPanel, HUD)
- Asset loading strategy
- Adapter architecture

---

## 10. Blockers and Risks

### 10.1 Blockers

| Blocker | Status | Resolution |
|---------|--------|------------|
| PixiJS not installed | ❌ NOT A BLOCKER | Already installed |
| No tilemap support | ❌ NOT A BLOCKER | `@pixi/tilemap` installed |
| No viewport support | ❌ NOT A BLOCKER | `pixi-viewport` installed |
| Backend changes required | ❌ NOT A BLOCKER | Mock-first strategy |

**No blockers identified.**

### 10.2 Risks

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Top-down perspective requires significant renderer rewrite | Medium | Medium | Refactor incrementally, preserve mock data layer |
| Route renaming breaks bookmarks | Low | Low | Implement redirects from old routes |
| Performance with large tilemap | Low | Medium | Use @pixi/tilemap for batch rendering |
| Context provider race conditions | Low | Medium | Existing code handles this with version counters |
| Mobile viewport issues | Medium | Low | Mobile is secondary target per UI Blueprint |

### 10.3 Mitigation Plan

1. **Renderer Refactor**: Create `renderTopDownLayer()` alongside existing side-view renderers. Switch via configuration flag.

2. **Route Redirects**: Add redirect rules in `next.config.js`:
   ```javascript
   async redirects() {
     return [
       { source: '/kingdom-world', destination: '/kingdom', permanent: true },
       { source: '/little-council', destination: '/council', permanent: true },
     ];
   }
   ```

3. **Performance**: Defer @pixi/tilemap integration to Phase 9 (Visual Refinement). Current procedural rendering is sufficient for development.

---

## 11. Summary

### Files Inspected

| File | Purpose |
|------|---------|
| `frontend/package.json` | Dependency verification |
| `frontend/next.config.js` | Build configuration |
| `frontend/src/app/layout.tsx` | Root layout |
| `frontend/src/app/page.tsx` | Main dashboard |
| `frontend/src/app/kingdom-world/page.tsx` | PixiJS route |
| `frontend/src/app/little-council/page.tsx` | Council route |
| `frontend/src/components/world/canvas/PixiWorldCanvas.tsx` | Canvas implementation |
| `frontend/src/components/world/ui/*` | World UI overlays |
| `frontend/src/components/council/*` | Council components |
| `frontend/src/components/chat/*` | Chat components |
| `frontend/src/context/World*.tsx` | State contexts |
| `frontend/src/lib/kingdom-world-data.ts` | World map data |
| `frontend/src/lib/tile-types.ts` | Tile system types |
| `frontend/src/lib/world-renderer.ts` | Rendering system |
| `frontend/src/lib/world-adapter.ts` | Data adapter |
| `docs/PIXI-WORLD-PREFLIGHT-REPORT.md` | Prior preflight report |
| `docs/AGENT-KINGDOM-DESIGN-DOCTRINE.md` | Design doctrine |
| `docs/AGENT-KINGDOM-UI-BLUEPRINT.md` | UI blueprint |

### Files Created

- `docs/LIVING-AI-CITY-PREFLIGHT-REPORT.md` (this document)

### Files Modified

- None

### Recommended Insertion Location

```
frontend/src/app/
├── kingdom/           ← NEW (copy+transform from kingdom-world)
│   └── page.tsx
├── council/           ← NEW (copy+enhance from little-council)
│   └── page.tsx
├── workbench/         ← NEW (extract from /)
│   └── page.tsx
└── layout.tsx         ← UPDATE (add tri-view navigation)
```

### Recommended Routes

| View | Route | Status |
|------|-------|--------|
| Kingdom | `/kingdom` | NEW |
| Council | `/council` | NEW |
| Workbench | `/workbench` | NEW |
| Dashboard | `/` | UPDATE (simplified) |

### Dependency Recommendations

**No new dependencies needed.** All required packages are installed:
- `pixi.js@8.16.0`
- `@pixi/tilemap@5.0.2`
- `pixi-viewport@6.0.3`
- `@pixi/react@8.0.5`

### Blockers and Risks Summary

| Category | Count |
|----------|-------|
| Blockers | 0 |
| High risks | 0 |
| Medium risks | 2 |
| Low risks | 3 |

**Recommendation**: Proceed with implementation using the additive, parallel insertion strategy.

---

*End of Report*
