/**
 * RegionNode Component
 * 
 * PHASE 1 MIGRATION SCAFFOLDING
 * SVG territory shape for a zone on the kingdom map.
 * Renders the zone boundary with hover/click states.
 * 
 * Usage:
 * <RegionNode
 *   zone={zoneDefinition}
 *   pathData="M 100 100 L 200 100 L 200 200 Z"
 *   isActive={selectedZone === zone.id}
 *   onClick={() => selectZone(zone.id)}
 * />
 */

'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { ZoneDefinition } from '@/types';

interface RegionNodeProps {
  zone: ZoneDefinition;
  pathData: string;
  isActive?: boolean;
  isHighlighted?: boolean;
  agentCount?: number;
  onClick?: () => void;
  onHover?: (hovering: boolean) => void;
  className?: string;
}

// Color mapping for zones
const ZONE_COLORS: Record<string, { fill: string; stroke: string; glow: string }> = {
  castle: {
    fill: 'rgba(139, 92, 246, 0.15)',
    stroke: '#8b5cf6',
    glow: 'rgba(139, 92, 246, 0.4)',
  },
  'war-room': {
    fill: 'rgba(239, 68, 68, 0.15)',
    stroke: '#ef4444',
    glow: 'rgba(239, 68, 68, 0.4)',
  },
  forge: {
    fill: 'rgba(34, 197, 94, 0.15)',
    stroke: '#22c55e',
    glow: 'rgba(34, 197, 94, 0.4)',
  },
  library: {
    fill: 'rgba(59, 130, 246, 0.15)',
    stroke: '#3b82f6',
    glow: 'rgba(59, 130, 246, 0.4)',
  },
  watchtower: {
    fill: 'rgba(245, 158, 11, 0.15)',
    stroke: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.4)',
  },
  marketplace: {
    fill: 'rgba(212, 168, 83, 0.15)',
    stroke: '#d4a853',
    glow: 'rgba(212, 168, 83, 0.4)',
  },
};

const DEFAULT_COLORS = {
  fill: 'rgba(212, 168, 83, 0.1)',
  stroke: 'rgba(212, 168, 83, 0.5)',
  glow: 'rgba(212, 168, 83, 0.3)',
};

/**
 * RegionNode - SVG zone territory component
 * 
 * Renders a zone territory with:
 * - Custom SVG path shape
 * - Hover glow effect
 * - Active/selected state
 * - Agent count badge
 */
export function RegionNode({
  zone,
  pathData,
  isActive = false,
  isHighlighted = false,
  agentCount = 0,
  onClick,
  onHover,
  className,
}: RegionNodeProps) {
  const [isHovered, setIsHovered] = useState(false);
  const colors = ZONE_COLORS[zone.id] || DEFAULT_COLORS;

  const handleMouseEnter = () => {
    setIsHovered(true);
    onHover?.(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    onHover?.(false);
  };

  const showGlow = isActive || isHighlighted || isHovered;

  return (
    <g className={cn('region-node', className)}>
      {/* Glow layer (behind main path) */}
      {showGlow && (
        <path
          d={pathData}
          fill="none"
          stroke={colors.glow}
          strokeWidth={8}
          style={{
            filter: 'blur(8px)',
            opacity: 0.6,
          }}
        />
      )}

      {/* Main territory path */}
      <path
        d={pathData}
        fill={isActive ? colors.fill.replace('0.15', '0.3') : colors.fill}
        stroke={colors.stroke}
        strokeWidth={isActive ? 2.5 : isHovered ? 2 : 1.5}
        strokeLinejoin="round"
        className={cn(
          'cursor-pointer transition-all duration-200',
          onClick && 'hover:opacity-90'
        )}
        onClick={onClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      />

      {/* Zone label - would need center point calculation */}
      {/* This is a placeholder - actual implementation would calculate path centroid */}

      {/* Agent count badge - positioned at zone center */}
      {agentCount > 0 && (
        <g transform="translate(0, 0)">
          {/* Badge would be positioned using zone center coordinates */}
        </g>
      )}
    </g>
  );
}

export default RegionNode;
