# Agent Kingdom World - Implementation Checklist

> **Document Version**: 1.0  
> **Status**: Ready for Implementation  
> **Last Updated**: 2026-03-07  
> **Related Documents**:
> - [AGENT-KINGDOM-WORLD-ARCHITECTURE.md](./AGENT-KINGDOM-WORLD-ARCHITECTURE.md)
> - [AGENT-KINGDOM-WORLD-COMPONENT-MAP.md](./AGENT-KINGDOM-WORLD-COMPONENT-MAP.md)
> - [PIXI-WORLD-PREFLIGHT-REPORT.md](./PIXI-WORLD-PREFLIGHT-REPORT.md)

---

## Overview

This checklist provides step-by-step implementation tasks for the PixiJS Agent Kingdom World layer. Each task includes validation steps to ensure no regressions occur.

**Implementation Philosophy**: 
- Small, incremental changes
- Validate after each step
- Rollback if validation fails
- Mock data before real API

---

## Pre-Implementation Checklist

### Environment Verification

- [ ] **Node.js version** ≥ 18.x
- [ ] **npm version** ≥ 9.x
- [ ] **Frontend builds** successfully (`cd frontend && npm run build`)
- [ ] **Frontend runs** successfully (`cd frontend && npm run dev`)
- [ ] **Backend starts** successfully (`cd src && python a2a/main.py`)
- [ ] **All existing routes work**:
  - [ ] `/` — Dashboard loads
  - [ ] `/kingdom-demo` — Demo page loads
  - [ ] `/little-council` — Council page loads
  - [ ] `localhost:8001/health` — Returns healthy
  - [ ] `localhost:8001/legacy` — Legacy chat loads

### Documentation Review

- [ ] Read [PIXI-WORLD-PREFLIGHT-REPORT.md](./PIXI-WORLD-PREFLIGHT-REPORT.md)
- [ ] Read [AGENT-KINGDOM-WORLD-ARCHITECTURE.md](./AGENT-KINGDOM-WORLD-ARCHITECTURE.md)
- [ ] Read [AGENT-KINGDOM-WORLD-COMPONENT-MAP.md](./AGENT-KINGDOM-WORLD-COMPONENT-MAP.md)
- [ ] Confirm no contradictions with actual repo state

---

## Phase 4.1: Foundation

**Goal**: Minimal PixiJS canvas rendering with viewport

### Task 4.1.1: Install Dependencies

**Risk**: 🟢 Safe

```bash
cd frontend
npm install pixi.js @pixi/react pixi-viewport @pixi/tilemap
```

**Validation**:
- [ ] `npm run build` completes without errors
- [ ] `npm run dev` starts without errors
- [ ] No TypeScript errors in existing files
- [ ] Existing routes still work (spot check `/` and `/kingdom-demo`)

**Rollback**:
```bash
npm uninstall pixi.js @pixi/react pixi-viewport @pixi/tilemap
```

---

### Task 4.1.2: Create Type Definitions

**Risk**: 🟢 Safe

Create `frontend/src/lib/world-types.ts`:

```typescript
/**
 * World Layer Type Definitions
 */

export interface WorldZone {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  buildingType: 'castle' | 'forge' | 'library' | 'war-room' | 'watchtower' | 'marketplace';
  color: number;
}

export interface WorldAgent {
  id: string;
  name: string;
  zone: string;
  x: number;
  y: number;
  status: 'active' | 'idle' | 'busy' | 'offline';
  sprite?: string;
}

export interface WorldState {
  zones: WorldZone[];
  agents: WorldAgent[];
}

export interface CameraState {
  x: number;
  y: number;
  zoom: number;
}
```

**Validation**:
- [ ] No TypeScript errors
- [ ] File created at correct path

---

### Task 4.1.3: Create Constants

**Risk**: 🟢 Safe

Create `frontend/src/lib/world-constants.ts`:

```typescript
/**
 * World Layer Constants
 */

export const WORLD_WIDTH = 3200;
export const WORLD_HEIGHT = 1800;
export const TILE_SIZE = 32;

export const ZONE_COLORS: Record<string, number> = {
  'castle': 0x7c3aed,      // Purple
  'forge': 0xf59e0b,       // Amber
  'library': 0x3b82f6,     // Blue
  'war-room': 0xef4444,    // Red
  'watchtower': 0x22c55e,  // Green
  'marketplace': 0xd4a853, // Gold
};

export const STATUS_COLORS: Record<string, number> = {
  'active': 0x22c55e,
  'idle': 0x6b7280,
  'busy': 0xf59e0b,
  'offline': 0x374151,
};

export const ZONE_POSITIONS: Record<string, { x: number; y: number }> = {
  'castle': { x: 1600, y: 400 },
  'forge': { x: 2400, y: 600 },
  'library': { x: 800, y: 600 },
  'war-room': { x: 2000, y: 800 },
  'watchtower': { x: 400, y: 400 },
  'marketplace': { x: 1200, y: 800 },
};
```

**Validation**:
- [ ] No TypeScript errors
- [ ] File created at correct path

---

### Task 4.1.4: Create Mock Data Adapter

**Risk**: 🟢 Safe

Create `frontend/src/lib/world-adapter.ts`:

```typescript
/**
 * World Data Adapter
 * 
 * Provides world state data. Currently uses mock data.
 * Future: Will fetch from API.
 */

import { WorldState, WorldZone, WorldAgent } from './world-types';
import { ZONE_COLORS, ZONE_POSITIONS } from './world-constants';

export const MOCK_ZONES: WorldZone[] = [
  {
    id: 'castle',
    name: 'The Castle',
    ...ZONE_POSITIONS['castle'],
    width: 320,
    height: 280,
    buildingType: 'castle',
    color: ZONE_COLORS['castle'],
  },
  {
    id: 'forge',
    name: 'The Forge',
    ...ZONE_POSITIONS['forge'],
    width: 280,
    height: 240,
    buildingType: 'forge',
    color: ZONE_COLORS['forge'],
  },
  {
    id: 'library',
    name: 'The Library',
    ...ZONE_POSITIONS['library'],
    width: 260,
    height: 220,
    buildingType: 'library',
    color: ZONE_COLORS['library'],
  },
  {
    id: 'war-room',
    name: 'War Room',
    ...ZONE_POSITIONS['war-room'],
    width: 300,
    height: 260,
    buildingType: 'war-room',
    color: ZONE_COLORS['war-room'],
  },
  {
    id: 'watchtower',
    name: 'Watchtower',
    ...ZONE_POSITIONS['watchtower'],
    width: 160,
    height: 300,
    buildingType: 'watchtower',
    color: ZONE_COLORS['watchtower'],
  },
  {
    id: 'marketplace',
    name: 'Marketplace',
    ...ZONE_POSITIONS['marketplace'],
    width: 340,
    height: 200,
    buildingType: 'marketplace',
    color: ZONE_COLORS['marketplace'],
  },
];

export const MOCK_AGENTS: WorldAgent[] = [
  { id: 'agent-strategist', name: 'Lord Strategist', zone: 'castle', x: 1650, y: 450, status: 'active' },
  { id: 'agent-warrior', name: 'Sir Executor', zone: 'war-room', x: 2050, y: 850, status: 'busy' },
  { id: 'agent-smith', name: 'Master Builder', zone: 'forge', x: 2450, y: 650, status: 'active' },
  { id: 'agent-scholar', name: 'Grand Scholar', zone: 'library', x: 850, y: 650, status: 'idle' },
  { id: 'agent-sentinel', name: 'The Watcher', zone: 'watchtower', x: 450, y: 450, status: 'active' },
  { id: 'agent-merchant', name: 'Trade Master', zone: 'marketplace', x: 1300, y: 850, status: 'idle' },
];

export const MOCK_WORLD_STATE: WorldState = {
  zones: MOCK_ZONES,
  agents: MOCK_AGENTS,
};

export async function fetchWorldState(): Promise<WorldState> {
  // Phase 1: Return mock data
  // Future: Fetch from /api/world/state
  return MOCK_WORLD_STATE;
}

export function getMockWorldState(): WorldState {
  return MOCK_WORLD_STATE;
}
```

**Validation**:
- [ ] No TypeScript errors
- [ ] File created at correct path

---

### Task 4.1.5: Create World State Context

**Risk**: 🟢 Safe

Create `frontend/src/context/WorldStateContext.tsx`:

```typescript
'use client';

import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { WorldState, WorldAgent, WorldZone, CameraState } from '@/lib/world-types';
import { fetchWorldState } from '@/lib/world-adapter';

interface WorldStateContextValue {
  state: WorldState;
  selectedAgentId: string | null;
  selectedZoneId: string | null;
  camera: CameraState;
  isLoading: boolean;
  error: string | null;
  selectAgent: (id: string | null) => void;
  selectZone: (id: string | null) => void;
  setCamera: (camera: Partial<CameraState>) => void;
  refreshState: () => Promise<void>;
  getAgent: (id: string) => WorldAgent | undefined;
  getZone: (id: string) => WorldZone | undefined;
}

const WorldStateContext = createContext<WorldStateContextValue | null>(null);

export function WorldStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WorldState>({ zones: [], agents: [] });
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const [camera, setCameraState] = useState<CameraState>({ x: 1600, y: 900, zoom: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshState = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchWorldState();
      setState(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load world state');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshState();
  }, [refreshState]);

  const selectAgent = useCallback((id: string | null) => {
    setSelectedAgentId(id);
    if (id) setSelectedZoneId(null);
  }, []);

  const selectZone = useCallback((id: string | null) => {
    setSelectedZoneId(id);
    if (id) setSelectedAgentId(null);
  }, []);

  const setCamera = useCallback((partial: Partial<CameraState>) => {
    setCameraState(prev => ({ ...prev, ...partial }));
  }, []);

  const getAgent = useCallback((id: string) => {
    return state.agents.find(a => a.id === id);
  }, [state.agents]);

  const getZone = useCallback((id: string) => {
    return state.zones.find(z => z.id === id);
  }, [state.zones]);

  return (
    <WorldStateContext.Provider
      value={{
        state,
        selectedAgentId,
        selectedZoneId,
        camera,
        isLoading,
        error,
        selectAgent,
        selectZone,
        setCamera,
        refreshState,
        getAgent,
        getZone,
      }}
    >
      {children}
    </WorldStateContext.Provider>
  );
}

export function useWorldState() {
  const context = useContext(WorldStateContext);
  if (!context) {
    throw new Error('useWorldState must be used within WorldStateProvider');
  }
  return context;
}
```

**Validation**:
- [ ] No TypeScript errors
- [ ] File created at correct path

---

### Task 4.1.6: Create Loading Screen

**Risk**: 🟢 Safe

Create `frontend/src/components/world/ui/WorldLoadingScreen.tsx`:

```typescript
'use client';

import React from 'react';
import { Crown } from 'lucide-react';

interface WorldLoadingScreenProps {
  progress?: number;
  message?: string;
}

export function WorldLoadingScreen({ progress, message = 'Loading kingdom...' }: WorldLoadingScreenProps) {
  return (
    <div className="fixed inset-0 bg-kingdom-bg flex items-center justify-center z-50">
      <div className="text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-kingdom-arcane/20 flex items-center justify-center animate-pulse">
          <Crown className="w-10 h-10 text-kingdom-arcane" />
        </div>
        <p className="text-kingdom-text text-lg font-display">{message}</p>
        {progress !== undefined && (
          <div className="mt-4 w-48 h-2 bg-kingdom-surface rounded-full overflow-hidden">
            <div 
              className="h-full bg-kingdom-gold transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
```

**Validation**:
- [ ] No TypeScript errors
- [ ] File created at correct path

---

### Task 4.1.7: Create World Components Index

**Risk**: 🟢 Safe

Create `frontend/src/components/world/index.ts`:

```typescript
// World Layer Component Exports

// UI
export { WorldLoadingScreen } from './ui/WorldLoadingScreen';

// Canvas (future)
// export { PixiWorldCanvas } from './canvas/PixiWorldCanvas';
```

**Validation**:
- [ ] No TypeScript errors
- [ ] File created at correct path

---

### Task 4.1.8: Create PixiWorldCanvas

**Risk**: 🟢 Safe

Create `frontend/src/components/world/canvas/PixiWorldCanvas.tsx`:

```typescript
'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Application, Assets, Container, Graphics } from 'pixi.js';
import { Viewport } from 'pixi-viewport';
import { useWorldState } from '@/context/WorldStateContext';
import { WORLD_WIDTH, WORLD_HEIGHT, ZONE_COLORS, STATUS_COLORS } from '@/lib/world-constants';
import { WorldLoadingScreen } from '../ui/WorldLoadingScreen';

export default function PixiWorldCanvas() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<Application | null>(null);
  const viewportRef = useRef<Viewport | null>(null);
  const [isReady, setIsReady] = useState(false);
  const { state, isLoading } = useWorldState();

  // Initialize PixiJS
  useEffect(() => {
    if (!canvasRef.current || appRef.current) return;

    const initPixi = async () => {
      const app = new Application();
      await app.init({
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: 0x0d0f1a,
        resolution: window.devicePixelRatio || 1,
        autoDensity: true,
        antialias: true,
      });

      canvasRef.current!.appendChild(app.canvas);
      appRef.current = app;

      // Create viewport
      const viewport = new Viewport({
        screenWidth: window.innerWidth,
        screenHeight: window.innerHeight,
        worldWidth: WORLD_WIDTH,
        worldHeight: WORLD_HEIGHT,
        events: app.renderer.events,
      });

      viewport
        .drag()
        .pinch()
        .wheel()
        .decelerate()
        .clampZoom({ minScale: 0.3, maxScale: 2 })
        .clamp({ direction: 'all' });

      // Center viewport initially
      viewport.moveCenter(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);

      app.stage.addChild(viewport);
      viewportRef.current = viewport;

      setIsReady(true);
    };

    initPixi();

    // Cleanup
    return () => {
      if (appRef.current) {
        appRef.current.destroy(true);
        appRef.current = null;
      }
    };
  }, []);

  // Render world content
  useEffect(() => {
    if (!isReady || !viewportRef.current || isLoading) return;

    const viewport = viewportRef.current;
    
    // Clear previous content
    viewport.removeChildren();

    // Draw sky gradient
    const sky = new Graphics();
    sky.rect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    sky.fill(0x1a1a2e);
    viewport.addChild(sky);

    // Draw ground
    const ground = new Graphics();
    ground.rect(0, WORLD_HEIGHT - 200, WORLD_WIDTH, 200);
    ground.fill(0x2d3748);
    viewport.addChild(ground);

    // Draw zones (placeholder buildings)
    const buildingContainer = new Container();
    state.zones.forEach(zone => {
      const building = new Graphics();
      building.rect(zone.x, zone.y, zone.width, zone.height);
      building.fill(zone.color);
      building.stroke({ color: 0xffffff, width: 2, alpha: 0.3 });
      buildingContainer.addChild(building);

      // Zone label (simplified)
      // In a real implementation, use PIXI.Text
    });
    viewport.addChild(buildingContainer);

    // Draw agents (placeholder circles)
    const agentContainer = new Container();
    state.agents.forEach(agent => {
      const agentGraphic = new Graphics();
      agentGraphic.circle(agent.x, agent.y, 20);
      agentGraphic.fill(STATUS_COLORS[agent.status] || 0x6b7280);
      agentGraphic.stroke({ color: 0xffffff, width: 2 });
      
      // Make interactive
      agentGraphic.eventMode = 'static';
      agentGraphic.cursor = 'pointer';
      
      agentContainer.addChild(agentGraphic);
    });
    viewport.addChild(agentContainer);

  }, [isReady, state, isLoading]);

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      if (appRef.current && viewportRef.current) {
        appRef.current.renderer.resize(window.innerWidth, window.innerHeight);
        viewportRef.current.resize(window.innerWidth, window.innerHeight);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (!isReady || isLoading) {
    return <WorldLoadingScreen message="Entering the kingdom..." />;
  }

  return (
    <div className="fixed inset-0">
      <div ref={canvasRef} className="w-full h-full" />
    </div>
  );
}
```

**Validation**:
- [ ] No TypeScript errors
- [ ] File created at correct path

---

### Task 4.1.9: Create Kingdom World Route

**Risk**: 🟢 Safe

Create `frontend/src/app/kingdom-world/page.tsx`:

```typescript
'use client';

import dynamic from 'next/dynamic';
import { WorldStateProvider } from '@/context/WorldStateContext';
import { WorldLoadingScreen } from '@/components/world/ui/WorldLoadingScreen';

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

**Validation**:
- [ ] No TypeScript errors
- [ ] File created at correct path
- [ ] Route accessible at `http://localhost:3000/kingdom-world`
- [ ] Canvas renders with colored rectangles for zones
- [ ] Pan/zoom works with mouse drag and scroll

---

### Task 4.1.10: Create Asset Folder Structure

**Risk**: 🟢 Safe

Create folders (empty with placeholder files):

```
frontend/public/world/
├── tilesets/
│   └── .gitkeep
├── entities/
│   └── .gitkeep
├── effects/
│   └── .gitkeep
└── maps/
    └── .gitkeep
```

**Validation**:
- [ ] Folders created at correct paths

---

### Phase 4.1 Validation Checkpoint

After completing all 4.1 tasks:

- [ ] `npm run build` completes without errors
- [ ] `npm run dev` starts without errors
- [ ] `/` route loads correctly (main dashboard)
- [ ] `/kingdom-demo` route loads correctly
- [ ] `/little-council` route loads correctly
- [ ] `/kingdom-world` route loads correctly
- [ ] World canvas shows colored zone rectangles
- [ ] World canvas shows agent circles
- [ ] Pan/zoom works with mouse
- [ ] Backend still starts (`python a2a/main.py`)
- [ ] Health check passes (`curl localhost:8001/health`)
- [ ] No console errors

---

## Phase 4.2: Tilemap & Buildings

**Goal**: Replace placeholder graphics with proper tilemap and building structures

### Task 4.2.1: Create Building Sprites

**Risk**: 🟢 Safe

Create `frontend/src/components/world/entities/BuildingSprite.ts`:

```typescript
import { Container, Graphics, Text, TextStyle } from 'pixi.js';
import { WorldZone } from '@/lib/world-types';

export function createBuildingSprite(zone: WorldZone): Container {
  const container = new Container();
  container.position.set(zone.x, zone.y);

  // Building base
  const building = new Graphics();
  
  // Different styles based on building type
  switch (zone.buildingType) {
    case 'castle':
      drawCastle(building, zone.width, zone.height, zone.color);
      break;
    case 'watchtower':
      drawTower(building, zone.width, zone.height, zone.color);
      break;
    default:
      drawGenericBuilding(building, zone.width, zone.height, zone.color);
  }

  container.addChild(building);

  // Zone name label
  const label = new Text({
    text: zone.name,
    style: new TextStyle({
      fontSize: 14,
      fill: 0xffffff,
      fontFamily: 'Arial',
      dropShadow: true,
      dropShadowAlpha: 0.5,
      dropShadowDistance: 2,
    }),
  });
  label.anchor.set(0.5, 0);
  label.position.set(zone.width / 2, -20);
  container.addChild(label);

  return container;
}

function drawCastle(g: Graphics, w: number, h: number, color: number) {
  // Main structure
  g.rect(0, h * 0.3, w, h * 0.7);
  g.fill(color);
  
  // Towers
  const towerWidth = w * 0.15;
  g.rect(0, 0, towerWidth, h);
  g.rect(w - towerWidth, 0, towerWidth, h);
  g.fill(color);
  
  // Battlements
  g.stroke({ color: 0xffffff, width: 2, alpha: 0.4 });
}

function drawTower(g: Graphics, w: number, h: number, color: number) {
  // Narrow tall structure
  g.rect(w * 0.2, h * 0.1, w * 0.6, h * 0.9);
  g.fill(color);
  
  // Top
  g.rect(w * 0.1, 0, w * 0.8, h * 0.15);
  g.fill(color);
  
  g.stroke({ color: 0xffffff, width: 2, alpha: 0.4 });
}

function drawGenericBuilding(g: Graphics, w: number, h: number, color: number) {
  // Simple rectangle
  g.rect(0, 0, w, h);
  g.fill(color);
  
  // Roof
  g.moveTo(0, 0);
  g.lineTo(w / 2, -h * 0.2);
  g.lineTo(w, 0);
  g.fill(color);
  
  g.stroke({ color: 0xffffff, width: 2, alpha: 0.4 });
}
```

**Validation**:
- [ ] No TypeScript errors

---

### Task 4.2.2: Implement Tilemap Layer (Placeholder Grid)

**Risk**: 🟢 Safe

Create `frontend/src/components/world/layers/TilemapLayer.ts`:

```typescript
import { Graphics } from 'pixi.js';
import { WORLD_WIDTH, WORLD_HEIGHT, TILE_SIZE } from '@/lib/world-constants';

export function createTilemapLayer(): Graphics {
  const graphics = new Graphics();
  
  const tilesX = Math.ceil(WORLD_WIDTH / TILE_SIZE);
  const tilesY = Math.ceil(WORLD_HEIGHT / TILE_SIZE);
  
  // Sky gradient (top third)
  for (let y = 0; y < tilesY / 3; y++) {
    for (let x = 0; x < tilesX; x++) {
      const shade = Math.floor(0x1a + (y / (tilesY / 3)) * 0x10);
      const color = (shade << 16) | (shade << 8) | (shade + 0x10);
      graphics.rect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      graphics.fill(color);
    }
  }
  
  // Middle area (background)
  for (let y = Math.floor(tilesY / 3); y < tilesY - 6; y++) {
    for (let x = 0; x < tilesX; x++) {
      graphics.rect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      graphics.fill(0x1e1e2e);
    }
  }
  
  // Ground (bottom)
  for (let y = tilesY - 6; y < tilesY; y++) {
    for (let x = 0; x < tilesX; x++) {
      const color = y === tilesY - 6 ? 0x4a5568 : 0x2d3748;
      graphics.rect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      graphics.fill(color);
    }
  }
  
  return graphics;
}
```

**Validation**:
- [ ] No TypeScript errors

---

### Task 4.2.3: Update PixiWorldCanvas to Use New Components

**Risk**: 🟡 Risky (modifying existing component)

Update `PixiWorldCanvas.tsx` to import and use the new building and tilemap components.

**Validation**:
- [ ] World renders with tilemap background
- [ ] Buildings render with proper shapes
- [ ] Existing functionality (pan/zoom) still works

---

### Phase 4.2 Validation Checkpoint

- [ ] `/kingdom-world` shows tilemap grid background
- [ ] `/kingdom-world` shows styled buildings for each zone
- [ ] Zone labels display correctly
- [ ] Pan/zoom still works
- [ ] All other routes unaffected

---

## Phase 4.3: Entities & Interactions

**Goal**: Interactive agent sprites with selection/hover

### Task 4.3.1: Create Agent Sprite Component

**Risk**: 🟢 Safe

Create `frontend/src/components/world/entities/AgentSprite.ts`:

```typescript
import { Container, Graphics, Text, TextStyle } from 'pixi.js';
import { WorldAgent } from '@/lib/world-types';
import { STATUS_COLORS } from '@/lib/world-constants';

interface AgentSpriteOptions {
  agent: WorldAgent;
  selected?: boolean;
  onClick?: () => void;
  onHover?: (hovering: boolean) => void;
}

export function createAgentSprite({ agent, selected, onClick, onHover }: AgentSpriteOptions): Container {
  const container = new Container();
  container.position.set(agent.x, agent.y);

  // Base circle
  const circle = new Graphics();
  circle.circle(0, 0, 20);
  circle.fill(STATUS_COLORS[agent.status] || 0x6b7280);
  circle.stroke({ color: 0xffffff, width: 2 });

  // Selection ring
  if (selected) {
    const selection = new Graphics();
    selection.circle(0, 0, 26);
    selection.stroke({ color: 0xffd700, width: 3 });
    container.addChild(selection);
  }

  container.addChild(circle);

  // Name label
  const label = new Text({
    text: agent.name,
    style: new TextStyle({
      fontSize: 11,
      fill: 0xffffff,
      fontFamily: 'Arial',
      align: 'center',
      dropShadow: true,
      dropShadowAlpha: 0.8,
      dropShadowDistance: 1,
    }),
  });
  label.anchor.set(0.5, 0);
  label.position.set(0, 25);
  container.addChild(label);

  // Status indicator
  const statusDot = new Graphics();
  statusDot.circle(15, -15, 6);
  statusDot.fill(STATUS_COLORS[agent.status]);
  statusDot.stroke({ color: 0xffffff, width: 1 });
  container.addChild(statusDot);

  // Interaction
  container.eventMode = 'static';
  container.cursor = 'pointer';
  
  container.on('pointerdown', () => onClick?.());
  container.on('pointerover', () => onHover?.(true));
  container.on('pointerout', () => onHover?.(false));

  return container;
}
```

**Validation**:
- [ ] No TypeScript errors

---

### Task 4.3.2: Create World HUD Component

**Risk**: 🟢 Safe

Create `frontend/src/components/world/ui/WorldHUD.tsx`:

```typescript
'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Users, Zap } from 'lucide-react';
import { useWorldState } from '@/context/WorldStateContext';

export function WorldHUD() {
  const { state, selectedAgentId, selectAgent } = useWorldState();
  
  const activeCount = state.agents.filter(a => a.status === 'active').length;
  const selectedAgent = selectedAgentId ? state.agents.find(a => a.id === selectedAgentId) : null;

  return (
    <>
      {/* Top Left - Back & Stats */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-4">
        <Link 
          href="/"
          className="flex items-center gap-2 px-3 py-2 bg-kingdom-surface/90 backdrop-blur rounded-lg text-kingdom-text hover:bg-kingdom-elevated transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Exit World</span>
        </Link>
        
        <div className="flex items-center gap-2 px-3 py-2 bg-kingdom-surface/90 backdrop-blur rounded-lg">
          <Users className="w-4 h-4 text-kingdom-gold" />
          <span className="text-sm text-kingdom-text">
            <span className="text-kingdom-active">{activeCount}</span>
            <span className="text-kingdom-muted"> / {state.agents.length}</span>
          </span>
        </div>
      </div>

      {/* Bottom Panel - Selected Entity */}
      {selectedAgent && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 px-6 py-4 bg-kingdom-surface/95 backdrop-blur rounded-xl border border-kingdom-gold/20">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-kingdom-arcane/30 flex items-center justify-center">
              <Zap className="w-6 h-6 text-kingdom-arcane" />
            </div>
            <div>
              <h3 className="text-lg font-display text-kingdom-text">{selectedAgent.name}</h3>
              <p className="text-sm text-kingdom-muted">
                {selectedAgent.zone} • {selectedAgent.status}
              </p>
            </div>
            <button
              onClick={() => selectAgent(null)}
              className="ml-4 px-3 py-1 text-sm bg-kingdom-elevated hover:bg-kingdom-surface rounded text-kingdom-muted"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
```

**Validation**:
- [ ] No TypeScript errors

---

### Task 4.3.3: Integrate HUD and Agent Interactions

**Risk**: 🟡 Risky

Update `PixiWorldCanvas.tsx` to:
1. Use `createAgentSprite` for agents
2. Handle click events to select agents
3. Include `WorldHUD` component

**Validation**:
- [ ] HUD displays in corner
- [ ] Clicking agent selects it
- [ ] Selected agent shows in bottom panel
- [ ] Exit World link works

---

### Phase 4.3 Validation Checkpoint

- [ ] Agents render with names and status indicators
- [ ] Clicking on agent selects it
- [ ] Selection ring appears on selected agent
- [ ] HUD shows agent count
- [ ] Selected agent panel appears
- [ ] Exit World link returns to dashboard
- [ ] All other routes unaffected

---

## Phase 4.4: API Integration

**Goal**: Connect to real agent data from existing API

### Task 4.4.1: Extend World Adapter for API

**Risk**: 🟡 Risky

Update `world-adapter.ts` to optionally fetch from `/api/agents`:

```typescript
export async function fetchWorldState(): Promise<WorldState> {
  try {
    // Try to fetch real data
    const response = await fetch('/api/agents');
    if (response.ok) {
      const data = await response.json();
      return transformApiAgentsToWorldState(data);
    }
  } catch (e) {
    console.warn('API unavailable, using mock data');
  }
  
  // Fallback to mock data
  return MOCK_WORLD_STATE;
}

function transformApiAgentsToWorldState(apiData: any): WorldState {
  // Transform API agent shape to WorldAgent shape
  // Assign positions based on zone
  // ...
}
```

**Validation**:
- [ ] World works with mock data when API unavailable
- [ ] World shows real agent data when API available
- [ ] No errors in console

---

### Phase 4.4 Validation Checkpoint

- [ ] World shows agents from API when backend running
- [ ] World falls back to mock data when backend unavailable
- [ ] Agent statuses reflect real system state
- [ ] Existing API contracts unchanged

---

## Final Validation Checklist

After completing all phases:

### Frontend Validation

- [ ] `npm run build` completes without errors
- [ ] `npm run dev` starts without errors
- [ ] `/` — Dashboard loads correctly
- [ ] `/kingdom-demo` — Demo page loads correctly
- [ ] `/little-council` — Council page loads correctly
- [ ] `/kingdom-world` — World canvas loads correctly
- [ ] No TypeScript errors
- [ ] No console errors on any route

### Backend Validation

- [ ] `python a2a/main.py` starts successfully
- [ ] `GET /health` returns `{"status": "healthy"}`
- [ ] `POST /api/chat/message` works correctly
- [ ] `GET /agent-card` returns agent card
- [ ] `/legacy` serves legacy chat interface

### World-Specific Validation

- [ ] Canvas renders with zones and agents
- [ ] Pan/zoom works smoothly
- [ ] Agent click selection works
- [ ] HUD displays correctly
- [ ] Exit World link works
- [ ] No WebGL errors

### Isolation Validation

- [ ] Deleting `/kingdom-world` folder causes no errors elsewhere
- [ ] PixiJS not loaded on non-world routes (check Network tab)
- [ ] No shared state pollution between routes

---

## Rollback Procedure

If issues arise at any point:

### Quick Rollback (Remove Feature)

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
npm run build && npm run dev
```

### Partial Rollback (Hide Feature)

1. Remove navigation link (if any) to `/kingdom-world`
2. Add redirect in `page.tsx` if needed
3. Feature remains but is inaccessible

---

## Success Criteria

Phase 4 is complete when:

1. ✅ `/kingdom-world` route renders PixiJS canvas
2. ✅ All zones display as styled buildings
3. ✅ All agents display with status indicators
4. ✅ Pan/zoom works smoothly
5. ✅ Agent selection works with visual feedback
6. ✅ HUD overlay displays correctly
7. ✅ All existing routes work unchanged
8. ✅ Backend unchanged and functional
9. ✅ No TypeScript/runtime errors
10. ✅ Easy rollback confirmed

---

## Next Steps After Phase 4

| Feature | Description | Priority |
|---------|-------------|----------|
| Real sprite assets | Replace Graphics with PNG sprites | High |
| Tiled map support | Load maps from Tiled JSON | Medium |
| Route visualization | Show agent communication paths | Medium |
| Ambient effects | Particles, glow effects | Low |
| Sound effects | Ambient audio | Low |
| Real-time updates | WebSocket agent state sync | Medium |
