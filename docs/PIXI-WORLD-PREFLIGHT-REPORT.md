# PixiJS World Layer Pre-Flight Report

> **Document Version**: 1.0  
> **Status**: Pre-Implementation Planning  
> **Date**: 2026-03-07  
> **Type**: Architecture Decision / Risk Assessment

---

## Executive Summary

This report documents the pre-flight inspection for introducing a **Terraria-style PixiJS world layer** into the existing Agentic Engineering Workbench project. The analysis confirms a **LOW-RISK insertion strategy** is available by extending the existing modern Next.js frontend shell.

**Recommendation**: Add a new `/kingdom-world` route inside the existing `frontend/` Next.js application with isolated PixiJS dependencies.

---

## 1. Current Frontend Topology

### 1.1 Frontend Architecture Overview

| Aspect | Current State |
|--------|---------------|
| **Primary Frontend** | `frontend/` — Next.js 14 App Router |
| **Framework** | React 18, TypeScript, Tailwind CSS |
| **Animation** | framer-motion (v12.35.1) |
| **UI Library** | @floating-ui/react, lucide-react |
| **Legacy Frontend** | `src/chat.html` — Deprecated, served at `/legacy` |
| **Static Assets** | `frontend/public/` and `src/a2a/static/` (legacy) |

### 1.2 Existing Route Structure

```
frontend/src/app/
├── page.tsx              # Main dashboard (/)
├── kingdom-demo/
│   └── page.tsx          # Kingdom demo mode (/kingdom-demo)
├── little-council/
│   └── page.tsx          # Council chamber (/little-council)
├── layout.tsx            # Root layout
└── globals.css           # Global styles
```

### 1.3 Existing Map/World Components

The project already contains a **zone-based world visualization system**:

| Component | Location | Description |
|-----------|----------|-------------|
| `WorldMap` | `components/map/WorldMap.tsx` | SVG-based map with zones, agents, routes |
| `KingdomMap` | `components/zones/KingdomMap.tsx` | Zone grid layout with agent cards |
| `RegionNode` | `components/map/RegionNode.tsx` | Zone territory polygon |
| `AgentTower` | `components/map/AgentTower.tsx` | Agent station marker |
| `RouteGlow` | `components/map/RouteGlow.tsx` | Communication path visualization |
| `HoverCard` | `components/map/HoverCard.tsx` | Agent detail popover (Floating UI) |

### 1.4 Current Dependencies

From `frontend/package.json`:

```json
{
  "@floating-ui/react": "^0.27.19",
  "clsx": "^2.1.0",
  "framer-motion": "^12.35.1",
  "lucide-react": "^0.359.0",
  "next": "14.2.0",
  "react": "^18.2.0",
  "react-dom": "^18.2.0"
}
```

**Notable**: No PixiJS or WebGL dependencies currently installed.

### 1.5 Legacy Frontend Status

- Located at `src/a2a/templates/legacy/` and `src/a2a/static/`
- Served at `http://localhost:8001/legacy`
- Marked as **deprecated** with visible deprecation banner
- Uses Jinja2 templates, vanilla JS/CSS
- **Status**: FROZEN — Do not modify

---

## 2. Safe Insertion Point Analysis

### 2.1 Options Evaluated

| Option | Description | Risk | Recommendation |
|--------|-------------|------|----------------|
| A | Add route inside existing `frontend/` Next.js app | 🟢 LOW | ✅ **SELECTED** |
| B | Create entirely separate frontend workspace | 🟡 MEDIUM | ❌ Creates sprawl |
| C | Embed canvas inside existing `/` or `/kingdom-demo` | 🔴 HIGH | ❌ Too invasive |
| D | Replace existing SVG WorldMap with PixiJS | 🔴 HIGH | ❌ Breaks existing system |
| E | Add as separate micro-frontend | 🟡 MEDIUM | ❌ Over-engineered |

### 2.2 Selected Strategy: Option A

**Add a new isolated route inside the existing `frontend/` Next.js application.**

Rationale:
1. The existing Next.js app is well-structured with App Router
2. Route-based isolation keeps the world layer completely separate
3. Existing build tooling (Tailwind, TypeScript) fully supports new route
4. No impact on existing routes (`/`, `/kingdom-demo`, `/little-council`)
5. Easy rollback by simply deleting the route folder
6. Consistent developer experience

### 2.3 Insertion Location

```
frontend/src/app/
├── page.tsx
├── kingdom-demo/
├── little-council/
└── kingdom-world/        ← NEW: PixiJS world layer
    ├── page.tsx          # Main world page (renders Pixijs canvas)
    └── layout.tsx        # Optional: world-specific layout
```

Supporting components:
```
frontend/src/components/
├── world/                ← NEW: World layer components
│   ├── PixiWorldCanvas.tsx
│   ├── WorldViewport.tsx
│   ├── TileLayer.tsx
│   ├── EntityLayer.tsx
│   ├── index.ts
│   └── ...
```

---

## 3. Routing Strategy

### 3.1 Options Evaluated

| Route | Description | Safety | Clarity |
|-------|-------------|--------|---------|
| `/kingdom-world` | Explicit, kingdom-themed | ✅ HIGH | ✅ CLEAR |
| `/world` | Too generic | 🟡 MEDIUM | ❌ Ambiguous |
| `/agent-kingdom` | Conflicts with existing naming | 🔴 LOW | ❌ Confusing |
| `/pixi-world` | Exposes implementation details | 🟡 MEDIUM | ❌ Technical |
| `/dev/world` | Good for development phase | ✅ HIGH | ✅ CLEAR |

### 3.2 Selected Route: `/kingdom-world`

**Why this is safe:**
- Does not conflict with existing routes (`/`, `/kingdom-demo`, `/little-council`, `/legacy`)
- Clear semantic meaning within the "Agent Kingdom" theme
- Can be toggled in navigation or kept hidden initially
- No backend changes required
- Follows existing naming convention (`kingdom-*`)

**Alternative for development-only access:** `/dev/world`

### 3.3 Routing Dependencies

- Next.js App Router (already configured)
- No new routing libraries needed
- No backend FastAPI changes required
- Frontend-only route with optional API integration later

### 3.4 Rollback Strategy

1. Delete `frontend/src/app/kingdom-world/` folder
2. Delete `frontend/src/components/world/` folder
3. Remove PixiJS dependencies from `package.json`
4. Run `npm install` to clean lock file
5. Verify existing routes still work

**Estimated rollback time**: < 5 minutes

---

## 4. Dependency Strategy

### 4.1 Required Dependencies

| Package | Purpose | Bundle Impact |
|---------|---------|---------------|
| `pixi.js` ^8.x | Core WebGL renderer | ~200KB gzipped |
| `@pixi/react` ^8.x | React binding for PixiJS | ~15KB gzipped |
| `pixi-viewport` ^5.x | Pan/zoom/scroll for canvas | ~25KB gzipped |
| `pixi-tilemap` ^4.x | Efficient tilemap rendering | ~10KB gzipped |

### 4.2 Installation Recommendation

**Install into existing `frontend/package.json`**

```bash
cd frontend
npm install pixi.js @pixi/react pixi-viewport @pixi/tilemap
```

Rationale:
- Single package manifest eliminates version drift
- Existing build tooling already handles bundling
- Tree-shaking will exclude PixiJS from non-world routes
- No separate build process needed

### 4.3 Build Tooling Compatibility

| Aspect | Status | Notes |
|--------|--------|-------|
| Next.js 14 | ✅ Compatible | Supports ES modules |
| TypeScript 5 | ✅ Compatible | PixiJS has full type definitions |
| Tailwind CSS | ✅ Compatible | Canvas layer doesn't conflict |
| Vercel/Static Export | ⚠️ Check | Canvas requires client-side rendering |

### 4.4 Dynamic Import Recommendation

Use Next.js dynamic import to prevent PixiJS from loading on non-world routes:

```tsx
// frontend/src/app/kingdom-world/page.tsx
import dynamic from 'next/dynamic';

const PixiWorldCanvas = dynamic(
  () => import('@/components/world/PixiWorldCanvas'),
  { ssr: false }
);

export default function KingdomWorldPage() {
  return <PixiWorldCanvas />;
}
```

Benefits:
- Zero PixiJS impact on other routes
- Proper SSR handling (PixiJS requires browser)
- Code splitting automatic

---

## 5. Integration Boundary

### 5.1 Protected Contracts (DO NOT MODIFY)

These must remain completely untouched:

| Contract | Location | Status |
|----------|----------|--------|
| `POST /api/chat/message` | Backend API | 🔒 FROZEN |
| `POST /api/chat/stream` | Backend API | 🔒 FROZEN |
| `GET /health` | Backend API | 🔒 FROZEN |
| `GET /agent-card` | A2A Protocol | 🔒 FROZEN |
| `MOUNT /a2a/*` | A2A Protocol | 🔒 FROZEN |
| Chat response schema | `ChatResponse` model | 🔒 FROZEN |
| Legacy DOM IDs | `message-input`, etc. | 🔒 FROZEN |

### 5.2 Isolation Principles

The PixiJS world layer must:

1. **NOT** depend on any backend endpoint for initial rendering
2. **NOT** modify existing FastAPI routes
3. **NOT** alter the existing WorldMap or KingdomMap components
4. **NOT** share mutable global state with existing components
5. **NOT** interfere with existing session/chat handling

### 5.3 Recommended Adapter Boundary

Create a clean data adapter for future backend integration:

```typescript
// frontend/src/lib/world-adapter.ts

export interface WorldState {
  agents: WorldAgent[];
  zones: WorldZone[];
  tiles: TileData[];
}

export async function fetchWorldState(): Promise<WorldState> {
  // Future: fetch from /api/world/state
  // For now: return mock data
  return MOCK_WORLD_STATE;
}
```

This adapter:
- Decouples world layer from specific API shape
- Enables mock data during development
- Provides clean injection point for real API later
- Can be swapped without changing components

### 5.4 Event System Isolation

If the world layer needs to communicate with the rest of the app:

```typescript
// frontend/src/lib/world-events.ts

type WorldEvent = 
  | { type: 'AGENT_SELECTED'; agentId: string }
  | { type: 'ZONE_ENTERED'; zoneId: string }
  | { type: 'WORLD_READY' };

// Use a simple EventEmitter or React Context
// Do NOT modify existing useAgentKingdom hooks
```

---

## 6. Asset Strategy

### 6.1 Near-Term Approach (Recommended)

**Phase 1: Placeholder Primitives Only**

Use PixiJS Graphics for colored rectangles/shapes:
- No external art assets needed
- Fast iteration on layout/mechanics
- Zero asset production blocking

```typescript
// Example placeholder tile rendering
const graphics = new PIXI.Graphics();
graphics.rect(0, 0, 32, 32);
graphics.fill(ZONE_COLORS[zoneId]);
```

### 6.2 Asset Folder Structure (Future-Ready)

Create folders now for organizational clarity:

```
frontend/public/
├── avatars/           # Existing agent avatars
├── patterns/          # Existing UI patterns
├── world/             # NEW: World layer assets
│   ├── tilesets/      # Tilemap spritesheets
│   │   └── placeholder.png
│   ├── entities/      # Agent/NPC sprites
│   │   └── placeholder.png
│   ├── effects/       # Particles, glows
│   └── maps/          # Tiled JSON exports
│       └── kingdom.json
```

### 6.3 Tiled Integration (Future-Ready)

Prepare for Tiled map editor integration:

| File Type | Purpose | Tool |
|-----------|---------|------|
| `.tmx` | Tiled native format | Tiled Editor |
| `.json` | Runtime tilemap data | Export from Tiled |
| `.tsx` | Tileset definition | Tiled Editor |
| `.png` | Tileset spritesheet | Any image editor |

**No Tiled assets required for Phase 1.**

### 6.4 Asset Loading Strategy

```typescript
// frontend/src/lib/world-assets.ts

export const ASSET_MANIFEST = {
  tilesets: {
    placeholder: '/world/tilesets/placeholder.png',
    // Future: terrain, buildings, etc.
  },
  entities: {
    agent_default: '/world/entities/placeholder.png',
  },
};

export async function loadWorldAssets(): Promise<void> {
  // Use PIXI.Assets.load() with manifest
}
```

---

## 7. Validation Strategy

### 7.1 Validation Checkpoints

After each implementation step, verify:

| Check | Command/Action | Expected Result |
|-------|----------------|-----------------|
| Frontend builds | `cd frontend && npm run build` | No errors |
| Frontend starts | `cd frontend && npm run dev` | Renders at localhost:3000 |
| Main dashboard works | Navigate to `/` | KingdomMap renders |
| Kingdom demo works | Navigate to `/kingdom-demo` | WorldMap renders |
| Little council works | Navigate to `/little-council` | Council chamber renders |
| Backend starts | `cd src && python a2a/main.py` | Server runs on port 8001 |
| Health check passes | `curl localhost:8001/health` | `{"status": "healthy"}` |
| Legacy UI works | Navigate to `localhost:8001/legacy` | Chat interface renders |
| World route works | Navigate to `/kingdom-world` | Canvas renders (new) |

### 7.2 Regression Test Checklist

After PixiJS installation:

- [ ] `npm run build` completes without errors
- [ ] `npm run dev` starts without warnings
- [ ] No TypeScript errors in existing components
- [ ] No console errors on existing routes
- [ ] Page load time unchanged on existing routes (within 10%)
- [ ] No new bundle warnings

### 7.3 Isolation Test

Verify world layer isolation:

- [ ] Deleting `/kingdom-world` route causes no errors elsewhere
- [ ] Removing PixiJS dependencies breaks only world components
- [ ] No shared global state pollution
- [ ] Memory profile unchanged on non-world routes

---

## 8. Key Risks and Mitigations

### 8.1 Risk Matrix

| Risk | Severity | Likelihood | Mitigation |
|------|----------|------------|------------|
| PixiJS breaks existing build | 🔴 High | 🟢 Low | Dynamic import, isolated route |
| Bundle size bloat on all routes | 🟡 Medium | 🟢 Low | Code splitting via Next.js |
| SSR errors with canvas | 🟡 Medium | 🟡 Medium | `ssr: false` on dynamic import |
| Accessibility regression | 🟡 Medium | 🟡 Medium | Keep canvas separate from main UI |
| Mobile performance issues | 🟡 Medium | 🟡 Medium | Test early, add reduced-motion mode |
| Breaking existing WorldMap | 🔴 High | 🟢 Low | Create new components, don't modify |
| API contract changes | 🔴 High | 🟢 Low | Use adapter pattern, mock data first |

### 8.2 Blockers

**None identified.** The existing architecture supports this insertion safely.

### 8.3 Assumptions to Validate

1. Next.js 14 dynamic imports work correctly with PixiJS 8
2. pixi-viewport and pixi-tilemap are compatible with @pixi/react 8
3. TypeScript strict mode doesn't cause issues with PixiJS types
4. No conflicts between framer-motion and PixiJS animations

---

## 9. Recommended Implementation Sequence

### Phase 1: Foundation (Suggested First Prompt)

1. Install PixiJS dependencies
2. Create `/kingdom-world` route with empty page
3. Create `PixiWorldCanvas` component with basic Stage
4. Verify build and runtime work
5. Validate all existing routes still function

### Phase 2: Viewport & Tiles

1. Add pixi-viewport for pan/zoom
2. Create placeholder tile grid
3. Implement basic camera controls
4. Add zone coloring

### Phase 3: Entities

1. Create EntityLayer component
2. Add placeholder agent sprites at zone positions
3. Implement click/hover interactions
4. Connect to mock agent data

### Phase 4: Integration

1. Create world-adapter.ts
2. Connect to real agent data (read-only)
3. Add activity stream overlay
4. Implement zone transitions

---

## 10. Files Inspected

### Configuration Files
- `frontend/package.json` — Dependencies, scripts
- `frontend/next.config.js` — Next.js configuration, API rewrites
- `frontend/tailwind.config.ts` — Theme configuration
- `frontend/tsconfig.json` — TypeScript configuration

### Architecture Documents
- `docs/FRONTEND-MODERNIZATION-PLAN.md` — Migration strategy
- `docs/FRONTEND-FUTURE-TECH.md` — PixiJS/Rive planning
- `docs/FRONTEND-COMPONENT-MAP.md` — Component inventory
- `docs/DECISIONS/0001-architecture-baseline.md` — Protected contracts
- `frontend/AGENT_KINGDOM_UI_ARCHITECTURE.md` — UI architecture
- `SYSTEM-BLUEPRINT.md` — System overview

### Route/Page Files
- `frontend/src/app/page.tsx` — Main dashboard
- `frontend/src/app/kingdom-demo/page.tsx` — Kingdom demo
- `frontend/src/app/little-council/page.tsx` — Council chamber
- `frontend/src/app/layout.tsx` — Root layout

### Component Files
- `frontend/src/components/map/WorldMap.tsx` — SVG world map
- `frontend/src/components/zones/KingdomMap.tsx` — Zone grid
- `frontend/src/components/shared/AppShell.tsx` — App shell
- `frontend/src/components/council/CouncilChamber.tsx` — Council UI

### Type/Library Files
- `frontend/src/types/agent.ts` — Agent type definitions
- `frontend/src/lib/agent-service.ts` — Agent data service
- `frontend/src/hooks/index.ts` — Custom hooks
- `frontend/src/data/mockData.ts` — Mock data

### Backend Files
- `src/a2a/main.py` — FastAPI entrypoint
- `src/a2a/api/chat.py` — Chat API routes
- `src/chat.html` — Legacy chat interface

---

## 11. Summary Recommendation

| Decision | Recommendation |
|----------|----------------|
| **Insertion Location** | `frontend/src/app/kingdom-world/` |
| **Route** | `/kingdom-world` |
| **Dependency Install** | `frontend/package.json` |
| **Component Location** | `frontend/src/components/world/` |
| **Asset Location** | `frontend/public/world/` |
| **Data Strategy** | Mock data via adapter, real API later |
| **Risk Level** | 🟢 LOW |
| **Rollback Difficulty** | 🟢 EASY (delete folders, remove deps) |

---

## 12. Next Implementation Prompt

When ready to begin implementation, use this prompt:

```
Implement Phase 1 of the PixiJS world layer for Agent Kingdom:

1. Install dependencies: pixi.js, @pixi/react, pixi-viewport, pixi-tilemap
2. Create route: /kingdom-world with dynamic import
3. Create components: PixiWorldCanvas, WorldViewport
4. Render a basic 32x32 tile grid with zone colors
5. Add basic pan/zoom via pixi-viewport
6. Create asset folder structure (empty placeholders)
7. Verify all existing routes still work
8. Document any issues encountered

Follow the strategy in docs/PIXI-WORLD-PREFLIGHT-REPORT.md
```

---

## Sign-Off

| Role | Name | Date | Approved |
|------|------|------|----------|
| Technical Review | ___ | ___ | [ ] |
| Architecture | ___ | ___ | [ ] |
| Frontend Lead | ___ | ___ | [ ] |

---

*This report was generated as part of pre-flight inspection for the PixiJS world layer feature.*
