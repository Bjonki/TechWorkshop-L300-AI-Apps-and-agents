# Pixel-Art Asset Pipeline Plan

> **Document Version**: 1.0  
> **Status**: Planning Phase  
> **Created**: 2026-03-08  
> **Type**: Safe Asset Pipeline Preparation  
> **Target Tool**: Aseprite

---

## 1. Goal

Prepare the repository for a future Aseprite-driven pixel-art workflow for the Kingdom view, without requiring real art assets or breaking existing frontend behavior.

---

## 2. Context

### 2.1 Current State
The Kingdom view is a **top-down tile-based world** inspired by Zelda overworlds and RimWorld, rendered via PixiJS. The existing codebase uses **procedural graphics** (primitives drawn via PixiJS Graphics) with a well-documented asset pipeline ready to accept sprite-based assets.

### 2.2 Visual Style Target
| Aspect | Specification |
|--------|---------------|
| Perspective | Top-down with slight Z-hint |
| Style | Pixel art (clean, no anti-aliasing on edges) |
| Aesthetic | Fantasy kingdom with agent domains |
| Inspirations | Link's Awakening (2019), RimWorld, Stardew Valley |

### 2.3 What Aseprite Will Produce
- Terrain tiles (grass, stone, water, paths)
- Road tiles and variations
- Building sprites (domain headquarters)
- Agent sprites (4-directional, animated)
- Quest markers and status icons
- World decorations (trees, fountains, lamps)
- UI markers and badges (optional)

---

## 3. Asset Folder Structure

### 3.1 Recommended Structure (Already Exists)

The repository already has a comprehensive asset structure. **No changes required.**

```
frontend/public/world/
├── tilesets/
│   ├── terrain.png         # Ground tiles (grass, stone, water, paths)
│   ├── terrain.json         # Aseprite/Tiled metadata
│   ├── structures.png       # Building components
│   ├── structures.json
│   ├── decorations.png      # Props, vegetation
│   └── decorations.json
│
├── entities/
│   ├── agents/
│   │   ├── planner-agent.png
│   │   ├── builder-agent.png
│   │   ├── coder-agent.png
│   │   ├── docs-agent.png
│   │   ├── watcher-agent.png
│   │   └── router-agent.png
│   ├── agents.json           # Animation definitions
│   └── markers/
│       ├── status-icons.png
│       └── status-icons.json
│
├── landmarks/
│   ├── planner-castle.png
│   ├── builder-forge.png
│   ├── workbench-grounds.png
│   ├── library-archives.png
│   ├── watchtower-beacon.png
│   └── marketplace-exchange.png
│
├── maps/
│   ├── kingdom.tiled-project
│   ├── kingdom.tmx
│   ├── kingdom.json
│   └── zones/
│
├── effects/
│   ├── particles.png
│   ├── particles.json
│   ├── glows.png
│   └── transitions.png
│
├── ui/
│   ├── status-icons.png
│   ├── domain-badges.png
│   ├── tooltip-frames.png
│   └── minimap-icons.png
│
├── ASSET_PRODUCTION_CONTRACT.md   # Detailed specs (existing)
└── TILED_INTEGRATION.md           # Map editor guide (existing)
```

### 3.2 NEW: Aseprite Source Files Location

Add a **source files directory** for `.aseprite` files (not tracked in git by default):

```
frontend/assets-src/              # NEW: Aseprite working files
├── .gitignore                    # Ignore .aseprite files by default
├── ASEPRITE_WORKFLOW.md          # Artist workflow guide
├── terrain/
│   └── terrain.aseprite
├── structures/
│   └── structures.aseprite
├── agents/
│   ├── planner-agent.aseprite
│   ├── builder-agent.aseprite
│   └── ...
├── landmarks/
│   └── *.aseprite
├── decorations/
│   └── decorations.aseprite
├── ui/
│   └── ui-elements.aseprite
└── effects/
    └── particles.aseprite
```

**Rationale**: 
- Aseprite files can be large; keeping them separate allows optional tracking
- Artists can opt-in to committing source files via `.gitignore` override
- Exported PNGs go to `frontend/public/world/` for runtime consumption

---

## 4. Tile-Size Standard

### 4.1 Recommended Standard (Already Defined)

| Element | Size | Notes |
|---------|------|-------|
| **Base Tile** | 32×32 px | World grid unit |
| **Agent Frame** | 32×48 px | Extra height for top-down visibility |
| **Status Icons** | 16×16 px | UI overlays |
| **Domain Badges** | 24×24 px | Landmark badges |
| **Tileset Sheet** | 512×512 px max | 16×16 grid of tiles |

### 4.2 PixiJS Configuration Alignment
```typescript
// Already defined in kingdom-tilemap-types.ts
export const KINGDOM_MAP_CONFIG = {
  width: 100,        // tiles wide
  height: 56,        // tiles tall
  tileSize: 32,      // pixels per tile
  // ...
};
```

**No changes required** — the 32px standard is already in use.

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
| Agent sprites | `{role}-agent.png` | `planner-agent.png` |
| Landmarks | `{domain}-{building}.png` | `builder-forge.png` |
| Effects | `{effect-type}.png` | `particles.png` |
| UI elements | `{element-type}.png` | `status-icons.png` |
| Maps | `{zone}.json` | `kingdom.json` |

### 5.3 Aseprite Source Files
```
{category}.aseprite         # Main working file
{category}-backup.aseprite  # Backup (if needed)
```

### 5.4 Exported Sprite Sheets
When exporting animated sprites from Aseprite:
```
{name}.png                  # Sprite sheet image
{name}.json                 # Aseprite JSON (Array format)
```

---

## 6. Export Conventions

### 6.1 Static PNG Export
For non-animated tiles and decorations:
1. File → Export → Save As...
2. Format: PNG
3. Settings:
   - Color Mode: RGBA
   - No anti-aliasing
   - No scaling

### 6.2 Animated Sprite Sheet Export (PNG + JSON)

For agents and animated elements, use Aseprite's **Export Sprite Sheet**:

1. File → Export Sprite Sheet
2. Settings:
   - **Layout**: By Rows
   - **Sheet Type**: Packed (or By Rows for simple animations)
   - **Constraints**: Fixed width (match spec, e.g., 128px for 4-frame agent)
3. **Output**:
   - Enable "JSON Data"
   - Format: **Array** (simpler for PixiJS parsing)
   - Meta → Frame Tags: Include
4. Save both `.png` and `.json` to `frontend/public/world/{category}/`

### 6.3 JSON Format Example (Aseprite Array Style)
```json
{
  "frames": [
    {
      "filename": "planner-agent 0.aseprite",
      "frame": { "x": 0, "y": 0, "w": 32, "h": 48 },
      "duration": 500
    },
    {
      "filename": "planner-agent 1.aseprite",
      "frame": { "x": 32, "y": 0, "w": 32, "h": 48 },
      "duration": 200
    }
  ],
  "meta": {
    "frameTags": [
      { "name": "idle", "from": 0, "to": 1, "direction": "forward" },
      { "name": "walk", "from": 2, "to": 3, "direction": "forward" }
    ],
    "size": { "w": 128, "h": 192 }
  }
}
```

### 6.4 Placeholder Strategy

Until real art exists, the system uses **procedural fallbacks**. No placeholder PNGs are required.

**How it works** (already implemented in `asset-loader.ts`):
1. `AssetLoader.load()` attempts to fetch the PNG
2. On 404/failure, `createProceduralFallback()` generates a colored rectangle
3. Frontend renders without visual breakage

**To add explicit placeholders later** (optional):
```
frontend/public/world/tilesets/placeholder-terrain.png
frontend/public/world/entities/placeholder-agent.png
```

These can be simple 1px magenta or checkerboard images for visibility testing.

---

## 7. PixiJS Consumption Points

The asset loader is already configured to consume these assets. Here's where PixiJS will load them:

### 7.1 Asset Loader (`frontend/src/lib/asset-loader.ts`)
```typescript
// Already configured paths:
ASSET_PATHS.tilesets.terrain     // '/world/tilesets/terrain.png'
ASSET_PATHS.entities.agents      // '/world/entities/agents.png'
ASSET_PATHS.landmarks.planner    // '/world/landmarks/planner-castle.png'
```

### 7.2 Tilemap Renderer (`frontend/src/lib/kingdom-tilemap-renderer.ts`)
- Renders terrain, districts, roads, decorations using tile IDs
- Ready to swap from `Graphics` primitives to sprite-based rendering

### 7.3 Integration Layer (`frontend/src/lib/integration/`)
- `renderAgentsFromViewModel()` — Agent sprites
- `renderMarkersFromViewModel()` — Status markers
- Currently uses procedural shapes; will use sprites when available

### 7.4 Visual Helpers (`frontend/src/lib/kingdom-visual-helpers.ts`)
- `renderDistrictZone()`, `renderRoadPath()`, `renderAgentPresence()`
- Each has a `useSpriteAssets: boolean` flag (conceptual — extend as needed)

---

## 8. Package Scripts (Future)

Add these npm scripts when the art workflow is active:

```json
{
  "scripts": {
    "assets:check": "node scripts/check-assets.js",
    "assets:validate": "node scripts/validate-tileset.js",
    "assets:dev-placeholders": "node scripts/generate-placeholders.js"
  }
}
```

**Do not add yet** — wait until assets are being produced.

### 8.1 Future Script Ideas

| Script | Purpose |
|--------|---------|
| `check-assets.js` | Verify all expected PNGs exist |
| `validate-tileset.js` | Check tileset dimensions match spec |
| `generate-placeholders.js` | Create magenta placeholder sprites |
| `watch-assets.sh` | Watch Aseprite folder and auto-export |

---

## 9. Keeping the Pipeline Optional

### 9.1 For Developers Without Aseprite
- **No build dependency on art tools**
- Procedural fallbacks render automatically
- `npm run dev` works without any PNGs

### 9.2 For Artists With Aseprite
1. Clone repo
2. Create working files in `frontend/assets-src/`
3. Export to `frontend/public/world/`
4. Test with `npm run dev`

### 9.3 Git Handling
```gitignore
# In frontend/assets-src/.gitignore
*.aseprite
*.ase
!.gitkeep

# Optional: allow tracking source files
# Remove the above lines if committing source art
```

---

## 10. Related Documentation

| Document | Purpose |
|----------|---------|
| [ASSET_PRODUCTION_CONTRACT.md](../frontend/public/world/ASSET_PRODUCTION_CONTRACT.md) | Full technical specifications |
| [TILED_INTEGRATION.md](../frontend/public/world/TILED_INTEGRATION.md) | Map editor workflow |
| [AGENT-KINGDOM-WORLD-ARCHITECTURE.md](./AGENT-KINGDOM-WORLD-ARCHITECTURE.md) | Overall system design |
| [FRONTEND-MODERNIZATION-PLAN.md](./FRONTEND-MODERNIZATION-PLAN.md) | Roadmap context |

---

## 11. Non-Blocking Checklist

Verify these before modifying any existing files:

- [x] Folder structure already exists (`frontend/public/world/`)
- [x] Tile size standard defined (32×32px)
- [x] Asset loader configured (`asset-loader.ts`)
- [x] Procedural fallbacks in place
- [x] PixiJS consumption points documented
- [ ] **No real art assets required yet**
- [ ] **No existing frontend behavior changed**

---

## 12. Summary

### Files Created
| File | Status |
|------|--------|
| `docs/PIXEL-ASSET-PIPELINE-PLAN.md` | ✅ Created (this document) |

### Files Modified
| File | Status |
|------|--------|
| (none) | No modifications required |

### Recommended Asset Structure
```
frontend/
├── assets-src/           # Aseprite source files (optional, gitignored)
└── public/world/         # Exported PNGs for runtime (existing)
    ├── tilesets/
    ├── entities/
    ├── landmarks/
    ├── maps/
    ├── effects/
    └── ui/
```

### Recommended Tile Standard
| Element | Size |
|---------|------|
| Base Tile | 32×32 px |
| Agent Frame | 32×48 px |
| Status Icons | 16×16 px |
| Badges | 24×24 px |
| Max Sheet Size | 512×512 px |

### Next Safe Step

**Create the `frontend/assets-src/` directory structure** with:
1. Empty directories matching the asset categories
2. A `.gitignore` to exclude `.aseprite` files
3. A `README.md` with quick-start instructions for artists

This prepares the workspace without affecting any runtime code.

---

## Appendix A: Aseprite Export Quick Reference

### Tileset Export
```
File → Export Sprite Sheet
├── Layout: By Rows
├── Sheet Type: Fixed Size (512×512)
├── Constraints: 16 columns
├── Output: terrain.png
└── JSON: terrain.json (Hash format)
```

### Animated Agent Export
```
File → Export Sprite Sheet
├── Layout: By Rows
├── Sheet Type: By Rows
├── Columns per Row: 4
├── Output: planner-agent.png
└── JSON: planner-agent.json (Array format)
```

### Export Settings for Tiled Compatibility
- Margin: 0px
- Spacing: 0px
- Border Padding: 0px (no bleeding)
- Trim: Off (preserve full frame sizes)

---

## Appendix B: Color Palette Reference

Domain colors for visual consistency (from existing spec):

| Domain | Primary | Hex |
|--------|---------|-----|
| Planner | Royal Blue | `#4169E1` |
| Builder | Copper Orange | `#E07941` |
| Workbench | Slate Gray | `#708090` |
| Library | Forest Green | `#228844` |
| Watchtower | Crimson | `#DC143C` |
| Marketplace | Purple | `#9B59B6` |
