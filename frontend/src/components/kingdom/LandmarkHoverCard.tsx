'use client';

/**
 * Landmark Hover Card
 * 
 * Floating tooltip that appears when hovering over a landmark.
 * Shows quick status information.
 */

import React from 'react';
import { useKingdomTilemap } from './KingdomTilemapContext';
import { HEALTH_COLORS, ACTIVITY_COLORS, DOMAIN_COLORS } from '@/lib/kingdom-tilemap-types';

// Convert hex to CSS color
function hexToRgb(hex: number): string {
  const r = (hex >> 16) & 0xff;
  const g = (hex >> 8) & 0xff;
  const b = hex & 0xff;
  return `rgb(${r}, ${g}, ${b})`;
}

export default function LandmarkHoverCard() {
  const { hoveredLandmark, hoveredLandmarkId, landmarkScreenPositions, viewportScale } = useKingdomTilemap();
  
  if (!hoveredLandmark || !hoveredLandmarkId) return null;
  
  const screenInfo = landmarkScreenPositions.get(hoveredLandmarkId);
  if (!screenInfo) return null;
  
  const { position, bounds } = screenInfo;
  
  // Position card above the landmark
  const cardX = position.x;
  const cardY = bounds.top - 12;
  
  const domainColors = DOMAIN_COLORS[hoveredLandmark.domain];
  const healthColor = HEALTH_COLORS[hoveredLandmark.health];
  const activityColor = ACTIVITY_COLORS[hoveredLandmark.activity];
  
  return (
    <div
      className="fixed pointer-events-none z-50"
      style={{
        left: cardX,
        top: cardY,
        transform: 'translate(-50%, -100%)',
      }}
    >
      <div
        className="bg-gray-900/95 border rounded-lg shadow-xl px-4 py-3 min-w-[200px] backdrop-blur-sm"
        style={{ borderColor: hexToRgb(domainColors.accent) }}
      >
        {/* Header */}
        <div className="flex items-center gap-2 mb-2">
          <span className="text-2xl">{hoveredLandmark.icon}</span>
          <div>
            <h3 className="text-sm font-bold text-white">{hoveredLandmark.name}</h3>
            <span
              className="text-xs px-1.5 py-0.5 rounded capitalize"
              style={{ backgroundColor: hexToRgb(domainColors.primary), color: 'white' }}
            >
              {hoveredLandmark.domain}
            </span>
          </div>
        </div>
        
        {/* Status Row */}
        <div className="flex items-center gap-3 text-xs">
          {/* Health */}
          <div className="flex items-center gap-1">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: hexToRgb(healthColor) }}
            />
            <span className="text-gray-300 capitalize">{hoveredLandmark.health}</span>
          </div>
          
          {/* Activity */}
          <div className="flex items-center gap-1">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: hexToRgb(activityColor) }}
            />
            <span className="text-gray-300 capitalize">{hoveredLandmark.activity}</span>
          </div>
        </div>
        
        {/* Metrics */}
        <div className="flex items-center gap-4 mt-2 text-xs">
          <div>
            <span className="text-gray-400">Tasks: </span>
            <span className="text-blue-400 font-medium">{hoveredLandmark.activeTaskCount}</span>
          </div>
          {hoveredLandmark.errorCount > 0 && (
            <div>
              <span className="text-gray-400">Errors: </span>
              <span className="text-red-400 font-medium">{hoveredLandmark.errorCount}</span>
            </div>
          )}
          <div>
            <span className="text-gray-400">Agents: </span>
            <span className="text-purple-400 font-medium">{hoveredLandmark.agents.length}</span>
          </div>
        </div>
        
        {/* Click hint */}
        <div className="mt-2 pt-2 border-t border-gray-700 text-xs text-gray-500 text-center">
          Click to view details
        </div>
      </div>
      
      {/* Arrow pointing down */}
      <div
        className="absolute left-1/2 -translate-x-1/2 w-0 h-0 
          border-l-8 border-l-transparent 
          border-r-8 border-r-transparent 
          border-t-8"
        style={{ borderTopColor: hexToRgb(domainColors.accent) }}
      />
    </div>
  );
}
