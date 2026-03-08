# Health Weather System (Phase 4.6)

This document describes the Health Weather System - an environmental visualization layer that represents macro system health as atmospheric effects in the Agent Kingdom world.

## Overview

The Health Weather System transforms operational metrics into ambient visual atmosphere, making system health immediately perceivable at a glance. Rather than showing charts or numbers, users see weather conditions that intuitively communicate platform status.

## Design Philosophy

### Weather as Operational Metaphor

Weather states are **symbolic**, not simulative:

| Weather | Meaning | Visual Feel |
|---------|---------|-------------|
| CLEAR | All systems nominal | Clean light, calm atmosphere |
| FOGGY | Uncertainty/degradation | Soft haze, reduced clarity |
| RAIN | Elevated load/issues | Subdued lighting, activity streaks |
| STORM | Critical incidents | Dark atmosphere, tension |
| AURORA | Peak performance | Magical glow, optimal state |

### Readability First

The weather layer **never** obscures:
- Building names and details
- Road paths and routes
- Quest markers and movement
- Agent entity tokens

Operational visibility takes priority over visual effects.

### State-Driven Architecture

All visuals derive from health state:
```
health state → visual config → renderer → screen
```

No animation logic is disconnected from the state model.

## Architecture

### Key Files

| File | Purpose |
|------|---------|
| `lib/world-health-weather.ts` | State model, definitions, transitions |
| `lib/weather-layer-renderer.ts` | PixiJS rendering layer |
| `components/world/ui/HealthStatusIndicator.tsx` | UI status display |

### State Model

```typescript
interface SystemHealthState {
  weatherState: HealthWeatherState;
  severity?: HealthSeverity;
  label: string;
  description: string;
  lastChanged: number;
  source?: string;
}
```

### Visual Configuration

Each weather state has a visual config:

```typescript
interface WeatherVisualConfig {
  ambientTint: number;      // Color overlay
  ambientIntensity: number; // Overlay strength
  vignetteStrength: number; // Edge darkening
  vignetteColor: number;    // Vignette tint
  overlayOpacity: number;   // Additional overlay
  saturationAdjust: number; // Color saturation
  contrastAdjust: number;   // Contrast adjustment
  enableAnimatedOverlay: boolean;
  animationSpeed: number;
  particleCount: number;    // Rain streaks
  glowIntensity: number;    // Aurora glow
}
```

## Layer Composition

The weather system uses two layers:

### 1. World Weather Layer (in viewport)
- Rendered behind terrain
- Pans and zooms with the view
- Contains:
  - Ambient tint (full-world color overlay)
  - Rain particles (animated streaks)
  - Aurora waves (premium glow effect)

### 2. Screen Weather Overlay (fixed position)
- Rendered above viewport
- Does not pan/zoom
- Contains:
  - Vignette effect (edge darkening)

## State Transitions

Weather changes smoothly over 2 seconds using:
- Cubic easing (`easeInOutCubic`)
- Color interpolation (RGB lerp)
- Value interpolation for all config properties

```typescript
// Transition tracking
isTransitioning: boolean;
transitionProgress: number; // 0-1
previousState?: HealthWeatherState;
```

## UI Components

### HealthStatusIndicator

Compact panel showing:
- Current weather icon
- State label
- Description
- Expandable details with operational meaning
- Time since last change

### HealthBadge

Minimal inline badge with:
- Weather icon
- Optional label
- Color-coded background

### WeatherDemoControls (development only)

Testing panel with:
- Manual state selection buttons
- Auto-cycle start/stop controls

## Visual Effects by State

### CLEAR
- Warm white ambient tint (5% intensity)
- Light vignette (15%)
- No particles
- Minimal glow

### FOGGY
- Cool gray ambient tint (15% intensity)
- Stronger vignette (30%)
- Slow animated overlay
- Reduced saturation

### RAIN
- Light blue ambient tint (12% intensity)
- Moderate vignette (25%)
- 30 rain streak particles
- Diagonal movement

### STORM
- Dark slate ambient tint (25% intensity)
- Heavy vignette (45%)
- 50 rain particles
- Higher contrast

### AURORA
- Soft purple ambient tint (8% intensity)
- Light vignette (12%)
- No particles
- 3 animated aurora waves
- Enhanced saturation

## Integration

### In PixiWorldCanvas

```typescript
// Create layers
const weatherState = createWeatherLayer(WORLD_WIDTH, WORLD_HEIGHT);
weatherLayerRef.current = weatherState;
viewport.addChild(weatherState.container);

const screenWeather = createScreenWeatherOverlay(screenWidth, screenHeight);
app.stage.addChild(screenWeather.container);

// Animation loop
if (weatherLayerRef.current) {
  updateWeatherLayer(weatherLayerRef.current, deltaTime);
}
if (screenWeatherRef.current) {
  updateScreenWeatherOverlay(screenWeatherRef.current, getInterpolatedVisuals());
}
```

### Setting Health State

```typescript
import { setGlobalHealthState } from '@/lib/world-health-weather';

// Set health state
setGlobalHealthState('STORM', {
  severity: 'high',
  label: 'Service Disruption',
  description: 'Database latency detected',
  source: 'health-monitor',
});
```

## Demo Mode

A demo cycle is included for testing:

```typescript
// Start cycling through states every 10 seconds
startDemoWeatherCycle(10000);

// Stop cycling
stopDemoWeatherCycle();

// Set specific state
setDemoWeather('AURORA');
```

## Performance Considerations

- Vignette uses 6-8 concentric circles, not full gradient
- Rain particles reuse simple line graphics
- Aurora waves use low-resolution curves
- All effects use alpha blending, no filters
- Particle count caps prevent runaway allocation

## Future Extensions

The system is structured to support:

### District-Specific Weather (not yet implemented)
```typescript
interface DistrictHealthOverride {
  districtId: string;
  weatherState: HealthWeatherState;
  severity?: HealthSeverity;
  reason?: string;
}
```

### Planned Extensions
- Backend health API integration
- Incident-triggered weather events
- Gradual weather transitions based on trend
- District-specific atmospheric variations
- Weather notification integration

## Constraints

### Do NOT Add Yet
- Particle systems (heavy rain, snow)
- Lightning flash effects
- Rive animations in weather layer
- Sound effects
- Backend polling

### Always Maintain
- Full building readability
- Agent token visibility
- Quest marker clarity
- Road path legibility
- Smooth 60fps rendering

## Validation Checklist

- [ ] Kingdom renders correctly at all zoom levels
- [ ] Camera pan/zoom works smoothly
- [ ] Buildings remain readable in all states
- [ ] Roads visible in all weather
- [ ] Quest markers visible and interactive
- [ ] Agent tokens visible and interactive
- [ ] State transitions smooth (no flicker)
- [ ] Performance stable (60fps target)
- [ ] Health indicator displays correctly
- [ ] Demo controls work in development
