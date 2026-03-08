/**
 * CouncilChamber Component
 * 
 * The main chamber layout for The Little Council.
 * Arranges three council members in a strategic composition:
 * - Center: Coordinator (Workbench Orchestrator)
 * - Left: Strategist (Planner Agent)
 * - Right: Executor (Builder Agent)
 * 
 * Premium, intimate, fantasy-meets-engineering council aesthetic.
 */

'use client';

import React, { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { CouncilMember, CouncilConfig } from '@/types';
import { CouncilMemberCard } from './CouncilMemberCard';
import { Sparkles } from 'lucide-react';

interface CouncilChamberProps {
  config: CouncilConfig;
  members: CouncilMember[];
  respondingMemberIds?: string[];
  onRefreshInsights?: (memberId: string) => void;
  className?: string;
}

export function CouncilChamber({
  config,
  members,
  respondingMemberIds = [],
  onRefreshInsights,
  className,
}: CouncilChamberProps) {
  // Sort members by position for proper layout
  const { leftMember, centerMember, rightMember } = useMemo(() => {
    return {
      leftMember: members.find(m => m.position === 'left'),
      centerMember: members.find(m => m.position === 'center'),
      rightMember: members.find(m => m.position === 'right'),
    };
  }, [members]);

  return (
    <div 
      className={cn(
        'relative w-full min-h-[600px]',
        'flex flex-col',
        className
      )}
    >
      {/* Chamber ambient background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Central arcane glow */}
        <div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] opacity-40"
          style={{
            background: config.theme.chamberGlow,
          }}
        />
        
        {/* Floating particles effect */}
        {config.theme.ambientAnimation && (
          <>
            <div className="absolute top-20 left-1/4 w-1 h-1 bg-kingdom-gold/30 rounded-full animate-float" style={{ animationDelay: '0s' }} />
            <div className="absolute top-40 right-1/3 w-1.5 h-1.5 bg-kingdom-arcane/20 rounded-full animate-float" style={{ animationDelay: '1s' }} />
            <div className="absolute bottom-32 left-1/3 w-1 h-1 bg-kingdom-gold/20 rounded-full animate-float" style={{ animationDelay: '2s' }} />
            <div className="absolute top-32 right-1/4 w-0.5 h-0.5 bg-kingdom-arcane-light/30 rounded-full animate-float" style={{ animationDelay: '0.5s' }} />
            <div className="absolute bottom-40 right-1/4 w-1 h-1 bg-kingdom-gold/25 rounded-full animate-float" style={{ animationDelay: '1.5s' }} />
          </>
        )}
        
        {/* Subtle chamber floor gradient */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-kingdom-bg/50 to-transparent" />
      </div>

      {/* Chamber header */}
      <div className="relative z-10 text-center mb-8 pt-4">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-kingdom-surface/60 backdrop-blur-sm border border-kingdom-gold/20">
          <Sparkles className="w-4 h-4 text-kingdom-gold" />
          <span className="text-sm font-medium text-kingdom-gold">Strategic Council Session</span>
          <Sparkles className="w-4 h-4 text-kingdom-gold" />
        </div>
        <p className="text-xs text-kingdom-dim mt-2">
          {config.description}
        </p>
      </div>

      {/* Council members arrangement */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-4 items-end">
          {/* Left member - Strategist */}
          {leftMember && (
            <div className="flex justify-center lg:justify-end">
              <CouncilMemberCard
                member={leftMember}
                isResponding={respondingMemberIds.includes(leftMember.id)}
                onRefreshInsights={onRefreshInsights ? () => onRefreshInsights(leftMember.id) : undefined}
              />
            </div>
          )}

          {/* Center member - Coordinator (elevated) */}
          {centerMember && (
            <div className="flex justify-center lg:-mt-12 order-first lg:order-none">
              <CouncilMemberCard
                member={centerMember}
                isHighlighted
                isResponding={respondingMemberIds.includes(centerMember.id)}
                onRefreshInsights={onRefreshInsights ? () => onRefreshInsights(centerMember.id) : undefined}
              />
            </div>
          )}

          {/* Right member - Executor */}
          {rightMember && (
            <div className="flex justify-center lg:justify-start">
              <CouncilMemberCard
                member={rightMember}
                isResponding={respondingMemberIds.includes(rightMember.id)}
                onRefreshInsights={onRefreshInsights ? () => onRefreshInsights(rightMember.id) : undefined}
              />
            </div>
          )}
        </div>
      </div>

      {/* Chamber decorative elements */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-px bg-gradient-to-r from-transparent via-kingdom-gold/20 to-transparent" />
    </div>
  );
}

export default CouncilChamber;
