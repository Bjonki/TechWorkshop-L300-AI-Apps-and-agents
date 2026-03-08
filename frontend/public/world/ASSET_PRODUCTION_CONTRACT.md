# Agent Kingdom World - Asset Production Contract

> **Phase 4: Production Asset Pipeline**  
> This document defines the art production specifications for the Agent Kingdom World.

---

## Overview

The Agent Kingdom World visualization supports both **procedural rendering** (current) and **sprite-based rendering** (production). This contract defines the exact specifications artists must follow to create compatible assets.

---

## Tile Specifications

### Base Grid
| Property | Value |
|----------|-------|
| Tile Size | 32×32 pixels |
| World Grid | 100×56 tiles |
| Total World Size | 3200×1792 pixels |

### Tileset Format
| Property | Value |
|----------|-------|
| Format | PNG with transparency |
| Color Depth | 32-bit RGBA |
| Grid | 16×16 tiles per sheet (max) |
| Margin | 0px |
| Spacing | 0px |
| Image Size | 512×512 pixels (for 16×16 grid) |

---

## Directory Structure

```
public/world/
├── tilesets/
│   ├── terrain.png         # Ground, grass, stone, water
│   ├── terrain.json         # Tileset metadata (for Tiled)
│   ├── structures.png       # Building tiles (walls, roofs, floors)
│   ├── structures.json
│   ├── decorations.png      # Props, vegetation, details
│   └── decorations.json
│
├── entities/
│   ├── agents/
│   │   ├── planner-agent.png    # 32×48px sprite sheet
│   │   ├── builder-agent.png
│   │   ├── coder-agent.png
│   │   ├── docs-agent.png
│   │   ├── watcher-agent.png
│   │   └── router-agent.png
│   ├── agents.json              # Animation definitions
│   └── markers/
│       ├── status-icons.png     # 16×16 status indicators
│       └── status-icons.json
│
├── landmarks/
│   ├── planner-castle.png       # Multi-tile landmark sprites
│   ├── builder-forge.png
│   ├── workbench-grounds.png
│   ├── library-archives.png
│   ├── watchtower-beacon.png
│   └── marketplace-exchange.png
│
├── maps/
│   ├── kingdom.tiled-project    # Tiled project file
│   ├── kingdom.tmx              # Tiled source map
│   ├── kingdom.json             # Exported JSON (runtime)
│   └── zones/
│       ├── planner-domain.tmx
│       ├── builder-domain.tmx
│       └── ...
│
├── effects/
│   ├── particles.png            # Particle sprite sheet
│   ├── particles.json
│   ├── glows.png                # Glow/aura effects
│   └── transitions.png          # Scene transitions
│
└── ui/
    ├── domain-badges.png        # Domain affiliation icons
    ├── tooltip-frames.png       # 9-slice tooltip frames
    └── minimap-icons.png        # Minimap markers
```

---

## Domain Color Palette

Each agent domain has a primary and secondary color used for theming:

| Domain | Primary | Secondary | Accent | RGB Primary |
|--------|---------|-----------|--------|-------------|
| Planner (Castle) | Royal Blue | Gold | White | `#4169E1` |
| Builder (Forge) | Copper Orange | Charcoal | Ember Red | `#E07941` |
| Workbench (Lab) | Slate Gray | Teal | White | `#708090` |
| Library (Archives) | Forest Green | Parchment | Brown | `#228844` |
| Watchtower (Beacon) | Crimson | Gold | Black | `#DC143C` |
| Marketplace (Exchange) | Purple | Gold | Silver | `#9B59B6` |

---

## Terrain Tileset Layout (`terrain.png`)

Expected 16×16 tile layout (256 tiles total):

### Row 0-1: Grass Variants (tiles 0-31)
- 0: Plain grass
- 1-4: Grass variations (detail)
- 5-8: Grass edges (N, E, S, W)
- 9-12: Grass corners (NE, SE, SW, NW)
- 13-15: Grass inner corners
- 16-31: Continue grass → stone transitions

### Row 2-3: Stone/Cliff (tiles 32-63)
- 32: Plain stone
- 33-36: Stone variations
- 37-40: Cliff top edge tiles
- 41-44: Cliff face tiles
- 45-48: Cliff bottom edge tiles
- 49-52: Stone platforms
- 53-63: Reserved

### Row 4-5: Water (tiles 64-95)
- 64: Deep water
- 65-68: Water animation frames
- 69-72: Water edges
- 73-76: Water corners
- 77-80: Shoreline foam
- 81-95: Reserved

### Row 6-7: Paths (tiles 96-127)
- 96: Dirt path center
- 97-100: Dirt path edges
- 101-104: Dirt path corners
- 105-108: Cobblestone center
- 109-112: Cobblestone edges
- 113-127: Bridge tiles

### Rows 8-15: Reserved for expansion

---

## Structure Tileset Layout (`structures.png`)

### Rows 0-3: Generic Building Components (tiles 0-63)
- Walls (stone, wood, brick variants)
- Roofs (thatch, slate, metal variants)
- Doors, windows
- Foundation edges

### Rows 4-7: Domain-Specific Details (tiles 64-127)
- 64-79: Castle/Planner elements (blue banners, towers)
- 80-95: Forge/Builder elements (anvils, smoke stacks)
- 96-111: Workshop elements (pipes, gears)
- 112-127: Library elements (bookshelves, scrolls)

### Rows 8-11: Watchtower/Marketplace (tiles 128-191)
- 128-143: Watchtower elements (beacon, flags)
- 144-159: Marketplace elements (stalls, signs)
- 160-191: Reserved

### Rows 12-15: Reserved

---

## Entity Sprite Specifications

### Agent Sprites
| Property | Value |
|----------|-------|
| Frame Size | 32×48 pixels |
| Animation Rows | 4 (down, left, right, up) |
| Animation Cols | 4 (idle×2, walk×2) |
| Sheet Size | 128×192 pixels per agent |
| Anchor Point | Center-bottom (16, 48) |

### Animation Frames
```
Row 0: Face Down  [idle1, idle2, walk1, walk2]
Row 1: Face Left  [idle1, idle2, walk1, walk2]
Row 2: Face Right [idle1, idle2, walk1, walk2]
Row 3: Face Up    [idle1, idle2, walk1, walk2]
```

### Agent Visual Identity
Each agent type has visual markers:
- **Planner Agent**: Blue cape, crown, scroll
- **Builder Agent**: Orange apron, hammer, goggles
- **Coder Agent**: Gray cloak, glowing hands
- **Docs Agent**: Green robe, book, glasses
- **Watcher Agent**: Red uniform, spyglass
- **Router Agent**: Purple hood, compass

---

## Landmark Sprite Specifications

Multi-tile landmark sprites for domain headquarters:

| Landmark | Tile Footprint | Pixel Size | Notes |
|----------|---------------|------------|-------|
| Planner Castle | 6×5 tiles | 192×160 px | Central keep, towers |
| Builder Forge | 5×4 tiles | 160×128 px | Furnace, anvils |
| Workbench Grounds | 5×4 tiles | 160×128 px | Machinery, pipes |
| Library Archives | 5×4 tiles | 160×128 px | Books, dome |
| Watchtower Beacon | 3×6 tiles | 96×192 px | Tall tower |
| Marketplace | 6×4 tiles | 192×128 px | Stalls, awnings |

Each landmark should include:
- Slight perspective (top-down with hint of front face)
- Domain-colored accent elements
- Ambient detail (smoke, glow, movement suggestions)
- Clear silhouette when viewed at 100% zoom

---

## Animation Specifications

### Ambient Animations
| Element | Frames | Speed | Loop |
|---------|--------|-------|------|
| Water shimmer | 4 | 150ms | Yes |
| Torch flame | 4 | 100ms | Yes |
| Flag wave | 6 | 120ms | Yes |
| Smoke rise | 8 | 200ms | Yes |
| Forge glow | 4 | 200ms | Yes |
| Beacon pulse | 4 | 300ms | Yes |

### Agent Animations
| Animation | Frames | Speed | Loop |
|-----------|--------|-------|------|
| Idle | 2 | 500ms | Yes |
| Walk | 2 | 200ms | Yes |
| Action | 4 | 150ms | No |
| Arrive | 4 | 100ms | No |

---

## File Naming Conventions

### General Rules
- Lowercase with hyphens: `builder-forge.png`
- No spaces or underscores
- Descriptive but concise
- Include domain prefix where applicable

### Naming Patterns
```
tilesets:    {category}.png           → terrain.png
entities:    {type}-{domain}.png      → agent-planner.png
landmarks:   {domain}-{building}.png  → planner-castle.png
effects:     {effect-type}.png        → particles.png
maps:        {zone}.json              → kingdom.json
```

---

## Tiled Integration

### Export Settings
When exporting from Tiled to JSON:
1. Use "JSON map files (*.json)" format
2. Enable "Embed tilesets" option
3. Export tile layer data as CSV (readable) or Base64 (compact)
4. Include object layers for entity placement

### Layer Naming Convention
| Layer Name | Purpose | Type |
|------------|---------|------|
| `ground` | Base terrain | Tile Layer |
| `terrain-detail` | Grass/stone variations | Tile Layer |
| `paths` | Walking paths | Tile Layer |
| `water` | Water tiles | Tile Layer |
| `structures-base` | Building foundations | Tile Layer |
| `structures-top` | Building roofs/upper parts | Tile Layer |
| `decorations` | Props, vegetation | Tile Layer |
| `collision` | Walkability zones | Object Layer |
| `landmarks` | Landmark placement markers | Object Layer |
| `spawn-points` | Agent spawn locations | Object Layer |
| `routes` | Agent patrol paths | Object Layer |

### Object Properties
Landmark objects should include custom properties:
```json
{
  "name": "planner-castle",
  "type": "landmark",
  "properties": {
    "domain": "planner",
    "interactive": true,
    "landmarkId": "landmark-planner-hq"
  }
}
```

---

## Quality Checklist

Before submitting assets, verify:

- [ ] Tile size is exactly 32×32 pixels
- [ ] No anti-aliasing on tile edges (clean pixel art)
- [ ] Transparency is PNG alpha, not matte color
- [ ] Colors match domain palette specifications
- [ ] Tileset fits 512×512 or smaller grid
- [ ] Animations have correct frame counts
- [ ] File names follow naming convention
- [ ] JSON metadata accompanies sprite sheets
- [ ] Tested import into Tiled works correctly

---

## Versioning

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2024-XX-XX | Initial specification |

---

## Contact

For questions about asset specifications:
- Create an issue in the repository
- Tag with `asset-pipeline` and `art` labels
