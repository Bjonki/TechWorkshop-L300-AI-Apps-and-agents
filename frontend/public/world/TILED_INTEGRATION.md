# Tiled Map Editor Integration

> Integration guide for using [Tiled Map Editor](https://www.mapeditor.org/) with the Agent Kingdom World.

---

## Overview

The Agent Kingdom World supports importing maps created in Tiled Map Editor. This allows artists and level designers to visually design the world layout while maintaining compatibility with the PixiJS renderer.

---

## Setup

### 1. Install Tiled
Download from [mapeditor.org](https://www.mapeditor.org/) (free, open source).

### 2. Create Project
Create a new Tiled project at:
```
public/world/maps/kingdom.tiled-project
```

### 3. Configure Grid
| Setting | Value |
|---------|-------|
| Orientation | Orthogonal |
| Tile Width | 32 px |
| Tile Height | 32 px |
| Map Width | 100 tiles |
| Map Height | 56 tiles |

---

## Tileset Setup

### Creating Tilesets
1. **File → New → New Tileset**
2. Set:
   - Name: `terrain` (or `structures`, `decorations`)
   - Type: Based on Tileset Image
   - Source: `../tilesets/terrain.png`
   - Tile width: 32
   - Tile height: 32
   - Margin: 0
   - Spacing: 0
3. **Save as**: `terrain.tsx` (Tiled tileset format)

### Tileset Properties
Add custom properties to tilesets:
| Property | Type | Purpose |
|----------|------|---------|
| `category` | string | `terrain`, `structures`, `decorations` |
| `autotile` | bool | Whether to use auto-tiling rules |

### Tile Properties
Individual tiles can have properties:
| Property | Type | Purpose |
|----------|------|---------|
| `walkable` | bool | Can agents walk on this tile? |
| `domain` | string | Associated domain (planner, builder, etc.) |
| `depth` | int | Rendering depth offset |
| `animated` | bool | Has animation frames |
| `animationSpeed` | int | Milliseconds per frame |

---

## Layer Structure

### Required Tile Layers
Create these layers (bottom to top):

```
└── Map
    ├── ground           (Tile Layer) - Base grass/stone
    ├── terrain-detail   (Tile Layer) - Terrain variations  
    ├── water            (Tile Layer) - Water surfaces
    ├── paths            (Tile Layer) - Walking paths
    ├── structures-base  (Tile Layer) - Building foundations
    ├── structures-top   (Tile Layer) - Roofs, upper walls
    ├── decorations      (Tile Layer) - Props, plants
    ├── collision        (Object Layer) - Walkability zones
    ├── landmarks        (Object Layer) - Landmark placements
    ├── spawn-points     (Object Layer) - Agent spawns
    └── routes           (Object Layer) - Patrol paths
```

### Layer Properties
| Property | Type | Purpose |
|----------|------|---------|
| `visible` | bool | Render this layer |
| `opacity` | float | Layer transparency (0-1) |
| `parallax` | point | Parallax scroll factor |
| `depth` | int | Rendering order override |

---

## Object Layers

### Collision Layer
Define walkable areas using rectangle objects:
- **Solid**: Agents cannot pass (walls, water)
- **Walkable**: Agents can traverse
- Draw rectangles or polygons over impassable areas

Properties:
| Property | Type | Values |
|----------|------|--------|
| `type` | string | `solid`, `walkable`, `slow` |
| `domain` | string | Restrict to specific domain agents |

### Landmarks Layer
Place landmark markers:
1. Create rectangle objects matching landmark footprint
2. Set object Type to `landmark`
3. Add custom properties:

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `domain` | string | Yes | planner, builder, workbench, library, watchtower, marketplace |
| `landmarkId` | string | Yes | Unique ID for linking |
| `interactive` | bool | No | Can agents interact? |
| `spriteKey` | string | No | Override sprite if not using domain default |

### Spawn Points Layer  
Mark where agents appear:
1. Create point objects at spawn locations
2. Set Type to `spawn`
3. Add properties:

| Property | Type | Description |
|----------|------|-------------|
| `agentType` | string | Type of agent spawned here |
| `domain` | string | Domain affiliation |
| `initialDirection` | string | down, left, right, up |

### Routes Layer
Define agent movement paths:
1. Create polyline objects
2. Set Type to `route`
3. Properties:

| Property | Type | Description |
|----------|------|-------------|
| `routeId` | string | Unique route identifier |
| `bidirectional` | bool | Agents can traverse either way |
| `domain` | string | Which domain uses this route |

---

## Domain Zones

Define domain territories using Object Layer shapes:

1. Create Object Layer named `zones`
2. Draw polygon for each domain area
3. Set properties:

| Property | Type | Description |
|----------|------|-------------|
| `type` | string | Always `domain-zone` |
| `domain` | string | Domain that controls this area |
| `name` | string | Display name for zone |
| `primary` | bool | Is this the domain's headquarters? |

Example zones:
- **Planner Domain**: Northwest central (castle area)
- **Builder Domain**: East cliff (forge area)
- **Workbench Grounds**: Northeast
- **Library Domain**: South center
- **Watchtower**: High points with visibility
- **Marketplace**: Central hub

---

## Export Configuration

### JSON Export (Runtime)
1. **File → Export As**
2. Format: **JSON map files (*.json)**
3. Save to: `public/world/maps/kingdom.json`

### Export Options
Enable these settings:
- [x] Embed tilesets
- [x] Resolve object types and properties
- [ ] Minimize output (keep readable for debugging)

### Tileset Embedding
When "Embed tilesets" is enabled, the JSON includes:
```json
{
  "tilesets": [{
    "firstgid": 1,
    "image": "../tilesets/terrain.png",
    "imageheight": 512,
    "imagewidth": 512,
    "tilecount": 256,
    "tileheight": 32,
    "tilewidth": 32,
    "tiles": [
      { "id": 0, "properties": [...] },
      ...
    ]
  }]
}
```

---

## World Renderer Integration

The world renderer reads Tiled JSON maps through the asset loader:

### Loading Map
```typescript
import { loadAsset, isAssetLoaded, shouldUseProcedural } from '@/lib/asset-loader';

async function loadWorld() {
  await loadAsset('map-kingdom');
  
  if (shouldUseProcedural('map-kingdom')) {
    // Use procedural generation
    const worldData = generateProceduralWorld();
    renderWorld(worldData);
  } else {
    // Use Tiled map
    const mapData = /* loaded JSON */;
    renderTiledMap(mapData);
  }
}
```

### Parsing Tiled JSON
```typescript
interface TiledMap {
  width: number;
  height: number;
  tilewidth: number;
  tileheight: number;
  layers: TiledLayer[];
  tilesets: TiledTileset[];
}

interface TiledLayer {
  id: number;
  name: string;
  type: 'tilelayer' | 'objectgroup';
  data?: number[];        // For tile layers
  objects?: TiledObject[]; // For object layers
  visible: boolean;
  opacity: number;
  properties?: TiledProperty[];
}

interface TiledObject {
  id: number;
  name: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  visible: boolean;
  properties?: TiledProperty[];
  polyline?: { x: number; y: number }[];
  polygon?: { x: number; y: number }[];
}

interface TiledProperty {
  name: string;
  type: 'string' | 'int' | 'float' | 'bool' | 'color' | 'file' | 'object';
  value: string | number | boolean;
}
```

### Converting to World Data
```typescript
function tiledToWorldData(map: TiledMap): WorldData {
  const tiles: TileData[][] = [];
  const landmarks: LandmarkData[] = [];
  
  // Convert tile layers
  const groundLayer = map.layers.find(l => l.name === 'ground');
  if (groundLayer?.data) {
    for (let y = 0; y < map.height; y++) {
      tiles[y] = [];
      for (let x = 0; x < map.width; x++) {
        const tileId = groundLayer.data[y * map.width + x];
        tiles[y][x] = { type: getTileType(tileId), ... };
      }
    }
  }
  
  // Extract landmarks from object layer
  const landmarkLayer = map.layers.find(l => l.name === 'landmarks');
  landmarkLayer?.objects?.forEach(obj => {
    landmarks.push({
      id: getProperty(obj, 'landmarkId'),
      domain: getProperty(obj, 'domain'),
      x: Math.floor(obj.x / map.tilewidth),
      y: Math.floor(obj.y / map.tileheight),
      width: Math.floor(obj.width / map.tilewidth),
      height: Math.floor(obj.height / map.tileheight),
    });
  });
  
  return { tiles, landmarks, ... };
}
```

---

## Workflow Summary

### Initial Setup (One Time)
1. Install Tiled Map Editor
2. Create project in `public/world/maps/`
3. Import tilesets when created
4. Configure map dimensions (100×56 @ 32px)
5. Create layer structure

### Design Workflow
1. Paint terrain tiles on appropriate layers
2. Place structure tiles for buildings
3. Add decoration tiles for details
4. Mark collision zones
5. Place landmark objects with properties
6. Define spawn points
7. Draw agent routes

### Export Workflow
1. Save `.tmx` source file
2. Export to `kingdom.json`
3. Test in dev environment
4. Commit both `.tmx` and `.json`

### Testing
```bash
cd frontend
npm run dev
# Navigate to /kingdom-world
# Map should load if JSON exists, fallback to procedural if not
```

---

## Troubleshooting

### Map Doesn't Load
- Check `kingdom.json` exists in `public/world/maps/`
- Verify JSON is valid (try online validator)
- Check browser console for load errors

### Tiles Missing
- Verify tileset image paths are relative
- Check `../tilesets/terrain.png` resolves correctly
- Ensure tileset is embedded in export

### Objects Not Appearing
- Confirm object layer is exported
- Check object `type` matches expected values
- Verify required properties are set

### Performance Issues
- Reduce number of layers if possible
- Combine similar tile layers
- Use tile batching in renderer

---

## References

- [Tiled Documentation](https://doc.mapeditor.org/)
- [Tiled JSON Format](https://doc.mapeditor.org/en/stable/reference/json-map-format/)
- [PixiJS Textures](https://pixijs.com/guides/components/textures)
