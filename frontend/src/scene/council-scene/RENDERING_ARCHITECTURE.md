# Little Council Rendering Architecture

This document describes the rendering ownership model for the Little Council tactical scene.

## Layer Hierarchy

The Little Council screen uses a hybrid rendering model combining PixiJS (canvas) with React (DOM overlays).

```
┌─────────────────────────────────────────────────────────────────┐
│                         Page Shell                               │
│                    (app/little-council/page.tsx)                 │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │              TacticalLittleCouncilScreen                     │ │
│  │          (components/council/)                               │ │
│  │          [Owns: state management, HUD content]               │ │
│  │                                                               │ │
│  │  ┌─────────────────────────────────────────────────────────┐ │ │
│  │  │              TacticalCouncilScene                        │ │ │
│  │  │          (scene/council-scene/)                          │ │ │
│  │  │          [Owns: layer composition, absolute positioning] │ │ │
│  │  │                                                           │ │ │
│  │  │  ┌──────────────────────────────────────────────────┐    │ │ │
│  │  │  │  LAYER A: Background (z-0)                        │    │ │ │
│  │  │  │  - Gradient backdrop                              │    │ │ │
│  │  │  │  - Corner decorations                             │    │ │ │
│  │  │  └──────────────────────────────────────────────────┘    │ │ │
│  │  │                                                           │ │ │
│  │  │  ┌──────────────────────────────────────────────────┐    │ │ │
│  │  │  │  LAYER B: Atmosphere (z-5)                        │    │ │ │
│  │  │  │  - CouncilAtmosphereLayer                         │    │ │ │
│  │  │  │  - Ambient particles                              │    │ │ │
│  │  │  │  - Environmental glow                             │    │ │ │
│  │  │  └──────────────────────────────────────────────────┘    │ │ │
│  │  │                                                           │ │ │
│  │  │  ┌──────────────────────────────────────────────────┐    │ │ │
│  │  │  │  LAYER C: Scene Content (z-10)                    │    │ │ │
│  │  │  │  [absolute inset-0, fills viewport]               │    │ │ │
│  │  │  │                                                    │    │ │ │
│  │  │  │  ┌────────────────────────────────────────────┐   │    │ │ │
│  │  │  │  │  TacticalCouncilChamber (PixiJS)           │   │    │ │ │
│  │  │  │  │  - Chamber background, floor tiles         │   │    │ │ │
│  │  │  │  │  - Agent sprites                           │   │    │ │ │
│  │  │  │  │  - Agent labels (z-15, HTML overlay)       │   │    │ │ │
│  │  │  │  └────────────────────────────────────────────┘   │    │ │ │
│  │  │  └──────────────────────────────────────────────────┘    │ │ │
│  │  │                                                           │ │ │
│  │  │  ┌──────────────────────────────────────────────────┐    │ │ │
│  │  │  │  LAYER D: Side Panels (z-20)                      │    │ │ │
│  │  │  │  - Optional left/right panels                     │    │ │ │
│  │  │  │  - Centered overlay content                       │    │ │ │
│  │  │  └──────────────────────────────────────────────────┘    │ │ │
│  │  │                                                           │ │ │
│  │  │  ┌──────────────────────────────────────────────────┐    │ │ │
│  │  │  │  LAYER E: HUD Overlays (z-40)                     │    │ │ │
│  │  │  │  [absolute top-0 / bottom-0, backdrop-blur]       │    │ │ │
│  │  │  │                                                    │    │ │ │
│  │  │  │  TOP: Navigation, TacticalObjectiveBar            │    │ │ │
│  │  │  │  BOTTOM: AgentRoster, CommandConsole, Messages    │    │ │ │
│  │  │  └──────────────────────────────────────────────────┘    │ │ │
│  │  │                                                           │ │ │
│  │  │  ┌──────────────────────────────────────────────────┐    │ │ │
│  │  │  │  LAYER F: Floating UI (z-50)                      │    │ │ │
│  │  │  │  - SessionStatusBadge (top-right)                 │    │ │ │
│  │  │  │  - Notifications                                  │    │ │ │
│  │  │  └──────────────────────────────────────────────────┘    │ │ │
│  │  └─────────────────────────────────────────────────────────┘ │ │
│  └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

## Z-Index Scale

| z-index | Layer | Owner Component | Description |
|---------|-------|-----------------|-------------|
| z-0 | Background | TacticalCouncilScene | Gradient, corner decorations |
| z-5 | Atmosphere | CouncilAtmosphereLayer | Particles, glow effects |
| z-10 | Scene canvas | TacticalCouncilChamber | PixiJS tactical chamber |
| z-15 | Entity labels | TacticalCouncilChamber | HTML labels anchored to agents |
| z-20 | Side panels | TacticalCouncilScene (slots) | Optional left/right panels |
| z-30 | (Reserved) | — | Available for future use |
| z-40 | HUD overlays | TacticalCouncilScene | Header, footer overlays |
| z-50 | Floating UI | TacticalCouncilScene | Status badge, notifications |

> **Note**: These z-index values are defined in `tailwind.config.ts`. Do not use values 
> outside this scale without updating both the config and this documentation.

## Ownership Rules

### PixiJS Owns
- Chamber background (wall, torches, banners)
- Floor tiles with perspective
- Platform/dais with arcane effects
- Agent sprites and positioning
- Particle effects within scene

### React/HTML Owns
- All HUD components (top, bottom slots)
- Agent name labels (anchored to scene positions)
- Command console input
- Message history
- Recommendations display
- Session status badges
- Navigation chrome

## Layout Contract

> **CRITICAL**: The layout model uses absolute positioning with overlays, NOT flex column.
> This guarantees scene visibility regardless of HUD content size.

1. **Scene fills the entire viewport (h-screen)**
   - The PixiJS canvas container uses `absolute inset-0` within the scene region
   - CSS `object-fit: contain` scales the canvas while preserving 4:3 aspect ratio
   - Scene visibility is NEVER dependent on HUD content sizing

2. **HUD elements OVERLAY the scene (do not push/constrain it)**
   - Header: `absolute top-0 z-40` with `bg-kingdom-bg/90 backdrop-blur-sm`
   - Footer: `absolute bottom-0 z-40` with `bg-kingdom-bg/95 backdrop-blur-sm`
   - HUD has `max-height` constraint with `overflow-y-auto` for scrolling
   - This overlay model prevents layout drift from causing scene invisibility

3. **Scene maintains 4:3 aspect ratio**
   - Base dimensions: 640x480 (SNES aesthetic)
   - Scaled to fit available space without overflow
   - Centered horizontally, offset vertically to center arena floor

3. **Labels are anchored to scene coordinates**
   - `getAgentLabelPosition()` converts scene coords to viewport coords
   - Labels automatically reposition when layout changes

## Scene Sizing

Configuration in `layout/TacticalSceneLayout.tsx`:

```typescript
SCALING_CONFIG = {
  minScale: 0.6,       // Minimum scale factor
  maxScale: 2.8,       // Maximum scale factor
  scenePadding: 8,     // Padding from edges (px)
  fillPercentage: 0.95,// Fill 95% of available height
  widthFillPercentage: 0.75, // Target 75% of width
}
```

## State Flow

```
useCouncil() / useCouncilChat()
        ↓
TacticalLittleCouncilScreen (state management)
        ↓
TacticalCouncilScene (layout & composition)
        ↓
┌───────────────────┬──────────────────┐
│ TacticalChamber   │ HUD Components   │
│ (PixiJS)          │ (React)          │
│                   │                  │
│ - agents[]        │ - agentRosterData│
│ - chamberState    │ - focusedAgent   │
│ - activeSpeakerId │ - sessionPhase   │
└───────────────────┴──────────────────┘
```

## Files Modified in Architecture Cleanup

- `tailwind.config.ts` - Added z-index scale
- `app/little-council/page.tsx` - Added architecture overview
- `components/council/TacticalLittleCouncilScreen.tsx` - Added ownership model docs
- `scene/council-scene/TacticalCouncilScene.tsx` - Added layer ownership comments
- `scene/council-scene/TacticalCouncilChamber.tsx` - Removed duplicate indicators, improved docs
- `scene/council-scene/layout/TacticalSceneLayout.tsx` - Fixed sizing, improved docs
- `scene/council-scene/CouncilSceneShell.tsx` - Marked as deprecated

---

## Regression Checklist

Use this checklist after making changes to the Little Council route to verify nothing is broken:

### Visual Verification
- [ ] **Scene visible**: Tactical chamber renders with checkered floor and platform
- [ ] **Agents visible**: All three agents (Orchestron, Strategus, Fabricius) appear on platform
- [ ] **Agent labels visible**: Name/role labels appear below each agent
- [ ] **Atmosphere effects**: Particles visible (if not reduced motion)

### HUD Verification
- [ ] **Header visible**: Navigation link and objective bar at top
- [ ] **Footer visible**: Agent roster and command console at bottom
- [ ] **Console usable**: Can type in command console and submit messages
- [ ] **Roster visible**: Agent status indicators showing

### Layer Verification
- [ ] **HUD above scene**: Header/footer render above the tactical chamber
- [ ] **Status badge visible**: "Ready" badge in top-right corner
- [ ] **No clipping**: Scene content not cut off or pushed off-screen

### Code Quality
- [ ] **No invalid z-index**: All z-index values are in tailwind.config.ts scale (0, 5, 10, 15, 20, 30, 40, 50)
- [ ] **No layout drift**: Wrapper divs don't add competing positioning
- [ ] **Build passes**: `npm run build` completes without errors
- [ ] **No PixiJS errors**: Console shows no WebGL or PixiJS errors

### Quick Validation Command
```bash
cd frontend && npm run build && npm run dev
# Then visit http://localhost:3000/little-council
# Verify scene loads with all elements visible
```
