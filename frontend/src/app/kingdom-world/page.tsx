'use client';

/**
 * Kingdom World Page
 * 
 * Route: /kingdom-world
 * Status: STRATEGIC PRIMARY — Target endpoint for future releases
 * 
 * Renders the PixiJS 2D world visualization of the Agent Kingdom.
 * This route is isolated and does not affect other routes.
 * 
 * This is the strategic primary visual world implementation containing
 * the full Phase 4 feature set (4.4-4.7). Future development should
 * extend this route rather than /kingdom.
 * 
 * Part of Phase 4 (World Visualization).
 * Extended in Phase 4.4 for visible agent entities.
 * Extended in Phase 4.5 for quest movement system.
 * Extended in Phase 4.6 for health/weather environment layer.
 * Extended in Phase 4.7 for incident/failure overlay system.
 */

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { WorldStateProvider } from '@/context/WorldStateContext';
import { WorldInteractionProvider } from '@/context/WorldInteractionContext';
import { WorldEntityProvider } from '@/context/WorldEntityContext';
import { 
  WorldLoadingScreen, 
  WorldHUD, 
  LandmarkHoverCard, 
  LandmarkDetailPanel,
  EntityStatusOverlay,
  SystemStatusBar,
  DomainChamberOverlay,
  AgentEntityHoverCard,
  AgentEntityDetailPanel,
  QuestHoverCard,
  QuestDetailPanel,
  HealthStatusIndicator,
  WeatherDemoControls,
  IncidentHoverCard,
  IncidentDetailPanel,
  IncidentSummaryBar,
  IncidentDemoControls,
} from '@/components/world';

// Dynamic import to prevent SSR - PixiJS requires browser APIs
const PixiWorldCanvas = dynamic(
  () => import('@/components/world/canvas/PixiWorldCanvas'),
  { 
    ssr: false,
    loading: () => <WorldLoadingScreen message="Loading world engine..." />
  }
);

export default function KingdomWorldPage() {
  const [canvasReady, setCanvasReady] = useState(false);

  return (
    <WorldStateProvider>
      <WorldInteractionProvider>
        <WorldEntityProvider>
          <main className="relative w-screen h-screen overflow-hidden bg-[#0d0f1a]">
            {/* Loading screen (shown until canvas is ready) */}
            {!canvasReady && (
              <WorldLoadingScreen message="Entering the kingdom..." />
            )}
            
            {/* PixiJS Canvas */}
            <PixiWorldCanvas onReady={() => setCanvasReady(true)} />
            
            {/* HUD Overlay (shown when canvas is ready) */}
            {canvasReady && <WorldHUD />}
            
            {/* Entity Status Overlays */}
            {canvasReady && (
              <>
                <EntityStatusOverlay />
                <SystemStatusBar />
              </>
            )}
            
            {/* Landmark Interaction Overlays */}
            {canvasReady && (
              <>
                <LandmarkHoverCard />
                <LandmarkDetailPanel />
              </>
            )}
            
            {/* Agent Entity Interaction Overlays (Phase 4.4) */}
            {canvasReady && (
              <>
                <AgentEntityHoverCard />
                <AgentEntityDetailPanel />
              </>
            )}
            
            {/* Quest Interaction Overlays (Phase 4.5) */}
            {canvasReady && (
              <>
                <QuestHoverCard />
                <QuestDetailPanel />
              </>
            )}
            
            {/* Health/Weather Status Indicator (Phase 4.6) */}
            {canvasReady && (
              <div className="absolute top-4 right-4 z-50 flex flex-col gap-4">
                <HealthStatusIndicator 
                  collapsible={true} 
                  className="w-72"
                />
                {/* Demo controls - remove in production */}
                {process.env.NODE_ENV === 'development' && (
                  <WeatherDemoControls className="w-72" />
                )}
              </div>
            )}
            
            {/* Incident Interaction Overlays (Phase 4.7) */}
            {canvasReady && (
              <>
                <IncidentHoverCard />
                <IncidentDetailPanel />
              </>
            )}
            
            {/* Incident Summary Bar (Phase 4.7) - Bottom-left status */}
            {canvasReady && (
              <div className="absolute bottom-4 left-4 z-50">
                <IncidentSummaryBar className="w-80" />
                {/* Demo controls - remove in production */}
                {process.env.NODE_ENV === 'development' && (
                  <IncidentDemoControls className="mt-2 w-80" />
                )}
              </div>
            )}
            
            {/* Domain Chamber Overlay (World-to-Council bridge) */}
            <DomainChamberOverlay />
          </main>
        </WorldEntityProvider>
      </WorldInteractionProvider>
    </WorldStateProvider>
  );
}
