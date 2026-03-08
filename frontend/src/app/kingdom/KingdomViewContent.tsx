'use client';

/**
 * Kingdom View Content
 * 
 * Client component that renders the top-down Kingdom tilemap.
 * Uses PixiJS with pixi-viewport for pan/zoom controls.
 * 
 * Part of Living AI City implementation.
 * Architectural Source: docs/AGENT-KINGDOM-DESIGN-DOCTRINE.md
 */

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import {
  KingdomTilemapProvider,
  KingdomLoadingScreen,
  KingdomHUD,
  LandmarkHoverCard,
  LandmarkDetailPanel,
} from '@/components/kingdom';

// Dynamic import to prevent SSR - PixiJS requires browser APIs
const KingdomTilemapCanvas = dynamic(
  () => import('@/components/kingdom/KingdomTilemapCanvas'),
  {
    ssr: false,
    loading: () => <KingdomLoadingScreen message="Loading kingdom map..." />,
  }
);

export function KingdomViewContent() {
  const [canvasReady, setCanvasReady] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  
  return (
    <KingdomTilemapProvider>
      <main className="relative w-screen h-screen overflow-hidden bg-[#0d0f1a]">
        {/* Loading screen (shown until canvas is ready) */}
        {!canvasReady && (
          <KingdomLoadingScreen message="Entering the kingdom..." />
        )}
        
        {/* PixiJS Tilemap Canvas */}
        <KingdomTilemapCanvas 
          onReady={() => setCanvasReady(true)} 
          showGrid={showGrid}
        />
        
        {/* HUD Overlay (shown when canvas is ready) */}
        {canvasReady && (
          <KingdomHUD 
            showGrid={showGrid} 
            onToggleGrid={() => setShowGrid(!showGrid)} 
          />
        )}
        
        {/* Landmark Interaction Overlays */}
        {canvasReady && (
          <>
            <LandmarkHoverCard />
            <LandmarkDetailPanel />
          </>
        )}
      </main>
    </KingdomTilemapProvider>
  );
}
