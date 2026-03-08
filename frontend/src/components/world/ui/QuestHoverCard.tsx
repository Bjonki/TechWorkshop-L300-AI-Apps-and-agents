'use client';

/**
 * Quest Hover Card
 * 
 * Floating tooltip that appears when hovering over a quest marker.
 * Shows quest title, route, and status information.
 * 
 * Part of Phase 4.5 (Quest Movement Layer).
 */

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Scroll, 
  MapPin, 
  ArrowRight, 
  Clock, 
  AlertTriangle,
  CheckCircle,
  Loader2,
  Pause,
} from 'lucide-react';
import { useWorldInteraction } from '@/context/WorldInteractionContext';
import { QUEST_PRIORITY_COLORS, QUEST_STATUS_COLORS } from '@/lib/world-quest-system';

// Status icons map
const STATUS_ICONS: Record<string, React.ReactNode> = {
  'pending': <Clock className="w-3 h-3" />,
  'in-transit': <Loader2 className="w-3 h-3 animate-spin" />,
  'processing': <Loader2 className="w-3 h-3 animate-spin" />,
  'completed': <CheckCircle className="w-3 h-3" />,
  'failed': <AlertTriangle className="w-3 h-3" />,
  'paused': <Pause className="w-3 h-3" />,
};

// Priority label styles
const PRIORITY_STYLES: Record<string, string> = {
  low: 'text-gray-400',
  normal: 'text-blue-400',
  high: 'text-amber-400',
  critical: 'text-red-400',
};

// Status label styles
const STATUS_STYLES: Record<string, string> = {
  'pending': 'text-gray-400',
  'in-transit': 'text-blue-400',
  'processing': 'text-amber-400',
  'completed': 'text-green-400',
  'failed': 'text-red-400',
  'paused': 'text-purple-400',
};

export function QuestHoverCard() {
  const { hoveredQuestState, getHoveredQuestInfo } = useWorldInteraction();
  
  const questInfo = getHoveredQuestInfo();
  
  if (!hoveredQuestState || !questInfo) {
    return null;
  }
  
  const { quest, routeName, sourceLandmarkName, destinationLandmarkName, priorityLabel, statusLabel } = questInfo;
  const { screenPosition } = hoveredQuestState;
  
  // Position the card above the quest
  const cardX = screenPosition.x;
  const cardY = screenPosition.y - 80;
  
  return (
    <AnimatePresence>
      <motion.div
        key={quest.id}
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 5, scale: 0.95 }}
        transition={{ duration: 0.15 }}
        className="fixed z-50 pointer-events-none"
        style={{
          left: cardX,
          top: cardY,
          transform: 'translateX(-50%)',
        }}
      >
        <div className="bg-gray-900/95 backdrop-blur-sm border border-white/10 rounded-lg px-3 py-2 shadow-xl min-w-[200px] max-w-[280px]">
          {/* Header */}
          <div className="flex items-center gap-2 mb-2">
            <div 
              className="w-6 h-6 rounded flex items-center justify-center"
              style={{ backgroundColor: `#${quest.color.toString(16).padStart(6, '0')}30` }}
            >
              <Scroll className="w-3.5 h-3.5" style={{ color: `#${quest.color.toString(16).padStart(6, '0')}` }} />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-white text-sm font-medium truncate">{quest.title}</h4>
            </div>
          </div>
          
          {/* Route */}
          <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1.5">
            <MapPin className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">{sourceLandmarkName}</span>
            <ArrowRight className="w-3 h-3 flex-shrink-0 text-gray-500" />
            <span className="truncate">{destinationLandmarkName}</span>
          </div>
          
          {/* Status and Priority */}
          <div className="flex items-center justify-between text-xs">
            <div className={`flex items-center gap-1 ${STATUS_STYLES[quest.status] || 'text-gray-400'}`}>
              {STATUS_ICONS[quest.status]}
              <span>{statusLabel}</span>
            </div>
            
            {quest.priority !== 'normal' && (
              <span className={`${PRIORITY_STYLES[quest.priority]} font-medium`}>
                {priorityLabel}
              </span>
            )}
          </div>
          
          {/* Progress bar */}
          <div className="mt-2 h-1 bg-gray-700/50 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: `#${quest.color.toString(16).padStart(6, '0')}` }}
              initial={{ width: 0 }}
              animate={{ width: `${quest.routeProgress * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          
          {/* Click hint */}
          <div className="mt-2 pt-1.5 border-t border-white/5">
            <span className="text-[10px] text-gray-500">Click to view details</span>
          </div>
        </div>
        
        {/* Arrow pointing to quest */}
        <div 
          className="absolute left-1/2 -translate-x-1/2 w-0 h-0"
          style={{
            bottom: -6,
            borderLeft: '6px solid transparent',
            borderRight: '6px solid transparent',
            borderTop: '6px solid rgba(17, 24, 39, 0.95)',
          }}
        />
      </motion.div>
    </AnimatePresence>
  );
}

export default QuestHoverCard;
