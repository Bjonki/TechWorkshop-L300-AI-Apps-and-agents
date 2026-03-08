# Agent Kingdom World - Component Map

> **Document Version**: 1.0  
> **Status**: Planning  
> **Last Updated**: 2026-03-07  
> **Related Documents**:
> - [AGENT-KINGDOM-WORLD-ARCHITECTURE.md](./AGENT-KINGDOM-WORLD-ARCHITECTURE.md)
> - [PIXI-WORLD-PREFLIGHT-REPORT.md](./PIXI-WORLD-PREFLIGHT-REPORT.md)

---

## Overview

This document provides a comprehensive inventory of all components required for the PixiJS Agent Kingdom World layer. Each component includes its purpose, props interface, dependencies, implementation status, and risk level.

---

## Status Legend

| Status | Meaning |
|--------|---------|
| ✅ Implemented | Component exists and is functional |
| 🔨 In Progress | Component is being developed |
| 📋 Planned | Component is designed, awaiting implementation |
| 💡 Proposed | Component is proposed, needs design review |

### Risk Levels

| Level | Meaning |
|-------|---------|
| 🟢 Safe | New isolated component, no dependencies on existing code |
| 🟡 Risky | Has dependencies or integration points |
| 🔴 High | Could affect other systems if implemented incorrectly |

### Phases

| Phase | Focus |
|-------|-------|
| 4.1 | Foundation (canvas, viewport, placeholder tiles) |
| 4.2 | Tilemap & Buildings |
| 4.3 | Entities & Interactions |
| 4.4 | API Integration |

---

## Route Components

### KingdomWorldPage
**Status**: 📋 Planned  
**Risk**: 🟢 Safe  
**Phase**: 4.1

```typescript
// frontend/src/app/kingdom-world/page.tsx
interface KingdomWorldPageProps {
  // No props - route component
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Route entry point for `/kingdom-world` |
| Behavior | Uses dynamic import to load PixiWorldCanvas |
| Location | `frontend/src/app/kingdom-world/page.tsx` |
| Dependencies | `PixiWorldCanvas`, `WorldStateProvider` |
| SSR | `ssr: false` (dynamic import) |

**Implementation Notes:**
```tsx
import dynamic from 'next/dynamic';
import { WorldStateProvider } from '@/context/WorldStateContext';

const PixiWorldCanvas = dynamic(
  () => import('@/components/world/canvas/PixiWorldCanvas'),
  { ssr: false, loading: () => <WorldLoadingScreen /> }
);

export default function KingdomWorldPage() {
  return (
    <WorldStateProvider>
      <PixiWorldCanvas />
    </WorldStateProvider>
  );
}
```

---

### KingdomWorldLayout
**Status**: 📋 Planned  
**Risk**: 🟢 Safe  
**Phase**: 4.1

```typescript
// frontend/src/app/kingdom-world/layout.tsx
interface KingdomWorldLayoutProps {
  children: React.ReactNode;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | World-specific layout wrapper |
| Behavior | Provides full-screen canvas layout, hides global nav |
| Location | `frontend/src/app/kingdom-world/layout.tsx` |
| Dependencies | None |

---

## Canvas Components

### PixiWorldCanvas
**Status**: 📋 Planned  
**Risk**: 🟢 Safe  
**Phase**: 4.1

```typescript
interface PixiWorldCanvasProps {
  className?: string;
  width?: number;
  height?: number;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Main wrapper that renders the PixiJS Application |
| Behavior | Creates Stage, loads assets, initializes viewport |
| Location | `frontend/src/components/world/canvas/PixiWorldCanvas.tsx` |
| Dependencies | `@pixi/react`, `WorldViewport`, asset loader |

**Implementation Notes:**
```tsx
import { Application, extend } from '@pixi/react';
import { Container, Sprite, Graphics } from 'pixi.js';

extend({ Container, Sprite, Graphics });

export function PixiWorldCanvas({ className }: PixiWorldCanvasProps) {
  return (
    <Application
      width={window.innerWidth}
      height={window.innerHeight}
      backgroundColor={0x1a1a2e}
      className={className}
    >
      <WorldViewport />
    </Application>
  );
}
```

---

### WorldStage
**Status**: 📋 Planned  
**Risk**: 🟢 Safe  
**Phase**: 4.1

```typescript
interface WorldStageProps {
  children: React.ReactNode;
  onReady?: () => void;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Wrapper for organizing render layers |
| Behavior | Container for all world layers in correct z-order |
| Location | `frontend/src/components/world/canvas/WorldStage.tsx` |
| Dependencies | `pixi.js` Container |

---

## Viewport Components

### WorldViewport
**Status**: 📋 Planned  
**Risk**: 🟢 Safe  
**Phase**: 4.1

```typescript
interface WorldViewportProps {
  worldWidth?: number;   // Default: 3200
  worldHeight?: number;  // Default: 1800
  minZoom?: number;      // Default: 0.5
  maxZoom?: number;      // Default: 2.0
  children?: React.ReactNode;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Pan/zoom/scroll viewport for the world |
| Behavior | Wraps pixi-viewport, handles camera bounds |
| Location | `frontend/src/components/world/viewport/WorldViewport.tsx` |
| Dependencies | `pixi-viewport` |

**Implementation Notes:**
```tsx
import { Viewport } from 'pixi-viewport';
import { useApp } from '@pixi/react';
import { useEffect, useRef } from 'react';

export function WorldViewport({ worldWidth = 3200, worldHeight = 1800, children }: WorldViewportProps) {
  const app = useApp();
  const viewportRef = useRef<Viewport | null>(null);

  useEffect(() => {
    const viewport = new Viewport({
      worldWidth,
      worldHeight,
      screenWidth: app.screen.width,
      screenHeight: app.screen.height,
      events: app.renderer.events,
    });

    viewport.drag().pinch().wheel().decelerate();
    viewport.clampZoom({ minScale: 0.5, maxScale: 2 });
    viewport.clamp({ direction: 'all' });

    app.stage.addChild(viewport);
    viewportRef.current = viewport;

    return () => {
      app.stage.removeChild(viewport);
      viewport.destroy();
    };
  }, [app, worldWidth, worldHeight]);

  return null; // Children managed imperatively
}
```

---

### CameraController
**Status**: 📋 Planned  
**Risk**: 🟢 Safe  
**Phase**: 4.2

```typescript
interface CameraControllerProps {
  target?: { x: number; y: number };
  followAgent?: string;
  animationDuration?: number;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Programmatic camera movements |
| Behavior | Smooth camera transitions, follow agent |
| Location | `frontend/src/components/world/viewport/CameraController.tsx` |
| Dependencies | `WorldViewport`, `gsap` (optional) |

---

## Layer Components

### SkyLayer
**Status**: 📋 Planned  
**Risk**: 🟢 Safe  
**Phase**: 4.1

```typescript
interface SkyLayerProps {
  gradient?: boolean;
  color?: number;
  timeOfDay?: 'day' | 'dusk' | 'night';
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Sky background rendering |
| Behavior | Gradient or solid color, optional time-of-day |
| Location | `frontend/src/components/world/layers/SkyLayer.tsx` |
| Dependencies | `pixi.js` Graphics |

---

### BackgroundLayer
**Status**: 📋 Planned  
**Risk**: 🟢 Safe  
**Phase**: 4.2

```typescript
interface BackgroundLayerProps {
  texture?: string;
  parallaxFactor?: number;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Distant parallax background |
| Behavior | TilingSprite with parallax scroll |
| Location | `frontend/src/components/world/layers/BackgroundLayer.tsx` |
| Dependencies | `pixi.js` TilingSprite |

---

### TilemapLayer
**Status**: 📋 Planned  
**Risk**: 🟢 Safe  
**Phase**: 4.2

```typescript
interface TilemapLayerProps {
  mapData?: TilemapData;       // Tiled JSON or programmatic
  tilesetTexture?: string;     // Texture atlas
  tileSize?: number;           // Default: 32
}

interface TilemapData {
  width: number;
  height: number;
  layers: TileLayer[];
}

interface TileLayer {
  name: string;
  data: number[];  // Tile indices
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Efficient tile-based terrain rendering |
| Behavior | Uses pixi-tilemap CompositeTilemap |
| Location | `frontend/src/components/world/layers/TilemapLayer.tsx` |
| Dependencies | `pixi-tilemap` |

**Implementation Notes:**
```tsx
import { CompositeTilemap } from '@pixi/tilemap';

// Phase 1: Placeholder with Graphics
export function TilemapLayer({ tileSize = 32 }: TilemapLayerProps) {
  // Generate placeholder grid
  const graphics = new Graphics();
  
  for (let x = 0; x < 100; x++) {
    for (let y = 0; y < 50; y++) {
      const color = getZoneColor(x, y);
      graphics.rect(x * tileSize, y * tileSize, tileSize, tileSize);
      graphics.fill(color);
    }
  }
  
  return graphics;
}
```

---

### BuildingLayer
**Status**: 📋 Planned  
**Risk**: 🟢 Safe  
**Phase**: 4.2

```typescript
interface BuildingLayerProps {
  zones: WorldZone[];
}

interface WorldZone {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  buildingType: 'castle' | 'forge' | 'library' | 'war-room' | 'watchtower' | 'marketplace';
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Zone building structures |
| Behavior | Renders building sprites/graphics for each zone |
| Location | `frontend/src/components/world/layers/BuildingLayer.tsx` |
| Dependencies | `BuildingSprite` |

---

### EntityLayer
**Status**: 📋 Planned  
**Risk**: 🟢 Safe  
**Phase**: 4.3

```typescript
interface EntityLayerProps {
  agents: WorldAgent[];
  onAgentClick?: (agentId: string) => void;
  onAgentHover?: (agentId: string | null) => void;
  selectedAgentId?: string;
}

interface WorldAgent {
  id: string;
  name: string;
  zone: string;
  x: number;
  y: number;
  status: 'active' | 'idle' | 'busy' | 'offline';
  sprite?: string;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Agent entity rendering |
| Behavior | Renders agent sprites at positions |
| Location | `frontend/src/components/world/layers/EntityLayer.tsx` |
| Dependencies | `AgentSprite` |

---

### EffectLayer
**Status**: 💡 Proposed  
**Risk**: 🟢 Safe  
**Phase**: 4.4+

```typescript
interface EffectLayerProps {
  effects: WorldEffect[];
}

interface WorldEffect {
  type: 'glow' | 'particle' | 'route';
  position: { x: number; y: number };
  color?: number;
  intensity?: number;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Visual effects (glow, particles) |
| Behavior | Overlay effects on entities/routes |
| Location | `frontend/src/components/world/layers/EffectLayer.tsx` |
| Dependencies | `pixi.js` Filters, ParticleContainer |

---

## Entity Components

### AgentSprite
**Status**: 📋 Planned  
**Risk**: 🟢 Safe  
**Phase**: 4.3

```typescript
interface AgentSpriteProps {
  agent: WorldAgent;
  selected?: boolean;
  onClick?: () => void;
  onHover?: (hovering: boolean) => void;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Individual agent sprite rendering |
| Behavior | Sprite + status indicator + name label |
| Location | `frontend/src/components/world/entities/AgentSprite.tsx` |
| Dependencies | `pixi.js` Container, Sprite, Text |

**Implementation Notes:**
```tsx
// Phase 1: Placeholder with Graphics
export function AgentSprite({ agent, selected, onClick }: AgentSpriteProps) {
  const container = new Container();
  
  // Placeholder circle
  const graphic = new Graphics();
  graphic.circle(0, 0, 16);
  graphic.fill(STATUS_COLORS[agent.status]);
  
  // Selection ring
  if (selected) {
    graphic.circle(0, 0, 20);
    graphic.stroke({ color: 0xffd700, width: 2 });
  }
  
  // Name label
  const label = new Text(agent.name, { fontSize: 10, fill: 0xffffff });
  label.anchor.set(0.5, -1);
  
  container.addChild(graphic, label);
  container.position.set(agent.x, agent.y);
  container.eventMode = 'static';
  container.cursor = 'pointer';
  container.on('pointerdown', onClick);
  
  return container;
}
```

---

### BuildingSprite
**Status**: 📋 Planned  
**Risk**: 🟢 Safe  
**Phase**: 4.2

```typescript
interface BuildingSpriteProps {
  zone: WorldZone;
  selected?: boolean;
  onClick?: () => void;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Zone building rendering |
| Behavior | Building graphic with zone styling |
| Location | `frontend/src/components/world/entities/BuildingSprite.tsx` |
| Dependencies | `pixi.js` Container, Graphics |

---

## Interaction Components

### HitAreaManager
**Status**: 📋 Planned  
**Risk**: 🟡 Risky  
**Phase**: 4.3

```typescript
interface HitAreaManagerProps {
  onAgentClick: (agentId: string) => void;
  onZoneClick: (zoneId: string) => void;
  onEmptyClick: () => void;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Centralized click/hover detection |
| Behavior | Manages hit areas, dispatches events |
| Location | `frontend/src/components/world/interactions/HitAreaManager.tsx` |
| Dependencies | PixiJS EventSystem |

---

### SelectionIndicator
**Status**: 📋 Planned  
**Risk**: 🟢 Safe  
**Phase**: 4.3

```typescript
interface SelectionIndicatorProps {
  target: { x: number; y: number; width: number; height: number } | null;
  type: 'agent' | 'zone';
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Visual selection highlight |
| Behavior | Animated selection ring/box |
| Location | `frontend/src/components/world/interactions/SelectionIndicator.tsx` |
| Dependencies | `pixi.js` Graphics |

---

## UI Overlay Components

### WorldHUD
**Status**: 📋 Planned  
**Risk**: 🟢 Safe  
**Phase**: 4.3

```typescript
interface WorldHUDProps {
  agentCount: number;
  activeCount: number;
  selectedAgent?: WorldAgent;
  onClose?: () => void;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Heads-up display overlay |
| Behavior | Shows stats, minimap toggle, exit button |
| Location | `frontend/src/components/world/ui/WorldHUD.tsx` |
| Dependencies | React, Tailwind |

**Implementation Notes:**
This is a React component rendered above the canvas, not inside PixiJS.

```tsx
export function WorldHUD({ agentCount, activeCount }: WorldHUDProps) {
  return (
    <div className="absolute top-4 left-4 z-10 bg-kingdom-surface/90 rounded-lg p-4">
      <div className="text-kingdom-text">
        <span className="text-kingdom-gold">{activeCount}</span>
        <span className="text-kingdom-muted"> / {agentCount} agents active</span>
      </div>
    </div>
  );
}
```

---

### EntityPanel
**Status**: 📋 Planned  
**Risk**: 🟢 Safe  
**Phase**: 4.3

```typescript
interface EntityPanelProps {
  agent: WorldAgent | null;
  zone: WorldZone | null;
  onClose: () => void;
  onEngage?: (agentId: string) => void;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Selected entity details panel |
| Behavior | Shows agent/zone info, actions |
| Location | `frontend/src/components/world/ui/EntityPanel.tsx` |
| Dependencies | React, Tailwind, Floating UI (optional) |

---

### WorldMinimap
**Status**: 💡 Proposed  
**Risk**: 🟢 Safe  
**Phase**: 4.4+

```typescript
interface WorldMinimapProps {
  zones: WorldZone[];
  agents: WorldAgent[];
  viewportBounds: { x: number; y: number; width: number; height: number };
  onNavigate: (x: number, y: number) => void;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Overview minimap for navigation |
| Behavior | Clickable minimap showing full world |
| Location | `frontend/src/components/world/ui/WorldMinimap.tsx` |
| Dependencies | React, Canvas 2D or SVG |

---

### WorldLoadingScreen
**Status**: 📋 Planned  
**Risk**: 🟢 Safe  
**Phase**: 4.1

```typescript
interface WorldLoadingScreenProps {
  progress?: number;
  message?: string;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Loading state while assets load |
| Behavior | Progress indicator, theme-consistent |
| Location | `frontend/src/components/world/ui/WorldLoadingScreen.tsx` |
| Dependencies | React, Tailwind |

---

## Context/State Components

### WorldStateProvider
**Status**: 📋 Planned  
**Risk**: 🟢 Safe  
**Phase**: 4.1

```typescript
interface WorldState {
  zones: WorldZone[];
  agents: WorldAgent[];
  selectedAgentId: string | null;
  selectedZoneId: string | null;
  cameraPosition: { x: number; y: number; zoom: number };
  isLoading: boolean;
  error: string | null;
}

interface WorldStateContextValue {
  state: WorldState;
  selectAgent: (id: string | null) => void;
  selectZone: (id: string | null) => void;
  setCamera: (pos: { x: number; y: number; zoom?: number }) => void;
  refreshState: () => Promise<void>;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | World state management |
| Behavior | React Context for world data |
| Location | `frontend/src/context/WorldStateContext.tsx` |
| Dependencies | React Context, `world-adapter.ts` |

---

## Library Modules

### world-adapter.ts
**Status**: 📋 Planned  
**Risk**: 🟡 Risky  
**Phase**: 4.1

```typescript
// frontend/src/lib/world-adapter.ts

export interface WorldState {
  zones: WorldZone[];
  agents: WorldAgent[];
}

export async function fetchWorldState(): Promise<WorldState>;
export function getMockWorldState(): WorldState;
```

| Aspect | Description |
|--------|-------------|
| Purpose | API abstraction layer |
| Behavior | Fetches world data, returns mock initially |
| Location | `frontend/src/lib/world-adapter.ts` |
| Dependencies | Fetch API |

---

### world-assets.ts
**Status**: 📋 Planned  
**Risk**: 🟢 Safe  
**Phase**: 4.1

```typescript
// frontend/src/lib/world-assets.ts

export const ASSET_MANIFEST = {
  tilesets: Record<string, string>;
  entities: Record<string, string>;
  effects: Record<string, string>;
};

export async function loadWorldAssets(): Promise<void>;
export function getTexture(key: string): PIXI.Texture;
```

| Aspect | Description |
|--------|-------------|
| Purpose | Asset loading and management |
| Behavior | Loads textures via PIXI.Assets |
| Location | `frontend/src/lib/world-assets.ts` |
| Dependencies | `pixi.js` Assets |

---

### world-events.ts
**Status**: 📋 Planned  
**Risk**: 🟢 Safe  
**Phase**: 4.3

```typescript
// frontend/src/lib/world-events.ts

export type WorldEvent =
  | { type: 'AGENT_SELECTED'; agentId: string }
  | { type: 'ZONE_SELECTED'; zoneId: string }
  | { type: 'AGENT_HOVERED'; agentId: string | null }
  | { type: 'CAMERA_MOVED'; position: { x: number; y: number } }
  | { type: 'WORLD_READY' };

export function emitWorldEvent(event: WorldEvent): void;
export function onWorldEvent(handler: (event: WorldEvent) => void): () => void;
```

| Aspect | Description |
|--------|-------------|
| Purpose | World event bus |
| Behavior | Lightweight pub/sub for world events |
| Location | `frontend/src/lib/world-events.ts` |
| Dependencies | None |

---

### world-constants.ts
**Status**: 📋 Planned  
**Risk**: 🟢 Safe  
**Phase**: 4.1

```typescript
// frontend/src/lib/world-constants.ts

export const WORLD_WIDTH = 3200;
export const WORLD_HEIGHT = 1800;
export const TILE_SIZE = 32;

export const ZONE_POSITIONS: Record<string, { x: number; y: number }>;
export const ZONE_COLORS: Record<string, number>;
export const STATUS_COLORS: Record<string, number>;
```

| Aspect | Description |
|--------|-------------|
| Purpose | World configuration constants |
| Behavior | Centralized values for positions, colors |
| Location | `frontend/src/lib/world-constants.ts` |
| Dependencies | None |

---

### world-types.ts
**Status**: 📋 Planned  
**Risk**: 🟢 Safe  
**Phase**: 4.1

```typescript
// frontend/src/lib/world-types.ts

export interface WorldZone { ... }
export interface WorldAgent { ... }
export interface WorldState { ... }
export interface TilemapData { ... }
export interface WorldEffect { ... }
```

| Aspect | Description |
|--------|-------------|
| Purpose | TypeScript type definitions for world |
| Behavior | Type-only module |
| Location | `frontend/src/lib/world-types.ts` |
| Dependencies | None |

---

## Component Dependency Graph

```
KingdomWorldPage
└── WorldStateProvider
    └── PixiWorldCanvas
        └── WorldViewport
            ├── SkyLayer
            ├── BackgroundLayer
            ├── TilemapLayer
            ├── BuildingLayer
            │   └── BuildingSprite (per zone)
            ├── EntityLayer
            │   └── AgentSprite (per agent)
            ├── EffectLayer
            └── HitAreaManager
                └── SelectionIndicator

WorldHUD (React overlay)
EntityPanel (React overlay)
WorldMinimap (React overlay)
```

---

## Implementation Order

| Order | Component | Phase | Rationale |
|-------|-----------|-------|-----------|
| 1 | `world-types.ts` | 4.1 | Type foundations |
| 2 | `world-constants.ts` | 4.1 | Configuration values |
| 3 | `world-adapter.ts` | 4.1 | Mock data source |
| 4 | `WorldStateContext.tsx` | 4.1 | State management |
| 5 | `KingdomWorldPage` | 4.1 | Route entry |
| 6 | `WorldLoadingScreen` | 4.1 | Loading state |
| 7 | `PixiWorldCanvas` | 4.1 | Canvas wrapper |
| 8 | `WorldViewport` | 4.1 | Camera/pan/zoom |
| 9 | `SkyLayer` | 4.1 | Basic background |
| 10 | `TilemapLayer` (placeholder) | 4.2 | Grid rendering |
| 11 | `BuildingLayer` | 4.2 | Zone buildings |
| 12 | `BuildingSprite` | 4.2 | Individual buildings |
| 13 | `EntityLayer` | 4.3 | Agent container |
| 14 | `AgentSprite` | 4.3 | Individual agents |
| 15 | `HitAreaManager` | 4.3 | Click handling |
| 16 | `SelectionIndicator` | 4.3 | Selection visual |
| 17 | `WorldHUD` | 4.3 | HUD overlay |
| 18 | `EntityPanel` | 4.3 | Entity details |
| 19 | `world-events.ts` | 4.3 | Event system |
| 20 | API integration | 4.4 | Real data |

---

## Related Documents

| Document | Purpose |
|----------|---------|
| [AGENT-KINGDOM-WORLD-ARCHITECTURE.md](./AGENT-KINGDOM-WORLD-ARCHITECTURE.md) | Overall architecture |
| [AGENT-KINGDOM-WORLD-IMPLEMENTATION-CHECKLIST.md](./AGENT-KINGDOM-WORLD-IMPLEMENTATION-CHECKLIST.md) | Step-by-step implementation |
| [PIXI-WORLD-PREFLIGHT-REPORT.md](./PIXI-WORLD-PREFLIGHT-REPORT.md) | Pre-flight analysis |
