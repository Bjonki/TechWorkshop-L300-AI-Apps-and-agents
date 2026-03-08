/**
 * Landmark Detail Panel
 * 
 * Anchored panel shown when a landmark is selected in the world.
 * Displays full information about the structure and its representative agent.
 * 
 * Part of Phase 4.2 (Interaction Layer).
 * Enhanced in Phase 4.3 with entity context integration.
 * Enhanced in Phase 4.4 with chamber transition support.
 */

'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Building2, 
  User, 
  X, 
  Layers, 
  Zap,
  Clock,
  Activity,
  ChevronRight,
  Heart,
  CheckCircle,
  AlertTriangle,
  DoorOpen,
} from 'lucide-react';
import { useWorldInteraction, LandmarkInfo, DomainChamberType } from '@/context/WorldInteractionContext';
import { useDomainByLandmark } from '@/context/WorldEntityContext';
import { AgentPresence, AgentStatus } from '@/lib/world-entity-types';

// Domain styling
const DOMAIN_STYLES: Record<string, { 
  gradient: string; 
  accent: string; 
  icon: string;
  glow: string;
}> = {
  planner: { 
    gradient: 'from-purple-900 to-purple-950', 
    accent: 'text-purple-400',
    icon: 'bg-purple-600',
    glow: 'shadow-purple-500/20',
  },
  builder: { 
    gradient: 'from-amber-900 to-amber-950', 
    accent: 'text-amber-400',
    icon: 'bg-amber-600',
    glow: 'shadow-amber-500/20',
  },
  workbench: { 
    gradient: 'from-red-900 to-red-950', 
    accent: 'text-red-400',
    icon: 'bg-red-600',
    glow: 'shadow-red-500/20',
  },
  library: { 
    gradient: 'from-blue-900 to-blue-950', 
    accent: 'text-blue-400',
    icon: 'bg-blue-600',
    glow: 'shadow-blue-500/20',
  },
  watchtower: { 
    gradient: 'from-cyan-900 to-cyan-950', 
    accent: 'text-cyan-400',
    icon: 'bg-cyan-600',
    glow: 'shadow-cyan-500/20',
  },
  marketplace: { 
    gradient: 'from-green-900 to-green-950', 
    accent: 'text-green-400',
    icon: 'bg-green-600',
    glow: 'shadow-green-500/20',
  },
};

const STATUS_BADGES: Record<string, { bg: string; text: string; label: string; pulse?: boolean }> = {
  active: { bg: 'bg-green-500/20', text: 'text-green-400', label: 'Active', pulse: true },
  idle: { bg: 'bg-gray-500/20', text: 'text-gray-400', label: 'Idle' },
  processing: { bg: 'bg-amber-500/20', text: 'text-amber-400', label: 'Processing', pulse: true },
  offline: { bg: 'bg-red-500/20', text: 'text-red-400', label: 'Offline' },
  error: { bg: 'bg-red-500/20', text: 'text-red-400', label: 'Error', pulse: true },
};

/**
 * Agent Metrics Display
 */
function AgentMetrics({ presence }: { presence: AgentPresence }) {
  const healthColor = presence.healthScore >= 80 ? 'text-emerald-400' : 
                      presence.healthScore >= 60 ? 'text-amber-400' : 'text-red-400';
  
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="flex items-center gap-2 p-2 rounded-lg bg-black/20">
        <Heart className={`w-4 h-4 ${healthColor}`} />
        <div>
          <div className="text-xs text-gray-500">Health</div>
          <div className={`text-sm font-medium ${healthColor}`}>
            {Math.round(presence.healthScore)}%
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 p-2 rounded-lg bg-black/20">
        <Activity className="w-4 h-4 text-violet-400" />
        <div>
          <div className="text-xs text-gray-500">Tasks</div>
          <div className="text-sm font-medium text-white">
            {presence.taskCount} queued
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 p-2 rounded-lg bg-black/20">
        <CheckCircle className="w-4 h-4 text-emerald-400" />
        <div>
          <div className="text-xs text-gray-500">Completed</div>
          <div className="text-sm font-medium text-white">
            {presence.completedCount}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 p-2 rounded-lg bg-black/20">
        <AlertTriangle className={`w-4 h-4 ${presence.errorCount > 0 ? 'text-red-400' : 'text-gray-500'}`} />
        <div>
          <div className="text-xs text-gray-500">Errors</div>
          <div className={`text-sm font-medium ${presence.errorCount > 0 ? 'text-red-400' : 'text-white'}`}>
            {presence.errorCount}
          </div>
        </div>
      </div>
    </div>
  );
}

export function LandmarkDetailPanel() {
  const { 
    selectedLandmarkId, 
    getSelectedLandmarkInfo,
    selectLandmark,
    enterChamber,
  } = useWorldInteraction();
  
  const [landmarkInfo, setLandmarkInfo] = useState<LandmarkInfo | null>(null);
  
  // Get entity data from context
  const domainData = useDomainByLandmark(selectedLandmarkId || '');
  
  // Update landmark info when selection changes
  useEffect(() => {
    if (selectedLandmarkId) {
      setLandmarkInfo(getSelectedLandmarkInfo());
    } else {
      setLandmarkInfo(null);
    }
  }, [selectedLandmarkId, getSelectedLandmarkInfo]);
  
  if (!selectedLandmarkId || !landmarkInfo) return null;
  
  const { landmark, agentName, agentRole, status: fallbackStatus } = landmarkInfo;
  
  // Use entity presence for status if available, otherwise fallback
  const presence = domainData?.presence;
  const actualStatus = (presence?.status || fallbackStatus) as AgentStatus;
  const activityLabel = presence?.activityLabel;
  
  const style = DOMAIN_STYLES[landmark.domain] || DOMAIN_STYLES.planner;
  const statusBadge = STATUS_BADGES[actualStatus] || STATUS_BADGES.idle;
  
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className={`
          absolute right-4 top-1/2 -translate-y-1/2 z-40
          w-80 rounded-xl
          bg-gradient-to-b ${style.gradient}
          border border-white/10
          shadow-2xl ${style.glow}
          backdrop-blur-sm
          overflow-hidden
        `}
      >
        {/* Header */}
        <div className="relative px-5 pt-5 pb-4">
          {/* Close button */}
          <button
            onClick={() => selectLandmark(null)}
            className="absolute top-3 right-3 p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close panel"
          >
            <X className="w-4 h-4" />
          </button>
          
          {/* Title */}
          <div className="flex items-start gap-3">
            <div className={`w-12 h-12 rounded-xl ${style.icon} flex items-center justify-center shadow-lg`}>
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold text-white truncate">{landmark.name}</h2>
              <p className={`text-sm ${style.accent} capitalize`}>{landmark.domain} Domain</p>
            </div>
          </div>
        </div>
        
        {/* Status Bar */}
        <div className="px-5 py-3 bg-black/20 border-y border-white/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`px-2.5 py-1 rounded-full ${statusBadge.bg} flex items-center gap-1.5`}>
                {statusBadge.pulse && (
                  <span className="relative flex h-2 w-2">
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${statusBadge.text.replace('text-', 'bg-')} opacity-75`} />
                    <span className={`relative inline-flex rounded-full h-2 w-2 ${statusBadge.text.replace('text-', 'bg-')}`} />
                  </span>
                )}
                {!statusBadge.pulse && (
                  <span className={`h-2 w-2 rounded-full ${statusBadge.text.replace('text-', 'bg-')}`} />
                )}
                <span className={`text-xs font-medium ${statusBadge.text}`}>{statusBadge.label}</span>
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Clock className="w-3 h-3" />
              <span>Just now</span>
            </div>
          </div>
        </div>
        
        {/* Agent Section */}
        <div className="px-5 py-4">
          <div className="flex items-center gap-2 mb-3">
            <User className="w-4 h-4 text-gray-400" />
            <h3 className="text-sm font-semibold text-gray-300">Representative Agent</h3>
          </div>
          <div className="pl-6">
            <p className="text-white font-medium">{agentName}</p>
            <p className="text-sm text-gray-400 mt-1 leading-relaxed">{agentRole}</p>
            {activityLabel && (
              <p className={`text-xs mt-2 ${style.accent} flex items-center gap-1`}>
                <Activity className="w-3 h-3" />
                {activityLabel}
              </p>
            )}
          </div>
        </div>
        
        {/* Agent Metrics (when entity data available) */}
        {presence && (
          <div className="px-5 py-4 border-t border-white/5">
            <div className="flex items-center gap-2 mb-3">
              <Activity className="w-4 h-4 text-gray-400" />
              <h3 className="text-sm font-semibold text-gray-300">Agent Metrics</h3>
            </div>
            <AgentMetrics presence={presence} />
          </div>
        )}
        
        {/* Structure Info */}
        <div className="px-5 py-4 border-t border-white/5">
          <div className="flex items-center gap-2 mb-3">
            <Layers className="w-4 h-4 text-gray-400" />
            <h3 className="text-sm font-semibold text-gray-300">Structure Details</h3>
          </div>
          <div className="pl-6 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-400">Floors</span>
              <span className="text-white">{landmark.floors}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-400">Rooms</span>
              <span className="text-white">{landmark.rooms?.length || 0}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-400">Entrances</span>
              <span className="text-white">{landmark.entrances?.length || 0}</span>
            </div>
          </div>
        </div>
        
        {/* Description */}
        {landmark.description && (
          <div className="px-5 py-4 border-t border-white/5">
            <p className="text-sm text-gray-300 leading-relaxed italic">
              &ldquo;{landmark.description}&rdquo;
            </p>
          </div>
        )}
        
        {/* Actions */}
        <div className="px-5 py-4 border-t border-white/5 bg-black/10">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-gray-400" />
            <h3 className="text-sm font-semibold text-gray-300">Actions</h3>
          </div>
          <div className="space-y-2">
            {/* Enter Chamber - Primary Action */}
            <button 
              onClick={() => {
                const domain = landmark.domain as DomainChamberType;
                enterChamber(domain, selectedLandmarkId!);
              }}
              className={`
                w-full flex items-center justify-between px-3 py-2.5 rounded-lg 
                bg-gradient-to-r ${style.gradient.replace('to-', 'to-white/5 from-').replace('from-', 'from-')}
                border border-white/10
                text-white hover:border-white/20 hover:bg-white/5
                transition-all duration-200
                text-sm font-medium
                group
              `}
            >
              <span className="flex items-center gap-2">
                <DoorOpen className={`w-4 h-4 ${style.accent}`} />
                Enter Chamber
              </span>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:translate-x-0.5 transition-transform" />
            </button>
            
            {/* Secondary actions (disabled for now) */}
            <button 
              disabled
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-white/5 text-gray-500 cursor-not-allowed text-sm"
            >
              <span>View Activity Log</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
