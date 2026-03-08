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
│  │                                                               │ │
│  │  ┌─────────────────────────────────────────────────────────┐ │ │
│  │  │              TacticalCouncilScene                        │ │ │
│  │  │          (scene/council-scene/)                          │ │ │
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
│  │  │  │  - Transition effects                             │    │ │ │
│  │  │  └──────────────────────────────────────────────────┘    │ │ │
│  │  │                                                           │ │ │
│  │  │  ┌──────────────────────────────────────────────────┐    │ │ │
│  │  │  │  LAYER C: Content (z-10)                          │    │ │ │
│  │  │  │                                                    │    │ │ │
│  │  │  │  ┌──────────────────────────────────────────────┐ │    │ │ │
│  │  │  │  │  TOP HUD REGION                               │ │    │ │ │
│  │  │  │  │  - Header slot                                │ │    │ │ │
│  │  │  │  │  - Navigation                                 │ │    │ │ │
│  │  │  │  │  - TacticalObjectiveBar                       │ │    │ │ │
│  │  │  │  └──────────────────────────────────────────────┘ │    │ │ │
│  │  │  │                                                    │    │ │ │
│  │  │  │  ┌──────────────────────────────────────────────┐ │    │ │ │
│  │  │  │  │  SCENE REGION                                 │ │    │ │ │
│  │  │  │  │  ┌────────────────────────────────────────┐   │ │    │ │ │
│  │  │  │  │  │  TacticalCouncilChamber (z-10)         │   │ │    │ │ │
│  │  │  │  │  │  - PixiJS canvas                       │   │ │    │ │ │
│  │  │  │  │  │  - Chamber background                  │   │ │    │ │ │
│  │  │  │  │  │  - Floor tiles                         │   │ │    │ │ │
│  │  │  │  │  │  - Agent sprites                       │   │ │    │ │ │
│  │  │  │  │  │  - Agent labels (z-15) [HTML overlay]  │   │ │    │ │ │
│  │  │  │  │  └────────────────────────────────────────┘   │ │    │ │ │
│  │  │  │  └──────────────────────────────────────────────┘ │    │ │ │
│  │  │  │                                                    │    │ │ │
│  │  │  │  ┌──────────────────────────────────────────────┐ │    │ │ │
│  │  │  │  │  BOTTOM HUD REGION                            │ │    │ │ │
│  │  │  │  │  - Footer slot                                │ │    │ │ │
│  │  │  │  │  - ActiveFocusIndicator                       │ │    │ │ │
│  │  │  │  │  - TacticalAgentRoster                        │ │    │ │ │
│  │  │  │  │  - CommandSummaryPanel                        │ │    │ │ │
│  │  │  │  │  - TacticalMessagePanel                       │ │    │ │ │
│  │  │  │  │  - TacticalCommandConsole                     │ │    │ │ │
│  │  │  │  └──────────────────────────────────────────────┘ │    │ │ │
│  │  │  └──────────────────────────────────────────────────┘    │ │ │
│  │  │                                                           │ │ │
│  │  │  ┌──────────────────────────────────────────────────┐    │ │ │
│  │  │  │  LAYER D: Panels/Overlays (z-20)                  │    │ │ │
│  │  │  │  - Side panels (optional)                         │    │ │ │
│  │  │  │  - Centered overlay content                       │    │ │ │
│  │  │  └──────────────────────────────────────────────────┘    │ │ │
│  │  │                                                           │ │ │
│  │  │  ┌──────────────────────────────────────────────────┐    │ │ │
│  │  │  │  LAYER E: Floating UI (z-30)                      │    │ │ │
│  │  │  │  - SessionStatusBadge                             │    │ │ │
│  │  │  │  - Notifications                                  │    │ │ │
│  │  │  └──────────────────────────────────────────────────┘    │ │ │
│  │  └─────────────────────────────────────────────────────────┘ │ │
│  └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

## Z-Index Scale

| z-index | Layer | Owner Component |
|---------|-------|-----------------|
| z-0 | Background gradient | TacticalCouncilScene |
| z-5 | Atmosphere effects | CouncilAtmosphereLayer |
| z-10 | Scene canvas | TacticalCouncilChamber |
| z-15 | Entity labels | TacticalCouncilChamber |
| z-20 | Side panels | TacticalCouncilScene (slots) |
| z-30 | Floating badges | TacticalCouncilScene |
| z-40 | Modals | (reserved) |
| z-50 | Top-most UI | (reserved) |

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

1. **Top HUD and Bottom HUD do NOT overlap the scene**
   - Uses flex column layout with fixed-height HUD regions
   - Scene fills available space between HUD regions

2. **Scene maintains 4:3 aspect ratio**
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
