/**
 * Pixel Assets Configuration
 * 
 * Asset manifest and configuration for pixel art assets used in scenes.
 * This module handles asset loading, caching, and access patterns.
 */

// ============================================================
// ASSET TYPES
// ============================================================

/**
 * Asset category types
 */
export type AssetCategory =
  | 'tiles'
  | 'sprites'
  | 'avatars'
  | 'effects'
  | 'ui'
  | 'backgrounds';

/**
 * Single asset definition
 */
export interface AssetDefinition {
  id: string;
  name: string;
  category: AssetCategory;
  path: string;
  width?: number;
  height?: number;
  frames?: number;
  frameRate?: number;
}

/**
 * Asset bundle definition
 */
export interface AssetBundle {
  id: string;
  name: string;
  assets: AssetDefinition[];
}

// ============================================================
// ASSET MANIFEST
// ============================================================

/**
 * Core tile assets
 */
export const TILE_ASSETS: AssetDefinition[] = [
  { id: 'grass-tile', name: 'Grass Tile', category: 'tiles', path: '/pixel-assets/tiles/grass.png', width: 32, height: 32 },
  { id: 'stone-tile', name: 'Stone Tile', category: 'tiles', path: '/pixel-assets/tiles/stone.png', width: 32, height: 32 },
  { id: 'water-tile', name: 'Water Tile', category: 'tiles', path: '/pixel-assets/tiles/water.png', width: 32, height: 32, frames: 4, frameRate: 8 },
  { id: 'path-tile', name: 'Path Tile', category: 'tiles', path: '/pixel-assets/tiles/path.png', width: 32, height: 32 },
];

/**
 * Council avatar assets
 */
export const COUNCIL_AVATAR_ASSETS: AssetDefinition[] = [
  { id: 'orchestron-avatar', name: 'Orchestron Avatar', category: 'avatars', path: '/pixel-assets/avatars/orchestron.png', width: 64, height: 64 },
  { id: 'strategus-avatar', name: 'Strategus Avatar', category: 'avatars', path: '/pixel-assets/avatars/strategus.png', width: 64, height: 64 },
  { id: 'fabricius-avatar', name: 'Fabricius Avatar', category: 'avatars', path: '/pixel-assets/avatars/fabricius.png', width: 64, height: 64 },
];

/**
 * Effect sprites
 */
export const EFFECT_ASSETS: AssetDefinition[] = [
  { id: 'particle-glow', name: 'Particle Glow', category: 'effects', path: '/pixel-assets/effects/glow.png', width: 16, height: 16 },
  { id: 'particle-spark', name: 'Particle Spark', category: 'effects', path: '/pixel-assets/effects/spark.png', width: 8, height: 8 },
];

// ============================================================
// ASSET BUNDLES
// ============================================================

/**
 * Kingdom world bundle
 */
export const KINGDOM_WORLD_BUNDLE: AssetBundle = {
  id: 'kingdom-world',
  name: 'Kingdom World Assets',
  assets: [
    ...TILE_ASSETS,
    ...EFFECT_ASSETS,
  ],
};

/**
 * Council chamber bundle
 */
export const COUNCIL_CHAMBER_BUNDLE: AssetBundle = {
  id: 'council-chamber',
  name: 'Council Chamber Assets',
  assets: [
    ...COUNCIL_AVATAR_ASSETS,
    ...EFFECT_ASSETS,
    { id: 'chamber-bg', name: 'Chamber Background', category: 'backgrounds', path: '/pixel-assets/backgrounds/council-chamber.png', width: 800, height: 600 },
  ],
};

/**
 * All bundles
 */
export const ASSET_BUNDLES: Record<string, AssetBundle> = {
  'kingdom-world': KINGDOM_WORLD_BUNDLE,
  'council-chamber': COUNCIL_CHAMBER_BUNDLE,
};

// ============================================================
// ASSET UTILITIES
// ============================================================

/**
 * Get an asset bundle by ID
 */
export function getAssetBundle(bundleId: string): AssetBundle | undefined {
  return ASSET_BUNDLES[bundleId];
}

/**
 * Get all assets from specified bundles
 */
export function getAssetsFromBundles(bundleIds: string[]): AssetDefinition[] {
  const assets: AssetDefinition[] = [];
  const seen = new Set<string>();
  
  for (const bundleId of bundleIds) {
    const bundle = ASSET_BUNDLES[bundleId];
    if (bundle) {
      for (const asset of bundle.assets) {
        if (!seen.has(asset.id)) {
          assets.push(asset);
          seen.add(asset.id);
        }
      }
    }
  }
  
  return assets;
}

/**
 * Get asset paths for preloading
 */
export function getAssetPaths(bundleIds: string[]): string[] {
  return getAssetsFromBundles(bundleIds).map(a => a.path);
}
