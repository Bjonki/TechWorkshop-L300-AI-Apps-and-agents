# World Assets - Landmarks

> Multi-tile sprites for domain headquarters and major structures.

## Status: Awaiting Production Assets

Landmarks are currently rendered using procedural silhouettes with domain-colored accents.

---

## Expected Files

| File | Footprint | Pixels | Description |
|------|-----------|--------|-------------|
| `planner-castle.png` | 6×5 tiles | 192×160 | Central keep with towers |
| `builder-forge.png` | 5×4 tiles | 160×128 | Furnace, anvils, smoke stacks |
| `workbench-grounds.png` | 5×4 tiles | 160×128 | Machinery, pipes, workshop |
| `library-archives.png` | 5×4 tiles | 160×128 | Books, dome, study |
| `watchtower-beacon.png` | 3×6 tiles | 96×192 | Tall observation tower |
| `marketplace-exchange.png` | 6×4 tiles | 192×128 | Stalls, awnings, hub |

---

## Landmark Specifications

Each landmark sprite should:

- Use **top-down perspective** with slight front-face hint
- Include **domain-colored accents** (see color palette below)
- Have **ambient details** (smoke, glow, movement suggestions)
- Maintain **clear silhouette** at 100% zoom (1 pixel = 1 display pixel)

---

## Domain Color Reference

| Domain | Primary | RGB Hex |
|--------|---------|---------|
| Planner (Castle) | Royal Blue | `#4169E1` |
| Builder (Forge) | Copper Orange | `#E07941` |
| Workbench (Lab) | Slate Gray | `#708090` |
| Library (Archives) | Forest Green | `#228844` |
| Watchtower (Beacon) | Crimson | `#DC143C` |
| Marketplace (Exchange) | Purple | `#9B59B6` |

---

## Asset Integration

Landmarks are loaded via `asset-loader.ts`:

```typescript
// Asset IDs
'landmark-planner'
'landmark-builder'
'landmark-workbench'
'landmark-library'
'landmark-watchtower'
'landmark-marketplace'
```

When a landmark sprite isn't available, the renderer falls back to procedural silhouettes defined in `kingdom-world-data.ts`.

---

## Creating Landmark Art

1. **Grid Template**: Start with a transparent canvas at the pixel size above
2. **Tile Boundaries**: Draw faint 32px grid for reference (remove before export)
3. **Base Structure**: Block in the main building shapes
4. **Domain Elements**: Add signature colors and themed details
5. **Ambient Details**: Add subtle animation hints (static, but suggesting motion)
6. **Export**: PNG with transparency, no compression artifacts

---

## Related Documentation

- [Asset Production Contract](../ASSET_PRODUCTION_CONTRACT.md)
- Landmark Generation: `frontend/src/lib/kingdom-world-data.ts`
