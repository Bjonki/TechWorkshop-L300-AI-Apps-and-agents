/**
 * Landmark Hover Card
 * 
 * Floating tooltip shown when hovering over a landmark in the world.
 * Uses Floating UI for positioning relative to the landmark's screen position.
 * 
 * Part of Phase 4.2 (Interaction Layer).
 */

'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2 } from 'lucide-react';
import { useWorldInteraction, LandmarkInfo } from '@/context/WorldInteractionContext';

// Domain color map
const DOMAIN_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  planner: { bg: 'bg-purple-900/90', text: 'text-purple-200', border: 'border-purple-500/50' },
  builder: { bg: 'bg-amber-900/90', text: 'text-amber-200', border: 'border-amber-500/50' },
  workbench: { bg: 'bg-red-900/90', text: 'text-red-200', border: 'border-red-500/50' },
  library: { bg: 'bg-blue-900/90', text: 'text-blue-200', border: 'border-blue-500/50' },
  watchtower: { bg: 'bg-cyan-900/90', text: 'text-cyan-200', border: 'border-cyan-500/50' },
  marketplace: { bg: 'bg-green-900/90', text: 'text-green-200', border: 'border-green-500/50' },
};

const STATUS_INDICATORS: Record<string, { color: string; label: string }> = {
  active: { color: 'bg-green-500', label: 'Active' },
  idle: { color: 'bg-gray-400', label: 'Idle' },
  processing: { color: 'bg-amber-500', label: 'Processing' },
  offline: { color: 'bg-red-500', label: 'Offline' },
};

export function LandmarkHoverCard() {
  const { 
    hoveredLandmarkId, 
    selectedLandmarkId,
    hoveredLandmarkState,
    getHoveredLandmarkInfo 
  } = useWorldInteraction();
  
  const [landmarkInfo, setLandmarkInfo] = useState<LandmarkInfo | null>(null);
  
  // Don't show hover card if this landmark is selected (detail panel shows instead)
  const showCard = hoveredLandmarkId && hoveredLandmarkId !== selectedLandmarkId && hoveredLandmarkState;
  
  // Update landmark info when hover changes
  useEffect(() => {
    if (hoveredLandmarkId) {
      setLandmarkInfo(getHoveredLandmarkInfo());
    }
  }, [hoveredLandmarkId, getHoveredLandmarkInfo]);
  
  // Calculate position for floating card
  const position = useMemo(() => {
    if (!hoveredLandmarkState) return { x: 0, y: 0 };
    return {
      x: hoveredLandmarkState.boundingRect.left + hoveredLandmarkState.boundingRect.width / 2,
      y: hoveredLandmarkState.boundingRect.top,
    };
  }, [hoveredLandmarkState]);
  
  if (!showCard || !landmarkInfo) return null;
  
  const { landmark, agentName, status } = landmarkInfo;
  const domainColors = DOMAIN_COLORS[landmark.domain] || DOMAIN_COLORS.planner;
  const statusInfo = STATUS_INDICATORS[status] || STATUS_INDICATORS.idle;
  
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 8 }}
        transition={{ duration: 0.15 }}
        style={{
          position: 'fixed',
          left: position.x,
          top: position.y - 16,
          transform: 'translate(-50%, -100%)',
        }}
        className={`
          z-50 pointer-events-none
          px-4 py-3 rounded-lg
          backdrop-blur-md shadow-xl
          border
          ${domainColors.bg} ${domainColors.border}
        `}
      >
        {/* Content */}
        <div className="flex items-center gap-3">
          {/* Domain Icon */}
          <div 
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `#${landmark.primaryColor.toString(16).padStart(6, '0')}40` }}
          >
            <Building2 
              className="w-5 h-5" 
              style={{ color: `#${landmark.primaryColor.toString(16).padStart(6, '0')}` }}
            />
          </div>
          
          {/* Info */}
          <div>
            <h4 className="font-semibold text-white text-sm">{landmark.name}</h4>
            <div className="flex items-center gap-2 mt-0.5">
              <span className={`text-xs ${domainColors.text}`}>
                {agentName}
              </span>
              <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.color}`} />
            </div>
          </div>
        </div>
        
        {/* Click hint */}
        <div className="mt-2 pt-2 border-t border-white/10 text-xs text-gray-400 text-center">
          Click to inspect
        </div>
        
        {/* Arrow pointing down */}
        <div
          className={`absolute left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 ${domainColors.bg} ${domainColors.border} border-t-0 border-l-0`}
          style={{ bottom: -6 }}
        />
      </motion.div>
    </AnimatePresence>
  );
}
