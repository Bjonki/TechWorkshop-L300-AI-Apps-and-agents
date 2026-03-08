/**
 * Asset Loader - World Asset Pipeline
 * 
 * Centralized asset loading and caching for the Agent Kingdom World.
 * Provides abstraction over raw asset loading to support:
 * - Procedural fallbacks when assets are missing
 * - Hot-swapping between procedural and sprite-based rendering
 * - Lazy loading with caching
 * - Asset metadata management
 * 
 * Part of Phase 4 Asset Pipeline preparation.
 */

import { Texture, Assets } from 'pixi.js';

// ============================================================
// ASSET PATHS CONFIGURATION
// ============================================================

/**
 * Base paths for world assets (relative to /public directory)
 */
export const ASSET_PATHS = {
  // Tilesets
  tilesets: {
    base: '/world/tilesets',
    terrain: '/world/tilesets/terrain.png',
    structures: '/world/tilesets/structures.png',
    decorations: '/world/tilesets/decorations.png',
    effects: '/world/tilesets/effects.png',
  },
  
  // Sprite sheets for entities
  entities: {
    base: '/world/entities',
    agents: '/world/entities/agents.png',
    npcs: '/world/entities/npcs.png',
    markers: '/world/entities/markers.png',
  },
  
  // Domain-specific landmark sprites
  landmarks: {
    base: '/world/landmarks',
    planner: '/world/landmarks/planner-castle.png',
    builder: '/world/landmarks/builder-forge.png',
    workbench: '/world/landmarks/workbench-grounds.png',
    library: '/world/landmarks/library-archives.png',
    watchtower: '/world/landmarks/watchtower-beacon.png',
    marketplace: '/world/landmarks/marketplace-exchange.png',
  },
  
  // Tiled map exports
  maps: {
    base: '/world/maps',
    kingdom: '/world/maps/kingdom.json',
    tiledProject: '/world/maps/kingdom.tiled-project',
  },
  
  // UI elements for world overlay
  ui: {
    base: '/world/ui',
    statusIcons: '/world/ui/status-icons.png',
    domainBadges: '/world/ui/domain-badges.png',
    tooltipFrames: '/world/ui/tooltip-frames.png',
  },
  
  // VFX sprite sheets
  effects: {
    base: '/world/effects',
    particles: '/world/effects/particles.png',
    glows: '/world/effects/glows.png',
    transitions: '/world/effects/transitions.png',
  },
} as const;

// ============================================================
// ASSET MANIFEST
// ============================================================

/**
 * Asset manifest entry describing a loadable asset
 */
export interface AssetManifestEntry {
  id: string;
  path: string;
  type: 'texture' | 'spritesheet' | 'json' | 'tilemap';
  category: 'tileset' | 'entity' | 'landmark' | 'map' | 'ui' | 'effect';
  required: boolean;
  fallback?: 'procedural' | 'placeholder';
  metadata?: Record<string, unknown>;
}

/**
 * Complete asset manifest for the world
 * Register all assets here for centralized loading
 */
export const WORLD_ASSET_MANIFEST: AssetManifestEntry[] = [
  // === TILESETS ===
  {
    id: 'tileset-terrain',
    path: ASSET_PATHS.tilesets.terrain,
    type: 'texture',
    category: 'tileset',
    required: false,
    fallback: 'procedural',
    metadata: {
      tileWidth: 32,
      tileHeight: 32,
      columns: 16,
      rows: 16,
    },
  },
  {
    id: 'tileset-structures',
    path: ASSET_PATHS.tilesets.structures,
    type: 'texture',
    category: 'tileset',
    required: false,
    fallback: 'procedural',
    metadata: {
      tileWidth: 32,
      tileHeight: 32,
      columns: 16,
      rows: 16,
    },
  },
  {
    id: 'tileset-decorations',
    path: ASSET_PATHS.tilesets.decorations,
    type: 'texture',
    category: 'tileset',
    required: false,
    fallback: 'procedural',
    metadata: {
      tileWidth: 32,
      tileHeight: 32,
      columns: 8,
      rows: 8,
    },
  },
  
  // === ENTITY SPRITES ===
  {
    id: 'spritesheet-agents',
    path: ASSET_PATHS.entities.agents,
    type: 'spritesheet',
    category: 'entity',
    required: false,
    fallback: 'procedural',
    metadata: {
      frameWidth: 32,
      frameHeight: 48,
      animations: ['idle', 'walk', 'action'],
    },
  },
  
  // === LANDMARK SPRITES ===
  {
    id: 'landmark-planner',
    path: ASSET_PATHS.landmarks.planner,
    type: 'texture',
    category: 'landmark',
    required: false,
    fallback: 'procedural',
  },
  {
    id: 'landmark-builder',
    path: ASSET_PATHS.landmarks.builder,
    type: 'texture',
    category: 'landmark',
    required: false,
    fallback: 'procedural',
  },
  {
    id: 'landmark-workbench',
    path: ASSET_PATHS.landmarks.workbench,
    type: 'texture',
    category: 'landmark',
    required: false,
    fallback: 'procedural',
  },
  {
    id: 'landmark-library',
    path: ASSET_PATHS.landmarks.library,
    type: 'texture',
    category: 'landmark',
    required: false,
    fallback: 'procedural',
  },
  {
    id: 'landmark-watchtower',
    path: ASSET_PATHS.landmarks.watchtower,
    type: 'texture',
    category: 'landmark',
    required: false,
    fallback: 'procedural',
  },
  {
    id: 'landmark-marketplace',
    path: ASSET_PATHS.landmarks.marketplace,
    type: 'texture',
    category: 'landmark',
    required: false,
    fallback: 'procedural',
  },
  
  // === TILED MAP ===
  {
    id: 'map-kingdom',
    path: ASSET_PATHS.maps.kingdom,
    type: 'json',
    category: 'map',
    required: false,
    fallback: 'procedural',
  },
  
  // === EFFECTS ===
  {
    id: 'spritesheet-particles',
    path: ASSET_PATHS.effects.particles,
    type: 'spritesheet',
    category: 'effect',
    required: false,
    fallback: 'procedural',
  },
];

// ============================================================
// ASSET LOADER STATE
// ============================================================

export interface AssetLoaderState {
  initialized: boolean;
  loadedAssets: Map<string, unknown>;
  failedAssets: Set<string>;
  loadingPromises: Map<string, Promise<unknown>>;
}

const loaderState: AssetLoaderState = {
  initialized: false,
  loadedAssets: new Map(),
  failedAssets: new Set(),
  loadingPromises: new Map(),
};

// ============================================================
// ASSET LOADER FUNCTIONS
// ============================================================

/**
 * Initialize the asset loader and optionally preload required assets
 */
export async function initAssetLoader(preloadRequired: boolean = false): Promise<void> {
  if (loaderState.initialized) return;
  
  console.log('[AssetLoader] Initializing...');
  
  if (preloadRequired) {
    const requiredAssets = WORLD_ASSET_MANIFEST.filter(a => a.required);
    await Promise.all(requiredAssets.map(a => loadAsset(a.id)));
  }
  
  loaderState.initialized = true;
  console.log('[AssetLoader] Initialized');
}

/**
 * Load a single asset by ID
 */
export async function loadAsset(assetId: string): Promise<unknown | null> {
  // Check cache
  if (loaderState.loadedAssets.has(assetId)) {
    return loaderState.loadedAssets.get(assetId);
  }
  
  // Check if already loading
  if (loaderState.loadingPromises.has(assetId)) {
    return loaderState.loadingPromises.get(assetId);
  }
  
  // Check if previously failed
  if (loaderState.failedAssets.has(assetId)) {
    return null;
  }
  
  // Find manifest entry
  const entry = WORLD_ASSET_MANIFEST.find(a => a.id === assetId);
  if (!entry) {
    console.warn(`[AssetLoader] Unknown asset ID: ${assetId}`);
    return null;
  }
  
  // Start loading
  const loadPromise = loadAssetByType(entry);
  loaderState.loadingPromises.set(assetId, loadPromise);
  
  try {
    const result = await loadPromise;
    loaderState.loadedAssets.set(assetId, result);
    loaderState.loadingPromises.delete(assetId);
    console.log(`[AssetLoader] Loaded: ${assetId}`);
    return result;
  } catch (error) {
    loaderState.failedAssets.add(assetId);
    loaderState.loadingPromises.delete(assetId);
    
    if (entry.fallback === 'procedural') {
      console.log(`[AssetLoader] Asset not found, using procedural fallback: ${assetId}`);
    } else {
      console.warn(`[AssetLoader] Failed to load: ${assetId}`, error);
    }
    
    return null;
  }
}

/**
 * Load asset based on its type
 */
async function loadAssetByType(entry: AssetManifestEntry): Promise<unknown> {
  switch (entry.type) {
    case 'texture':
      return await Assets.load(entry.path);
      
    case 'spritesheet':
      // Spritesheet requires both image and JSON metadata
      const jsonPath = entry.path.replace(/\.(png|jpg)$/, '.json');
      return await Assets.load({
        src: entry.path,
        data: { spritesheetUrl: jsonPath },
      });
      
    case 'json':
      const response = await fetch(entry.path);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
      
    case 'tilemap':
      // Tiled JSON map
      const mapResponse = await fetch(entry.path);
      if (!mapResponse.ok) throw new Error(`HTTP ${mapResponse.status}`);
      return await mapResponse.json();
      
    default:
      throw new Error(`Unknown asset type: ${entry.type}`);
  }
}

// ============================================================
// ASSET ACCESS HELPERS
// ============================================================

/**
 * Check if an asset is loaded and available
 */
export function isAssetLoaded(assetId: string): boolean {
  return loaderState.loadedAssets.has(assetId);
}

/**
 * Check if an asset failed to load (use procedural fallback)
 */
export function isAssetFailed(assetId: string): boolean {
  return loaderState.failedAssets.has(assetId);
}

/**
 * Check if we should use procedural rendering for an asset
 * (either not loaded or explicitly using procedural fallback)
 */
export function shouldUseProcedural(assetId: string): boolean {
  const entry = WORLD_ASSET_MANIFEST.find(a => a.id === assetId);
  if (!entry) return true;
  
  // Not loaded and has procedural fallback
  if (!isAssetLoaded(assetId) && entry.fallback === 'procedural') {
    return true;
  }
  
  // Failed to load
  if (isAssetFailed(assetId)) {
    return true;
  }
  
  return false;
}

/**
 * Get a loaded texture, or null if not available
 */
export function getTexture(assetId: string): Texture | null {
  const asset = loaderState.loadedAssets.get(assetId);
  return asset instanceof Texture ? asset : null;
}

/**
 * Get asset metadata from manifest
 */
export function getAssetMetadata(assetId: string): Record<string, unknown> | undefined {
  const entry = WORLD_ASSET_MANIFEST.find(a => a.id === assetId);
  return entry?.metadata;
}

// ============================================================
// TILESET HELPERS
// ============================================================

/**
 * Parameters for extracting a tile from a tileset
 */
export interface TilesetParams {
  tileWidth: number;
  tileHeight: number;
  columns: number;
  margin?: number;
  spacing?: number;
}

/**
 * Get tile UV coordinates from a tileset
 * Returns { x, y, width, height } in pixels
 */
export function getTileUV(
  tileIndex: number,
  params: TilesetParams
): { x: number; y: number; width: number; height: number } {
  const { tileWidth, tileHeight, columns, margin = 0, spacing = 0 } = params;
  
  const col = tileIndex % columns;
  const row = Math.floor(tileIndex / columns);
  
  return {
    x: margin + col * (tileWidth + spacing),
    y: margin + row * (tileHeight + spacing),
    width: tileWidth,
    height: tileHeight,
  };
}

/**
 * Create a texture for a specific tile from a tileset
 * Returns null if tileset isn't loaded
 */
export function getTileTexture(
  tilesetId: string,
  tileIndex: number
): Texture | null {
  const texture = getTexture(tilesetId);
  if (!texture) return null;
  
  const metadata = getAssetMetadata(tilesetId);
  if (!metadata || typeof metadata.tileWidth !== 'number') return null;
  
  const uv = getTileUV(tileIndex, {
    tileWidth: metadata.tileWidth as number,
    tileHeight: metadata.tileHeight as number,
    columns: metadata.columns as number,
  });
  
  // Create sub-texture (this would use Texture.from with frame in PixiJS)
  // For now, return the base texture - implement frame extraction when needed
  return texture;
}

// ============================================================
// RENDER MODE DETECTION
// ============================================================

export type RenderMode = 'procedural' | 'sprites' | 'hybrid';

/**
 * Determine the best render mode based on loaded assets
 */
export function detectRenderMode(): RenderMode {
  const tilesetLoaded = isAssetLoaded('tileset-terrain');
  const landmarksLoaded = WORLD_ASSET_MANIFEST
    .filter(a => a.category === 'landmark')
    .some(a => isAssetLoaded(a.id));
  
  if (tilesetLoaded && landmarksLoaded) {
    return 'sprites';
  } else if (tilesetLoaded || landmarksLoaded) {
    return 'hybrid';
  }
  
  return 'procedural';
}

// ============================================================
// PRELOAD HELPERS
// ============================================================

/**
 * Preload all assets in a category
 */
export async function preloadCategory(
  category: AssetManifestEntry['category']
): Promise<void> {
  const assets = WORLD_ASSET_MANIFEST.filter(a => a.category === category);
  await Promise.all(assets.map(a => loadAsset(a.id)));
}

/**
 * Preload all world assets
 * Call this during initial loading screen
 */
export async function preloadAllWorldAssets(): Promise<{
  loaded: string[];
  failed: string[];
}> {
  await Promise.all(WORLD_ASSET_MANIFEST.map(a => loadAsset(a.id)));
  
  return {
    loaded: Array.from(loaderState.loadedAssets.keys()),
    failed: Array.from(loaderState.failedAssets),
  };
}

/**
 * Get loading progress (0-1)
 */
export function getLoadingProgress(): number {
  const total = WORLD_ASSET_MANIFEST.length;
  const completed = loaderState.loadedAssets.size + loaderState.failedAssets.size;
  return total > 0 ? completed / total : 1;
}
