'use client';

/**
 * Quest Detail Panel
 * 
 * Side panel that appears when a quest is selected.
 * Shows comprehensive quest information including route,
 * progress, and status details.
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
  X,
  Route,
  Timer,
  Flag,
} from 'lucide-react';
import { useWorldInteraction } from '@/context/WorldInteractionContext';
import { KINGDOM_LANDMARKS } from '@/lib/kingdom-world-data';

// Format elapsed time
function formatElapsed(startedAt: number): string {
  const elapsed = Date.now() - startedAt;
  const seconds = Math.floor(elapsed / 1000);
  const minutes = Math.floor(seconds / 60);
  
  if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  }
  return `${seconds}s`;
}

// Get color hex string from number
function colorToHex(color: number): string {
  return `#${color.toString(16).padStart(6, '0')}`;
}

// Status info
const STATUS_INFO: Record<string, { icon: React.ReactNode; label: string; color: string }> = {
  'pending': { 
    icon: <Clock className="w-4 h-4" />, 
    label: 'Pending',
    color: 'text-gray-400',
  },
  'in-transit': { 
    icon: <Loader2 className="w-4 h-4 animate-spin" />, 
    label: 'In Transit',
    color: 'text-blue-400',
  },
  'processing': { 
    icon: <Loader2 className="w-4 h-4 animate-spin" />, 
    label: 'Processing',
    color: 'text-amber-400',
  },
  'completed': { 
    icon: <CheckCircle className="w-4 h-4" />, 
    label: 'Completed',
    color: 'text-green-400',
  },
  'failed': { 
    icon: <AlertTriangle className="w-4 h-4" />, 
    label: 'Failed',
    color: 'text-red-400',
  },
  'paused': { 
    icon: <Pause className="w-4 h-4" />, 
    label: 'Paused',
    color: 'text-purple-400',
  },
};

// Priority info
const PRIORITY_INFO: Record<string, { label: string; color: string; bgColor: string }> = {
  'low': { label: 'Low', color: 'text-gray-400', bgColor: 'bg-gray-400/10' },
  'normal': { label: 'Normal', color: 'text-blue-400', bgColor: 'bg-blue-400/10' },
  'high': { label: 'High', color: 'text-amber-400', bgColor: 'bg-amber-400/10' },
  'critical': { label: 'Critical', color: 'text-red-400', bgColor: 'bg-red-400/10' },
};

export function QuestDetailPanel() {
  const { selectedQuestId, selectQuest, getSelectedQuestInfo } = useWorldInteraction();
  
  const questInfo = getSelectedQuestInfo();
  
  if (!selectedQuestId || !questInfo) {
    return null;
  }
  
  const { quest, routeName, sourceLandmarkName, destinationLandmarkName } = questInfo;
  const statusInfo = STATUS_INFO[quest.status] || STATUS_INFO['pending'];
  const priorityInfo = PRIORITY_INFO[quest.priority] || PRIORITY_INFO['normal'];
  
  const sourceLandmark = KINGDOM_LANDMARKS.find(l => l.id === quest.sourceLandmarkId);
  const destLandmark = KINGDOM_LANDMARKS.find(l => l.id === quest.destinationLandmarkId);
  
  return (
    <AnimatePresence>
      <motion.div
        key={quest.id}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="fixed right-4 top-1/2 -translate-y-1/2 z-40 w-80"
      >
        <div className="bg-gray-900/95 backdrop-blur-md border border-white/10 rounded-xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div 
            className="px-4 py-3 border-b border-white/10"
            style={{ backgroundColor: `${colorToHex(quest.color)}15` }}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${colorToHex(quest.color)}30` }}
                >
                  <Scroll 
                    className="w-5 h-5" 
                    style={{ color: colorToHex(quest.color) }} 
                  />
                </div>
                <div>
                  <h3 className="text-white font-semibold text-sm leading-tight">{quest.title}</h3>
                  <div className={`flex items-center gap-1.5 mt-0.5 ${statusInfo.color}`}>
                    {statusInfo.icon}
                    <span className="text-xs">{statusInfo.label}</span>
                  </div>
                </div>
              </div>
              
              <button
                onClick={() => selectQuest(null)}
                className="text-gray-500 hover:text-gray-300 transition-colors p-1 -m-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          {/* Content */}
          <div className="p-4 space-y-4">
            {/* Description */}
            {quest.description && (
              <p className="text-gray-400 text-xs leading-relaxed">{quest.description}</p>
            )}
            
            {/* Route visualization */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Route className="w-3.5 h-3.5" />
                <span>Route</span>
              </div>
              
              <div className="bg-gray-800/50 rounded-lg p-3">
                {/* Source */}
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ 
                      backgroundColor: sourceLandmark 
                        ? colorToHex(sourceLandmark.primaryColor) 
                        : '#6b7280' 
                    }}
                  />
                  <span className="text-white text-sm">{sourceLandmarkName}</span>
                </div>
                
                {/* Progress line */}
                <div className="ml-1.5 my-1.5 flex items-center gap-2">
                  <div className="w-px h-6 bg-gray-600 relative">
                    <motion.div
                      className="absolute left-0 top-0 w-px"
                      style={{ backgroundColor: colorToHex(quest.color) }}
                      initial={{ height: 0 }}
                      animate={{ height: `${quest.routeProgress * 100}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <span className="text-xs text-gray-500">
                    {Math.round(quest.routeProgress * 100)}% complete
                  </span>
                </div>
                
                {/* Destination */}
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full border-2"
                    style={{ 
                      borderColor: destLandmark 
                        ? colorToHex(destLandmark.primaryColor) 
                        : '#6b7280',
                      backgroundColor: quest.routeProgress >= 1 
                        ? (destLandmark ? colorToHex(destLandmark.primaryColor) : '#6b7280')
                        : 'transparent',
                    }}
                  />
                  <span className="text-gray-400 text-sm">{destinationLandmarkName}</span>
                </div>
              </div>
            </div>
            
            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-3">
              {/* Priority */}
              <div className={`${priorityInfo.bgColor} rounded-lg p-2.5`}>
                <div className="flex items-center gap-1.5 text-gray-500 text-[10px] uppercase tracking-wider mb-1">
                  <Flag className="w-3 h-3" />
                  Priority
                </div>
                <div className={`${priorityInfo.color} font-medium text-sm`}>
                  {priorityInfo.label}
                </div>
              </div>
              
              {/* Time */}
              <div className="bg-gray-800/30 rounded-lg p-2.5">
                <div className="flex items-center gap-1.5 text-gray-500 text-[10px] uppercase tracking-wider mb-1">
                  <Timer className="w-3 h-3" />
                  Elapsed
                </div>
                <div className="text-white font-medium text-sm">
                  {formatElapsed(quest.startedAt)}
                </div>
              </div>
            </div>
            
            {/* Progress bar */}
            <div>
              <div className="flex items-center justify-between text-xs text-gray-500 mb-1.5">
                <span>Progress</span>
                <span>{Math.round(quest.routeProgress * 100)}%</span>
              </div>
              <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: colorToHex(quest.color) }}
                  initial={{ width: 0 }}
                  animate={{ width: `${quest.routeProgress * 100}%` }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                />
              </div>
            </div>
            
            {/* Route name */}
            <div className="pt-2 border-t border-white/5">
              <p className="text-xs text-gray-500 text-center italic">
                {routeName}
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

export default QuestDetailPanel;
