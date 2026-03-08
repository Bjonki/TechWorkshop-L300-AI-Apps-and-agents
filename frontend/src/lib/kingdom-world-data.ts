/**
 * Kingdom World Map Definition
 * 
 * Hand-authored sample world for the Agent Kingdom.
 * Defines terrain, landmarks, and structure placement.
 * 
 * Part of Phase 4.1 (Tile World Foundation).
 */

import { 
  WorldMap, 
  TileLayer, 
  ObjectLayer, 
  Landmark, 
  TilesetReference,
  getTileIndex 
} from './tile-types';
import { TILES } from './tile-palette';

// ============================================================
// WORLD CONFIGURATION
// ============================================================

/** World dimensions in tiles */
export const KINGDOM_CONFIG = {
  // Map size
  width: 100,          // tiles (100 * 32 = 3200px)
  height: 56,          // tiles (56 * 32 = 1792px)
  tileSize: 32,
  
  // Sky and terrain proportions
  skyHeight: 20,       // tiles of sky
  groundLevel: 40,     // y-tile where ground starts
  groundDepth: 16,     // tiles of underground
  
  // Cliff/platform
  cliffY: 30,          // elevated platform level
  cliffStartX: 10,
  cliffEndX: 90,
  
  // Colors
  skyGradientTop: 0x0d0f1a,
  skyGradientMid: 0x152238,
  skyGradientBottom: 0x1e3a5f,
};

// ============================================================
// LANDMARK DEFINITIONS
// ============================================================

export const KINGDOM_LANDMARKS: Landmark[] = [
  // -------- PLANNER DOMAIN (The Castle) --------
  {
    id: 'planner-castle',
    name: 'The Strategium',
    domain: 'planner',
    tileX: 45,
    tileY: 22,
    tileWidth: 12,
    tileHeight: 18,
    style: 'castle',
    primaryColor: 0x7c3aed,   // Purple
    accentColor: 0xa78bfa,
    floors: 4,
    description: 'Central command where the Lord Strategist orchestrates kingdom operations.',
    entrances: [
      { id: 'main-gate', name: 'Main Gate', tileX: 6, tileY: 17, direction: 'down' },
    ],
    rooms: [
      { id: 'throne', name: 'Throne Room', floor: 0, localX: 2, localY: 12, width: 8, height: 5 },
      { id: 'war-table', name: 'War Table', floor: 1, localX: 2, localY: 7, width: 8, height: 4 },
      { id: 'tower', name: 'Command Tower', floor: 3, localX: 4, localY: 0, width: 4, height: 4 },
    ],
  },
  
  // -------- BUILDER DOMAIN (The Forge) --------
  {
    id: 'builder-forge',
    name: 'The Great Forge',
    domain: 'builder',
    tileX: 70,
    tileY: 28,
    tileWidth: 14,
    tileHeight: 12,
    style: 'forge',
    primaryColor: 0xf59e0b,   // Amber
    accentColor: 0xfbbf24,
    floors: 2,
    description: 'Where Master Builder and smiths craft solutions from raw requirements.',
    entrances: [
      { id: 'forge-door', name: 'Forge Door', tileX: 7, tileY: 11, direction: 'down' },
    ],
    rooms: [
      { id: 'anvil-hall', name: 'Anvil Hall', floor: 0, localX: 1, localY: 6, width: 12, height: 5 },
      { id: 'smeltery', name: 'Smeltery', floor: 0, localX: 1, localY: 1, width: 6, height: 4 },
      { id: 'blueprint', name: 'Blueprint Room', floor: 1, localX: 7, localY: 1, width: 6, height: 4 },
    ],
  },
  
  // -------- WORKBENCH DOMAIN (Testing Grounds) --------
  {
    id: 'workbench-grounds',
    name: 'The Proving Grounds',
    domain: 'workbench',
    tileX: 15,
    tileY: 28,
    tileWidth: 14,
    tileHeight: 12,
    style: 'workshop',
    primaryColor: 0xef4444,   // Red
    accentColor: 0xf87171,
    floors: 2,
    description: 'Where creations are tested, debugged, and refined to perfection.',
    entrances: [
      { id: 'workshop-door', name: 'Workshop Entrance', tileX: 7, tileY: 11, direction: 'down' },
    ],
    rooms: [
      { id: 'test-arena', name: 'Test Arena', floor: 0, localX: 1, localY: 6, width: 12, height: 5 },
      { id: 'debug-lab', name: 'Debug Laboratory', floor: 1, localX: 1, localY: 1, width: 12, height: 4 },
    ],
  },
  
  // -------- LIBRARY (Knowledge Repository) --------
  {
    id: 'library-archives',
    name: 'The Grand Archives',
    domain: 'library',
    tileX: 5,
    tileY: 24,
    tileWidth: 8,
    tileHeight: 16,
    style: 'library',
    primaryColor: 0x3b82f6,   // Blue
    accentColor: 0x60a5fa,
    floors: 5,
    description: 'Repository of all kingdom knowledge, patterns, and learnings.',
    entrances: [
      { id: 'archive-door', name: 'Archive Door', tileX: 4, tileY: 15, direction: 'down' },
    ],
    rooms: [
      { id: 'reading', name: 'Reading Hall', floor: 0, localX: 1, localY: 11, width: 6, height: 4 },
      { id: 'stacks', name: 'Book Stacks', floor: 1, localX: 1, localY: 6, width: 6, height: 4 },
      { id: 'restricted', name: 'Restricted Section', floor: 2, localX: 1, localY: 1, width: 6, height: 4 },
    ],
  },
  
  // -------- WATCHTOWER (Monitoring) --------
  {
    id: 'watchtower',
    name: 'The Beacon',
    domain: 'watchtower',
    tileX: 88,
    tileY: 18,
    tileWidth: 6,
    tileHeight: 22,
    style: 'tower',
    primaryColor: 0x22c55e,   // Green
    accentColor: 0x4ade80,
    floors: 6,
    description: 'Ever-watchful sentinel monitoring all kingdom activities.',
    entrances: [
      { id: 'tower-base', name: 'Tower Base', tileX: 3, tileY: 21, direction: 'down' },
    ],
    rooms: [
      { id: 'signal-room', name: 'Signal Room', floor: 5, localX: 1, localY: 0, width: 4, height: 3 },
      { id: 'watch-deck', name: 'Watch Deck', floor: 4, localX: 1, localY: 3, width: 4, height: 3 },
    ],
  },
  
  // -------- MARKETPLACE (Exchange Hub) --------
  {
    id: 'marketplace',
    name: 'The Exchange',
    domain: 'marketplace',
    tileX: 58,
    tileY: 32,
    tileWidth: 10,
    tileHeight: 8,
    style: 'market',
    primaryColor: 0xd4a853,   // Gold
    accentColor: 0xfcd34d,
    floors: 1,
    description: 'Where agents exchange information, services, and resources.',
    entrances: [
      { id: 'market-left', name: 'West Gate', tileX: 0, tileY: 7, direction: 'left' },
      { id: 'market-right', name: 'East Gate', tileX: 9, tileY: 7, direction: 'right' },
    ],
    rooms: [
      { id: 'trading-floor', name: 'Trading Floor', floor: 0, localX: 1, localY: 2, width: 8, height: 5 },
    ],
  },
];

// ============================================================
// TERRAIN GENERATION
// ============================================================

/**
 * Generate the sky layer (non-solid background)
 */
export function generateSkyLayer(): TileLayer {
  const { width, height, groundLevel, skyGradientTop, skyGradientMid, skyGradientBottom } = KINGDOM_CONFIG;
  const data: number[] = new Array(width * height).fill(TILES.AIR);
  
  // Fill sky tiles (using gradient zones)
  for (let y = 0; y < groundLevel; y++) {
    for (let x = 0; x < width; x++) {
      const idx = getTileIndex(x, y, width);
      
      // Sky gradient (top to bottom)
      if (y < 8) {
        data[idx] = TILES.SKY_DARK;
      } else if (y < 20) {
        data[idx] = TILES.SKY_MID;
      } else {
        data[idx] = TILES.SKY_LIGHT;
      }
    }
  }
  
  return {
    name: 'sky',
    type: 'background',
    width,
    height,
    data,
    visible: true,
    opacity: 1,
  };
}

/**
 * Generate the terrain layer (ground, cliffs, platforms)
 * Enhanced with better visual composition and depth
 */
export function generateTerrainLayer(): TileLayer {
  const { width, height, groundLevel, cliffY, cliffStartX, cliffEndX } = KINGDOM_CONFIG;
  const data: number[] = new Array(width * height).fill(TILES.AIR);
  
  // Main ground with varied depth
  for (let y = groundLevel; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = getTileIndex(x, y, width);
      const depth = y - groundLevel;
      
      if (y === groundLevel) {
        // Grass surface
        data[idx] = TILES.GRASS_TOP;
      } else if (depth < 2) {
        // Dirt layer
        data[idx] = TILES.DIRT;
      } else if (depth < 4) {
        // Dirt/stone transition - add some variation
        data[idx] = (x + y) % 3 === 0 ? TILES.STONE_MOSSY : TILES.DIRT;
      } else if (depth < 8) {
        // Upper stone layer with variation
        data[idx] = (x * y) % 5 === 0 ? TILES.STONE_DARK : TILES.STONE;
      } else {
        // Deep stone
        data[idx] = TILES.STONE_DARK;
      }
    }
  }
  
  // Elevated cliff/platform with foundation support
  for (let y = cliffY; y < groundLevel; y++) {
    for (let x = cliffStartX; x < cliffEndX; x++) {
      const idx = getTileIndex(x, y, width);
      const depthFromTop = y - cliffY;
      
      if (y === cliffY) {
        // Platform surface with grass
        data[idx] = TILES.DIRT_GRASS;
      } else if (depthFromTop < 2) {
        // Shallow foundation
        data[idx] = TILES.STONE_BRICK;
      } else {
        // Support structure with pattern
        const isCorner = x < cliffStartX + 3 || x >= cliffEndX - 3;
        if (isCorner) {
          // Stone pillars at edges
          data[idx] = TILES.STONE_DARK;
        } else if ((x - cliffStartX) % 8 < 2) {
          // Support columns throughout
          data[idx] = TILES.STONE_BRICK;
        } else {
          // Fill between supports
          data[idx] = TILES.STONE;
        }
      }
    }
  }
  
  // Left cliff edge - stepped slope
  for (let edgeY = cliffY; edgeY < groundLevel; edgeY++) {
    const depth = edgeY - cliffY;
    const slopeWidth = Math.min(depth + 1, 4);
    
    for (let offset = 0; offset < slopeWidth; offset++) {
      const x = cliffStartX - 1 - offset;
      if (x >= 0) {
        const idx = getTileIndex(x, edgeY, width);
        if (offset === 0) {
          data[idx] = edgeY === cliffY ? TILES.DIRT_GRASS : TILES.STONE_MOSSY;
        } else {
          data[idx] = TILES.STONE_MOSSY;
        }
      }
    }
  }
  
  // Right cliff edge - stepped slope
  for (let edgeY = cliffY; edgeY < groundLevel; edgeY++) {
    const depth = edgeY - cliffY;
    const slopeWidth = Math.min(depth + 1, 4);
    
    for (let offset = 0; offset < slopeWidth; offset++) {
      const x = cliffEndX + offset;
      if (x < width) {
        const idx = getTileIndex(x, edgeY, width);
        if (offset === 0) {
          data[idx] = edgeY === cliffY ? TILES.DIRT_GRASS : TILES.STONE_MOSSY;
        } else {
          data[idx] = TILES.STONE_MOSSY;
        }
      }
    }
  }
  
  // Add small terrain variations/hills
  const hillPositions = [
    { x: 2, y: groundLevel - 2, width: 4 },
    { x: 95, y: groundLevel - 2, width: 4 },
  ];
  
  for (const hill of hillPositions) {
    for (let hy = 0; hy < 2; hy++) {
      for (let hx = 0; hx < hill.width; hx++) {
        const wx = hill.x + hx;
        const wy = hill.y + hy;
        if (wx >= 0 && wx < width && wy >= 0 && wy < groundLevel) {
          const idx = getTileIndex(wx, wy, width);
          data[idx] = hy === 0 ? TILES.GRASS_TOP : TILES.DIRT;
        }
      }
    }
  }
  
  return {
    name: 'terrain',
    type: 'terrain',
    width,
    height,
    data,
    visible: true,
    opacity: 1,
  };
}

/**
 * Generate the structures layer (landmarks, buildings)
 */
export function generateStructuresLayer(): TileLayer {
  const { width, height } = KINGDOM_CONFIG;
  const data: number[] = new Array(width * height).fill(TILES.AIR);
  
  // Place landmarks
  for (const landmark of KINGDOM_LANDMARKS) {
    placeLandmark(data, width, landmark);
  }
  
  return {
    name: 'structures',
    type: 'structures',
    width,
    height,
    data,
    visible: true,
    opacity: 1,
  };
}

/**
 * Place a landmark building into the tile array
 * Enhanced with domain-specific architectural silhouettes
 */
function placeLandmark(data: number[], mapWidth: number, lm: Landmark): void {
  const { tileX, tileY, tileWidth, tileHeight, style, domain } = lm;
  
  // Select wall/roof tiles based on style
  let wallTile: number = TILES.WALL_STONE;
  let roofTile: number = TILES.ROOF_TILE;
  let floorTile: number = TILES.FLOOR_STONE;
  
  switch (style) {
    case 'castle':
      wallTile = TILES.WALL_STONE;
      roofTile = TILES.ROOF_TILE;
      break;
    case 'forge':
      wallTile = TILES.WALL_BRICK;
      roofTile = TILES.ROOF_METAL;
      break;
    case 'workshop':
      wallTile = TILES.WALL_WOOD;
      roofTile = TILES.ROOF_SHINGLE;
      break;
    case 'library':
      wallTile = TILES.WALL_STONE;
      roofTile = TILES.ROOF_TILE;
      break;
    case 'tower':
      wallTile = TILES.STONE_BRICK;
      roofTile = TILES.ROOF_METAL;
      break;
    case 'market':
      wallTile = TILES.WALL_WOOD;
      roofTile = TILES.PLATFORM_WOOD;
      break;
  }
  
  // Domain-specific building generation
  switch (domain) {
    case 'planner':
      placeCastleBuilding(data, mapWidth, lm, wallTile, roofTile, floorTile);
      break;
    case 'builder':
      placeForgeBuilding(data, mapWidth, lm, wallTile, roofTile, floorTile);
      break;
    case 'workbench':
      placeWorkshopBuilding(data, mapWidth, lm, wallTile, roofTile, floorTile);
      break;
    case 'library':
      placeLibraryBuilding(data, mapWidth, lm, wallTile, roofTile, floorTile);
      break;
    case 'watchtower':
      placeTowerBuilding(data, mapWidth, lm, wallTile, roofTile, floorTile);
      break;
    case 'marketplace':
      placeMarketBuilding(data, mapWidth, lm, wallTile, roofTile, floorTile);
      break;
    default:
      placeGenericBuilding(data, mapWidth, lm, wallTile, roofTile, floorTile);
  }
}

/**
 * Castle - Scholarly/arcane tower with spires and battlements
 */
function placeCastleBuilding(
  data: number[], mapWidth: number, lm: Landmark,
  wallTile: number, roofTile: number, floorTile: number
): void {
  const { tileX, tileY, tileWidth, tileHeight } = lm;
  const centerX = Math.floor(tileWidth / 2);
  
  for (let ly = 0; ly < tileHeight; ly++) {
    for (let lx = 0; lx < tileWidth; lx++) {
      const worldX = tileX + lx;
      const worldY = tileY + ly;
      const idx = getTileIndex(worldX, worldY, mapWidth);
      
      // Central tower (taller, narrower)
      const inCentralTower = lx >= centerX - 2 && lx <= centerX + 2;
      const centralTowerTop = 0;
      const centralTowerStart = tileHeight > 14 ? 0 : 2;
      
      // Side wings
      const inLeftWing = lx >= 0 && lx < centerX - 2 && ly >= tileHeight * 0.4;
      const inRightWing = lx > centerX + 2 && lx < tileWidth && ly >= tileHeight * 0.4;
      
      if (inCentralTower && ly >= centralTowerStart) {
        // Central tower structure
        if (ly === centralTowerStart) {
          // Spire/pinnacle
          if (lx === centerX) data[idx] = roofTile;
        } else if (ly === centralTowerStart + 1) {
          // Roof peak
          data[idx] = roofTile;
        } else if (ly === tileHeight - 1) {
          data[idx] = TILES.FOUNDATION_STONE;
        } else if (lx === centerX - 2 || lx === centerX + 2) {
          data[idx] = wallTile;
        } else if (ly % 4 === 2 && lx === centerX) {
          data[idx] = TILES.WINDOW;
        } else {
          data[idx] = floorTile;
        }
      } else if (inLeftWing || inRightWing) {
        // Side wings
        const wingStartY = Math.floor(tileHeight * 0.4);
        if (ly === wingStartY) {
          // Battlement pattern
          if ((lx % 2) === 0) data[idx] = roofTile;
          else data[idx] = TILES.AIR;
        } else if (ly === tileHeight - 1) {
          data[idx] = TILES.FOUNDATION_STONE;
        } else if ((inLeftWing && lx === 0) || (inRightWing && lx === tileWidth - 1)) {
          data[idx] = wallTile;
        } else if (ly === tileHeight - 2 && ((inLeftWing && lx === 2) || (inRightWing && lx === tileWidth - 3))) {
          data[idx] = TILES.DOOR;
        } else {
          data[idx] = floorTile;
        }
      }
    }
  }
  
  // Add banner markers
  const bannerY = tileY + Math.floor(tileHeight * 0.3);
  data[getTileIndex(tileX + centerX, bannerY, mapWidth)] = TILES.BANNER;
}

/**
 * Forge - Industrial building with chimney and anvil area
 */
function placeForgeBuilding(
  data: number[], mapWidth: number, lm: Landmark,
  wallTile: number, roofTile: number, floorTile: number
): void {
  const { tileX, tileY, tileWidth, tileHeight } = lm;
  
  // Main forge hall (wide, not too tall)
  const hallTop = Math.floor(tileHeight * 0.3);
  
  for (let ly = hallTop; ly < tileHeight; ly++) {
    for (let lx = 0; lx < tileWidth; lx++) {
      const worldX = tileX + lx;
      const worldY = tileY + ly;
      const idx = getTileIndex(worldX, worldY, mapWidth);
      
      if (ly === hallTop) {
        // Sloped roof representation
        data[idx] = roofTile;
      } else if (ly === tileHeight - 1) {
        data[idx] = TILES.FOUNDATION_BRICK;
      } else if (lx === 0 || lx === tileWidth - 1) {
        data[idx] = wallTile;
      } else if (ly === tileHeight - 2 && lx === Math.floor(tileWidth / 2)) {
        data[idx] = TILES.DOOR;
      } else {
        data[idx] = TILES.FLOOR_STONE;
      }
    }
  }
  
  // Chimney stack (left side, taller than main building)
  const chimneyX = tileX + 2;
  const chimneyTop = tileY;
  for (let cy = chimneyTop; cy <= tileY + hallTop; cy++) {
    const idx = getTileIndex(chimneyX, cy, mapWidth);
    data[idx] = TILES.STONE_BRICK;
    data[getTileIndex(chimneyX + 1, cy, mapWidth)] = TILES.STONE_BRICK;
  }
  
  // Forge fire indicator (orange marker)
  data[getTileIndex(tileX + Math.floor(tileWidth / 2), tileY + hallTop + 2, mapWidth)] = TILES.TORCH;
}

/**
 * Workshop - Mechanical/engineering structure with gears and testing areas
 */
function placeWorkshopBuilding(
  data: number[], mapWidth: number, lm: Landmark,
  wallTile: number, roofTile: number, floorTile: number
): void {
  const { tileX, tileY, tileWidth, tileHeight } = lm;
  
  // Two-level structure
  const upperFloor = Math.floor(tileHeight * 0.4);
  
  for (let ly = 0; ly < tileHeight; ly++) {
    for (let lx = 0; lx < tileWidth; lx++) {
      const worldX = tileX + lx;
      const worldY = tileY + ly;
      const idx = getTileIndex(worldX, worldY, mapWidth);
      
      const inUpperSection = ly >= 0 && ly < upperFloor + 2 && lx >= 2 && lx < tileWidth - 2;
      const inLowerSection = ly >= upperFloor;
      
      if (inUpperSection) {
        // Upper observation/control room
        if (ly === 0) {
          data[idx] = roofTile;
        } else if (lx === 2 || lx === tileWidth - 3) {
          data[idx] = wallTile;
        } else if (ly === 1 && lx > 3 && lx < tileWidth - 4) {
          // Large windows for observation
          data[idx] = TILES.WINDOW;
        } else {
          data[idx] = TILES.FLOOR_WOOD;
        }
      }
      
      if (inLowerSection) {
        if (ly === upperFloor) {
          // Platform/awning
          data[idx] = TILES.PLATFORM_METAL;
        } else if (ly === tileHeight - 1) {
          data[idx] = TILES.FOUNDATION_STONE;
        } else if (lx === 0 || lx === tileWidth - 1) {
          data[idx] = wallTile;
        } else if (ly === tileHeight - 2) {
          // Multiple entry points for testing bays
          if (lx === 3 || lx === tileWidth - 4) {
            data[idx] = TILES.DOOR;
          } else {
            data[idx] = TILES.FLOOR_STONE;
          }
        } else {
          data[idx] = TILES.FLOOR_STONE;
        }
      }
    }
  }
}

/**
 * Library - Tall narrow tower with many floors
 */
function placeLibraryBuilding(
  data: number[], mapWidth: number, lm: Landmark,
  wallTile: number, roofTile: number, floorTile: number
): void {
  const { tileX, tileY, tileWidth, tileHeight } = lm;
  
  for (let ly = 0; ly < tileHeight; ly++) {
    for (let lx = 0; lx < tileWidth; lx++) {
      const worldX = tileX + lx;
      const worldY = tileY + ly;
      const idx = getTileIndex(worldX, worldY, mapWidth);
      
      // Pointed roof
      const roofHeight = 3;
      const roofCenter = Math.floor(tileWidth / 2);
      const roofWidth = roofHeight - ly;
      
      if (ly < roofHeight) {
        // Pointed spire
        if (lx >= roofCenter - roofWidth && lx <= roofCenter + roofWidth) {
          data[idx] = roofTile;
        }
      } else if (ly === tileHeight - 1) {
        data[idx] = TILES.FOUNDATION_STONE;
      } else if (lx === 0 || lx === tileWidth - 1) {
        data[idx] = wallTile;
      } else if ((ly - roofHeight) % 3 === 1 && lx > 0 && lx < tileWidth - 1) {
        // Floor separators with window
        if (lx === Math.floor(tileWidth / 2)) {
          data[idx] = TILES.WINDOW;
        } else {
          data[idx] = TILES.PLATFORM_WOOD;
        }
      } else if (ly === tileHeight - 2 && lx === Math.floor(tileWidth / 2)) {
        data[idx] = TILES.DOOR;
      } else {
        data[idx] = floorTile;
      }
    }
  }
}

/**
 * Watchtower - Very tall and narrow beacon tower
 */
function placeTowerBuilding(
  data: number[], mapWidth: number, lm: Landmark,
  wallTile: number, roofTile: number, floorTile: number
): void {
  const { tileX, tileY, tileWidth, tileHeight } = lm;
  const centerX = Math.floor(tileWidth / 2);
  
  for (let ly = 0; ly < tileHeight; ly++) {
    for (let lx = 0; lx < tileWidth; lx++) {
      const worldX = tileX + lx;
      const worldY = tileY + ly;
      const idx = getTileIndex(worldX, worldY, mapWidth);
      
      // Beacon platform at top (wider)
      const beaconSection = ly < 4;
      // Main tower shaft (narrower)
      const shaftSection = ly >= 4 && ly < tileHeight - 3;
      // Base (widest)
      const baseSection = ly >= tileHeight - 3;
      
      if (beaconSection) {
        if (ly === 0 && lx === centerX) {
          // Beacon light indicator
          data[idx] = TILES.TORCH;
        } else if (ly === 1) {
          // Platform
          data[idx] = TILES.PLATFORM_METAL;
        } else if (lx >= 1 && lx < tileWidth - 1) {
          if (lx === 1 || lx === tileWidth - 2) {
            data[idx] = wallTile;
          } else {
            data[idx] = TILES.AIR; // Open observation deck
          }
        }
      } else if (shaftSection) {
        // Narrow shaft
        if (lx >= centerX - 1 && lx <= centerX + 1) {
          if (lx === centerX - 1 || lx === centerX + 1) {
            data[idx] = wallTile;
          } else if (ly % 5 === 0) {
            data[idx] = TILES.WINDOW;
          } else {
            data[idx] = floorTile;
          }
        }
      } else if (baseSection) {
        // Wider base
        if (ly === tileHeight - 1) {
          data[idx] = TILES.FOUNDATION_STONE;
        } else if (lx === 0 || lx === tileWidth - 1) {
          data[idx] = wallTile;
        } else if (ly === tileHeight - 2 && lx === centerX) {
          data[idx] = TILES.DOOR;
        } else {
          data[idx] = floorTile;
        }
      }
    }
  }
}

/**
 * Marketplace - Open-air structure with stalls
 */
function placeMarketBuilding(
  data: number[], mapWidth: number, lm: Landmark,
  wallTile: number, roofTile: number, floorTile: number
): void {
  const { tileX, tileY, tileWidth, tileHeight } = lm;
  
  for (let ly = 0; ly < tileHeight; ly++) {
    for (let lx = 0; lx < tileWidth; lx++) {
      const worldX = tileX + lx;
      const worldY = tileY + ly;
      const idx = getTileIndex(worldX, worldY, mapWidth);
      
      if (ly === 0) {
        // Awning/roof
        data[idx] = TILES.PLATFORM_WOOD;
      } else if (ly === tileHeight - 1) {
        // Floor
        data[idx] = TILES.FLOOR_STONE;
      } else if (ly === 1 || ly === 2) {
        // Support posts
        if (lx === 0 || lx === tileWidth - 1 || lx === Math.floor(tileWidth / 2)) {
          data[idx] = TILES.WALL_WOOD;
        } else if (ly === 1) {
          // Banner/lantern row
          if (lx % 3 === 1) data[idx] = TILES.BANNER;
        }
      } else {
        // Open interior with stall dividers
        if ((lx === 3 || lx === tileWidth - 4) && ly > 2 && ly < tileHeight - 2) {
          data[idx] = TILES.PLATFORM_WOOD; // Counter
        }
      }
    }
  }
}

/**
 * Fallback generic building
 */
function placeGenericBuilding(
  data: number[], mapWidth: number, lm: Landmark,
  wallTile: number, roofTile: number, floorTile: number
): void {
  const { tileX, tileY, tileWidth, tileHeight } = lm;
  
  // Fill building area
  for (let ly = 0; ly < tileHeight; ly++) {
    for (let lx = 0; lx < tileWidth; lx++) {
      const worldX = tileX + lx;
      const worldY = tileY + ly;
      const idx = getTileIndex(worldX, worldY, mapWidth);
      
      // Building body
      if (ly === 0) {
        // Roof
        data[idx] = roofTile;
      } else if (ly === tileHeight - 1) {
        // Foundation
        data[idx] = TILES.FOUNDATION_STONE;
      } else if (lx === 0 || lx === tileWidth - 1) {
        // Walls
        data[idx] = wallTile;
      } else if (ly === tileHeight - 2 && lx === Math.floor(tileWidth / 2)) {
        // Door
        data[idx] = TILES.DOOR;
      } else if (ly > 1 && ly < tileHeight - 2 && ly % 3 === 0 && lx > 1 && lx < tileWidth - 2 && lx % 3 === 0) {
        // Windows
        data[idx] = TILES.WINDOW;
      } else {
        // Interior (floor)
        data[idx] = floorTile;
      }
    }
  }
}

/**
 * Generate decoration layer
 */
export function generateDecorationLayer(): TileLayer {
  const { width, height, groundLevel, cliffY, cliffStartX, cliffEndX } = KINGDOM_CONFIG;
  const data: number[] = new Array(width * height).fill(TILES.AIR);
  
  // Grass tufts on ground surface
  for (let x = 0; x < width; x++) {
    if (Math.random() > 0.7) {
      const idx = getTileIndex(x, groundLevel - 1, width);
      data[idx] = TILES.GRASS_TUFT;
    }
  }
  
  // Grass tufts on cliff surface
  for (let x = cliffStartX; x < cliffEndX; x++) {
    if (Math.random() > 0.8) {
      const idx = getTileIndex(x, cliffY - 1, width);
      data[idx] = TILES.GRASS_TUFT;
    }
  }
  
  // Occasional flowers
  for (let x = 0; x < width; x += 7) {
    if (Math.random() > 0.5) {
      const y = groundLevel - 1;
      data[getTileIndex(x, y, width)] = TILES.FLOWER;
    }
  }
  
  // Trees at edges
  const treePositions = [3, 7, 93, 97];
  for (const x of treePositions) {
    // Trunk
    for (let ty = groundLevel - 4; ty < groundLevel; ty++) {
      data[getTileIndex(x, ty, width)] = TILES.TREE_TRUNK;
    }
    // Leaves
    for (let ly = -2; ly <= 0; ly++) {
      for (let lx = -2; lx <= 2; lx++) {
        const tx = x + lx;
        const ty = groundLevel - 5 + ly;
        if (tx >= 0 && tx < width && ty >= 0) {
          data[getTileIndex(tx, ty, width)] = TILES.TREE_LEAVES;
        }
      }
    }
  }
  
  return {
    name: 'decoration',
    type: 'foreground',
    width,
    height,
    data,
    visible: true,
    opacity: 1,
  };
}

// ============================================================
// COMPLETE WORLD MAP
// ============================================================

/**
 * Generate the complete Kingdom World Map
 */
export function generateKingdomWorldMap(): WorldMap {
  const { width, height, tileSize } = KINGDOM_CONFIG;
  
  const skyLayer = generateSkyLayer();
  const terrainLayer = generateTerrainLayer();
  const structuresLayer = generateStructuresLayer();
  const decorationLayer = generateDecorationLayer();
  
  // Object layer for landmarks metadata
  const landmarkObjects: ObjectLayer = {
    name: 'landmarks',
    type: 'objects',
    visible: true,
    objects: KINGDOM_LANDMARKS.map(lm => ({
      id: lm.id,
      name: lm.name,
      type: 'landmark',
      x: lm.tileX * tileSize,
      y: lm.tileY * tileSize,
      width: lm.tileWidth * tileSize,
      height: lm.tileHeight * tileSize,
      properties: {
        domain: lm.domain,
        style: lm.style,
        primaryColor: lm.primaryColor,
        accentColor: lm.accentColor,
        description: lm.description,
      },
    })),
  };
  
  return {
    name: 'Agent Kingdom',
    version: '1.0.0',
    width,
    height,
    tileWidth: tileSize,
    tileHeight: tileSize,
    tileLayers: [skyLayer, terrainLayer, structuresLayer, decorationLayer],
    objectLayers: [landmarkObjects],
    tilesets: [
      {
        name: 'kingdom-tiles',
        firstGid: 1,
        tileWidth: tileSize,
        tileHeight: tileSize,
        tileDefinitions: [],
        // Future: source: '/world/tilesets/kingdom-tiles.png'
      },
    ],
    properties: {
      theme: 'fantasy-engineering',
      timeOfDay: 'dusk',
    },
    backgroundColor: KINGDOM_CONFIG.skyGradientTop,
  };
}

// Pre-generate the world for export
let _cachedWorldMap: WorldMap | null = null;

export function getKingdomWorldMap(): WorldMap {
  if (!_cachedWorldMap) {
    _cachedWorldMap = generateKingdomWorldMap();
  }
  return _cachedWorldMap;
}
