# Future Technology Integration Notes

> **Document Version**: 1.0  
> **Last Updated**: 2026-03-07  
> **Status**: Planning Reference

---

## Overview

This document provides guidance for future technology integrations:
1. **Rive** - Vector animation engine (Phase 2)
2. **PixiJS** - WebGL rendering engine (Phase 3, conditional)

These technologies are **not currently installed** and should only be added when specific features require them.

---

## Rive Integration (Phase 2)

### What is Rive?
Rive is a real-time interactive animation tool that creates vector animations with state machines. It's ideal for:
- Character animations with multiple states
- Interactive UI elements
- Procedural animations driven by data

### Installation (When Ready)
```bash
npm install @rive-app/react-canvas
```

### Planned Use Cases

#### 1. Agent Portraits
Animated agent avatars that respond to agent state.

| State | Animation | Trigger |
|-------|-----------|---------|
| idle | Subtle breathing, blinking | Default |
| thinking | Head tilt, eyes narrowing | Processing request |
| speaking | Mouth movement, gestures | Generating response |
| happy | Smile, slight bounce | Task completed successfully |
| concerned | Furrowed brow | Warning/error detected |

**File Convention**: `public/rive/agents/agent-{id}.riv`

#### 2. Zone Seals / Insignias
Animated emblems for each zone.

| Zone | Animation |
|------|-----------|
| castle | Crown with subtle gleam |
| war-room | Crossed swords with shimmer |
| forge | Hammer with spark effect |
| library | Book with turning pages |
| watchtower | Eye with scanning motion |
| marketplace | Scales with gentle sway |

**File Convention**: `public/rive/seals/seal-{zone}.riv`

#### 3. Council Chamber Transitions
Dramatic room state changes.

| Transition | Animation |
|------------|-----------|
| enter | Doors opening, light flooding in |
| session-start | Ceremonial glow activation |
| agent-speaking | Spotlight shift to speaker |
| session-end | Gradual dimming, doors closing |

#### 4. Route Activity
Animated indicators for agent communication.

| State | Animation |
|-------|-----------|
| idle | Static glow |
| data-flowing | Particle stream along path |
| urgent | Pulsing with color shift |

### Implementation Pattern

```tsx
// Example component structure (do not implement yet)
import { useRive, useStateMachineInput } from '@rive-app/react-canvas';

function RiveAgentPortrait({ agentId, state }: Props) {
  const { rive, RiveComponent } = useRive({
    src: `/rive/agents/agent-${agentId}.riv`,
    artboard: 'Portrait',
    stateMachines: 'AgentState',
    autoplay: true,
  });

  const stateInput = useStateMachineInput(rive, 'AgentState', 'state');

  useEffect(() => {
    if (stateInput) {
      stateInput.value = STATE_MAP[state];
    }
  }, [state, stateInput]);

  return <RiveComponent className="w-full h-full" />;
}
```

### Asset Creation Workflow
1. Design in Rive Editor (rive.app)
2. Create state machine with named states
3. Export as `.riv` file
4. Place in `public/rive/` directory
5. Test with Rive React component

### Fallback Strategy
- Provide static PNG/SVG fallbacks for each animation
- Detect canvas support and fall back gracefully
- Use CSS animations as degraded alternative

---

## PixiJS Integration (Phase 3, Conditional)

### What is PixiJS?
PixiJS is a WebGL-based 2D rendering engine. It provides:
- Hardware-accelerated graphics
- Efficient sprite batching
- Particle systems
- Custom shaders

### Decision Gate: When to Add PixiJS

**Add PixiJS ONLY if one or more of these become true:**

| Criterion | Threshold | How to Measure |
|-----------|-----------|----------------|
| Animated elements | > 100 concurrent | Count agents + routes + effects |
| Frame rate | < 30fps sustained | Chrome DevTools Performance panel |
| Particle effects needed | Complex fog/spark effects | Design requirements |
| Physics simulation | Path avoidance, collision | Feature requirements |
| Rendering issues | SVG/DOM flickering | Visual inspection |

### Installation (When Decision Gate Passed)
```bash
npm install pixi.js @pixi/react
```

### Planned Use Cases (If Needed)

#### 1. Enhanced World Map
- Sprite-based agent markers
- Efficient rendering of 100+ agents
- Particle effects for zone ambience

#### 2. Communication Flows
- Particle streams along routes
- Real-time data visualization
- Smooth concurrent animations

#### 3. Ambient Effects
- Zone-specific atmosphere (fog, sparkles)
- Lighting effects
- Weather simulation (if thematic)

### Implementation Pattern

```tsx
// Example structure (do not implement yet)
import { Stage, Container, Sprite, Graphics } from '@pixi/react';
import { BlurFilter } from 'pixi.js';

function PixiWorldMap({ zones, agents }: Props) {
  return (
    <Stage width={900} height={700} options={{ 
      backgroundColor: 0x0d0f1a,
      antialias: true,
    }}>
      {/* Zone territories */}
      <Container>
        {zones.map(zone => (
          <ZoneTerritory key={zone.id} zone={zone} />
        ))}
      </Container>

      {/* Agent markers */}
      <Container>
        {agents.map(agent => (
          <AgentSprite key={agent.id} agent={agent} />
        ))}
      </Container>

      {/* Particle effects layer */}
      <ParticleLayer />
    </Stage>
  );
}
```

### Migration Path from SVG
1. Keep SVG WorldMap as primary implementation
2. Create PixiWorldMap as alternative
3. Add feature flag to switch between them
4. Measure performance difference
5. Make data-driven decision

### Performance Comparison Checklist

| Metric | SVG/DOM | PixiJS | Winner |
|--------|---------|--------|--------|
| Initial load | __ | __ | __ |
| 50 agents FPS | __ | __ | __ |
| 100 agents FPS | __ | __ | __ |
| 200 agents FPS | __ | __ | __ |
| Memory usage | __ | __ | __ |
| Mobile performance | __ | __ | __ |

### Costs of PixiJS
- Additional bundle size (~200KB)
- Learning curve for team
- Accessibility challenges (canvas lacks DOM)
- Different debugging workflow
- Mobile GPU battery impact

### Fallback Strategy
- Detect WebGL support
- Fall back to SVG implementation if no WebGL
- Provide reduced-motion mode
- Consider SSR implications (no server rendering)

---

## Decision Timeline

### Phase 1 (Current)
✅ Next.js + Tailwind + TypeScript  
✅ SVG-based map visualization  
🔲 Motion (framer-motion) animations  
🔲 Floating UI hover cards  

### Phase 2 (Next Sprint)
🔲 Evaluate animation needs  
🔲 Create Rive assets (if approved)  
🔲 Implement Rive components  
🔲 Test performance impact  

### Phase 3 (Future, Conditional)
🔲 Monitor performance metrics  
🔲 Evaluate PixiJS decision gate  
🔲 Implement if thresholds exceeded  
🔲 A/B test implementations  

---

## Resources

### Rive
- Documentation: https://rive.app/docs
- React Runtime: https://github.com/rive-app/rive-react
- Community: https://rive.app/community

### PixiJS
- Documentation: https://pixijs.com/
- React Binding: https://github.com/pixijs/pixi-react
- Examples: https://pixijs.io/examples

---

## Sign-Off

| Role | Name | Date | Approved |
|------|------|------|----------|
| Frontend Lead | ___ | ___ | [ ] |
| Tech Lead | ___ | ___ | [ ] |
| Design | ___ | ___ | [ ] |
