# World Assets - Tilesets

> Pixel art tilesets for the Agent Kingdom World terrain, structures, and decorations.

## Status: Awaiting Production Assets

The renderer currently uses **procedural graphics** but is ready to accept sprite-based tilesets.

---

## Expected Files

| File | Size | Description |
|------|------|-------------|
| `terrain.png` | 512×512 | Ground tiles (grass, stone, water, paths) |
| `terrain.json` | - | Tiled tileset definition |
| `structures.png` | 512×512 | Building tiles (walls, roofs, doors) |
| `structures.json` | - | Tiled tileset definition |
| `decorations.png` | 256×256 | Props and vegetation |
| `decorations.json` | - | Tiled tileset definition |

---

## Tile Specifications

- **Tile Size**: 32×32 pixels
- **Format**: PNG with transparency
- **Grid**: 16×16 tiles per sheet (max)
- **Margin/Spacing**: 0px

See [ASSET_PRODUCTION_CONTRACT.md](../ASSET_PRODUCTION_CONTRACT.md) for full specifications.

---

## Adding Tilesets

1. Create tileset following the production contract specs
2. Save PNG to this directory
3. Create matching `.json` for Tiled compatibility
4. Test with `npm run dev` - assets load automatically

---

## Related Documentation

- [Asset Production Contract](../ASSET_PRODUCTION_CONTRACT.md)
- [Tiled Integration Guide](../TILED_INTEGRATION.md)
