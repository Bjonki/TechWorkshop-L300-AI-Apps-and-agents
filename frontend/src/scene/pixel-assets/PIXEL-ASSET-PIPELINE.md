# Pixel Asset Pipeline

> Living documentation for the tactical pixel-world asset pipeline

## Quick Start

```typescript
// Initialize pixel rendering (call once at app startup)
import { initializePixelRendering } from '@/scene/pixel-assets';

initializePixelRendering();

// Load a sprite sheet
import { createPixiSpritesheet } from '@/scene/pixel-assets';

const sheet = await createPixiSpritesheet(
  '/pixel-assets/agents/archivist-agent.png',
  '/pixel-assets/agents/archivist-agent.json'
);
```

## Architecture Overview

```
public/pixel-assets/           # Static asset files (served by Next.js)
├── agents/                    # Agent sprites (32×48, 64×64)
├── tiles/                     # Tileset graphics (32×32)
├── backgrounds/               # Scene backgrounds
├── props/                     # Decorative objects
├── effects/                   # Particles, glows
├── ui/                        # UI elements (buttons, panels)
├── council/                   # Council chamber assets
├── README.md                  # Directory overview
└── ART-DIRECTION.md           # Visual standards

src/scene/pixel-assets/        # TypeScript utilities
├── asset-config.ts            # Asset path constants, dimensions
├── sprite-sheet-types.ts      # Aseprite JSON types
├── sprite-sheet-loader.ts     # Loading and caching utilities
├── pixel-rendering.ts         # Rendering configuration
└── index.ts                   # Barrel export
```

## Key Concepts

### 1. Size Standards

| Asset Type | Dimensions | Usage |
|------------|------------|-------|
| Tiles | 32×32 | World grid cells |
| Agent Sprites (small) | 32×48 | Overworld agents |
| Agent Sprites (large) | 64×64 | Council/detail view |
| Portraits | 64×64 | Dialog, status |
| UI Panels | 8px borders | 9-slice scaling |

### 2. Scale Rules

**Valid scales:** `0.5x`, `1x`, `2x`, `3x`, `4x`

Never use fractional scales (1.5x, 2.7x) — they cause pixel shimmering.

```typescript
import { clampPixelScale, getNearestPixelScale } from '@/scene/pixel-assets';

// Get nearest valid scale
const scale = getNearestPixelScale(1.7); // Returns 2
```

### 3. Rendering Configuration

Always use nearest-neighbor interpolation:

```typescript
// PixiJS
TextureSource.defaultOptions.scaleMode = 'nearest';

// CSS
image-rendering: pixelated;

// Canvas 2D
ctx.imageSmoothingEnabled = false;
```

The `initializePixelRendering()` function configures all of these automatically.

### 4. Asset Naming

```
{domain}-{entity-name}-{variant}.{ext}

Examples:
  archivist-agent-idle.png
  council-chamber-floor.png
  kingdom-grass-tile.png
```

### 5. Animation States

Standard agent animations:
- `idle` — Default breathing/blinking
- `thinking` — Processing indicator
- `speaking` — Active communication
- `working` — Task execution
- `error` — Problem state
- `celebrating` — Success state

## Loading Assets

### Single Texture

```typescript
import { loadPixelTexture } from '@/scene/pixel-assets';

const texture = await loadPixelTexture('/pixel-assets/tiles/grass.png');
```

### Sprite Sheet (Aseprite)

```typescript
import { createPixiSpritesheet } from '@/scene/pixel-assets';

const spritesheet = await createPixiSpritesheet(
  '/pixel-assets/agents/archivist-agent.png',
  '/pixel-assets/agents/archivist-agent.json'
);

// Access individual frames
const idleTexture = spritesheet.textures['idle-0'];

// Access animations
const idleAnim = spritesheet.animations['idle'];
```

### With Caching

```typescript
import { loadCachedSpriteSheet } from '@/scene/pixel-assets';

// Subsequent calls return cached sheet
const sheet = await loadCachedSpriteSheet(imagePath, jsonPath);
```

## Aseprite Workflow

1. **Create** sprite at 1x size (32×48 for agents)
2. **Tag** animations using frame tags (idle, thinking, etc.)
3. **Export** via File → Export Sprite Sheet:
   - Sheet Type: By Rows
   - Constraints: Fixed # of Columns
   - Output: Check "JSON Data" + "Array"
   - JSON: Check "Frame Tags", "Layers", "Slices"

See [ART-DIRECTION.md](../../../public/pixel-assets/ART-DIRECTION.md) for full export settings.

## React Integration

### Pixel Image Component

```tsx
import { getPixelRenderStyles } from '@/scene/pixel-assets';

function PixelImage({ src, alt, scale = 2 }: Props) {
  return (
    <img
      src={src}
      alt={alt}
      style={{
        ...getPixelRenderStyles(),
        width: `${32 * scale}px`,
        height: `${32 * scale}px`,
      }}
    />
  );
}
```

### CSS Class

```tsx
// The .pixel-render class is injected by initializePixelRendering()
<canvas className="pixel-render" />
```

## Type Definitions

### Aseprite JSON Format

```typescript
import type {
  AsepriteSpritesheetData,
  AsepriteFrame,
  AsepriteFrameTag,
} from '@/scene/pixel-assets';
```

### Internal Types

```typescript
import type {
  ProcessedSpriteSheet,
  SpriteAnimation,
  AgentSpriteConfig,
  TilesetConfig,
} from '@/scene/pixel-assets';
```

## Configuration Constants

```typescript
import { PIXEL_ASSET_PATHS, PIXEL_SIZES } from '@/scene/pixel-assets';

// Paths
PIXEL_ASSET_PATHS.agents.base      // '/pixel-assets/agents'
PIXEL_ASSET_PATHS.tiles.base       // '/pixel-assets/tiles'

// Sizes
PIXEL_SIZES.tile                   // 32
PIXEL_SIZES.agentSprite.small      // { width: 32, height: 48 }
PIXEL_SIZES.portrait               // 64
```

## What's Changeable / What's Fixed

### Fixed (Breaking Change if Modified)

- **32×32 tile size** — Encoded in tilemap logic
- **Animation state names** — `idle`, `thinking`, etc. used in code
- **Aseprite JSON format** — Loader expects this structure
- **File path structure** — `/pixel-assets/{category}/` pattern

### Flexible (Can Evolve)

- Color palette — Visual only, no code dependency
- Number of animation frames
- Additional animation states (additive)
- New asset categories
- Portrait size (update config)

## Validation Checklist

Before adding a new asset:

- [ ] Dimensions are multiples of 32
- [ ] Exported at 1x scale
- [ ] Uses indexed color or limited palette
- [ ] No anti-aliasing on edges
- [ ] Animation tags follow naming convention
- [ ] JSON exported alongside PNG

## Related Documentation

- [ART-DIRECTION.md](../../../public/pixel-assets/ART-DIRECTION.md) — Full visual standards
- [SCENE-ARCHITECTURE.md](../SCENE-ARCHITECTURE.md) — Scene rendering system
- [ASSET_PRODUCTION_CONTRACT.md](../../../public/world/ASSET_PRODUCTION_CONTRACT.md) — Legacy contract
- [PIXEL-ASSET-PIPELINE-PLAN.md](../../../docs/PIXEL-ASSET-PIPELINE-PLAN.md) — Original planning doc
