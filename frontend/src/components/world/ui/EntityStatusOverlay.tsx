/**
 * Entity Status Overlay
 * 
 * Renders floating status indicators for agent domains on the world.
 * Shows status badges, activity indicators, and task counts.
 * 
 * Part of Phase 4.3 (Entity Layer).
 * 
 * Uses screen positions from WorldInteractionContext and
 * entity state from WorldEntityContext.
 */

'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Activity, AlertCircle, CheckCircle, Clock, Loader2 } from 'lucide-react';
import { useWorldInteraction } from '@/context/WorldInteractionContext';
import { useWorldEntity, useDomainByLandmark } from '@/context/WorldEntityContext';
import { KINGDOM_LANDMARKS } from '@/lib/kingdom-world-data';
import { AgentStatus, DomainVisualState } from '@/lib/world-entity-types';

// ============================================================
// STATUS BADGE COMPONENT
// ============================================================

interface StatusBadgeProps {
  status: AgentStatus;
  taskCount?: number;
  className?: string;
}

function StatusBadge({ status, taskCount, className = '' }: StatusBadgeProps) {
  const statusConfig: Record<AgentStatus, { color: string; icon: React.ReactNode; pulse: boolean }> = {
    active: { 
      color: 'bg-emerald-500', 
      icon: <Activity className="w-2.5 h-2.5" />,
      pulse: true 
    },
    processing: { 
      color: 'bg-amber-500', 
      icon: <Loader2 className="w-2.5 h-2.5 animate-spin" />,
      pulse: false 
    },
    idle: { 
      color: 'bg-slate-400', 
      icon: <Clock className="w-2.5 h-2.5" />,
      pulse: false 
    },
    offline: { 
      color: 'bg-slate-600', 
      icon: null,
      pulse: false 
    },
    error: { 
      color: 'bg-red-500', 
      icon: <AlertCircle className="w-2.5 h-2.5" />,
      pulse: true 
    },
  };
  
  const config = statusConfig[status];
  
  return (
    <div className={`relative flex items-center gap-1 ${className}`}>
      {/* Main status dot */}
      <div className={`relative flex items-center justify-center w-5 h-5 rounded-full ${config.color} text-white`}>
        {config.pulse && (
          <div className={`absolute inset-0 rounded-full ${config.color} animate-ping opacity-50`} />
        )}
        <span className="relative z-10">
          {config.icon}
        </span>
      </div>
      
      {/* Task count badge */}
      {taskCount !== undefined && taskCount > 0 && (
        <div className="absolute -top-1 -right-1 min-w-[14px] h-3.5 px-1 rounded-full bg-violet-600 text-white text-[9px] font-bold flex items-center justify-center">
          {taskCount > 9 ? '9+' : taskCount}
        </div>
      )}
    </div>
  );
}

// ============================================================
// DOMAIN STATUS INDICATOR
// ============================================================

interface DomainIndicatorProps {
  landmarkId: string;
  x: number;
  y: number;
}

function DomainIndicator({ landmarkId, x, y }: DomainIndicatorProps) {
  const domainData = useDomainByLandmark(landmarkId);
  const { hoveredLandmarkId, selectedLandmarkId } = useWorldInteraction();
  
  // Don't show if no domain data
  if (!domainData || !domainData.presence) {
    return null;
  }
  
  const { domain, presence, visual } = domainData;
  const isHovered = hoveredLandmarkId === landmarkId;
  const isSelected = selectedLandmarkId === landmarkId;
  
  // Position the indicator above the landmark center
  // Offset Y to place it above the structure
  const offsetY = -20;
  
  return (
    <motion.div
      className="absolute pointer-events-none"
      style={{
        left: x,
        top: y + offsetY,
        transform: 'translate(-50%, -100%)',
      }}
      initial={{ opacity: 0, y: 10, scale: 0.8 }}
      animate={{ 
        opacity: isHovered || isSelected ? 0 : 1,
        y: 0,
        scale: 1,
      }}
      transition={{ duration: 0.2 }}
    >
      {/* Glow effect behind indicator */}
      {visual && visual.glowIntensity > 0 && (
        <div 
          className="absolute inset-0 rounded-full blur-md"
          style={{
            backgroundColor: `#${domain.primaryColor.toString(16).padStart(6, '0')}`,
            opacity: visual.glowIntensity * 0.4,
            transform: 'scale(2)',
          }}
        />
      )}
      
      {/* Status badge */}
      <StatusBadge 
        status={presence.status} 
        taskCount={presence.taskCount}
      />
    </motion.div>
  );
}

// ============================================================
// MAIN OVERLAY COMPONENT
// ============================================================

export function EntityStatusOverlay() {
  const { landmarkScreenPositions } = useWorldInteraction();
  const { entityState, isLoading } = useWorldEntity();
  
  // Don't render until we have state
  if (isLoading || !entityState) {
    return null;
  }
  
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      <AnimatePresence>
        {KINGDOM_LANDMARKS.map((landmark) => {
          const pos = landmarkScreenPositions.get(landmark.id);
          if (!pos) return null;
          
          return (
            <DomainIndicator
              key={landmark.id}
              landmarkId={landmark.id}
              x={pos.x}
              y={pos.y}
            />
          );
        })}
      </AnimatePresence>
    </div>
  );
}

// ============================================================
// SYSTEM STATUS BAR (OPTIONAL HUD ELEMENT)
// ============================================================

export function SystemStatusBar() {
  const { getWorldStatus, entityState } = useWorldEntity();
  const status = getWorldStatus();
  
  if (!status) return null;
  
  const healthColors: Record<string, string> = {
    healthy: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
    degraded: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    critical: 'text-red-400 bg-red-500/10 border-red-500/30',
    unknown: 'text-slate-400 bg-slate-500/10 border-slate-500/30',
  };
  
  const healthIcons: Record<string, React.ReactNode> = {
    healthy: <CheckCircle className="w-3.5 h-3.5" />,
    degraded: <AlertCircle className="w-3.5 h-3.5" />,
    critical: <AlertCircle className="w-3.5 h-3.5" />,
    unknown: <Clock className="w-3.5 h-3.5" />,
  };
  
  return (
    <motion.div
      className="absolute top-4 right-4 z-30 pointer-events-auto"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
    >
      <div className="flex items-center gap-3 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-700/50 backdrop-blur-sm">
        {/* System health */}
        <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded border ${healthColors[status.systemHealth]}`}>
          {healthIcons[status.systemHealth]}
          <span className="text-xs font-medium capitalize">{status.systemHealth}</span>
        </div>
        
        {/* Active agents */}
        <div className="flex items-center gap-1 text-xs text-slate-400">
          <Activity className="w-3 h-3" />
          <span>
            <span className="text-slate-200 font-medium">{status.activeAgents}</span>
            <span className="text-slate-500">/{status.totalAgents}</span>
          </span>
        </div>
        
        {/* Active tasks */}
        <div className="flex items-center gap-1 text-xs text-slate-400">
          <Loader2 className="w-3 h-3" />
          <span className="text-slate-200 font-medium">{status.activeTasks}</span>
          <span>tasks</span>
        </div>
      </div>
    </motion.div>
  );
}
