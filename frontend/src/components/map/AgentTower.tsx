/**
 * AgentTower Component
 * 
 * PHASE 1 MIGRATION SCAFFOLDING
 * SVG marker icon for an agent on the kingdom map.
 * Shows agent status and triggers hover card on interaction.
 * 
 * Usage:
 * <AgentTower
 *   agent={agent}
 *   position={{ x: 450, y: 200 }}
 *   onClick={() => selectAgent(agent.id)}
 * />
 */

'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Agent, AgentStatus } from '@/types';

interface AgentTowerProps {
  agent: Agent;
  position: { x: number; y: number };
  size?: 'small' | 'medium' | 'large';
  showLabel?: boolean;
  isActive?: boolean;
  isSelected?: boolean;
  onClick?: () => void;
  onHoverStart?: () => void;
  onHoverEnd?: () => void;
  className?: string;
}

// Size configurations
const SIZE_CONFIG = {
  small: { radius: 8, fontSize: 8, labelOffset: 14 },
  medium: { radius: 12, fontSize: 10, labelOffset: 18 },
  large: { radius: 16, fontSize: 12, labelOffset: 24 },
};

// Status to color mapping
const STATUS_COLORS: Record<AgentStatus, string> = {
  active: '#22c55e',
  busy: '#f59e0b',
  idle: '#6b7280',
  offline: '#374151',
  error: '#ef4444',
};

// Status to glow mapping
const STATUS_GLOWS: Record<AgentStatus, string> = {
  active: 'rgba(34, 197, 94, 0.5)',
  busy: 'rgba(245, 158, 11, 0.5)',
  idle: 'rgba(107, 114, 128, 0.3)',
  offline: 'rgba(55, 65, 81, 0.3)',
  error: 'rgba(239, 68, 68, 0.5)',
};

/**
 * AgentTower - SVG agent marker component
 * 
 * Renders an agent marker with:
 * - Status-colored circle
 * - Agent icon/initial
 * - Optional label
 * - Hover/selection states
 * - Pulse animation for active status
 */
export function AgentTower({
  agent,
  position,
  size = 'medium',
  showLabel = false,
  isActive = false,
  isSelected = false,
  onClick,
  onHoverStart,
  onHoverEnd,
  className,
}: AgentTowerProps) {
  const [isHovered, setIsHovered] = useState(false);
  const config = SIZE_CONFIG[size];
  const statusColor = STATUS_COLORS[agent.status];
  const statusGlow = STATUS_GLOWS[agent.status];

  const handleMouseEnter = () => {
    setIsHovered(true);
    onHoverStart?.();
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    onHoverEnd?.();
  };

  const showGlow = isSelected || isHovered || agent.status === 'active';
  const currentRadius = isHovered || isSelected 
    ? config.radius * 1.15 
    : config.radius;

  return (
    <g
      transform={`translate(${position.x}, ${position.y})`}
      className={cn(
        'agent-tower cursor-pointer',
        className
      )}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Pulse animation ring for active agents */}
      {agent.status === 'active' && (
        <circle
          r={config.radius + 4}
          fill="none"
          stroke={statusGlow}
          strokeWidth={2}
          className="animate-ping"
          style={{ animationDuration: '2s' }}
        />
      )}

      {/* Glow effect */}
      {showGlow && (
        <circle
          r={currentRadius + 6}
          fill={statusGlow}
          style={{ filter: 'blur(6px)' }}
        />
      )}

      {/* Selection ring */}
      {isSelected && (
        <circle
          r={currentRadius + 3}
          fill="none"
          stroke="#d4a853"
          strokeWidth={2}
          strokeDasharray="4 2"
        />
      )}

      {/* Main marker circle */}
      <circle
        r={currentRadius}
        fill={statusColor}
        stroke={isSelected ? '#d4a853' : 'rgba(255,255,255,0.3)'}
        strokeWidth={isSelected ? 2 : 1}
        className="transition-all duration-150"
      />

      {/* Agent icon or initial */}
      <text
        textAnchor="middle"
        dy="0.35em"
        fill="white"
        fontSize={config.fontSize}
        fontWeight="bold"
        className="pointer-events-none select-none"
      >
        {agent.icon || agent.name.charAt(0).toUpperCase()}
      </text>

      {/* Agent label (name) */}
      {showLabel && (
        <text
          y={config.labelOffset}
          textAnchor="middle"
          fill="rgba(232, 230, 227, 0.9)"
          fontSize={config.fontSize - 2}
          className="pointer-events-none select-none"
        >
          {agent.name}
        </text>
      )}

      {/* Status indicator dot (for busy state) */}
      {agent.status === 'busy' && (
        <circle
          cx={config.radius * 0.7}
          cy={-config.radius * 0.7}
          r={3}
          fill="#f59e0b"
          stroke="white"
          strokeWidth={1}
        />
      )}
    </g>
  );
}

export default AgentTower;
