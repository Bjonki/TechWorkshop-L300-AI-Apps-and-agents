/**
 * Kingdom Tilemap Mock Data
 * 
 * Hand-authored sample data for the top-down Kingdom view.
 * Defines terrain, landmarks, roads, and districts.
 * 
 * This is MOCK DATA - real data will come from backend adapters.
 * Uses adapters pattern to swap between mock and live data.
 */

import {
  KingdomMap,
  KingdomLandmark,
  KingdomRoad,
  KingdomDistrict,
  KingdomTileLayer,
  KINGDOM_TILES,
  KINGDOM_MAP_CONFIG,
} from './kingdom-tilemap-types';

// ============================================================
// LANDMARKS
// ============================================================

export const MOCK_LANDMARKS: KingdomLandmark[] = [
  // -------- PLANNER TOWER (Central Command) --------
  {
    id: 'planner-tower',
    name: 'Planner Tower',
    domain: 'planner',
    description: 'Central command where the Lord Strategist orchestrates kingdom operations. All high-level planning and task coordination flows through here.',
    tileX: 28,
    tileY: 20,
    tileWidth: 8,
    tileHeight: 8,
    icon: '🏰',
    buildingColor: 0x7c3aed,
    roofColor: 0x4c1d95,
    health: 'healthy',
    activity: 'active',
    activeTaskCount: 5,
    errorCount: 0,
    agents: ['lord-strategist', 'quest-herald', 'resource-warden'],
    connections: ['builder-forge', 'workbench-hall'],
  },
  
  // -------- BUILDER FORGE (East District) --------
  {
    id: 'builder-forge',
    name: 'Builder Forge',
    domain: 'builder',
    description: 'Where Master Builder and smiths craft solutions from raw requirements. Code is forged here like steel.',
    tileX: 46,
    tileY: 22,
    tileWidth: 10,
    tileHeight: 6,
    icon: '⚒️',
    buildingColor: 0xf59e0b,
    roofColor: 0x78350f,
    health: 'healthy',
    activity: 'busy',
    activeTaskCount: 12,
    errorCount: 1,
    agents: ['master-builder', 'code-smith', 'architecture-sage'],
    connections: ['planner-tower', 'workbench-hall'],
  },
  
  // -------- WORKBENCH HALL (West District) --------
  {
    id: 'workbench-hall',
    name: 'Workbench Hall',
    domain: 'workbench',
    description: 'Where creations are tested, debugged, and refined. The proving grounds for all new constructs.',
    tileX: 8,
    tileY: 22,
    tileWidth: 10,
    tileHeight: 6,
    icon: '🔧',
    buildingColor: 0xef4444,
    roofColor: 0x7f1d1d,
    health: 'degraded',
    activity: 'processing',
    activeTaskCount: 8,
    errorCount: 3,
    agents: ['test-master', 'debug-hunter', 'quality-guardian'],
    connections: ['planner-tower', 'builder-forge'],
  },
  
  // -------- SECONDARY LANDMARKS --------
  {
    id: 'archive-library',
    name: 'Archive Library',
    domain: 'neutral',
    description: 'Repository of knowledge, patterns, and historical records.',
    tileX: 36,
    tileY: 8,
    tileWidth: 6,
    tileHeight: 5,
    icon: '📚',
    buildingColor: 0x6b7280,
    roofColor: 0x374151,
    health: 'healthy',
    activity: 'idle',
    activeTaskCount: 0,
    errorCount: 0,
    agents: ['knowledge-keeper'],
    connections: ['planner-tower'],
  },
  
  {
    id: 'message-tower',
    name: 'Message Tower',
    domain: 'neutral',
    description: 'Communication hub for inter-agent messaging and notifications.',
    tileX: 22,
    tileY: 8,
    tileWidth: 4,
    tileHeight: 5,
    icon: '📡',
    buildingColor: 0x0ea5e9,
    roofColor: 0x0369a1,
    health: 'healthy',
    activity: 'active',
    activeTaskCount: 24,
    errorCount: 0,
    agents: ['message-courier'],
    connections: ['planner-tower', 'builder-forge', 'workbench-hall'],
  },
  
  {
    id: 'resource-depot',
    name: 'Resource Depot',
    domain: 'builder',
    description: 'Storage for materials, dependencies, and reusable components.',
    tileX: 50,
    tileY: 34,
    tileWidth: 6,
    tileHeight: 5,
    icon: '📦',
    buildingColor: 0xd97706,
    roofColor: 0x92400e,
    health: 'healthy',
    activity: 'idle',
    activeTaskCount: 2,
    errorCount: 0,
    agents: ['resource-keeper'],
    connections: ['builder-forge'],
  },
  
  {
    id: 'test-arena',
    name: 'Test Arena',
    domain: 'workbench',
    description: 'Open area for running integration tests and simulations.',
    tileX: 8,
    tileY: 34,
    tileWidth: 8,
    tileHeight: 6,
    icon: '🎯',
    buildingColor: 0xdc2626,
    roofColor: 0x991b1b,
    health: 'healthy',
    activity: 'processing',
    activeTaskCount: 4,
    errorCount: 0,
    agents: ['test-runner'],
    connections: ['workbench-hall'],
  },
];

// ============================================================
// ROADS
// ============================================================

export const MOCK_ROADS: KingdomRoad[] = [
  // Main east-west boulevard
  {
    id: 'main-boulevard',
    name: 'Main Boulevard',
    path: [
      { x: 4, y: 24 },
      { x: 60, y: 24 },
    ],
    width: 2,
    style: 'stone',
  },
  
  // Central plaza to Planner Tower
  {
    id: 'tower-approach',
    name: 'Tower Approach',
    path: [
      { x: 32, y: 24 },
      { x: 32, y: 28 },
    ],
    width: 2,
    style: 'brick',
  },
  
  // Northern archive road
  {
    id: 'archive-road',
    name: 'Archive Road',
    path: [
      { x: 32, y: 8 },
      { x: 32, y: 20 },
    ],
    width: 1,
    style: 'stone',
  },
  
  // Eastern forge road
  {
    id: 'forge-road',
    name: 'Forge Road',
    path: [
      { x: 40, y: 24 },
      { x: 46, y: 24 },
    ],
    width: 2,
    style: 'brick',
  },
  
  // Western workbench road
  {
    id: 'workbench-road',
    name: 'Workbench Road',
    path: [
      { x: 18, y: 24 },
      { x: 24, y: 24 },
    ],
    width: 2,
    style: 'stone',
  },
  
  // Southern depot roads
  {
    id: 'depot-road',
    name: 'Depot Road',
    path: [
      { x: 52, y: 28 },
      { x: 52, y: 34 },
    ],
    width: 1,
    style: 'stone',
  },
  
  {
    id: 'arena-road',
    name: 'Arena Road',
    path: [
      { x: 12, y: 28 },
      { x: 12, y: 34 },
    ],
    width: 1,
    style: 'stone',
  },
];

// ============================================================
// DISTRICTS
// ============================================================

export const MOCK_DISTRICTS: KingdomDistrict[] = [
  {
    id: 'planner-district',
    name: 'Command District',
    domain: 'planner',
    boundingBox: { x: 24, y: 16, width: 16, height: 16 },
  },
  {
    id: 'builder-district',
    name: 'Forge District',
    domain: 'builder',
    boundingBox: { x: 42, y: 18, width: 18, height: 20 },
  },
  {
    id: 'workbench-district',
    name: 'Testing District',
    domain: 'workbench',
    boundingBox: { x: 4, y: 18, width: 18, height: 24 },
  },
  {
    id: 'commons',
    name: 'Commons',
    domain: 'neutral',
    boundingBox: { x: 20, y: 4, width: 24, height: 12 },
  },
];

// ============================================================
// PROCEDURAL MAP GENERATION
// ============================================================

function createEmptyLayer(
  name: string,
  type: KingdomTileLayer['type'],
  width: number,
  height: number,
  fillTile: number = KINGDOM_TILES.VOID
): KingdomTileLayer {
  return {
    name,
    type,
    width,
    height,
    data: new Array(width * height).fill(fillTile),
  };
}

function setTile(layer: KingdomTileLayer, x: number, y: number, tileId: number): void {
  if (x >= 0 && x < layer.width && y >= 0 && y < layer.height) {
    layer.data[y * layer.width + x] = tileId;
  }
}

function fillRect(
  layer: KingdomTileLayer,
  x: number,
  y: number,
  w: number,
  h: number,
  tileId: number
): void {
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      setTile(layer, x + dx, y + dy, tileId);
    }
  }
}

function drawLine(
  layer: KingdomTileLayer,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  tileId: number,
  width: number = 1
): void {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const steps = Math.max(Math.abs(dx), Math.abs(dy)) || 1;
  
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = Math.round(x1 + dx * t);
    const y = Math.round(y1 + dy * t);
    
    // Draw with width
    for (let wy = -Math.floor(width / 2); wy < Math.ceil(width / 2); wy++) {
      for (let wx = -Math.floor(width / 2); wx < Math.ceil(width / 2); wx++) {
        setTile(layer, x + wx, y + wy, tileId);
      }
    }
  }
}

/**
 * Generate the complete Kingdom map with all layers
 */
export function generateKingdomMap(): KingdomMap {
  const { width, height, tileSize } = KINGDOM_MAP_CONFIG;
  
  // Create layers
  const terrainLayer = createEmptyLayer('terrain', 'terrain', width, height, KINGDOM_TILES.GRASS);
  const roadsLayer = createEmptyLayer('roads', 'roads', width, height, KINGDOM_TILES.VOID);
  const districtsLayer = createEmptyLayer('districts', 'districts', width, height, KINGDOM_TILES.VOID);
  const decorationsLayer = createEmptyLayer('decorations', 'decorations', width, height, KINGDOM_TILES.VOID);
  const markersLayer = createEmptyLayer('markers', 'markers', width, height, KINGDOM_TILES.VOID);
  
  // === TERRAIN ===
  // Add some water features
  fillRect(terrainLayer, 0, 0, 4, height, KINGDOM_TILES.WATER);  // West river
  fillRect(terrainLayer, width - 4, 0, 4, height, KINGDOM_TILES.WATER);  // East river
  fillRect(terrainLayer, 0, height - 4, width, 4, KINGDOM_TILES.WATER);  // South lake
  
  // Stone areas near landmarks
  for (const landmark of MOCK_LANDMARKS) {
    fillRect(
      terrainLayer,
      landmark.tileX - 1,
      landmark.tileY - 1,
      landmark.tileWidth + 2,
      landmark.tileHeight + 2,
      KINGDOM_TILES.STONE
    );
  }
  
  // === DISTRICTS ===
  for (const district of MOCK_DISTRICTS) {
    const districtTile = 
      district.domain === 'planner' ? KINGDOM_TILES.DISTRICT_PLANNER :
      district.domain === 'builder' ? KINGDOM_TILES.DISTRICT_BUILDER :
      district.domain === 'workbench' ? KINGDOM_TILES.DISTRICT_WORKBENCH :
      KINGDOM_TILES.VOID;
    
    fillRect(
      districtsLayer,
      district.boundingBox.x,
      district.boundingBox.y,
      district.boundingBox.width,
      district.boundingBox.height,
      districtTile
    );
  }
  
  // === ROADS ===
  for (const road of MOCK_ROADS) {
    const roadTile = road.style === 'brick' ? KINGDOM_TILES.ROAD_BRICK : KINGDOM_TILES.ROAD_STONE;
    
    for (let i = 0; i < road.path.length - 1; i++) {
      const from = road.path[i];
      const to = road.path[i + 1];
      drawLine(roadsLayer, from.x, from.y, to.x, to.y, roadTile, road.width);
    }
  }
  
  // Road intersections/crossroads
  setTile(roadsLayer, 32, 24, KINGDOM_TILES.ROAD_CROSSROADS);
  
  // === DECORATIONS ===
  // Trees around the edges
  const treePositions = [
    [6, 4], [8, 6], [10, 4], [54, 4], [56, 6], [58, 4],
    [6, 42], [8, 40], [54, 42], [56, 40],
  ];
  for (const [x, y] of treePositions) {
    setTile(decorationsLayer, x, y, KINGDOM_TILES.TREE_LARGE);
    setTile(decorationsLayer, x + 1, y, KINGDOM_TILES.TREE_SMALL);
  }
  
  // Fountains in district centers
  setTile(decorationsLayer, 32, 18, KINGDOM_TILES.FOUNTAIN);
  
  // Lamp posts along main road
  for (let x = 8; x < width - 8; x += 6) {
    setTile(decorationsLayer, x, 22, KINGDOM_TILES.LAMP_POST);
    setTile(decorationsLayer, x, 26, KINGDOM_TILES.LAMP_POST);
  }
  
  // === MARKERS (based on landmark state) ===
  for (const landmark of MOCK_LANDMARKS) {
    if (landmark.errorCount > 0) {
      setTile(markersLayer, landmark.tileX + landmark.tileWidth - 1, landmark.tileY, KINGDOM_TILES.MARKER_ERROR);
    } else if (landmark.activity === 'busy' || landmark.activity === 'processing') {
      setTile(markersLayer, landmark.tileX + landmark.tileWidth - 1, landmark.tileY, KINGDOM_TILES.MARKER_TASK);
    } else if (landmark.activeTaskCount > 0) {
      setTile(markersLayer, landmark.tileX + landmark.tileWidth - 1, landmark.tileY, KINGDOM_TILES.MARKER_QUEST);
    }
    
    if (landmark.health === 'critical') {
      setTile(markersLayer, landmark.tileX, landmark.tileY, KINGDOM_TILES.MARKER_ALERT);
    }
  }
  
  return {
    name: 'Agent Kingdom',
    width,
    height,
    tileSize,
    layers: [terrainLayer, districtsLayer, roadsLayer, decorationsLayer, markersLayer],
    landmarks: MOCK_LANDMARKS,
    roads: MOCK_ROADS,
    districts: MOCK_DISTRICTS,
  };
}

// ============================================================
// DATA ADAPTER
// ============================================================

/** Mock data adapter - can be swapped for live data */
export interface KingdomDataAdapter {
  getMap(): KingdomMap;
  getLandmarks(): KingdomLandmark[];
  getLandmark(id: string): KingdomLandmark | undefined;
  updateLandmarkState(id: string, state: Partial<KingdomLandmark>): void;
}

class MockKingdomDataAdapter implements KingdomDataAdapter {
  private map: KingdomMap;
  
  constructor() {
    this.map = generateKingdomMap();
  }
  
  getMap(): KingdomMap {
    return this.map;
  }
  
  getLandmarks(): KingdomLandmark[] {
    return this.map.landmarks;
  }
  
  getLandmark(id: string): KingdomLandmark | undefined {
    return this.map.landmarks.find(l => l.id === id);
  }
  
  updateLandmarkState(id: string, state: Partial<KingdomLandmark>): void {
    const landmark = this.map.landmarks.find(l => l.id === id);
    if (landmark) {
      Object.assign(landmark, state);
    }
  }
}

// Export singleton adapter
export const kingdomDataAdapter: KingdomDataAdapter = new MockKingdomDataAdapter();
