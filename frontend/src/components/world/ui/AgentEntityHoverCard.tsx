/**
 * Agent Entity Hover Card
 * 
 * Floating tooltip shown when hovering over an agent entity in the world.
 * Displays agent name, role, status, and current activity.
 * 
 * Part of Phase 4.4 (Entity Layer - Visible Agents).
 */

'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Crown, Hammer, FlaskConical, BookOpen, Eye, Store, User } from 'lucide-react';
import { useWorldInteraction, AgentEntityInfo } from '@/context/WorldInteractionContext';
import { AgentRole, AGENT_STATUS_LABELS } from '@/lib/world-agent-entities';

// Role-based icon mapping
const ROLE_ICONS: Record<AgentRole, React.ReactNode> = {
  sage: <Crown className="w-4 h-4" />,
  knight: <Hammer className="w-4 h-4" />,
  engineer: <FlaskConical className="w-4 h-4" />,
  scholar: <BookOpen className="w-4 h-4" />,
  sentinel: <Eye className="w-4 h-4" />,
  merchant: <Store className="w-4 h-4" />,
};

// Role color themes
const ROLE_COLORS: Record<AgentRole, { bg: string; text: string; border: string; accent: string }> = {
  sage: { bg: 'bg-purple-900/90', text: 'text-purple-200', border: 'border-purple-500/50', accent: 'text-purple-400' },
  knight: { bg: 'bg-amber-900/90', text: 'text-amber-200', border: 'border-amber-500/50', accent: 'text-amber-400' },
  engineer: { bg: 'bg-red-900/90', text: 'text-red-200', border: 'border-red-500/50', accent: 'text-red-400' },
  scholar: { bg: 'bg-blue-900/90', text: 'text-blue-200', border: 'border-blue-500/50', accent: 'text-blue-400' },
  sentinel: { bg: 'bg-green-900/90', text: 'text-green-200', border: 'border-green-500/50', accent: 'text-green-400' },
  merchant: { bg: 'bg-yellow-900/90', text: 'text-yellow-200', border: 'border-yellow-500/50', accent: 'text-yellow-400' },
};

// Status indicator colors
const STATUS_COLORS: Record<string, string> = {
  active: 'bg-green-500',
  idle: 'bg-gray-400',
  processing: 'bg-amber-500',
  offline: 'bg-slate-500',
  error: 'bg-red-500',
};

export function AgentEntityHoverCard() {
  const { 
    hoveredAgentEntityId, 
    selectedAgentEntityId,
    hoveredAgentEntityState,
    getHoveredAgentEntityInfo 
  } = useWorldInteraction();
  
  const [agentInfo, setAgentInfo] = useState<AgentEntityInfo | null>(null);
  
  // Don't show hover card if this agent is selected (detail panel shows instead)
  const showCard = hoveredAgentEntityId && 
                   hoveredAgentEntityId !== selectedAgentEntityId && 
                   hoveredAgentEntityState;
  
  // Update agent info when hover changes
  useEffect(() => {
    if (hoveredAgentEntityId) {
      setAgentInfo(getHoveredAgentEntityInfo());
    }
  }, [hoveredAgentEntityId, getHoveredAgentEntityInfo]);
  
  // Calculate position for floating card
  const position = useMemo(() => {
    if (!hoveredAgentEntityState) return { x: 0, y: 0 };
    return {
      x: hoveredAgentEntityState.screenPosition.x,
      y: hoveredAgentEntityState.boundingRect.top - 8,
    };
  }, [hoveredAgentEntityState]);
  
  if (!showCard || !agentInfo) return null;
  
  const { agent, roleLabel, statusLabel } = agentInfo;
  const roleColors = ROLE_COLORS[agent.role] || ROLE_COLORS.sage;
  const roleIcon = ROLE_ICONS[agent.role] || <User className="w-4 h-4" />;
  const statusColor = STATUS_COLORS[agent.status] || STATUS_COLORS.idle;
  
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 8, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.95 }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
        style={{
          position: 'fixed',
          left: position.x,
          top: position.y,
          transform: 'translate(-50%, -100%)',
          zIndex: 100,
        }}
        className={`
          pointer-events-none
          px-4 py-3 rounded-lg
          backdrop-blur-md shadow-xl
          border min-w-[200px]
          ${roleColors.bg} ${roleColors.border}
        `}
      >
        {/* Header with icon and name */}
        <div className="flex items-center gap-3">
          {/* Role Icon */}
          <div 
            className={`
              w-10 h-10 rounded-lg flex items-center justify-center
              bg-black/20 ${roleColors.accent}
            `}
          >
            {roleIcon}
          </div>
          
          {/* Name and role */}
          <div className="flex-1">
            <h4 className="font-semibold text-white text-sm">{agent.name}</h4>
            <div className="flex items-center gap-2 mt-0.5">
              <span className={`text-xs ${roleColors.text}`}>
                {roleLabel}
              </span>
              <span className={`w-1.5 h-1.5 rounded-full ${statusColor}`} />
              <span className="text-xs text-gray-400">
                {statusLabel}
              </span>
            </div>
          </div>
        </div>
        
        {/* Current activity */}
        <div className="mt-2 pt-2 border-t border-white/10">
          <p className="text-xs text-gray-300 italic">
            {agent.activityLabel}
          </p>
        </div>
        
        {/* Click hint */}
        <div className="mt-2 pt-2 border-t border-white/10 text-xs text-gray-400 text-center">
          Click to inspect
        </div>
        
        {/* Arrow pointing down */}
        <div
          className={`
            absolute left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 
            ${roleColors.bg} ${roleColors.border} 
            border-t-0 border-l-0
          `}
          style={{ bottom: -6 }}
        />
      </motion.div>
    </AnimatePresence>
  );
}
