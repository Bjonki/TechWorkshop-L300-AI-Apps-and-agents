'use client';

/**
 * CouncilSeatBar
 * 
 * Displays the three council agent seats in a horizontal bar.
 * Shows agent presence, status, and allows selection.
 */

import React from 'react';
import { CouncilSeat, AgentPresenceState } from '@/lib/council-decision-types';

interface CouncilSeatBarProps {
  seats: CouncilSeat[];
  selectedAgentId?: string | null;
  onSeatClick?: (seat: CouncilSeat) => void;
  className?: string;
}

const PRESENCE_INDICATORS: Record<AgentPresenceState, { color: string; label: string; pulse: boolean }> = {
  active: { color: 'bg-green-500', label: 'Active', pulse: false },
  speaking: { color: 'bg-blue-500', label: 'Speaking', pulse: true },
  listening: { color: 'bg-yellow-500', label: 'Listening', pulse: false },
  processing: { color: 'bg-purple-500', label: 'Processing', pulse: true },
  thinking: { color: 'bg-amber-500', label: 'Thinking', pulse: true },
  idle: { color: 'bg-gray-400', label: 'Idle', pulse: false },
  offline: { color: 'bg-gray-600', label: 'Offline', pulse: false },
};

function SeatCard({ seat, isSelected, onClick }: {
  seat: CouncilSeat;
  isSelected: boolean;
  onClick?: () => void;
}) {
  const presence = PRESENCE_INDICATORS[seat.presenceState];
  
  return (
    <button
      onClick={onClick}
      className={`
        relative flex flex-col items-center p-4 rounded-xl
        transition-all duration-300 ease-out
        ${isSelected 
          ? 'bg-slate-700/80 ring-2 ring-offset-2 ring-offset-slate-900' 
          : 'bg-slate-800/60 hover:bg-slate-700/60'
        }
        ${seat.position === 'center' ? 'scale-105' : ''}
      `}
      style={{
        '--ring-color': seat.agentColor,
        ringColor: isSelected ? seat.agentColor : undefined,
      } as React.CSSProperties}
    >
      {/* Presence indicator */}
      <div className="absolute top-2 right-2 flex items-center gap-1.5">
        <span className={`
          w-2 h-2 rounded-full ${presence.color}
          ${presence.pulse ? 'animate-pulse' : ''}
        `} />
        <span className="text-[10px] text-slate-400 uppercase tracking-wide">
          {presence.label}
        </span>
      </div>
      
      {/* Agent avatar */}
      <div
        className="w-16 h-16 rounded-full flex items-center justify-center text-3xl mb-3 
          shadow-lg border-2 border-slate-600"
        style={{ 
          backgroundColor: `${seat.agentColor}30`,
          borderColor: seat.agentColor,
        }}
      >
        {seat.agentIcon}
      </div>
      
      {/* Agent info */}
      <h3 className="text-sm font-semibold text-white mb-0.5">
        {seat.agentName}
      </h3>
      <p className="text-xs text-slate-400 mb-2">
        {seat.agentTitle}
      </p>
      
      {/* Last activity */}
      {seat.lastActivity && (
        <p className="text-[10px] text-slate-500 italic text-center line-clamp-2">
          {seat.lastActivity}
        </p>
      )}
      
      {/* Chairman crown indicator */}
      {seat.position === 'center' && (
        <div className="absolute -top-2 left-1/2 -translate-x-1/2">
          <span className="text-yellow-400 text-lg">👑</span>
        </div>
      )}
    </button>
  );
}

export function CouncilSeatBar({ 
  seats, 
  selectedAgentId, 
  onSeatClick,
  className = '',
}: CouncilSeatBarProps) {
  // Sort seats by position: left, center, right
  const sortedSeats = [...seats].sort((a, b) => {
    const order = { left: 0, center: 1, right: 2 };
    return order[a.position] - order[b.position];
  });

  return (
    <div className={`flex justify-center items-end gap-4 p-4 ${className}`}>
      {sortedSeats.map((seat) => (
        <SeatCard
          key={seat.agentId}
          seat={seat}
          isSelected={selectedAgentId === seat.agentId}
          onClick={() => onSeatClick?.(seat)}
        />
      ))}
    </div>
  );
}

export default CouncilSeatBar;
