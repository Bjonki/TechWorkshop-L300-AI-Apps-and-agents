# World Assets - Maps

> Tiled Map Editor exports for the Agent Kingdom World layout.

## Status: Awaiting Map Design

The world currently uses **procedural generation**. Tiled maps will provide exact artist-controlled placement.

---

## Expected Files

| File | Purpose |
|------|---------|
| `kingdom.tiled-project` | Tiled project file |
| `kingdom.tmx` | Tiled source map (editable) |
| `kingdom.json` | Exported JSON (runtime) |

### Zones Subdirectory
```
zones/
├── planner-domain.tmx
├── builder-domain.tmx
├── workbench-domain.tmx
├── library-domain.tmx
├── watchtower-domain.tmx
└── marketplace-domain.tmx
```

---

## Map Specifications

| Property | Value |
|----------|-------|
| Grid Size | 100×56 tiles |
| Tile Size | 32×32 pixels |
| Orientation | Orthogonal |
| Export Format | JSON with embedded tilesets |

---

## Layer Structure

When creating maps in Tiled, use this layer structure:

1. `ground` - Base terrain (Tile Layer)
2. `terrain-detail` - Variations (Tile Layer)
3. `water` - Water surfaces (Tile Layer)
4. `paths` - Walking paths (Tile Layer)
5. `structures-base` - Building foundations (Tile Layer)
6. `structures-top` - Roofs, upper parts (Tile Layer)
7. `decorations` - Props (Tile Layer)
8. `collision` - Walkability (Object Layer)
9. `landmarks` - Landmark markers (Object Layer)
10. `spawn-points` - Agent spawns (Object Layer)
11. `routes` - Patrol paths (Object Layer)

---

## Related Documentation

- [Tiled Integration Guide](../TILED_INTEGRATION.md) - Full setup instructions
- [Asset Production Contract](../ASSET_PRODUCTION_CONTRACT.md)
