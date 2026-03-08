/**
 * Agent Entity Detail Panel
 * 
 * Side panel shown when an agent entity is selected in the world.
 * Displays comprehensive agent information including:
 * - Name, role, and title
 * - Current status and activity
 * - Associated landmark/domain
 * - Description and current state
 * 
 * Part of Phase 4.4 (Entity Layer - Visible Agents).
 */

'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Crown, 
  Hammer, 
  FlaskConical, 
  BookOpen, 
  Eye, 
  Store, 
  User,
  X,
  Building2,
  Activity,
  MapPin,
  Info,
} from 'lucide-react';
import { useWorldInteraction, AgentEntityInfo } from '@/context/WorldInteractionContext';
import { AgentRole, AGENT_STATUS_LABELS, AGENT_STATUS_COLORS } from '@/lib/world-agent-entities';
import { KINGDOM_LANDMARKS } from '@/lib/kingdom-world-data';

// Role-based icon mapping
const ROLE_ICONS: Record<AgentRole, React.ReactNode> = {
  sage: <Crown className="w-5 h-5" />,
  knight: <Hammer className="w-5 h-5" />,
  engineer: <FlaskConical className="w-5 h-5" />,
  scholar: <BookOpen className="w-5 h-5" />,
  sentinel: <Eye className="w-5 h-5" />,
  merchant: <Store className="w-5 h-5" />,
};

// Role color themes
const ROLE_COLORS: Record<AgentRole, { 
  bg: string; 
  bgDark: string;
  text: string; 
  border: string; 
  accent: string;
  gradient: string;
}> = {
  sage: { 
    bg: 'bg-purple-900/80', 
    bgDark: 'bg-purple-950/90',
    text: 'text-purple-200', 
    border: 'border-purple-500/40', 
    accent: 'text-purple-400',
    gradient: 'from-purple-600/20 to-transparent',
  },
  knight: { 
    bg: 'bg-amber-900/80', 
    bgDark: 'bg-amber-950/90',
    text: 'text-amber-200', 
    border: 'border-amber-500/40', 
    accent: 'text-amber-400',
    gradient: 'from-amber-600/20 to-transparent',
  },
  engineer: { 
    bg: 'bg-red-900/80', 
    bgDark: 'bg-red-950/90',
    text: 'text-red-200', 
    border: 'border-red-500/40', 
    accent: 'text-red-400',
    gradient: 'from-red-600/20 to-transparent',
  },
  scholar: { 
    bg: 'bg-blue-900/80', 
    bgDark: 'bg-blue-950/90',
    text: 'text-blue-200', 
    border: 'border-blue-500/40', 
    accent: 'text-blue-400',
    gradient: 'from-blue-600/20 to-transparent',
  },
  sentinel: { 
    bg: 'bg-green-900/80', 
    bgDark: 'bg-green-950/90',
    text: 'text-green-200', 
    border: 'border-green-500/40', 
    accent: 'text-green-400',
    gradient: 'from-green-600/20 to-transparent',
  },
  merchant: { 
    bg: 'bg-yellow-900/80', 
    bgDark: 'bg-yellow-950/90',
    text: 'text-yellow-200', 
    border: 'border-yellow-500/40', 
    accent: 'text-yellow-400',
    gradient: 'from-yellow-600/20 to-transparent',
  },
};

// Status indicator colors
const STATUS_DOT_COLORS: Record<string, string> = {
  active: 'bg-green-500',
  idle: 'bg-gray-400',
  processing: 'bg-amber-500',
  offline: 'bg-slate-500',
  error: 'bg-red-500',
};

// Status badge colors
const STATUS_BADGE_COLORS: Record<string, string> = {
  active: 'bg-green-500/20 text-green-300 border-green-500/30',
  idle: 'bg-gray-500/20 text-gray-300 border-gray-500/30',
  processing: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  offline: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
  error: 'bg-red-500/20 text-red-300 border-red-500/30',
};

export function AgentEntityDetailPanel() {
  const { 
    selectedAgentEntityId,
    selectAgentEntity,
    getSelectedAgentEntityInfo 
  } = useWorldInteraction();
  
  const [agentInfo, setAgentInfo] = useState<AgentEntityInfo | null>(null);
  
  // Update agent info when selection changes
  useEffect(() => {
    if (selectedAgentEntityId) {
      setAgentInfo(getSelectedAgentEntityInfo());
    } else {
      setAgentInfo(null);
    }
  }, [selectedAgentEntityId, getSelectedAgentEntityInfo]);
  
  if (!selectedAgentEntityId || !agentInfo) return null;
  
  const { agent, roleLabel, statusLabel } = agentInfo;
  const roleColors = ROLE_COLORS[agent.role] || ROLE_COLORS.sage;
  const roleIcon = ROLE_ICONS[agent.role] || <User className="w-5 h-5" />;
  const statusDotColor = STATUS_DOT_COLORS[agent.status] || STATUS_DOT_COLORS.idle;
  const statusBadgeColor = STATUS_BADGE_COLORS[agent.status] || STATUS_BADGE_COLORS.idle;
  
  // Get associated landmark info
  const landmark = KINGDOM_LANDMARKS.find(l => l.id === agent.landmarkId);
  
  const handleClose = () => {
    selectAgentEntity(null);
  };
  
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className={`
          fixed right-4 top-1/2 -translate-y-1/2
          w-80 max-h-[80vh] overflow-y-auto
          backdrop-blur-md shadow-2xl rounded-xl
          border ${roleColors.border} ${roleColors.bgDark}
          z-50
        `}
      >
        {/* Header with gradient */}
        <div className={`relative p-4 bg-gradient-to-b ${roleColors.gradient}`}>
          {/* Close button */}
          <button
            onClick={handleClose}
            className="absolute top-3 right-3 p-1.5 rounded-lg bg-black/20 hover:bg-black/40 transition-colors"
          >
            <X className="w-4 h-4 text-white/70" />
          </button>
          
          {/* Agent icon and name */}
          <div className="flex items-center gap-4">
            {/* Large role icon */}
            <div 
              className={`
                w-14 h-14 rounded-xl flex items-center justify-center
                bg-black/30 ${roleColors.accent} border ${roleColors.border}
              `}
            >
              {roleIcon}
            </div>
            
            {/* Name and title */}
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-white text-lg truncate">
                {agent.name}
              </h3>
              <p className={`text-sm ${roleColors.text} truncate`}>
                {roleLabel}
              </p>
            </div>
          </div>
          
          {/* Status badge */}
          <div className="mt-3 flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${statusDotColor} animate-pulse`} />
            <span className={`px-2 py-0.5 rounded-full text-xs border ${statusBadgeColor}`}>
              {statusLabel}
            </span>
          </div>
        </div>
        
        {/* Content sections */}
        <div className="p-4 space-y-4">
          {/* Current Activity */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-gray-400 text-xs uppercase tracking-wider">
              <Activity className="w-3.5 h-3.5" />
              Current Activity
            </div>
            <p className="text-white text-sm">
              {agent.activityLabel}
            </p>
            <p className={`text-xs ${roleColors.text} italic`}>
              {agent.currentState}
            </p>
          </div>
          
          {/* Associated Location */}
          {landmark && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-gray-400 text-xs uppercase tracking-wider">
                <MapPin className="w-3.5 h-3.5" />
                Station
              </div>
              <div className="flex items-center gap-3 p-2 rounded-lg bg-black/20">
                <Building2 className={`w-4 h-4 ${roleColors.accent}`} />
                <div>
                  <p className="text-white text-sm font-medium">{landmark.name}</p>
                  <p className="text-gray-400 text-xs">{landmark.domain} domain</p>
                </div>
              </div>
            </div>
          )}
          
          {/* Description */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-gray-400 text-xs uppercase tracking-wider">
              <Info className="w-3.5 h-3.5" />
              About
            </div>
            <p className="text-gray-300 text-sm leading-relaxed">
              {agent.description}
            </p>
          </div>
          
          {/* Full Title */}
          <div className="pt-2 border-t border-white/10">
            <p className={`text-xs ${roleColors.text} text-center italic`}>
              &ldquo;{agent.title}&rdquo;
            </p>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
