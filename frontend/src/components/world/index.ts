/**
 * World Components - Public Exports
 * 
 * Central export point for all world layer components.
 * Part of Phase 4 (World Visualization).
 * Extended in Phase 4.4 for agent entity components.
 * Extended in Phase 4.5 for quest/task movement components.
 * Extended in Phase 4.6 for health/weather environment layer.
 * Extended in Phase 4.7 for incident/failure overlays.
 */

// UI Components - Landmarks
export { WorldLoadingScreen } from './ui/WorldLoadingScreen';
export { WorldHUD } from './ui/WorldHUD';
export { LandmarkHoverCard } from './ui/LandmarkHoverCard';
export { LandmarkDetailPanel } from './ui/LandmarkDetailPanel';
export { EntityStatusOverlay, SystemStatusBar } from './ui/EntityStatusOverlay';
export { DomainChamberOverlay } from './ui/DomainChamberOverlay';

// UI Components - Agent Entities (Phase 4.4)
export { AgentEntityHoverCard } from './ui/AgentEntityHoverCard';
export { AgentEntityDetailPanel } from './ui/AgentEntityDetailPanel';

// UI Components - Quest/Task Movement (Phase 4.5)
export { QuestHoverCard } from './ui/QuestHoverCard';
export { QuestDetailPanel } from './ui/QuestDetailPanel';

// UI Components - Health/Weather (Phase 4.6)
export { 
  HealthStatusIndicator, 
  HealthBadge, 
  WeatherDemoControls 
} from './ui/HealthStatusIndicator';

// UI Components - Incidents (Phase 4.7)
export {
  IncidentHoverCard,
  IncidentDetailPanel,
  IncidentSummaryBar,
  IncidentDemoControls,
} from './ui/IncidentOverlays';

// Canvas components are loaded dynamically to prevent SSR issues
// Use: dynamic(() => import('@/components/world/canvas/PixiWorldCanvas'), { ssr: false })
