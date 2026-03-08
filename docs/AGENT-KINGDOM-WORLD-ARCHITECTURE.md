# Agent Kingdom World Architecture

> **Document Version**: 1.0  
> **Status**: Approved for Implementation  
> **Last Updated**: 2026-03-07  
> **Related Documents**:
> - [PIXI-WORLD-PREFLIGHT-REPORT.md](./PIXI-WORLD-PREFLIGHT-REPORT.md)
> - [FRONTEND-MODERNIZATION-PLAN.md](./FRONTEND-MODERNIZATION-PLAN.md)
> - [AGENT-KINGDOM-WORLD-COMPONENT-MAP.md](./AGENT-KINGDOM-WORLD-COMPONENT-MAP.md)
> - [AGENT-KINGDOM-WORLD-IMPLEMENTATION-CHECKLIST.md](./AGENT-KINGDOM-WORLD-IMPLEMENTATION-CHECKLIST.md)

---

## 1. Executive Summary

The Agent Kingdom World is a **Terraria-style 2D side-view pixel-art environment** that visualizes the Agent Kingdom as an explorable, interactive world. Unlike the existing SVG-based "Kingdom Map" (a strategic overview), this world layer provides an immersive spatial experience where agents occupy buildings, rooms represent work stages, and the user can pan/zoom/interact with the environment.

**Technology Stack:**
- PixiJS 8.x (WebGL 2D renderer)
- @pixi/react (React binding)
- pixi-viewport (camera/pan/zoom)
- pixi-tilemap (efficient tile rendering)

**Insertion Point:** `frontend/src/app/kingdom-world/` (isolated route)

---

## 2. Scope Definition

### 2.1 Layer Distinction

This project contains **three distinct rendering layers** in the frontend:

| Layer | Technology | Purpose | Location |
|-------|------------|---------|----------|
| **UI Layer** | React + Tailwind | Buttons, panels, text, forms | App shell, overlays |
| **SVG/Standard App Layer** | SVG + CSS + Motion | Strategic map, zone cards, charts | `/`, `/kingdom-demo` |
| **PixiJS World Layer** | PixiJS + WebGL | 2D pixel-art world environment | `/kingdom-world` |

### 2.2 What This Architecture Covers

✅ PixiJS world canvas setup and rendering  
✅ Tilemap structure and rendering  
✅ Agent entity representation in the world  
✅ Camera/viewport controls  
✅ Click/hover/selection interactions  
✅ Data adapter for agent state  
✅ Asset loading strategy  

### 2.3 What This Architecture Does NOT Cover

❌ Backend API modifications  
❌ Changes to existing SVG map components  
❌ Chat/messaging integration (future phase)  
❌ Real-time WebSocket synchronization (future phase)  
❌ Avatar movement/physics (future phase)  
❌ Audio/music systems  

---

## 3. Target Experience

### 3.1 Visual Concept

A **2D side-view kingdom** rendered with pixel art aesthetics:

```
╔══════════════════════════════════════════════════════════════════════╗
║                           ☀ SKY LAYER                                 ║
║                                                                       ║
║     🏰 CASTLE              🔨 FORGE              📚 LIBRARY           ║
║   ┌─────────────┐       ┌─────────────┐       ┌─────────────┐         ║
║   │  ┌───┐      │       │  ┌───┐      │       │  ┌───┐      │         ║
║   │  │👑 │ ───┐ │       │  │🛠️ │      │       │  │📖 │      │         ║
║   │  └───┘    │ │       │  └───┘      │       │  └───┘      │         ║
║   │      ┌───┐│ │       │      ┌───┐  │       │      ┌───┐  │         ║
║   │      │🗺️ ││ │       │      │⚙️ │  │       │      │🔍 │  │         ║
║   │      └───┘│ │       │      └───┘  │       │      └───┘  │         ║
║   └───────────┼─┘       └─────────────┘       └─────────────┘         ║
║               │                                                        ║
║ ══════════════╧════════════════════════════════════════════════════   ║
║                        TERRAIN / GROUND LAYER                         ║
╚══════════════════════════════════════════════════════════════════════╝
```

### 3.2 Key Features

| Feature | Description | Priority |
|---------|-------------|----------|
| **Zone Buildings** | Distinct buildings for Castle, Forge, Library, War Room, Watchtower, Marketplace | Phase 4.1 |
| **Interior Rooms** | Visible rooms inside buildings representing work stages | Phase 4.2 |
| **Agent Positions** | Agents appear at their assigned locations with status indicators | Phase 4.2 |
| **Pan/Zoom Camera** | User can navigate the world freely with scroll/drag | Phase 4.1 |
| **Click Selection** | Click on agents/buildings for details | Phase 4.3 |
| **Hover Highlights** | Visual feedback on hoverable elements | Phase 4.3 |
| **Status Visualization** | Agent activity state reflected visually (idle, busy, active) | Phase 4.3 |
| **Route Connections** | Visual lines showing agent communication (future) | Phase 4.4+ |
| **Avatar/NPC Mode** | User or agent avatars moving in world (future) | Phase 4.5+ |

### 3.3 Non-Goals (Explicitly Out of Scope)

- Real-time multiplayer
- Physics simulation
- Combat or game mechanics
- Sound effects (initial phases)
- Persistent world changes
- User-generated content

---

## 4. Constraints

### 4.1 Protected Systems (DO NOT MODIFY)

| System | Contract | Status |
|--------|----------|--------|
| FastAPI Backend | `src/a2a/main.py` routes | 🔒 FROZEN |
| Chat API | `POST /api/chat/message` | 🔒 FROZEN |
| Health Check | `GET /health` | 🔒 FROZEN |
| A2A Protocol | `GET /agent-card`, `/a2a/*` | 🔒 FROZEN |
| Legacy Frontend | `src/a2a/static/`, `/legacy` | 🔒 FROZEN |
| Existing Modern Routes | `/`, `/kingdom-demo`, `/little-council` | 🔒 No modifications |
| Chat Response Schema | `ChatResponse` model | 🔒 FROZEN |

### 4.2 Isolation Requirements

The PixiJS world layer must:

1. **Exist as an independent route** with no impact on other routes
2. **Use dynamic imports** to prevent PixiJS from loading on non-world routes
3. **Not modify existing components** (create new ones instead)
4. **Not depend on backend for initial render** (mock data first)
5. **Have clean rollback** (delete folder = fully remove feature)

### 4.3 Browser Requirements

| Requirement | Minimum |
|-------------|---------|
| WebGL | 1.0 (WebGL 2.0 preferred) |
| Modern browsers | Chrome 80+, Firefox 75+, Safari 14+, Edge 80+ |
| Canvas | HTML5 Canvas support required |

---

## 5. Layered Architecture

### 5.1 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                        BROWSER / DOM                                 │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │                    Next.js App Shell                            │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │ │
│  │  │ / (Dashboard)│  │ /kingdom-dem │  │ /kingdom-world       │  │ │
│  │  │ KingdomMap   │  │ WorldMap SVG │  │ PixiJS Canvas        │  │ │
│  │  └──────────────┘  └──────────────┘  └──────────────────────┘  │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                                                                      │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │                  /kingdom-world Route Stack                     │ │
│  │                                                                  │ │
│  │  ┌────────────────────────────────────────────────────────────┐ │ │
│  │  │  React UI Overlay (HUD, panels, tooltips)                   │ │ │
│  │  ├────────────────────────────────────────────────────────────┤ │ │
│  │  │  PixiJS Stage (WebGL Canvas)                               │ │ │
│  │  │  ┌──────────────────────────────────────────────────────┐  │ │ │
│  │  │  │  Viewport (pixi-viewport)                            │  │ │ │
│  │  │  │  ├── Sky Layer (Container)                           │  │ │ │
│  │  │  │  ├── Background Layer (TilingSprite)                 │  │ │ │
│  │  │  │  ├── Tilemap Layer (CompositeTilemap)               │  │ │ │
│  │  │  │  ├── Building Layer (Container)                      │  │ │ │
│  │  │  │  ├── Entity Layer (Container - Agents)               │  │ │ │
│  │  │  │  ├── Effect Layer (Container - Particles, Glow)      │  │ │ │
│  │  │  │  └── Interaction Layer (Event handlers)              │  │ │ │
│  │  │  └──────────────────────────────────────────────────────┘  │ │ │
│  │  └────────────────────────────────────────────────────────────┘ │ │
│  │                                                                  │ │
│  │  ┌────────────────────────────────────────────────────────────┐ │ │
│  │  │  Data Layer                                                 │ │ │
│  │  │  ├── WorldStateContext (React Context)                     │ │ │
│  │  │  ├── WorldAdapter (API abstraction)                        │ │ │
│  │  │  └── MockWorldData (development data)                       │ │ │
│  │  └────────────────────────────────────────────────────────────┘ │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                                                                      │
├─────────────────────────────────────────────────────────────────────┤
│                      API LAYER (Read-Only)                           │
│  ┌─────────────────────────────────────────────────────────────────┐│
│  │  WorldAdapter.fetchAgents() → GET /api/agents (future)          ││
│  │  WorldAdapter.fetchZones() → GET /api/zones (future)            ││
│  │  WorldAdapter.getMockData() → Static mock data (initial)        ││
│  └─────────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────┘
```

### 5.2 Layer Descriptions

#### Layer 1: App Shell
- **Technology**: Next.js App Router
- **Responsibility**: Route handling, page layout, navigation
- **Key Files**: `frontend/src/app/kingdom-world/page.tsx`, `layout.tsx`

#### Layer 2: React UI Overlay
- **Technology**: React + Tailwind
- **Responsibility**: HUD elements, panels, tooltips (rendered above canvas)
- **Key Files**: `WorldHUD.tsx`, `EntityPanel.tsx`

#### Layer 3: PixiJS Stage
- **Technology**: @pixi/react Application component
- **Responsibility**: WebGL canvas initialization
- **Key Files**: `PixiWorldCanvas.tsx`

#### Layer 4: Viewport
- **Technology**: pixi-viewport
- **Responsibility**: Pan, zoom, scroll, bounds
- **Key Files**: `WorldViewport.tsx`

#### Layer 5: Render Layers (inside Viewport)
| Sub-Layer | Purpose | Technology |
|-----------|---------|------------|
| Sky | Gradient or tiling sky | Graphics / TilingSprite |
| Background | Distant parallax | TilingSprite |
| Tilemap | Terrain, ground, platforms | pixi-tilemap |
| Buildings | Zone structures | Sprite / Container |
| Entities | Agents, NPCs | Sprite / Container |
| Effects | Particles, glow | Filter / ParticleContainer |
| Interaction | Hit areas, events | EventSystem |

#### Layer 6: Data Layer
- **Technology**: React Context + TypeScript
- **Responsibility**: World state management, agent data
- **Key Files**: `WorldStateContext.tsx`, `world-adapter.ts`

---

## 6. Data Flow

### 6.1 Initial Load Flow

```
User navigates to /kingdom-world
         │
         ▼
Next.js dynamic import loads PixiWorldCanvas
         │
         ▼
WorldStateProvider initializes with mock data
         │
         ▼
PIXI.Assets.load() loads tileset + sprites
         │
         ▼
PixiJS Stage renders Viewport
         │
         ▼
Tilemap, Buildings, Entities render
         │
         ▼
User sees interactive world
```

### 6.2 Interaction Flow

```
User clicks on Agent sprite
         │
         ▼
Interaction Layer detects hit
         │
         ▼
WorldEvent dispatched: { type: 'AGENT_SELECTED', agentId }
         │
         ▼
React UI Layer receives event
         │
         ▼
EntityPanel renders agent details
```

### 6.3 API Integration Flow (Future)

```
WorldStateProvider polls/subscribes to API
         │
         ▼
WorldAdapter.fetchAgents() returns updated agents
         │
         ▼
WorldState updated via context
         │
         ▼
Entity Layer re-renders affected agents
```

---

## 7. File Structure

### 7.1 Route Structure

```
frontend/src/app/
├── kingdom-world/                 # PixiJS world route
│   ├── page.tsx                   # Route entry point (dynamic import)
│   └── layout.tsx                 # World-specific layout (optional)
```

### 7.2 Component Structure

```
frontend/src/components/
├── world/                         # All world-layer components
│   ├── index.ts                   # Barrel exports
│   ├── canvas/
│   │   ├── PixiWorldCanvas.tsx    # Main canvas wrapper
│   │   └── WorldStage.tsx         # @pixi/react Stage setup
│   ├── viewport/
│   │   ├── WorldViewport.tsx      # pixi-viewport wrapper
│   │   └── CameraController.tsx   # Camera logic
│   ├── layers/
│   │   ├── SkyLayer.tsx           # Sky background
│   │   ├── TilemapLayer.tsx       # pixi-tilemap rendering
│   │   ├── BuildingLayer.tsx      # Zone buildings
│   │   ├── EntityLayer.tsx        # Agent sprites
│   │   └── EffectLayer.tsx        # Particles, glow effects
│   ├── entities/
│   │   ├── AgentSprite.tsx        # Individual agent render
│   │   ├── BuildingSprite.tsx     # Building structure render
│   │   └── NPCSprite.tsx          # Future: non-agent NPCs
│   ├── interactions/
│   │   ├── HitAreaManager.tsx     # Click/hover detection
│   │   └── SelectionIndicator.tsx # Selection visual feedback
│   └── ui/
│       ├── WorldHUD.tsx           # Heads-up display overlay
│       ├── EntityPanel.tsx        # Selected entity details
│       └── WorldMinimap.tsx       # Optional minimap
```

### 7.3 Library Structure

```
frontend/src/lib/
├── world-adapter.ts               # API adapter for world data
├── world-events.ts                # World event system
├── world-assets.ts                # Asset manifest and loading
├── world-constants.ts             # Zone positions, colors, sizes
└── world-types.ts                 # World-specific TypeScript types
```

### 7.4 Context Structure

```
frontend/src/context/
└── WorldStateContext.tsx          # World state provider
```

### 7.5 Asset Structure

```
frontend/public/
└── world/
    ├── tilesets/
    │   ├── terrain.png            # Ground, platforms
    │   ├── buildings.png          # Building tiles
    │   └── placeholder.png        # Development placeholder
    ├── entities/
    │   ├── agents/
    │   │   └── agent-default.png  # Default agent sprite
    │   └── placeholder.png        # Development placeholder
    ├── effects/
    │   └── glow.png               # Glow effects
    └── maps/
        └── kingdom.json           # Tiled JSON export (future)
```

---

## 8. Key Technical Decisions

### 8.1 Dynamic Import Strategy

```tsx
// frontend/src/app/kingdom-world/page.tsx
import dynamic from 'next/dynamic';

const PixiWorldCanvas = dynamic(
  () => import('@/components/world/canvas/PixiWorldCanvas'),
  { 
    ssr: false,
    loading: () => <WorldLoadingScreen />
  }
);

export default function KingdomWorldPage() {
  return (
    <WorldStateProvider>
      <PixiWorldCanvas />
    </WorldStateProvider>
  );
}
```

**Rationale**: PixiJS requires window/document and cannot be server-rendered.

### 8.2 Viewport Configuration

```tsx
// WorldViewport.tsx
import { Viewport } from 'pixi-viewport';

const viewport = new Viewport({
  worldWidth: WORLD_WIDTH,    // e.g., 3200
  worldHeight: WORLD_HEIGHT,  // e.g., 1800
  screenWidth: window.innerWidth,
  screenHeight: window.innerHeight,
  events: app.renderer.events,
});

viewport
  .drag()
  .pinch()
  .wheel()
  .decelerate()
  .clampZoom({ minScale: 0.5, maxScale: 2 });
```

### 8.3 Tilemap Strategy

```tsx
// TilemapLayer.tsx
import { CompositeTilemap } from '@pixi/tilemap';

const tilemap = new CompositeTilemap();
tilemap.tile(texture, x, y);  // Place individual tiles
```

**Initial Approach**: Programmatic tile placement using PixiJS Graphics and CompositeTilemap.

**Future Approach**: Load Tiled JSON exports for complex maps.

### 8.4 Mock Data Strategy

```typescript
// frontend/src/lib/world-adapter.ts

export const MOCK_WORLD_STATE: WorldState = {
  zones: [
    { id: 'castle', name: 'The Castle', x: 400, y: 200, width: 320, height: 280 },
    { id: 'forge', name: 'The Forge', x: 800, y: 300, width: 280, height: 240 },
    // ...
  ],
  agents: [
    { id: 'agent-1', name: 'Lord Strategist', zone: 'castle', x: 450, y: 250, status: 'active' },
    // ...
  ],
};

export async function fetchWorldState(): Promise<WorldState> {
  // Phase 1: Return mock data
  return MOCK_WORLD_STATE;
  
  // Future: Fetch from API
  // const response = await fetch('/api/world/state');
  // return response.json();
}
```

---

## 9. Risk Classification

### 9.1 Safe Changes (🟢)

| Change | Rationale |
|--------|-----------|
| Create `/kingdom-world` route | Isolated, new code |
| Create `components/world/` folder | No modification to existing code |
| Install PixiJS dependencies | Frontend-only, tree-shaken |
| Create world asset folders | Static files, no runtime impact |
| Add mock data | No backend required |
| Create WorldStateContext | Isolated context |

### 9.2 Risky Changes (🟡)

| Change | Mitigation |
|--------|------------|
| Connect to `/api/agents` | Use adapter pattern, read-only |
| Add to navigation | Make toggle-able, feature flag |
| Share agent type definitions | Extend, don't modify existing types |
| Add world event system | Keep isolated from existing hooks |

### 9.3 High-Risk Changes (🔴)

| Change | Guidance |
|--------|----------|
| Modify existing WorldMap.tsx | **DO NOT** — Create new components |
| Add world-related FastAPI routes | **DO NOT** — Use existing agents API |
| Change shared type definitions | **DO NOT** — Extend with intersection types |
| Modify package.json scripts | **DO NOT** — Existing scripts must work unchanged |
| Share global state with other routes | **DO NOT** — Use route-specific context |

---

## 10. Rollback Strategy

### 10.1 Complete Rollback (Remove Feature)

```bash
# Step 1: Remove route folder
rm -rf frontend/src/app/kingdom-world/

# Step 2: Remove component folder  
rm -rf frontend/src/components/world/

# Step 3: Remove lib files
rm frontend/src/lib/world-*.ts

# Step 4: Remove context
rm frontend/src/context/WorldStateContext.tsx

# Step 5: Remove assets
rm -rf frontend/public/world/

# Step 6: Remove dependencies
cd frontend
npm uninstall pixi.js @pixi/react pixi-viewport @pixi/tilemap

# Step 7: Verify build
npm run build
npm run dev
```

**Estimated Time**: 5 minutes

### 10.2 Partial Rollback (Hide Feature)

1. Remove navigation link to `/kingdom-world`
2. Add redirect in `layout.tsx` if needed
3. Feature remains in codebase but inaccessible

---

## 11. Performance Considerations

### 11.1 Bundle Size Impact

| Package | Size (gzipped) | Impact on Non-World Routes |
|---------|----------------|----------------------------|
| pixi.js | ~200KB | None (dynamic import) |
| @pixi/react | ~15KB | None (dynamic import) |
| pixi-viewport | ~25KB | None (dynamic import) |
| pixi-tilemap | ~10KB | None (dynamic import) |

### 11.2 Rendering Performance

| Metric | Target | Measurement |
|--------|--------|-------------|
| Frame rate | 60fps | Chrome DevTools Performance |
| Initial load | <3s | Lighthouse |
| Memory | <150MB | Chrome Task Manager |
| Tile count | <10,000 | Monitor tilemap size |

### 11.3 Optimization Strategies

1. **Culling**: Only render tiles/entities in viewport
2. **Texture Atlas**: Combine sprites into single texture
3. **Object Pooling**: Reuse sprite objects
4. **Reduced Motion**: Disable animations on low-end devices

---

## 12. Accessibility Considerations

### 12.1 Canvas Accessibility Challenges

- WebGL canvas is not accessible by default
- Screen readers cannot read canvas content
- Keyboard navigation limited within canvas

### 12.2 Mitigation Strategies

1. **Parallel UI**: Keep important info in React UI overlay
2. **Keyboard Shortcuts**: WASD/arrows for camera, TAB for entity focus
3. **Reduced Motion Mode**: Honor `prefers-reduced-motion`
4. **Alt Text**: Provide text descriptions for key elements
5. **Focus Management**: Ensure focus doesn't get trapped in canvas

---

## 13. Future Considerations

### 13.1 Phase 4.5+ Features (Not In Scope)

| Feature | Description | Estimated Effort |
|---------|-------------|------------------|
| Real-time sync | WebSocket update of agent positions | Medium |
| Avatar mode | User avatar moving in world | High |
| Path visualization | Animated routes between agents | Medium |
| Day/night cycle | Visual time progression | Low |
| Weather effects | Rain, snow, fog | Medium |
| Sound effects | Ambient audio | Medium |

### 13.2 API Requirements (Future)

| Endpoint | Purpose | When Needed |
|----------|---------|-------------|
| `GET /api/world/state` | Full world state | Phase 4.4 |
| `WS /api/world/events` | Real-time updates | Phase 4.5 |
| `GET /api/world/map` | Tilemap data | Phase 4.4 |

---

## 14. Related Documents

| Document | Purpose |
|----------|---------|
| [PIXI-WORLD-PREFLIGHT-REPORT.md](./PIXI-WORLD-PREFLIGHT-REPORT.md) | Pre-implementation risk assessment |
| [FRONTEND-MODERNIZATION-PLAN.md](./FRONTEND-MODERNIZATION-PLAN.md) | Overall frontend strategy |
| [AGENT-KINGDOM-WORLD-COMPONENT-MAP.md](./AGENT-KINGDOM-WORLD-COMPONENT-MAP.md) | Component inventory |
| [AGENT-KINGDOM-WORLD-IMPLEMENTATION-CHECKLIST.md](./AGENT-KINGDOM-WORLD-IMPLEMENTATION-CHECKLIST.md) | Step-by-step implementation |

---

## Sign-Off

| Role | Name | Date | Approved |
|------|------|------|----------|
| Architecture | ___ | ___ | [ ] |
| Frontend Lead | ___ | ___ | [ ] |
| Tech Lead | ___ | ___ | [ ] |
