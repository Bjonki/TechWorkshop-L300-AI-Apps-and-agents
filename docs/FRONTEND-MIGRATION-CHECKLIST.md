# Frontend Migration Checklist

> **Document Version**: 1.0  
> **Last Updated**: 2026-03-07  
> **Migration Pattern**: Parallel Frontend Shell

---

## Pre-Migration Validation

### System Health Verification
- [ ] FastAPI backend starts without errors (`python a2a/main.py`)
- [ ] Health endpoint responds: `GET /health` returns `{"status": "healthy"}`
- [ ] Chat API responds: `POST /api/chat/message` returns valid response
- [ ] A2A endpoints accessible: `GET /a2a/agent-card/` returns agent card JSON
- [ ] Legacy frontend accessible at `/legacy`
- [ ] Static assets served from `/static/`

### Development Environment
- [ ] Node.js v18+ installed (`node --version`)
- [ ] npm v9+ installed (`npm --version`)
- [ ] Virtual environment activated (`.venv`)
- [ ] Python dependencies installed
- [ ] Environment variables configured (`src/.env`, `frontend/.env.local`)

---

## Phase 1: Foundation (Current Phase)

### Core Setup ✅
- [x] Next.js 14 project initialized
- [x] TypeScript configured
- [x] Tailwind CSS configured with kingdom theme
- [x] ESLint configured
- [x] Project compiles without errors (`npm run build`)
- [x] Development server runs (`npm run dev`)

### Type Definitions ✅
- [x] `Agent` type defined
- [x] `AgentStatus` type defined
- [x] `AgentZone` type defined
- [x] `CouncilMember` type defined
- [x] `CouncilConfig` type defined
- [x] `Quest` type defined
- [x] `AgentEvent` type defined
- [x] `ChatMessage` type defined

### API Integration ✅
- [x] API client created (`lib/api-client.ts`)
- [x] Agent adapter layer created (`lib/agent-adapter.ts`)
- [x] Agent service created (`lib/agent-service.ts`)
- [x] Agent personas defined (`lib/agent-personas.ts`)
- [x] Mock data available for development (`lib/mock-data.ts`)

### Core Components ✅
- [x] `KingdomMap` component implemented
- [x] `ZoneSection` component implemented
- [x] `AgentCard` component implemented
- [x] `AgentGrid` component implemented
- [x] `CouncilChamber` component implemented
- [x] `CouncilMemberCard` component implemented
- [x] `SpeechBubble` component implemented
- [x] `CouncilChatBar` component implemented
- [x] `ActivityStream` component implemented

### Routes ✅
- [x] Home page (`/`) - Kingdom Map view
- [x] Little Council page (`/little-council`) - Council Chamber view

### Backend Integration ✅
- [x] FastAPI redirects `/` to frontend URL
- [x] Legacy route preserved at `/legacy`
- [x] Environment variable `FRONTEND_URL` configured
- [x] CORS configured for frontend origin

---

## Phase 1b: Animation & Interaction (In Progress)

### Dependencies
- [ ] Install framer-motion: `npm install framer-motion`
- [ ] Install Floating UI: `npm install @floating-ui/react`
- [ ] Verify no peer dependency conflicts
- [ ] Test build after dependency installation

### Motion Integration
- [ ] Create `AnimatedEntrance` component
- [ ] Create `PulseGlow` component
- [ ] Add entrance animations to `KingdomMap`
- [ ] Add entrance animations to `CouncilChamber`
- [ ] Add hover animations to `AgentCard`
- [ ] Add responding animation to `CouncilMemberCard`
- [ ] Test animations don't cause layout shift
- [ ] Test animations are accessible (respects `prefers-reduced-motion`)

### Floating UI Integration
- [ ] Create `HoverCard` component
- [ ] Add hover cards to agent markers
- [ ] Configure placement strategies
- [ ] Test popover positioning
- [ ] Test keyboard accessibility
- [ ] Test mobile touch interactions

### SVG World Map
- [ ] Design SVG map layout
- [ ] Create zone territory paths
- [ ] Create `WorldMap` component
- [ ] Create `RegionNode` component
- [ ] Create `AgentTower` component
- [ ] Create `RouteGlow` component
- [ ] Implement pan/zoom functionality
- [ ] Test performance with many elements
- [ ] Test accessibility (focus management, labels)

---

## Phase 2: Polish & Advanced Features

### Rive Integration
- [ ] Install Rive: `npm install @rive-app/react-canvas`
- [ ] Create agent portrait animation files
- [ ] Create `RiveAgentPortrait` component
- [ ] Create zone seal animation files
- [ ] Create `RiveSeal` component
- [ ] Implement state machine transitions
- [ ] Test animation performance
- [ ] Create fallback for browsers without canvas support

### Advanced Components
- [ ] Implement `QuestPanel` component
- [ ] Implement `TaskCard` component
- [ ] Implement `RecommendationCard` component
- [ ] Implement `CouncilFeed` component
- [ ] Implement `AgentPresenceBadge` component
- [ ] Implement `StatusRibbon` component

### Real-time Features
- [ ] Configure WebSocket connection
- [ ] Implement agent event subscription
- [ ] Update `ActivityStream` with real-time events
- [ ] Add agent status real-time updates
- [ ] Test reconnection handling
- [ ] Test offline state handling

---

## Phase 3: Advanced Visualization (Conditional)

### PixiJS Decision Gate
Answer these questions. If ANY are "Yes", consider PixiJS:

| Question | Answer |
|----------|--------|
| Are there >100 concurrent animated elements? | Yes / No |
| Is frame rate dropping below 30fps? | Yes / No |
| Do you need particle effects (fog, sparks)? | Yes / No |
| Do you need physics-based movement? | Yes / No |
| Do you need simulation-like behavior? | Yes / No |
| Is SVG/DOM rendering hitting limits? | Yes / No |

**Decision**: [ ] PixiJS Required / [ ] PixiJS Not Required

### PixiJS Implementation (if required)
- [ ] Install PixiJS: `npm install pixi.js @pixi/react`
- [ ] Create PixiJS canvas container
- [ ] Migrate map rendering to PixiJS
- [ ] Implement sprite-based agents
- [ ] Implement particle effects
- [ ] Test performance improvement
- [ ] Ensure fallback for WebGL issues

---

## Validation Checklists

### After Each Component Change
- [ ] Component renders without errors
- [ ] No TypeScript compilation errors
- [ ] No console warnings
- [ ] Component snapshot matches (if using snapshots)
- [ ] Accessibility: keyboard navigable
- [ ] Accessibility: screen reader tested
- [ ] Mobile: renders correctly on small screens

### After Each Integration Change
- [ ] API calls succeed
- [ ] Data transforms correctly
- [ ] Error states handled
- [ ] Loading states displayed
- [ ] No breaking changes to existing components

### Before Merging to Main
- [ ] `npm run build` succeeds
- [ ] `npm run lint` passes
- [ ] All existing features still work
- [ ] No regression in legacy frontend
- [ ] Documentation updated

---

## Rollback Procedures

### Level 1: Component Rollback
**Use when**: A new component causes issues

1. Revert the component file
2. Update any imports
3. Test affected pages
4. Commit fix

### Level 2: Feature Rollback
**Use when**: A feature branch causes issues

1. `git revert <merge-commit>`
2. Test application
3. Commit revert

### Level 3: Frontend Rollback
**Use when**: Modern frontend unrecoverable

1. Edit `src/a2a/main.py`
2. Replace redirect with legacy serve:
   ```python
   @app.get("/")
   async def read_root(request: Request):
       return templates.TemplateResponse("index.html", {"request": request})
   ```
3. Restart FastAPI server
4. Verify legacy frontend loads at `/`
5. Debug modern frontend issues separately

### Level 4: Full Rollback
**Use when**: Need to abandon modern frontend

1. Apply Level 3 rollback
2. Delete `frontend/.next/` build artifacts
3. Optionally archive `frontend/` to separate branch
4. Do NOT delete `frontend/src/` (preserves work)

---

## UI/UX Design Guidance

### Visual Theme: Technical Kingdom
A sophisticated blend of fantasy strategy aesthetics with engineering precision.

#### Typography
| Element | Font | Size | Weight | Color |
|---------|------|------|--------|-------|
| Page Title | Display Serif | 2rem | 700 | `kingdom-gold` |
| Section Header | Body Sans | 1.25rem | 600 | `kingdom-text` |
| Body Text | Body Sans | 1rem | 400 | `kingdom-text` |
| Caption | Body Sans | 0.875rem | 400 | `kingdom-muted` |
| Code | Mono | 0.875rem | 400 | `kingdom-arcane-light` |

#### Color System
```
Backgrounds:
- Primary: #0d0f1a (kingdom-bg)
- Surface: #151829 (kingdom-surface)
- Elevated: #1c2038 (kingdom-elevated)

Accents:
- Gold: #d4a853 (primary accent)
- Arcane: #7c3aed (secondary accent)

Status:
- Active: #22c55e
- Idle: #6b7280
- Busy: #f59e0b
- Error: #ef4444
```

#### Spacing Scale
| Name | Value | Usage |
|------|-------|-------|
| xs | 0.25rem (4px) | Tight inline gaps |
| sm | 0.5rem (8px) | Icon padding |
| md | 1rem (16px) | Standard spacing |
| lg | 1.5rem (24px) | Section spacing |
| xl | 2rem (32px) | Large gaps |
| 2xl | 3rem (48px) | Page sections |

#### Hover States
- Subtle glow increase on interactive elements
- Color shift toward lighter variant
- Scale: max 1.02 (subtle, never jarring)
- Transition: 150-200ms ease-out

#### Depth & Shadow
- Cards: `shadow-kingdom-card`
- Glow effects: `shadow-glow-gold`, `shadow-glow-arcane`
- Elevated panels: additional border highlight

#### Iconography
- Primary: Lucide React icons
- Style: Outlined, 1.5px stroke
- Size: 16px (sm), 20px (md), 24px (lg)
- Zone icons: Emoji (🏰, ⚔️, 🔨, 📚, 🗼, 🏪)

#### Panel Composition
- Rounded corners: 0.5rem (8px) minimum
- Border: 1px `kingdom-gold/20`
- Background: `kingdom-surface/60` with backdrop blur
- Header: Subtle gradient, icon + title

#### Map Readability
- High contrast between zones
- Clear agent markers
- Legible labels at all zoom levels
- Route paths distinguishable from zones
- Status indicators visible without hover

---

## Motion Guidance

### ✅ DO Use Motion For
| Element | Animation | Duration |
|---------|-----------|----------|
| Panel entrances | Fade + slide up | 300ms |
| Card appearances | Scale + fade | 200ms |
| Route glows | Dash animation | 2-3s loop |
| Hover emphasis | Subtle glow pulse | 150ms |
| Status transitions | Color fade | 200ms |
| Presence indicators | Soft pulse | 2s loop |
| Modal overlays | Fade + scale | 200ms |
| Page transitions | Fade | 150ms |

### ❌ DO NOT Use Motion For
| Element | Reason |
|---------|--------|
| Chat message text | Readability |
| Form inputs | Focus interruption |
| Button labels | Accessibility |
| Navigation links | Performance |
| Scrolling content | Motion sickness |
| Dense data displays | Distraction |
| Error messages | Urgency visibility |

### Accessibility
- Respect `prefers-reduced-motion` media query
- Provide motion toggle in settings
- Keep animation durations < 500ms
- No flashing or strobing effects
- Pause animations when element not visible

---

## Floating UI Guidance

### Appropriate Uses
| Element | Trigger | Placement | Content |
|---------|---------|-----------|---------|
| Agent hover card | Mouse enter | Auto (prefer top) | Agent details, status, actions |
| Zone tooltip | Mouse enter | Auto (prefer bottom) | Zone name, agent count |
| Route info | Click | Following cursor | Route details |
| Action menu | Click | Bottom-start | Context actions |
| Insight expand | Click | Auto | Full insight text |

### Configuration
```typescript
const placement = {
  preferredPlacement: 'top',
  fallbackPlacements: ['bottom', 'left', 'right'],
  offset: 8,
  flip: true,
  shift: true,
  arrow: true,
};
```

### Best Practices
- Delay show: 200-300ms (prevents flicker)
- Delay hide: 100-150ms (allows tooltip interaction)
- Max width: 300px (prevents overwhelming)
- Z-index: Above cards, below modals
- Dismiss on scroll (for click-triggered)
- Don't obscure the trigger element

---

## Rive Future Guidance

### Planned Animation Types
| Asset | States | Trigger | File |
|-------|--------|---------|------|
| Agent Portrait | idle, thinking, speaking, happy, concerned | Agent status change | `agent-{id}.riv` |
| Zone Seal | static, hover, active | User interaction | `seal-{zone}.riv` |
| Council Entry | closed, opening, open | Page load | `council-doors.riv` |
| Route Flow | idle, active, urgent | Route status | `route-flow.riv` |
| Insignia Glow | idle, pulse, urgent | Notification | `insignia.riv` |

### Implementation Notes
- Create Rive files in Rive Editor
- Export as `.riv` files to `public/rive/`
- Use state machines for complex interactions
- Provide static fallback images
- Lazy load animation files
- Preload critical animations

### Performance Considerations
- Limit simultaneous animations to 5-10
- Use single shared Rive instance when possible
- Pause off-screen animations
- Consider simpler animations for mobile

---

## PixiJS Decision Gate

### Evaluation Criteria

**Proceed with PixiJS if ANY of these are true:**

| Criterion | Threshold | Current State |
|-----------|-----------|---------------|
| Animated elements | > 100 concurrent | ___ elements |
| Frame rate | < 30fps | ___ fps |
| Visual complexity | Particle systems needed | Yes / No |
| Interaction density | > 50 interactive items | ___ items |
| Rendering issues | SVG/DOM flickering | Yes / No |

### PixiJS Benefits
- WebGL hardware acceleration
- Efficient sprite batching
- Built-in particle system
- Consistent frame rate at scale

### PixiJS Costs
- Additional bundle size (~200KB)
- Different rendering paradigm
- Accessibility challenges
- Mobile GPU considerations

### Decision Date: _____________
### Decision: [ ] Use PixiJS / [ ] Skip PixiJS

---

## Final Deployment Checklist

### Pre-Deployment
- [ ] All Phase 1 items complete
- [ ] `npm run build` succeeds on clean install
- [ ] No TypeScript errors
- [ ] No ESLint errors
- [ ] Bundle size acceptable (< 500KB initial)
- [ ] Lighthouse performance score > 80

### Deployment
- [ ] Environment variables configured in production
- [ ] CDN/static hosting configured
- [ ] Backend CORS updated for production URLs
- [ ] Health checks passing
- [ ] Monitoring configured

### Post-Deployment
- [ ] Smoke test Kingdom Map view
- [ ] Smoke test Council Chamber view
- [ ] Verify API calls succeed
- [ ] Check animation performance
- [ ] Verify mobile experience
- [ ] Monitor error rates
- [ ] Collect user feedback

---

## Emergency Contacts

| Role | Contact | Notes |
|------|---------|-------|
| Frontend Lead | ___ | Modern frontend issues |
| Backend Lead | ___ | API/backend issues |
| DevOps | ___ | Deployment issues |

---

## Document History

| Date | Version | Changes |
|------|---------|---------|
| 2026-03-07 | 1.0 | Initial document |
