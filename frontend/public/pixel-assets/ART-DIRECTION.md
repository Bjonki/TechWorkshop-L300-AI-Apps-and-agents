# Art Direction Standard

> **Visual Style Guide for the Tactical Pixel World**  
> Target Aesthetic: SNES/Chrono Trigger/Link's Awakening (2019)

---

## 1. Visual Style Overview

### 1.1 Core Aesthetic

| Aspect | Direction |
|--------|-----------|
| Era Reference | 16-bit SNES, with modern color depth |
| Style | Clean pixel art, minimal anti-aliasing |
| Perspective | Top-down with slight Z-hint (¾ view suggestion) |
| Mood | Professional fantasy, not cute/chibi |
| Palette | Rich but controlled, domain-based color coding |

### 1.2 Inspirations

- **Chrono Trigger** - Character sprite expressiveness, world tile detail
- **Link's Awakening (2019)** - Clean lines, readable silhouettes, toy-like charm
- **Stardew Valley** - Tile consistency, animation smoothness
- **RimWorld** - Top-down clarity, functional readability

### 1.3 What To Avoid

- Over-detailed sprites that lose readability at 1x scale
- Heavy anti-aliasing on edges (keep pixels crisp)
- Inconsistent perspective between assets
- Overly bright/saturated palettes that strain eyes
- Gradients rendered with too many colors (use dithering)

---

## 2. Size Standards

### 2.1 Tile Sizes

| Element | Size | Usage |
|---------|------|-------|
| **Base Tile** | 32×32 px | World grid unit, floors, walls |
| **Half Tile** | 16×16 px | Details, small decorations |
| **Double Tile** | 64×64 px | Large single objects |

### 2.2 Sprite Sizes

| Element | Size | Notes |
|---------|------|-------|
| **Agent (World)** | 32×48 px | Extra height for head/hair visibility |
| **Agent (Council/Portrait)** | 64×64 px | Larger for close-up scenes |
| **Agent (Avatar/Icon)** | 48×48 px | UI avatars, badges |
| **Status Icons** | 16×16 px | Health, status, markers |
| **Domain Badges** | 24×24 px | Agent affiliation icons |

### 2.3 Tileset Sheets

| Property | Value |
|----------|-------|
| Maximum Sheet Size | 512×512 px |
| Grid | 16×16 tiles (for 32px tiles) |
| Margin | 0 px |
| Spacing | 0 px |

---

## 3. Scale Rules

### 3.1 Native Resolution

All assets are created at **1x scale** (native pixel size).

### 3.2 Display Scaling

| Context | Scale | Method |
|---------|-------|--------|
| World View (zoomed out) | 0.5x–1x | Nearest-neighbor |
| World View (default) | 1x | Nearest-neighbor |
| World View (zoomed in) | 1x–2x | Nearest-neighbor |
| Council Scene | 2x | Nearest-neighbor |
| UI Elements | 1x or 2x | Nearest-neighbor |

### 3.3 Scaling Enforcement

**CRITICAL**: All pixel art MUST use nearest-neighbor (point) scaling.

```css
/* CSS */
image-rendering: pixelated;
image-rendering: crisp-edges;
```

```typescript
// PixiJS
texture.source.scaleMode = 'nearest';
// or globally
PIXI.TextureSource.defaultOptions.scaleMode = 'nearest';
```

### 3.4 No Fractional Scaling

Avoid scales like 1.5x or 0.75x that create blurry pixels.
Acceptable scales: 0.5x, 1x, 2x, 3x, 4x

---

## 4. Color Palette

### 4.1 Domain Colors

Each agent domain has a defined color identity:

| Domain | Primary | Secondary | Accent | Hex |
|--------|---------|-----------|--------|-----|
| Orchestrator | Royal Blue | Gold | White | `#4169E1` |
| Strategist | Forest Green | Cream | Brown | `#228B22` |
| Executor | Copper Orange | Charcoal | Ember | `#E07941` |
| Library | Emerald | Parchment | Gold | `#228844` |
| Watcher | Crimson | Gold | Black | `#DC143C` |
| Marketplace | Purple | Gold | Silver | `#9B59B6` |

### 4.2 Environment Colors

| Element | Color Range |
|---------|-------------|
| Grass | `#3D8B37` to `#5AAD55` |
| Stone | `#7A7A7A` to `#A0A0A0` |
| Water | `#4A90B0` to `#6BB8E0` |
| Paths | `#8B7355` to `#A08060` |
| Wood | `#6B4423` to `#8B6343` |

### 4.3 Palette Limits

| Asset Type | Max Colors |
|------------|------------|
| Single Tile | 16 colors |
| Tileset Sheet | 64 colors |
| Agent Sprite | 24 colors |
| Full Scene | 128 colors |

### 4.4 Palette File

Export shared palettes as `.pal` or `.gpl` files for Aseprite:

```
assets-src/palettes/
├── kingdom-palette.gpl      # Main world colors
├── council-palette.gpl      # Council chamber colors
└── domain-palettes/
    ├── orchestrator.gpl
    ├── strategist.gpl
    └── executor.gpl
```

---

## 5. Naming Conventions

### 5.1 General Rules

- **Lowercase with hyphens**: `builder-forge.png`
- **No spaces or underscores**
- **Descriptive but concise**
- **Domain prefix where applicable**

### 5.2 File Naming Patterns

| Asset Type | Pattern | Example |
|------------|---------|---------|
| Tilesets | `{category}.png` | `terrain.png` |
| Agent Sprites | `{agent-id}.png` | `orchestron.png` |
| Landmarks | `{domain}-{building}.png` | `planner-castle.png` |
| Effects | `{effect-type}.png` | `particles.png` |
| UI Elements | `{element-type}.png` | `status-icons.png` |
| Backgrounds | `{scene}-backdrop.png` | `council-backdrop.png` |

### 5.3 Animation State Naming

Use these standardized state names in Aseprite tags:

| State | Usage | Frames |
|-------|-------|--------|
| `idle` | Default standing | 2 |
| `idle-blink` | Idle with blink | 4 |
| `thinking` | Processing/deliberating | 4 |
| `speaking` | Active dialogue | 4 |
| `listening` | Attentive pose | 2 |
| `working` | Executing task | 4 |
| `walking-down` | Movement facing camera | 4 |
| `walking-up` | Movement away from camera | 4 |
| `walking-left` | Movement left | 4 |
| `walking-right` | Movement right | 4 |
| `error` | Error/alert state | 2 |
| `success` | Completion celebration | 4 |
| `appear` | Spawn/arrival | 4 |
| `disappear` | Exit/despawn | 4 |

### 5.4 Frame Tag Format (Aseprite)

```
Tag Name: {state}
Direction: Forward (or Ping-Pong for loops)
```

---

## 6. Animation Guidelines

### 6.1 Frame Rates

| Animation Type | Frame Duration | Total Frames |
|----------------|----------------|--------------|
| Idle | 500ms | 2 |
| Walk Cycle | 200ms | 4 |
| Action | 150ms | 4 |
| Ambient (water, fire) | 100-150ms | 4-8 |
| UI Feedback | 100ms | 2-4 |

### 6.2 Looping

| Animation | Loop Type |
|-----------|-----------|
| Idle | Forward loop |
| Walk | Forward loop |
| Speaking | Forward loop or ping-pong |
| Action | Play once, return to idle |
| Ambient effects | Forward loop |

### 6.3 Easing

Pixel art animation typically uses **linear timing** (no easing).
For smoother feels, duplicate key frames rather than adding tweens.

---

## 7. Rendering Requirements

### 7.1 Browser Rendering

All pixel assets must render crisply in the browser:

```css
.pixel-canvas,
.pixel-image {
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  -ms-interpolation-mode: nearest-neighbor;
}
```

### 7.2 PixiJS Configuration

```typescript
import { TextureSource } from 'pixi.js';

// Global default for all textures
TextureSource.defaultOptions.scaleMode = 'nearest';

// Or per-texture
const texture = await Assets.load('sprite.png');
texture.source.scaleMode = 'nearest';
```

### 7.3 Canvas Context

```typescript
// For raw canvas contexts
ctx.imageSmoothingEnabled = false;
ctx.webkitImageSmoothingEnabled = false;
ctx.mozImageSmoothingEnabled = false;
```

### 7.4 Transparency

- Use PNG format with alpha channel
- No matte colors for transparency
- Clean 1-bit alpha edges (no semi-transparent anti-aliased edges)

---

## 8. Aseprite Workflow

### 8.1 Project Setup

1. Create at 1x native resolution
2. Use indexed color mode for palette control
3. Enable grid (View → Grid → Grid Settings: 32×32)
4. Save working files as `.aseprite`

### 8.2 Export Settings

**Static Assets:**
- File → Export → Save As PNG
- No scaling, no anti-aliasing

**Animated Sprite Sheets:**
1. File → Export Sprite Sheet
2. Layout: By Rows
3. Sheet Type: Packed (or By Rows for simple sheets)
4. Output: Enable "JSON Data"
5. JSON Format: **Array** (simpler for parsing)
6. Include Frame Tags

### 8.3 Directory Structure

```
frontend/assets-src/           # Aseprite working files (git-ignored)
├── .gitignore
├── WORKFLOW.md
├── palettes/
├── agents/
│   ├── orchestron.aseprite
│   ├── strategus.aseprite
│   └── fabricius.aseprite
├── tiles/
│   └── terrain.aseprite
├── council/
│   └── chamber.aseprite
└── effects/
    └── particles.aseprite
```

### 8.4 Export Destinations

```
frontend/public/pixel-assets/agents/     ← Agent PNGs + JSONs
frontend/public/pixel-assets/tiles/      ← Tileset PNGs + JSONs
frontend/public/pixel-assets/council/    ← Council assets
frontend/public/pixel-assets/effects/    ← Effect sprites
```

---

## 9. Quality Checklist

Before committing assets, verify:

- [ ] Tile size matches spec (32×32 or as specified)
- [ ] No anti-aliasing on sprite edges
- [ ] Transparency is PNG alpha, not matte color
- [ ] Colors match domain palette
- [ ] File name follows convention
- [ ] Sprite sheet includes JSON metadata
- [ ] Animation tags use standard names
- [ ] Renders crisply at 1x and 2x scale
- [ ] Silhouette is readable at zoomed-out scales

---

## 10. Style Consistency Rules

### 10.1 Outline Style

- **World sprites**: 1px dark outline (domain-colored or black)
- **UI elements**: Optional outline based on contrast needs
- **Tiles**: No outline (seamless tiling)

### 10.2 Shading

- Use 2-3 shading levels per color
- Light source: top-left (consistent across all assets)
- Avoid pillow shading (outline-following gradients)

### 10.3 Detail Level

- Maintain readable silhouettes at 50% zoom
- Don't add details smaller than 2×2 pixels for world assets
- UI icons can have 1px details

### 10.4 Perspective

- Top-down with slight front-facing tilt
- Character heads slightly larger proportionally
- Buildings show top and one side face

---

## Appendix: Quick Reference Card

```
┌─────────────────────────────────────────────────────────┐
│  PIXEL ART QUICK REFERENCE                              │
├─────────────────────────────────────────────────────────┤
│  Base Tile:      32×32 px                               │
│  Agent Sprite:   32×48 px (world), 64×64 px (portrait)  │
│  Icon/Badge:     16×16 px or 24×24 px                   │
│  Max Tileset:    512×512 px                             │
├─────────────────────────────────────────────────────────┤
│  Scaling:        ALWAYS nearest-neighbor                │
│  Valid Scales:   0.5x, 1x, 2x, 3x, 4x                   │
│  NEVER:          1.5x, 0.75x, or other fractions        │
├─────────────────────────────────────────────────────────┤
│  Idle frames:    2 @ 500ms                              │
│  Walk frames:    4 @ 200ms                              │
│  Action frames:  4 @ 150ms                              │
├─────────────────────────────────────────────────────────┤
│  File naming:    lowercase-with-hyphens.png             │
│  JSON format:    Aseprite Array export                  │
└─────────────────────────────────────────────────────────┘
```
