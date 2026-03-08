# Frontend Modernization Plan

> **Document Version**: 1.0  
> **Status**: Active Migration  
> **Last Updated**: 2026-03-07  
> **Architecture Pattern**: Parallel Frontend Shell (Strangler-Fig Migration)

---

## Executive Summary

This document defines the phased modernization strategy for transitioning from the legacy static HTML/JS/CSS frontend to a premium "Agent Kingdom / Council Room" experience using Next.js, Tailwind CSS, Motion, Floating UI, and SVG-based visualizations.

**Critical Constraint**: All changes must be **incremental and reversible**. The existing system must remain functional throughout migration.

---

## 1. Current Frontend State

### 1.1 Legacy Frontend (Preserved)
| Aspect | Details |
|--------|---------|
| Location | `src/a2a/static/` and `src/a2a/templates/legacy/` |
| Technology | Vanilla JS, CSS, Jinja2 templates |
| Entry Point | `/legacy` route in FastAPI |
| Status | **Frozen** – Do not modify unless fixing critical bugs |

**Frozen DOM IDs** (must remain stable if touched):
- `message-input`
- `send-button`
- `messages`
- `typing-indicator`
- `welcome-message`
- `status-indicator`
- `status-text`
- `char-count`
- `new-conversation-btn`

### 1.2 Modern Frontend (Active Development)
| Aspect | Details |
|--------|---------|
| Location | `frontend/` |
| Technology | Next.js 14, React 18, Tailwind CSS, TypeScript |
| Entry Point | `http://localhost:3000` (proxied from FastAPI root `/`) |
| Status | **Phase 1 Active** |

### 1.3 Backend Integration Points
| Endpoint | Purpose | Contract Status |
|----------|---------|----------------|
| `/api/chat/message` | Chat message handling | **Frozen** |
| `/health` | Health check | **Frozen** |
| `/a2a/*` | Agent-to-Agent protocol | **Frozen** |
| `/agent-card/` | A2A agent card | **Frozen** |

---

## 2. Target Frontend Vision

### 2.1 Two Primary Modes

#### Mode 1: Kingdom Map Mode
A strategic territory/world-map interface for viewing the entire agent ecosystem.

**Visual Characteristics:**
- SVG-based world map with distinct zones (Castle, Forge, War Room, etc.)
- Agent markers at their respective stations
- Glowing route paths showing agent communication flows
- Hover cards (Floating UI) for agent details
- Subtle Motion animations for presence indicators
- Living operations map aesthetic (not game-like)

**Components Required:**
- `KingdomShell` – Main layout wrapper
- `WorldMap` – SVG map container with pan/zoom
- `RegionNode` – Zone territory polygon/path
- `AgentTower` – Agent station marker
- `RouteGlow` – Communication path visualization
- `HoverCard` – Agent detail popover (Floating UI)
- `StatusRibbon` – Zone status banner
- `QuestPanel` – Active task sidebar

#### Mode 2: Council Chamber Mode
A focused collaboration environment for direct interaction with agent subsets.

**Visual Characteristics:**
- Panel-based layout with strong agent visual identity
- Speech bubble communication with council members
- Central human input bar at bottom
- Premium ambient effects (particles, glow)
- Supports "Little Council" (3 agents) and "Grand Council" (5+ agents) configurations

**Components Required:**
- `CouncilShell` – Chamber layout wrapper
- `CouncilChamber` – Member arrangement container
- `AgentSeat` – Positioned agent card with rank styling
- `SpeechBubble` – Agent insight/response bubble
- `CouncilFeed` – Conversation history panel
- `UserInputBar` – Human message input
- `AgentPresenceBadge` – Online/busy/idle indicator
- `TaskCard` – Current assignment display
- `RecommendationCard` – Agent suggestion panel

---

## 3. Phased Migration Strategy

### Phase 1: Foundation & Core Experience ✅ (In Progress)
**Duration**: Current Sprint  
**Status**: ~70% Complete

| Task | Status | Risk |
|------|--------|------|
| Next.js 14 app scaffold | ✅ Complete | Low |
| Tailwind CSS configuration | ✅ Complete | Low |
| TypeScript type definitions | ✅ Complete | Low |
| Kingdom map layout | ✅ Complete | Low |
| Zone section components | ✅ Complete | Low |
| Agent card components | ✅ Complete | Low |
| Council chamber layout | ✅ Complete | Low |
| Council member cards | ✅ Complete | Low |
| API adapter layer | ✅ Complete | Low |
| Motion integration | 🔲 Pending | Low |
| Floating UI integration | 🔲 Pending | Low |
| SVG world map design | 🔲 Pending | Medium |

**Dependencies Added (Phase 1):**
```json
{
  "framer-motion": "^11.x",
  "@floating-ui/react": "^0.26.x"
}
```

### Phase 2: Animation & Interaction Polish
**Duration**: Next Sprint  
**Status**: Planned

| Task | Risk |
|------|------|
| Motion entrance animations | Low |
| Route glow effects | Low |
| Hover state polish | Low |
| Floating UI popovers | Low |
| Rive placeholder integration | Medium |
| Agent idle animations (Rive) | Medium |
| Council room transitions | Medium |

**Dependencies Added (Phase 2):**
```json
{
  "@rive-app/react-canvas": "^4.x"
}
```

### Phase 3: Advanced Visualization (Conditional)
**Duration**: Future Sprint  
**Status**: Decision Gate Required

| Task | Trigger Condition |
|------|-------------------|
| Rive integration | Agent portrait animations needed |
| Zone seal animations | Visual polish requested |
| Particle effects | Complex ambient effects needed |
| Performance optimization | Frame rate < 30fps |

**Dependencies Added (Phase 3, if needed):**
```json
{
  "@rive-app/react-canvas": "^4.x"
}
```

---

### Phase 4: PixiJS World Layer 🆕
**Duration**: 2-3 Sprints  
**Status**: Planning Complete (see [PIXI-WORLD-PREFLIGHT-REPORT.md](./PIXI-WORLD-PREFLIGHT-REPORT.md))

A Terraria-style 2D pixel-art world layer for visualizing the Agent Kingdom as an interactive, explorable environment.

**Reference Documents:**
- [PIXI-WORLD-PREFLIGHT-REPORT.md](./PIXI-WORLD-PREFLIGHT-REPORT.md) — Pre-flight analysis
- [AGENT-KINGDOM-WORLD-ARCHITECTURE.md](./AGENT-KINGDOM-WORLD-ARCHITECTURE.md) — Technical architecture
- [AGENT-KINGDOM-WORLD-COMPONENT-MAP.md](./AGENT-KINGDOM-WORLD-COMPONENT-MAP.md) — Component inventory
- [AGENT-KINGDOM-WORLD-IMPLEMENTATION-CHECKLIST.md](./AGENT-KINGDOM-WORLD-IMPLEMENTATION-CHECKLIST.md) — Implementation steps

| Sub-Phase | Task | Risk |
|-----------|------|------|
| 4.1 | Install PixiJS dependencies | 🟢 Safe |
| 4.1 | Create `/kingdom-world` route | 🟢 Safe |
| 4.1 | Create PixiWorldCanvas component | 🟢 Safe |
| 4.2 | Implement pixi-viewport pan/zoom | 🟢 Safe |
| 4.2 | Create placeholder tile grid | 🟢 Safe |
| 4.3 | Create EntityLayer for agents | 🟢 Safe |
| 4.3 | Implement click/hover interactions | 🟡 Risky |
| 4.4 | Connect to agent API (read-only) | 🟡 Risky |
| 4.4 | Add Tiled map support | 🟢 Safe |

**Dependencies Added (Phase 4):**
```json
{
  "pixi.js": "^8.x",
  "@pixi/react": "^8.x",
  "pixi-viewport": "^5.x",
  "pixi-tilemap": "^4.x"
}
```

**Insertion Strategy:**
- Route: `/kingdom-world`
- Location: `frontend/src/app/kingdom-world/`
- Components: `frontend/src/components/world/`
- Assets: `frontend/public/world/`

**Architectural Principle:**
The PixiJS world layer is **completely isolated** from existing routes and components. It must not depend on backend endpoints for initial rendering and must use mock data initially with an adapter pattern for future API integration.

---

## 4. Migration Pattern: Parallel Frontend Shell

### Why This Pattern?
- **Zero risk to existing app** – Legacy frontend remains at `/legacy`
- **Gradual traffic shifting** – Backend redirect can be toggled
- **Independent development** – New frontend has own build/deploy cycle
- **Easy rollback** – Change redirect in `main.py` to restore legacy

### Architecture Diagram
```
┌──────────────────────────────────────────────────────────────────┐
│                           FastAPI Backend                        │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│   GET /  ──────────────> Redirect to FRONTEND_URL (:3000)       │
│   GET /legacy ─────────> Serve legacy templates/static          │
│   GET /api/* ──────────> API endpoints (shared)                 │
│   GET /a2a/* ──────────> A2A protocol endpoints                 │
│   GET /health ─────────> Health check                           │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
                    │                           │
                    ▼                           ▼
    ┌───────────────────────┐     ┌───────────────────────────┐
    │   Modern Frontend     │     │   Legacy Frontend         │
    │   (frontend/)         │     │   (src/a2a/static/)       │
    │                       │     │                           │
    │   Next.js 14          │     │   Vanilla JS              │
    │   Tailwind CSS        │     │   CSS                     │
    │   Motion              │     │   Jinja2 Templates        │
    │   Floating UI         │     │                           │
    │   Port 3000           │     │   Served by FastAPI       │
    └───────────────────────┘     └───────────────────────────┘
```

### Rollback Procedure
1. Edit `src/a2a/main.py`
2. Change `@app.get("/")` to serve legacy template instead of redirect
3. Restart server

---

## 5. Risk Analysis

### 5.1 Safe Changes (Green Zone)
| Change | Rationale |
|--------|-----------|
| Add components to `frontend/src/components/` | Isolated, no backend impact |
| Modify Tailwind config | Frontend-only |
| Add motion animations | UI-only, graceful degradation |
| Add Floating UI popovers | UI-only |
| Create new pages in `frontend/src/app/` | Isolated routes |

### 5.2 Risky Changes (Yellow Zone)
| Change | Mitigation |
|--------|------------|
| Modify API adapter layer | Write comprehensive tests first |
| Change type definitions | Ensure backward compatibility |
| Update package dependencies | Test build before commit |
| Modify SVG map rendering | Progressive enhancement approach |

### 5.3 High-Risk Changes (Red Zone)
| Change | Guidance |
|--------|----------|
| Modify `/api/chat/message` response | **DO NOT** without versioned API |
| Change session management | **DO NOT** without full system test |
| Modify legacy DOM IDs | **DO NOT** unless updating all references |
| Change A2A protocol endpoints | **DO NOT** without protocol versioning |
| Delete legacy frontend files | **DO NOT** until parallel frontend proven |

---

## 6. Compatibility Constraints

### 6.1 API Contract Preservation
The modern frontend must consume existing API contracts without modification:

```typescript
// /api/chat/message - Request
interface ChatMessageRequest {
  message: string;
  session_id?: string;
  conversation_history?: Message[];
}

// /api/chat/message - Response
interface ChatMessageResponse {
  response: string;
  session_id: string;
  context_files?: string[];
  tool_results?: ToolResult[];
}
```

**Adapter Pattern**: Use `frontend/src/lib/agent-adapter.ts` to transform data shapes without changing backend.

### 6.2 Environment Variables
The frontend must use these environment variables (see `frontend/.env.local`):

```env
NEXT_PUBLIC_API_URL=http://localhost:8001
NEXT_PUBLIC_WS_URL=ws://localhost:8001
```

---

## 7. Validation Checklist

### Pre-Deployment Validation
- [ ] Current legacy app runs at `/legacy`
- [ ] Backend `/health` returns `{"status": "healthy"}`
- [ ] Backend `/api/chat/message` responds correctly
- [ ] FastAPI startup completes without errors
- [ ] Static assets served correctly from `src/a2a/static/`

### New Frontend Validation  
- [ ] `npm run build` completes without errors
- [ ] `npm run dev` starts without errors
- [ ] Kingdom map loads agents from API
- [ ] Council chamber renders correctly
- [ ] API calls succeed from frontend
- [ ] No TypeScript compilation errors
- [ ] Tailwind styles render correctly

### Integration Validation
- [ ] Redirect from `/` to frontend works
- [ ] Both legacy and modern frontends accessible
- [ ] Session state shared (if applicable)
- [ ] WebSocket events received (if implemented)

---

## 8. Rollback Strategy

### Immediate Rollback (< 1 minute)
1. Edit `src/a2a/main.py`
2. Replace redirect with legacy template serve:
   ```python
   @app.get("/")
   async def read_root(request: Request):
       return templates.TemplateResponse("index.html", {"request": request})
   ```
3. Restart FastAPI server

### Full Rollback (if needed)
1. Stop frontend development server
2. Apply immediate rollback above
3. Remove `frontend/.next/` build artifacts
4. Do not delete `frontend/` source (preserves work)

---

## 9. File/Folder Structure

### Current Structure (Preserved)
```
TechWorkshop-L300-AI-Apps-and-agents/
├── src/
│   └── a2a/
│       ├── static/         # Legacy JS/CSS (FROZEN)
│       │   ├── js/
│       │   │   ├── chat.js
│       │   │   └── theme-switcher.js
│       │   └── css/
│       │       └── style.css
│       ├── templates/
│       │   └── legacy/     # Legacy HTML templates (FROZEN)
│       └── main.py         # FastAPI app entry
```

### Modern Frontend Structure (Active)
```
frontend/
├── package.json            # Dependencies
├── tailwind.config.ts      # Tailwind theme (kingdom colors)
├── next.config.js          # Next.js configuration
├── tsconfig.json           # TypeScript config
├── .env.local              # Environment variables
├── public/                 # Static assets
│   ├── avatars/           # Agent avatar images
│   ├── patterns/          # Background patterns
│   └── maps/              # SVG map assets (planned)
└── src/
    ├── app/               # Next.js App Router pages
    │   ├── layout.tsx     # Root layout
    │   ├── page.tsx       # Home page (Kingdom Map)
    │   └── little-council/ # Council Chamber route
    │       └── page.tsx
    ├── components/        # React components
    │   ├── zones/         # Kingdom Map components
    │   ├── council/       # Council Chamber components
    │   ├── agents/        # Agent display components
    │   ├── activity/      # Activity stream components
    │   ├── chat/          # Chat interface components
    │   ├── quests/        # Quest/task components
    │   └── dashboard/     # Dashboard widgets
    ├── hooks/             # Custom React hooks
    ├── lib/               # Utilities and services
    │   ├── api-client.ts  # REST API client
    │   ├── agent-adapter.ts # Data transformation
    │   ├── agent-service.ts # Agent loading/merging
    │   ├── agent-personas.ts # Agent character data
    │   └── utils.ts       # Helper functions
    └── types/             # TypeScript definitions
        ├── agent.ts       # Agent types
        ├── council.ts     # Council types
        ├── chat.ts        # Chat types
        └── quest.ts       # Quest/task types
```

---

## 10. Next Steps

### Immediate Actions
1. Install Motion and Floating UI dependencies
2. Create SVG world map base design
3. Implement Motion entrance animations
4. Add Floating UI hover cards to agent markers
5. Create route glow SVG effects

### Deferred Actions
1. Rive integration (Phase 2)
2. PixiJS evaluation (Phase 3, conditional)
3. WebSocket real-time updates (Phase 2)
4. Mobile responsive optimization (Phase 2)

---

## Appendix A: Technology Reference

| Technology | Version | Purpose | Phase |
|------------|---------|---------|-------|
| Next.js | 14.2.x | React framework | 1 |
| React | 18.2.x | UI library | 1 |
| Tailwind CSS | 3.4.x | Styling | 1 |
| TypeScript | 5.x | Type safety | 1 |
| Motion (Framer) | 11.x | Animations | 1 |
| Floating UI | 0.26.x | Tooltips/popovers | 1 |
| Rive | 4.x (planned) | Vector animations | 3 |
| PixiJS | 8.x | WebGL 2D rendering | 4 |
| @pixi/react | 8.x | React binding for PixiJS | 4 |
| pixi-viewport | 5.x | Pan/zoom/scroll | 4 |
| pixi-tilemap | 4.x | Efficient tilemap rendering | 4 |

---

## Appendix B: Decision Log

| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-03-07 | Parallel frontend shell pattern | Safest migration with zero legacy risk |
| 2026-03-07 | Next.js 14 App Router | Modern React patterns, server components |
| 2026-03-07 | Motion over CSS animations | More control, interruptible animations |
| 2026-03-07 | Floating UI over Radix | Lighter, positioning-focused |
| 2026-03-07 | Defer PixiJS | SVG/DOM sufficient for Phase 1-2 |
| 2026-03-07 | Phase 4: PixiJS World Layer | Terraria-style world visualization, isolated route |
| 2026-03-07 | Route `/kingdom-world` | Consistent with kingdom-* naming convention |
| 2026-03-07 | Mock data first for world layer | Avoids API coupling, faster iteration |
| 2026-03-07 | Dynamic import for PixiJS | Zero bundle impact on non-world routes |
