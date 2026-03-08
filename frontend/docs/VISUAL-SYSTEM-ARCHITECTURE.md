# Visual System Architecture

This document describes the visual refinements implemented across Kingdom, Council, and Workbench views for improved readability, consistency, and immersion.

## Design Principles

1. **Operational Readability First** - All visual elements must remain readable at any zoom level
2. **Consistent Semantic Colors** - Same status/domain colors across all views
3. **Zoom-Aware Rendering** - Elements scale and hide appropriately at different zoom levels
4. **Restrained Animation** - Purposeful motion that communicates state, not decoration
5. **Fantasy-Meets-Engineering** - Kingdom metaphors that map directly to technical concepts

---

## Core Files

### Theme Constants
- **[visual-theme.ts](../src/lib/visual-theme.ts)** - Unified visual constants for cross-view consistency

### View-Specific Helpers
- **[kingdom-visual-helpers.ts](../src/lib/kingdom-visual-helpers.ts)** - PixiJS rendering helpers for Kingdom
- **[council-visual-helpers.ts](../src/lib/council-visual-helpers.ts)** - React styling utilities for Council
- **[workbench-visual-helpers.ts](../src/lib/workbench-visual-helpers.ts)** - Technical inspector styling

### Shared Components
- **[HealthWeatherIndicator.tsx](../src/components/shared/HealthWeatherIndicator.tsx)** - Weather-based health visuals
- **[ThreatIndicator.tsx](../src/components/shared/ThreatIndicator.tsx)** - Failure/threat severity visuals

---

## Visual Theme Reference

### Domain Colors
| Domain | Primary | Accent | Usage |
|--------|---------|--------|-------|
| Planner | `#7c3aed` (purple) | `#a78bfa` | Strategic/planning agents |
| Builder | `#f59e0b` (amber) | `#fbbf24` | Execution/construction agents |
| Workbench | `#ef4444` (red) | `#f87171` | Diagnostics/inspection |
| Neutral | `#6b7280` (gray) | `#9ca3af` | Unassigned/system |

### Health Status Colors
| Status | Color | Pulse | Visual |
|--------|-------|-------|--------|
| Healthy | `#22c55e` (green) | None | Solid state |
| Degraded | `#f59e0b` (amber) | Slow | Gentle pulse |
| Critical | `#ef4444` (red) | Fast | Urgent pulse |
| Offline | `#6b7280` (gray) | None | Dimmed |

### Weather States (Health Metaphor)
| Weather | Condition | Visual Effect |
|---------|-----------|---------------|
| Clear ☀️ | All systems nominal | Bright, sparkle particles |
| Cloudy ⛅ | Minor issues | Slight dimming, no particles |
| Stormy ⛈️ | Degraded performance | Fog overlay, rain particles |
| Corrupted 🔥 | Critical failures | Red vignette, ember particles |

### Threat Severity
| Severity | Border Color | Animation | Usage |
|----------|--------------|-----------|-------|
| Low | Amber | None | Minor warnings |
| Medium | Orange | Slow pulse | Notable issues |
| High | Red | Pulse | Serious problems |
| Critical | Deep red | Fast pulse | System threats |

---

## Kingdom View Visuals

### Zoom-Aware Thresholds
```typescript
thresholds: {
  showLabels: 0.5,        // Landmark names visible above 50% zoom
  showMarkers: 0.4,       // Status markers visible above 40% zoom
  showDecorations: 0.6,   // Trees, fountains, etc. above 60% zoom
  showAgentDetails: 0.7,  // Agent name badges above 70% zoom
  showHealthBars: 0.5,    // Building health bars above 50% zoom
}
```

### Landmark Silhouettes
Buildings have domain-specific architectural styles:
- **Castle (Planner)** - Tall with spires
- **Forge (Builder)** - Squat with chimneys
- **Library** - Domed roofs
- **Tower** - Very tall, narrow
- **Standard** - Flat-roofed

### Road Styles
```typescript
ROAD_STYLES = {
  primary: { width: 8, color: 0x78716c },      // Main stone roads
  secondary: { width: 5, color: 0x92400e },    // Dirt paths
  connection: { width: 3, dashed: true },       // Arcane links
  data_flow: { width: 2, dashed: true },        // Data routes
}
```

### Usage Example
```typescript
import { 
  renderLandmarkSilhouette,
  renderRoadPath,
  renderMarker,
  renderAgentPresence,
  isVisibleAtZoom
} from '@/lib/kingdom-visual-helpers';

// Render with zoom awareness
if (isVisibleAtZoom('showMarkers', currentZoom)) {
  renderMarker(container, x, y, 'quest', currentZoom);
}
```

---

## Council View Visuals

### Panel Hierarchy
| Level | Use Case | Border | Shadow |
|-------|----------|--------|--------|
| 1 (Primary) | Main content, modals | 2px | Heavy |
| 2 (Secondary) | Details, sidebars | 1px | Medium |
| 3 (Tertiary) | Tooltips, badges | 1px | None |

### Member Card Styling
```typescript
import { getCouncilMemberStyle } from '@/lib/council-visual-helpers';

const style = getCouncilMemberStyle('planner', isHighlighted, isResponding, 'center');
// Returns: containerClasses, borderStyle, backgroundStyle, glowStyle
```

### Identity Badges
```typescript
import { getCouncilIdentityBadge } from '@/lib/council-visual-helpers';

const badge = getCouncilIdentityBadge('coordinator');
// Returns: { icon: '👑', label: 'Coordinator', colorClasses: ... }
```

---

## Workbench View Visuals

### Task Card Styling
```typescript
import { getTaskCardStyle } from '@/lib/workbench-visual-helpers';

const style = getTaskCardStyle('running', 'high', isSelected);
// Returns: containerClasses, borderColor, statusBadgeClasses, priorityIndicator
```

### Log Entry Styling
```typescript
import { getLogEntryStyle } from '@/lib/workbench-visual-helpers';

const style = getLogEntryStyle('error', isHighlighted);
// Returns: containerClasses, levelBadgeClasses, levelIcon, timestampClasses
```

### Metric Formatting
```typescript
import { formatLatencyDisplay, formatErrorRateDisplay } from '@/lib/workbench-visual-helpers';

const latency = formatLatencyDisplay(350);
// Returns: { text: '350ms', classes: 'text-yellow-400' }
```

---

## Health & Weather Components

### HealthWeatherIndicator
```tsx
import { HealthWeatherIndicator, WeatherOverlay } from '@/components/shared';

// Compact badge
<HealthWeatherIndicator level="cloudy" size="sm" />

// Full background overlay
<WeatherOverlay level="stormy" />
```

### Health Bar
```tsx
import { HealthBar } from '@/components/shared';

<HealthBar value={75} maxValue={100} showValue size="md" />
```

### Activity Pulse
```tsx
import { ActivityPulse } from '@/components/shared';

<ActivityPulse isActive={true} status="processing" />
```

---

## Threat & Failure Components

### ThreatIndicator
```tsx
import { ThreatIndicator, ThreatBadge, ThreatList } from '@/components/shared';

// Detailed threat card
<ThreatIndicator 
  severity="high" 
  title="Memory Pressure" 
  description="Heap usage above 80%"
  category="resource"
/>

// Compact HUD badge
<ThreatBadge count={3} maxSeverity="high" onClick={showThreats} />

// List of threats
<ThreatList threats={activeThreats} onThreatClick={handleInspect} />
```

### Corruption Overlay
```tsx
import { CorruptionOverlay } from '@/components/shared';

// Intensity from 0 (none) to 1 (critical)
<CorruptionOverlay intensity={0.6} />
```

---

## Animation Presets

| Preset | Duration | Use Case |
|--------|----------|----------|
| `none` | 0ms | Static elements |
| `breathe` | 3000ms | Subtle health indicators |
| `pulseSlow` | 2000ms | Activity feedback |
| `pulse` | 1500ms | Warnings |
| `pulseFast` | 800ms | Critical alerts |
| `float` | 6000ms | Ambient particles |

Usage:
```typescript
import { ANIMATION_PRESETS } from '@/lib/visual-theme';

const className = ANIMATION_PRESETS.pulseSlow.cssClass; // 'animate-pulse-slow'
```

---

## CSS Custom Properties

For Tailwind integration, these CSS variables are available:
```css
--kingdom-planner: #7c3aed
--kingdom-builder: #f59e0b
--kingdom-workbench: #ef4444
--kingdom-neutral: #6b7280
--kingdom-success: #22c55e
--kingdom-warning: #f59e0b
--kingdom-error: #ef4444
--kingdom-critical: #dc2626
--kingdom-info: #3b82f6
--kingdom-gold: #fbbf24
--kingdom-arcane: #8b5cf6
```

---

## Implementation Notes

### Readability at Zoom Out
- Buildings maintain minimum 24px footprint at any zoom
- Markers have minimum 8px radius
- Roads have minimum 2px width
- Labels have minimum 10px font size
- Contrast is slightly boosted at <50% zoom

### Animation Restraint
- Only animate state changes, not decorations
- Pulse only for warnings or activity
- No constant motion for static elements
- Particles only with weather overlay enabled

### Cross-View Consistency
- Same domain colors in Kingdom buildings, Council member cards, and Workbench task badges
- Health indicators use identical color scale everywhere
- Weather state maps to technical health in all views

---

## Known Limitations

1. **PixiJS Graphics API** - Some visual effects (gradients, complex shadows) require sprite assets
2. **Animation CSS** - Custom animations require Tailwind config for `animate-*` classes
3. **Weather Particles** - Currently CSS-only; PixiJS particle system planned for future

---

## Next Steps

1. **Integrate visual helpers into existing components** - Wire the helper functions into actual render paths
2. **Add Tailwind animation config** - Define custom keyframes for `animate-breathe`, `animate-float-up`, etc.
3. **Create sprite assets** - Replace procedural graphics with polished sprites
4. **Test zoom levels** - Validate readability across 0.3x - 2.0x zoom range
