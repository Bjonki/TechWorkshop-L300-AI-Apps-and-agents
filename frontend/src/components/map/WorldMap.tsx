/**
 * WorldMap Component
 * 
 * SVG-based map visualization of the Agent Kingdom.
 * Shows zone territories, agent positions, and communication routes.
 * 
 * Features:
 * - Interactive zone selection
 * - Animated agent markers with hover cards
 * - Route glow effects for active communication
 * - Pan/zoom support (optional)
 */

'use client';

import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Agent, ZoneDefinition } from '@/types';
import { HoverCard } from './HoverCard';
import { RouteGlow } from './RouteGlow';

// Route connection between agents
interface RouteConnection {
  id: string;
  fromAgentId: string;
  toAgentId: string;
  status: 'idle' | 'active' | 'urgent';
}

// Agent position on the map
interface AgentPosition {
  agentId: string;
  x: number;
  y: number;
  zone: string;
}

interface WorldMapProps {
  zones: ZoneDefinition[];
  agents: Agent[];
  agentPositions?: AgentPosition[];
  routes?: RouteConnection[];
  activeRouteIds?: string[];
  selectedZoneId?: string;
  selectedAgentId?: string;
  onZoneClick?: (zoneId: string) => void;
  onAgentClick?: (agentId: string) => void;
  enablePanZoom?: boolean;
  className?: string;
}

// Default zone path data (placeholder - replace with actual SVG paths)
const DEFAULT_ZONE_PATHS: Record<string, string> = {
  castle: 'M 400 100 L 500 100 L 550 200 L 500 300 L 400 300 L 350 200 Z',
  'war-room': 'M 100 200 L 200 150 L 300 200 L 300 350 L 200 400 L 100 350 Z',
  forge: 'M 600 200 L 700 150 L 800 200 L 800 350 L 700 400 L 600 350 Z',
  library: 'M 200 450 L 350 400 L 450 450 L 450 550 L 350 600 L 200 550 Z',
  watchtower: 'M 550 450 L 650 400 L 750 450 L 750 550 L 650 600 L 550 550 Z',
  marketplace: 'M 350 250 L 450 250 L 500 350 L 450 450 L 350 450 L 300 350 Z',
};

// Default zone centers for agent positioning
const DEFAULT_ZONE_CENTERS: Record<string, { x: number; y: number }> = {
  castle: { x: 450, y: 200 },
  'war-room': { x: 200, y: 275 },
  forge: { x: 700, y: 275 },
  library: { x: 325, y: 500 },
  watchtower: { x: 650, y: 500 },
  marketplace: { x: 400, y: 350 },
};

/**
 * WorldMap - SVG-based kingdom map visualization
 * 
 * Renders interactive zones with agent markers and communication routes.
 * Uses framer-motion for smooth animations and Floating UI for hover cards.
 */
export function WorldMap({
  zones,
  agents,
  agentPositions,
  routes = [],
  activeRouteIds = [],
  selectedZoneId,
  selectedAgentId,
  onZoneClick,
  onAgentClick,
  enablePanZoom = false,
  className,
}: WorldMapProps) {
  const [hoveredZone, setHoveredZone] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // Group agents by zone
  const agentsByZone = agents.reduce((acc, agent) => {
    const zone = agent.zone || 'marketplace';
    if (!acc[zone]) acc[zone] = [];
    acc[zone].push(agent);
    return acc;
  }, {} as Record<string, Agent[]>);

  // Calculate agent positions within zones
  const getAgentPosition = (agent: Agent, index: number, totalInZone: number) => {
    // Check for custom position first
    const customPos = agentPositions?.find(p => p.agentId === agent.id);
    if (customPos) return { x: customPos.x, y: customPos.y };

    // Calculate position around zone center
    const center = DEFAULT_ZONE_CENTERS[agent.zone] || { x: 400, y: 300 };
    const radius = 40;
    const angle = (2 * Math.PI * index) / Math.max(totalInZone, 1);
    return {
      x: center.x + radius * Math.cos(angle),
      y: center.y + radius * Math.sin(angle),
    };
  };

  // Get status color for agent marker
  const getStatusColor = (status: Agent['status']) => {
    switch (status) {
      case 'active': return '#22c55e';
      case 'busy': return '#f59e0b';
      case 'error': return '#ef4444';
      case 'offline': return '#374151';
      default: return '#6b7280';
    }
  };

  return (
    <div className={cn('relative w-full h-full min-h-[600px]', className)}>
      <svg
        ref={svgRef}
        viewBox="0 0 900 700"
        className="w-full h-full"
        style={{ backgroundColor: 'transparent' }}
      >
        {/* SVG Definitions */}
        <defs>
          {/* Background gradient */}
          <radialGradient id="mapGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(124, 58, 237, 0.1)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          
          {/* Glow filter for highlights */}
          <filter id="glowFilter" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Active route glow filter */}
          <filter id="routeGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Zone fill pattern */}
          <pattern id="zonePattern" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="10" cy="10" r="0.5" fill="rgba(212, 168, 83, 0.1)" />
          </pattern>
        </defs>

        {/* Background */}
        <rect width="100%" height="100%" fill="url(#mapGlow)" />

        {/* Zone territories */}
        <g className="zones">
          {zones.map((zone) => {
            const path = DEFAULT_ZONE_PATHS[zone.id] || '';
            const isHovered = hoveredZone === zone.id;
            const isSelected = selectedZoneId === zone.id;

            return (
              <g key={zone.id}>
                {/* Zone background pattern */}
                <motion.path
                  d={path}
                  fill="url(#zonePattern)"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: isSelected ? 0.5 : 0.3 }}
                />
                
                {/* Zone path */}
                <motion.path
                  d={path}
                  fill={isSelected ? 'rgba(212, 168, 83, 0.2)' : 'rgba(21, 24, 41, 0.6)'}
                  stroke={isSelected ? '#d4a853' : isHovered ? '#d4a853' : 'rgba(212, 168, 83, 0.3)'}
                  strokeWidth={isSelected || isHovered ? 2 : 1}
                  className="cursor-pointer"
                  onClick={() => onZoneClick?.(zone.id)}
                  onMouseEnter={() => setHoveredZone(zone.id)}
                  onMouseLeave={() => setHoveredZone(null)}
                  filter={isHovered || isSelected ? 'url(#glowFilter)' : undefined}
                  initial={false}
                  animate={{
                    fillOpacity: isHovered ? 0.8 : 0.6,
                  }}
                  transition={{ duration: 0.2 }}
                />
                
                {/* Zone label */}
                <text
                  x={DEFAULT_ZONE_CENTERS[zone.id]?.x || 400}
                  y={(DEFAULT_ZONE_CENTERS[zone.id]?.y || 300) - 50}
                  textAnchor="middle"
                  fill="rgba(212, 168, 83, 0.9)"
                  fontSize="13"
                  fontWeight="600"
                  fontFamily="var(--font-display)"
                  className="pointer-events-none select-none"
                >
                  {zone.icon} {zone.name}
                </text>
              </g>
            );
          })}
        </g>

        {/* Routes between agents */}
        <g className="routes">
          {routes.map((route) => {
            const fromAgent = agents.find(a => a.id === route.fromAgentId);
            const toAgent = agents.find(a => a.id === route.toAgentId);
            if (!fromAgent || !toAgent) return null;

            const fromZoneAgents = agentsByZone[fromAgent.zone] || [];
            const toZoneAgents = agentsByZone[toAgent.zone] || [];
            const fromPos = getAgentPosition(
              fromAgent,
              fromZoneAgents.indexOf(fromAgent),
              fromZoneAgents.length
            );
            const toPos = getAgentPosition(
              toAgent,
              toZoneAgents.indexOf(toAgent),
              toZoneAgents.length
            );

            const isActive = activeRouteIds.includes(route.id);

            return (
              <RouteGlow
                key={route.id}
                from={fromPos}
                to={toPos}
                status={route.status}
                isActive={isActive}
              />
            );
          })}
        </g>

        {/* Agent markers - rendered as groups for positioning */}
        <g className="agents">
          {agents.map((agent) => {
            const zoneAgents = agentsByZone[agent.zone] || [];
            const index = zoneAgents.indexOf(agent);
            const pos = getAgentPosition(agent, index, zoneAgents.length);
            const isSelected = selectedAgentId === agent.id;
            const statusColor = getStatusColor(agent.status);

            return (
              <motion.g
                key={agent.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ 
                  scale: 1, 
                  opacity: 1,
                  x: pos.x,
                  y: pos.y,
                }}
                transition={{ 
                  type: 'spring',
                  stiffness: 300,
                  damping: 25,
                  delay: index * 0.05,
                }}
                className="cursor-pointer"
                onClick={() => onAgentClick?.(agent.id)}
              >
                {/* Selection ring */}
                {isSelected && (
                  <motion.circle
                    r={18}
                    fill="none"
                    stroke="#d4a853"
                    strokeWidth={2}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.2 }}
                  />
                )}
                
                {/* Agent marker circle */}
                <circle
                  r={12}
                  fill={statusColor}
                  stroke="rgba(255,255,255,0.3)"
                  strokeWidth={1.5}
                  filter={isSelected ? 'url(#glowFilter)' : undefined}
                />
                
                {/* Agent icon (emoji or initial) */}
                <text
                  textAnchor="middle"
                  dy="0.35em"
                  fill="white"
                  fontSize="11"
                  fontWeight="bold"
                  className="pointer-events-none select-none"
                >
                  {agent.icon || agent.name.charAt(0)}
                </text>
              </motion.g>
            );
          })}
        </g>
      </svg>

      {/* Overlay with HoverCards for agents */}
      <div className="absolute inset-0 pointer-events-none">
        {agents.map((agent) => {
          const zoneAgents = agentsByZone[agent.zone] || [];
          const index = zoneAgents.indexOf(agent);
          const pos = getAgentPosition(agent, index, zoneAgents.length);
          
          // Convert SVG coordinates to percentage for overlay positioning
          const leftPercent = (pos.x / 900) * 100;
          const topPercent = (pos.y / 700) * 100;

          return (
            <div
              key={`hover-${agent.id}`}
              className="absolute pointer-events-auto"
              style={{
                left: `${leftPercent}%`,
                top: `${topPercent}%`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <HoverCard
                trigger={
                  <div 
                    className="w-6 h-6 rounded-full cursor-pointer opacity-0 hover:opacity-50 transition-opacity"
                    onClick={() => onAgentClick?.(agent.id)}
                  />
                }
                agent={agent}
                placement="top"
                showStats
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default WorldMap;
