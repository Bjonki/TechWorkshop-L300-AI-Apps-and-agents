# Agent Kingdom World - Setup Guide

> **Document Version**: 1.0  
> **Status**: Phase 1 Scaffold Complete  
> **Last Updated**: 2026-03-07

---

## Overview

This document describes the initial scaffold for the **Agent Kingdom World** — a PixiJS-based 2D side-view visualization layer for the Agent Kingdom.

**Route**: `http://localhost:3000/kingdom-world`

---

## What Was Scaffolded

### Files Created

| Path | Description |
|------|-------------|
| `src/app/kingdom-world/page.tsx` | Route page with dynamic PixiJS loading |
| `src/components/world/index.ts` | Component barrel exports |
| `src/components/world/canvas/PixiWorldCanvas.tsx` | Main PixiJS canvas with viewport |
| `src/components/world/ui/WorldLoadingScreen.tsx` | Loading screen component |
| `src/components/world/ui/WorldHUD.tsx` | Heads-up display overlay |
| `src/context/WorldStateContext.tsx` | World state management context |
| `src/lib/world-types.ts` | TypeScript type definitions |
| `src/lib/world-constants.ts` | Configuration constants |
| `src/lib/world-adapter.ts` | Mock data adapter (future: API) |
| `public/world/tilesets/README.md` | Asset placeholder |
| `public/world/entities/README.md` | Asset placeholder |
| `public/world/effects/README.md` | Asset placeholder |
| `public/world/maps/README.md` | Asset placeholder |

### Dependencies Added

```json
{
  "pixi.js": "^8.16.0",
  "@pixi/react": "^8.0.5",
  "pixi-viewport": "^6.0.3",
  "@pixi/tilemap": "^5.0.2"
}
```

**Note**: Installed with `--legacy-peer-deps` due to @pixi/react requiring React 19 peer dependency (works fine with React 18).

---

## How to Run

### Prerequisites

- Node.js ≥ 18.x
- npm ≥ 9.x

### Development

```bash
cd frontend
npm install  # if fresh clone
npm run dev
```

Then open: **http://localhost:3000/kingdom-world**

### Production Build

```bash
cd frontend
npm run build
npm run start
```

---

## Current Features

### What Works ✅

- [x] PixiJS canvas renders with WebGL
- [x] Pan/zoom viewport (drag + scroll wheel)
- [x] 6 zone buildings displayed with unique shapes:
  - Castle (purple) - multi-tower structure
  - Watchtower (green) - tall tower
  - Library (blue) - domed building with columns
  - Forge (amber) - peaked roof
  - War Room (red) - peaked roof
  - Marketplace (gold) - peaked roof
- [x] 6 mock agents displayed with:
  - Status-colored circles (green/amber/gray)
  - Name labels
  - Status indicator dots
- [x] Click selection on zones and agents
- [x] Selection highlight (gold ring)
- [x] HUD overlay with:
  - Exit World button (returns to `/`)
  - Active agent count
  - Zone count
  - Selected entity panel
  - Pan/zoom instructions
- [x] Loading screen during initialization
- [x] Window resize handling

### What Is Mock/Placeholder ⚠️

| Feature | Current State | Production State |
|---------|---------------|------------------|
| Agent data | Mock array in `world-adapter.ts` | Fetch from API |
| Zone positions | Hardcoded constants | Map data file |
| Building graphics | Procedural primitives | PNG sprite sheets |
| Agent sprites | Colored circles | Character sprites |
| Terrain | Simple rectangles | Tilemap from Tiled |
| Background | Solid color | Parallax layers |

---

## Architecture

### Route Isolation

The `/kingdom-world` route is **completely isolated**:

- PixiJS only loads on this route (dynamic import with `ssr: false`)
- No shared state with other routes
- No modifications to existing components
- Easy rollback: delete folder + uninstall deps

### Component Hierarchy

```
KingdomWorldPage
├── WorldStateProvider (context)
│   ├── PixiWorldCanvas (dynamic import)
│   │   ├── Application (PixiJS)
│   │   └── Viewport (pixi-viewport)
│   │       ├── Background Layer
│   │       ├── Terrain Layer
│   │       ├── Building Layer
│   │       └── Entity Layer
│   └── WorldHUD (React overlay)
│       ├── Navigation
│       ├── Stats
│       └── Selected Entity Panel
└── WorldLoadingScreen (during init)
```

### Data Flow

```
MockData → WorldAdapter → WorldStateContext → Components
                 ↓
          Future: API fetch
```

---

## Known Limitations

1. **No real API integration** — Uses mock data only
2. **No sprite assets** — Uses procedural graphics
3. **No tilemap** — Simple rectangles for terrain
4. **No animations** — Static elements only
5. **No real-time updates** — Data snapshot at load
6. **@pixi/react peer warning** — Requires `--legacy-peer-deps`

---

## Rollback Procedure

To completely remove the world layer:

```bash
# 1. Remove route
rm -rf frontend/src/app/kingdom-world/

# 2. Remove components  
rm -rf frontend/src/components/world/

# 3. Remove lib files
rm frontend/src/lib/world-*.ts

# 4. Remove context
rm frontend/src/context/WorldStateContext.tsx

# 5. Remove assets
rm -rf frontend/public/world/

# 6. Remove dependencies
cd frontend && npm uninstall pixi.js @pixi/react pixi-viewport @pixi/tilemap

# 7. Verify
npm run build
```

---

## Next Steps

### Phase 4.2: Tilemap & Assets

1. Replace procedural building graphics with PNG sprites
2. Add tilemap layer using @pixi/tilemap
3. Import Tiled map JSON for layout
4. Add parallax background layers

### Phase 4.3: Interactions

1. Hover highlights on entities
2. Click-to-focus camera movement
3. Zone detail panels
4. Agent action buttons

### Phase 4.4: API Integration

1. Connect to `/api/agents` endpoint
2. Add WebSocket for real-time updates
3. Implement data refresh polling

---

## Related Documents

- [PIXI-WORLD-PREFLIGHT-REPORT.md](./PIXI-WORLD-PREFLIGHT-REPORT.md)
- [AGENT-KINGDOM-WORLD-ARCHITECTURE.md](./AGENT-KINGDOM-WORLD-ARCHITECTURE.md)
- [AGENT-KINGDOM-WORLD-COMPONENT-MAP.md](./AGENT-KINGDOM-WORLD-COMPONENT-MAP.md)
- [AGENT-KINGDOM-WORLD-IMPLEMENTATION-CHECKLIST.md](./AGENT-KINGDOM-WORLD-IMPLEMENTATION-CHECKLIST.md)
