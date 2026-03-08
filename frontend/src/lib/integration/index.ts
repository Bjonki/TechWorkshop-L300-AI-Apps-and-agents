/**
 * Integration Module Index
 * 
 * Provides integration utilities connecting adapters to renderers.
 */

export {
  renderKingdomFromViewModel,
  renderDistrictsFromViewModel,
  renderRoadsFromViewModel,
  renderAgentsFromViewModel,
  renderWeatherFromViewModel,
  renderMarkersFromViewModel,
  enhanceKingdomLayers,
} from './kingdom-renderer-integration';

export type {
  KingdomRenderOptions,
  KingdomRenderResult,
} from './kingdom-renderer-integration';
