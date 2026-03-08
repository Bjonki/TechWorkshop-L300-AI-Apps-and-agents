# Rive Integration Plan

**Status**: ⏸️ Not Started (`@rive-app/react-canvas` not installed)  
**Risk Level**: 🟡 Medium  
**Version**: 1.0.0  
**Last Updated**: 2026-03-08

---

## Executive Summary

This document establishes the implementation roadmap for introducing Rive as a **premium UI animation layer** in the Agent Kingdom frontend. Rive complements the existing stack by providing state-driven vector animations for agent portraits, crests, seals, and chamber transitions—distinctly separate from the PixiJS world rendering layer.

### Key Decision

| Layer | Technology | Responsibility |
|-------|------------|----------------|
| **UI Animations** | Rive | Agent portraits, zone seals, chamber ambient effects |
| **World Rendering** | PixiJS | Terrain tiles, entity sprites, top-down Kingdom view |
| **Micro-interactions** | Framer Motion | Page transitions, hover states, entrance animations |

Rive is **additive** and **optional**—all components must gracefully fall back to static or CSS-based alternatives when `.riv` assets are unavailable.

---

## Table of Contents

1. [Goals & Non-Goals](#goals--non-goals)
2. [Architecture Overview](#architecture-overview)
3. [Dependency Addition](#dependency-addition)
4. [Folder Structure](#folder-structure)
5. [Component Specifications](#component-specifications)
6. [Asset Production Contract](#asset-production-contract)
7. [Integration Points](#integration-points)
8. [Graceful Degradation](#graceful-degradation)
9. [Performance Considerations](#performance-considerations)
10. [Migration Path](#migration-path)
11. [Testing Strategy](#testing-strategy)
12. [Risks & Mitigations](#risks--mitigations)
13. [Implementation Checklist](#implementation-checklist)

---

## Goals & Non-Goals

### Goals

- ✅ Introduce state-driven animated agent portraits in Council view
- ✅ Add animated zone seals/crests for premium visual polish
- ✅ Enable chamber ambient effects that respond to system state
- ✅ Keep all Rive integration optional with static fallbacks
- ✅ Maintain clear separation from PixiJS world layer

### Non-Goals

- ❌ Use Rive for terrain or world rendering (that's PixiJS territory)
- ❌ Replace Framer Motion for page/micro-interactions
- ❌ Require `.riv` assets for initial deployment (CSS fallbacks must work)
- ❌ Create complex multi-artboard files that complicate state management

---

## Architecture Overview

```
┌──────────────────────────────────────────────────────────────────┐
│                         FRONTEND STACK                            │
├──────────────────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────────────────────────┐  │
│  │                    UI ANIMATION LAYER                       │  │
│  │  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐  │  │
│  │  │ Rive Canvas │  │Framer Motion │  │  CSS Animations  │  │  │
│  │  │  (Portraits,│  │  (Page Trans,│  │  (Fallbacks,     │  │  │
│  │  │   Seals,    │  │   Hover,     │  │   Ambient Glow)  │  │  │
│  │  │   Ambient)  │  │   Entrance)  │  │                  │  │  │
│  │  └─────────────┘  └──────────────┘  └──────────────────┘  │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │                   WORLD RENDERING LAYER                     │  │
│  │  ┌────────────────────────────────────────────────────────┐  │
│  │  │                     PixiJS 8.x                          │  │
│  │  │  (Top-down Kingdom, Terrain tiles, Entity sprites,     │  │
│  │  │   Procedural graphics, Tilemap compositing)             │  │
│  │  └────────────────────────────────────────────────────────┘  │
│  └────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
```

### Technology Boundaries

| Concern | Technology | Rationale |
|---------|------------|-----------|
| Agent portraits (Council) | Rive | State machines for idle/thinking/speaking |
| Zone seals/crests | Rive | Hover-reactive shields and insignias |
| Chamber ambience | Rive | Mood-driven particle/glow overlays |
| Page transitions | Framer Motion | Layout animations already in use |
| Hover micro-states | Framer Motion | Simple transforms, no state machines |
| Kingdom terrain | PixiJS | Tile-based rendering, camera control |
| Agent sprites (Kingdom) | PixiJS | Sprite sheets, entity movement |
| Fallback states | CSS | Keyframe animations when Rive unavailable |

---

## Dependency Addition

### Package Installation

```bash
cd frontend
npm install @rive-app/react-canvas@^4.17.0
```

### package.json Update

```json
{
  "dependencies": {
    "@rive-app/react-canvas": "^4.17.0"
  }
}
```

### TypeScript Support

`@rive-app/react-canvas` ships with TypeScript definitions. No additional `@types/` package required.

### Verification

```bash
npm ls @rive-app/react-canvas
```

---

## Folder Structure

```
frontend/
├── public/
│   └── rive/                         # Compiled .riv files (WASM runtime loads these)
│       ├── portraits/
│       │   ├── architect.riv         # Architect Agent portrait
│       │   ├── planner.riv           # Planner Agent portrait
│       │   ├── builder.riv           # Builder Agent portrait
│       │   └── reviewer.riv          # Reviewer Agent portrait
│       ├── seals/
│       │   ├── code-domain.riv       # Code Domain zone seal
│       │   ├── qa-domain.riv         # QA Domain zone seal
│       │   └── infra-domain.riv      # Infrastructure Domain zone seal
│       └── ambient/
│           ├── council-glow.riv      # Council chamber ambient effects
│           └── arcane-particles.riv  # Floating particle overlay
│
├── assets-src/
│   └── rive/                         # Source .rev files (Rive Editor format)
│       ├── portraits/
│       │   └── *.rev
│       ├── seals/
│       │   └── *.rev
│       └── ambient/
│           └── *.rev
│
└── src/
    └── components/
        └── rive/                     # React wrappers for Rive animations
            ├── index.ts
            ├── RiveProvider.tsx       # Context for loading configuration
            ├── RiveAgentPortrait.tsx  # Animated agent portrait
            ├── RiveSeal.tsx           # Zone seal/crest animation
            ├── RiveAmbient.tsx        # Chamber ambient effects
            └── hooks/
                ├── useRive.ts         # Core Rive hook wrapper
                └── useRiveState.ts    # State machine input helper
```

### Naming Conventions

| Asset Type | Directory | Naming Pattern | Example |
|------------|-----------|----------------|---------|
| Agent Portrait | `public/rive/portraits/` | `{agent-id}.riv` | `architect.riv` |
| Zone Seal | `public/rive/seals/` | `{zone-id}-domain.riv` | `code-domain.riv` |
| Ambient Effect | `public/rive/ambient/` | `{effect-name}.riv` | `council-glow.riv` |

---

## Component Specifications

### RiveAgentPortrait

**Purpose**: Animated agent portrait with state machine responding to agent status.

```typescript
// frontend/src/components/rive/RiveAgentPortrait.tsx

interface RiveAgentPortraitProps {
  agentId: string;
  state?: 'idle' | 'thinking' | 'speaking' | 'active' | 'error';
  size?: number;
  fallbackIcon?: React.ReactNode;
  className?: string;
}
```

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `agentId` | `string` | (required) | Maps to `/rive/portraits/{agentId}.riv` |
| `state` | `string` | `'idle'` | Input to Rive state machine |
| `size` | `number` | `80` | Width/height in pixels |
| `fallbackIcon` | `ReactNode` | emoji | Displayed if `.riv` fails to load |
| `className` | `string` | `''` | Additional Tailwind classes |

**State Machine Inputs**:
- `isThinking` (boolean) → Triggers looping think animation
- `isSpeaking` (boolean) → Triggers speaking animation
- `isActive` (boolean) → Triggers active/engaged state
- `isError` (boolean) → Triggers error state

**Usage**:

```tsx
import { RiveAgentPortrait } from '@/components/rive';

<RiveAgentPortrait
  agentId="architect"
  state={agent.status === 'busy' ? 'thinking' : 'idle'}
  size={96}
  fallbackIcon={<span className="text-4xl">🏗️</span>}
/>
```

---

### RiveSeal

**Purpose**: Animated zone insignia/crest with hover reactivity.

```typescript
// frontend/src/components/rive/RiveSeal.tsx

interface RiveSealProps {
  zone: AgentZone;
  variant?: 'small' | 'medium' | 'large' | 'banner';
  interactive?: boolean;
  className?: string;
}
```

| Variant | Size | Use Case |
|---------|------|----------|
| `small` | 32px | Zone badges in lists |
| `medium` | 64px | Zone headers |
| `large` | 128px | Zone detail views |
| `banner` | 200px | Zone entry banners |

**State Machine Inputs**:
- `isHovered` (boolean) → Triggers hover animation
- `isActive` (boolean) → Triggers active/selected state

---

### RiveAmbient

**Purpose**: Chamber background effects driven by system state.

```typescript
// frontend/src/components/rive/RiveAmbient.tsx

interface RiveAmbientProps {
  effect: 'council-glow' | 'arcane-particles' | 'storm-warning';
  intensity?: number; // 0-1
  mood?: 'calm' | 'busy' | 'alert' | 'critical';
  className?: string;
}
```

**Integration with Chamber**:

```tsx
<CouncilChamber>
  <RiveAmbient 
    effect="council-glow" 
    mood={ambience.level} 
    intensity={ambience.particleIntensity}
  />
  {/* Council content */}
</CouncilChamber>
```

---

## Asset Production Contract

### Rive Editor Requirements

| Setting | Value | Rationale |
|---------|-------|-----------|
| **Artboard Size** | 256×256px (portraits), 512×512px (seals) | Consistent scaling |
| **State Machine Name** | `default` | Predictable hook integration |
| **Export Format** | `.riv` (runtime optimized) | Smaller file size |
| **Source Format** | `.rev` (kept in `assets-src/rive/`) | Editable source |

### State Machine Standards

Each `.riv` file should contain a state machine named `default` with these inputs:

**Portraits**:
```
Inputs:
  - isThinking (boolean)
  - isSpeaking (boolean)
  - isActive (boolean)
  - isError (boolean)

States:
  - idle (default entry)
  - thinking (loop)
  - speaking (loop)
  - active (loop)
  - error (once, return to idle)
```

**Seals**:
```
Inputs:
  - isHovered (boolean)
  - isActive (boolean)

States:
  - idle (default entry)
  - hover (triggered by isHovered)
  - active (triggered by isActive)
```

### Export Checklist

- [ ] Artboard named descriptively (e.g., `ArchitectPortrait`)
- [ ] State machine named `default`
- [ ] All inputs use boolean type (no numbers for now)
- [ ] Timeline optimized (no excessive keyframes)
- [ ] Export as `.riv` to `public/rive/`
- [ ] Keep `.rev` source in `assets-src/rive/`

---

## Integration Points

### 1. CouncilMemberCard Enhancement

Replace emoji icons with `RiveAgentPortrait`:

```tsx
// Before (current)
<span className="text-4xl">{member.icon}</span>

// After
<RiveAgentPortrait
  agentId={member.id}
  state={member.status === 'busy' ? 'thinking' : 'idle'}
  size={isCenter ? 96 : 72}
  fallbackIcon={<span className="text-4xl">{member.icon}</span>}
/>
```

**File**: `frontend/src/components/council/CouncilMemberCard.tsx`

### 2. CouncilChamber Ambient Layer

Add Rive ambient effects behind council content:

```tsx
// During chamber render
<div className="council-chamber-container">
  <RiveAmbient 
    effect="council-glow"
    mood={systemState.health.health > 80 ? 'calm' : 'alert'}
    className="absolute inset-0 pointer-events-none"
  />
  {/* Existing council content */}
</div>
```

**File**: `frontend/src/components/council/CouncilChamber.tsx`

### 3. Zone Headers

Add animated seals to zone section headers:

```tsx
<div className="zone-header">
  <RiveSeal zone="code-domain" variant="medium" interactive />
  <h2>{zoneName}</h2>
</div>
```

---

## Graceful Degradation

### Fallback Strategy

```
Load .riv?
    │
    ├── SUCCESS → Render Rive canvas
    │
    └── FAIL → Display fallbackIcon prop
              (or CSS-animated SVG)
```

### Implementation

```tsx
export function RiveAgentPortrait({ agentId, fallbackIcon, ...props }) {
  const { rive, RiveComponent, error } = useRive({
    src: `/rive/portraits/${agentId}.riv`,
    autoplay: true,
  });

  if (error || !RiveComponent) {
    // Graceful degradation to static/CSS fallback
    return (
      <div className="rive-fallback animate-pulse-glow">
        {fallbackIcon || <DefaultAgentIcon />}
      </div>
    );
  }

  return <RiveComponent {...props} />;
}
```

### CSS Fallback Classes

Ensure these CSS animations exist for fallback scenarios:

```css
/* Existing in current codebase */
.animate-pulse-glow {
  animation: pulse-glow 2s ease-in-out infinite;
}

.animate-float {
  animation: float 6s ease-in-out infinite;
}
```

---

## Performance Considerations

### Bundle Size

| Package | Size (gzip) | Notes |
|---------|-------------|-------|
| `@rive-app/react-canvas` | ~85KB | WASM runtime included |

### Lazy Loading

Rive components should be dynamically imported to avoid blocking initial load:

```tsx
import dynamic from 'next/dynamic';

const RiveAgentPortrait = dynamic(
  () => import('@/components/rive/RiveAgentPortrait'),
  { 
    loading: () => <FallbackPortrait />,
    ssr: false  // Rive requires browser APIs
  }
);
```

### Canvas Limits

| Metric | Recommendation |
|--------|----------------|
| Simultaneous Rive canvases | ≤ 6 on viewport |
| Individual `.riv` file size | ≤ 100KB |
| State machine complexity | ≤ 10 states per file |

### Memory Management

Call `rive.cleanup()` on unmount:

```tsx
useEffect(() => {
  return () => {
    if (rive) rive.cleanup();
  };
}, [rive]);
```

---

## Migration Path

### Phase 1: Infrastructure (Sprint N)

- [ ] Add `@rive-app/react-canvas` to dependencies
- [ ] Create folder structure (`public/rive/`, `src/components/rive/`)
- [ ] Implement base hooks (`useRive.ts`, `useRiveState.ts`)
- [ ] Create `RiveAgentPortrait` with fallback support
- [ ] Add placeholder `.riv` files (simple circle with state)

### Phase 2: Council Integration (Sprint N+1)

- [ ] Integrate `RiveAgentPortrait` into `CouncilMemberCard`
- [ ] Add `RiveSeal` for zone indicators
- [ ] Implement `RiveAmbient` for chamber effects
- [ ] Update e2e tests for graceful degradation

### Phase 3: Asset Production (Parallel)

- [ ] Commission/create agent portrait `.riv` files
- [ ] Design zone seal animations
- [ ] Create ambient effect overlays
- [ ] Performance test with real assets

### Phase 4: Polish & Optimization

- [ ] Profile canvas performance
- [ ] Implement lazy loading
- [ ] Add loading states
- [ ] Document asset handoff process

---

## Testing Strategy

### Unit Tests

```typescript
describe('RiveAgentPortrait', () => {
  it('renders fallback when .riv fails to load', () => {
    // Mock useRive to return error
    render(<RiveAgentPortrait agentId="invalid" fallbackIcon={<span>🤖</span>} />);
    expect(screen.getByText('🤖')).toBeInTheDocument();
  });

  it('passes state to Rive state machine', () => {
    // Verify state machine input updates
  });
});
```

### Visual Regression

Add Rive components to Storybook for visual testing:

```tsx
// stories/RiveAgentPortrait.stories.tsx
export const Idle = () => <RiveAgentPortrait agentId="architect" state="idle" />;
export const Thinking = () => <RiveAgentPortrait agentId="architect" state="thinking" />;
export const Fallback = () => <RiveAgentPortrait agentId="nonexistent" fallbackIcon={<span>🤖</span>} />;
```

### E2E Tests

```typescript
test('Council displays animated portraits', async ({ page }) => {
  await page.goto('/council');
  // Verify Rive canvases or fallbacks render
  await expect(page.locator('[data-testid="agent-portrait"]')).toHaveCount(3);
});
```

---

## Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Browser WASM issues | Low | High | Fallback to static icons, feature detection |
| Large `.riv` file sizes | Medium | Medium | Establish 100KB limit, optimize artboards |
| State machine complexity | Medium | Medium | Simple boolean inputs only, document standards |
| Canvas memory leaks | Medium | High | Explicit cleanup on unmount, limit canvas count |
| Asset production delays | High | Low | Use placeholder animations, ship fallbacks |

---

## Implementation Checklist

### Pre-Implementation

- [ ] Review this plan with frontend team
- [ ] Confirm Rive Editor licenses/access
- [ ] Establish asset handoff workflow

### Infrastructure

- [ ] `npm install @rive-app/react-canvas@^4.17.0`
- [ ] Create `frontend/public/rive/` directory structure
- [ ] Create `frontend/assets-src/rive/` for source files
- [ ] Create `frontend/src/components/rive/` folder

### Components

- [ ] Implement `useRive.ts` hook wrapper
- [ ] Implement `useRiveState.ts` state machine helper
- [ ] Create `RiveAgentPortrait.tsx` with fallback
- [ ] Create `RiveSeal.tsx` with hover states
- [ ] Create `RiveAmbient.tsx` for chamber effects
- [ ] Create `index.ts` exports

### Integration

- [ ] Update `CouncilMemberCard.tsx` to use `RiveAgentPortrait`
- [ ] Add `RiveAmbient` to `CouncilChamber.tsx`
- [ ] Add loading states and error boundaries

### Testing

- [ ] Add unit tests for fallback behavior
- [ ] Add Storybook stories for Rive components
- [ ] Update e2e tests for Council view
- [ ] Performance benchmark

### Documentation

- [ ] Update `FRONTEND-COMPONENT-MAP.md`
- [ ] Add asset production guide for designers
- [ ] Document state machine conventions

---

## Related Documents

- [FRONTEND-COMPONENT-MAP.md](./FRONTEND-COMPONENT-MAP.md) - Component specifications
- [FRONTEND-MODERNIZATION-PLAN.md](./FRONTEND-MODERNIZATION-PLAN.md) - Phase 2/3 roadmap
- [PIXEL-ASSET-PIPELINE-PLAN.md](./PIXEL-ASSET-PIPELINE-PLAN.md) - PixiJS world assets (separate concern)
- [AGENT-KINGDOM-UI-BLUEPRINT.md](./AGENT-KINGDOM-UI-BLUEPRINT.md) - Overall UI architecture

---

## Appendix: Rive Quick Reference

### Basic Usage

```tsx
import { useRive } from '@rive-app/react-canvas';

function MyAnimation() {
  const { RiveComponent } = useRive({
    src: '/rive/myfile.riv',
    autoplay: true,
  });

  return <RiveComponent />;
}
```

### State Machine Input

```tsx
import { useRive, useStateMachineInput } from '@rive-app/react-canvas';

function Portrait({ isThinking }) {
  const { rive, RiveComponent } = useRive({
    src: '/rive/portrait.riv',
    stateMachines: 'default',
    autoplay: true,
  });

  const thinkingInput = useStateMachineInput(rive, 'default', 'isThinking');

  useEffect(() => {
    if (thinkingInput) {
      thinkingInput.value = isThinking;
    }
  }, [isThinking, thinkingInput]);

  return <RiveComponent />;
}
```

---

*This document is version-controlled. Updates require team review.*
