'use client';

/**
 * Kingdom HUD
 * 
 * Heads-up display overlay showing kingdom status and controls.
 */

import React from 'react';
import { Map, ZoomIn, ZoomOut, Home, Grid3X3 } from 'lucide-react';
import { useKingdomTilemap } from './KingdomTilemapContext';

interface KingdomHUDProps {
  showGrid: boolean;
  onToggleGrid: () => void;
}

export default function KingdomHUD({ showGrid, onToggleGrid }: KingdomHUDProps) {
  const { landmarks, viewportScale } = useKingdomTilemap();
  
  // Calculate summary stats
  const healthyCount = landmarks.filter(l => l.health === 'healthy').length;
  const degradedCount = landmarks.filter(l => l.health === 'degraded').length;
  const criticalCount = landmarks.filter(l => l.health === 'critical').length;
  const totalTasks = landmarks.reduce((sum, l) => sum + l.activeTaskCount, 0);
  const totalErrors = landmarks.reduce((sum, l) => sum + l.errorCount, 0);
  
  return (
    <div className="fixed top-0 left-0 right-0 z-40 pointer-events-none">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3">
        {/* Title and stats */}
        <div className="pointer-events-auto bg-gray-900/80 backdrop-blur-sm rounded-lg px-4 py-2 border border-gray-700">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Map size={18} className="text-purple-400" />
              <span className="text-white font-semibold">Agent Kingdom</span>
            </div>
            
            <div className="h-4 w-px bg-gray-600" />
            
            {/* Health summary */}
            <div className="flex items-center gap-3 text-xs">
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-500" />
                <span className="text-gray-300">{healthyCount}</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span className="text-gray-300">{degradedCount}</span>
              </div>
              {criticalCount > 0 && (
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  <span className="text-gray-300">{criticalCount}</span>
                </div>
              )}
            </div>
            
            <div className="h-4 w-px bg-gray-600" />
            
            {/* Task summary */}
            <div className="flex items-center gap-3 text-xs">
              <span className="text-gray-400">Tasks: <span className="text-blue-400 font-medium">{totalTasks}</span></span>
              {totalErrors > 0 && (
                <span className="text-gray-400">Errors: <span className="text-red-400 font-medium">{totalErrors}</span></span>
              )}
            </div>
          </div>
        </div>
        
        {/* Zoom controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="bg-gray-900/80 backdrop-blur-sm rounded-lg px-3 py-1.5 border border-gray-700 text-xs text-gray-300">
            {Math.round(viewportScale * 100)}%
          </div>
        </div>
      </div>
      
      {/* Bottom left controls */}
      <div className="fixed bottom-4 left-4 pointer-events-auto">
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleGrid}
            className={`p-2 rounded-lg border transition-colors ${
              showGrid 
                ? 'bg-purple-900/50 border-purple-500 text-purple-300' 
                : 'bg-gray-900/80 border-gray-700 text-gray-400 hover:text-white'
            }`}
            title={showGrid ? 'Hide grid' : 'Show grid'}
          >
            <Grid3X3 size={18} />
          </button>
        </div>
      </div>
      
      {/* Bottom right controls */}
      <div className="fixed bottom-4 right-4 pointer-events-auto">
        <div className="bg-gray-900/80 backdrop-blur-sm rounded-lg border border-gray-700 text-xs text-gray-400 px-3 py-1.5">
          Drag to pan • Scroll to zoom • Click buildings
        </div>
      </div>
    </div>
  );
}
