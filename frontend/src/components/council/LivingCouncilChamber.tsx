/**
 * LivingCouncilChamber Component
 * 
 * The enhanced "wow-factor" council chamber experience.
 * Combines atmospheric effects, animated agents, and strategic layout
 * into a premium living council interface.
 * 
 * Features:
 * - Atmospheric background with particles and glow
 * - Three council members in strategic positions
 * - Animated state transitions and responses
 * - Coordinated agent reactions to user input
 * - Visual hierarchy with center member highlighted
 * - Speaking focus with dimming of non-active members
 */

'use client';

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { CouncilMember, CouncilConfig, CouncilMessage } from '@/types';
import { CouncilAgentPanel } from './CouncilAgentPanel';
import { CouncilAtmosphereLayer } from './CouncilAtmosphereLayer';
import { Sparkles, Crown } from 'lucide-react';

export interface LivingCouncilChamberProps {
  /** Council configuration */
  config: CouncilConfig;
  /** Council members */
  members: CouncilMember[];
  /** IDs of members currently responding */
  respondingMemberIds?: string[];
  /** ID of the primary/active speaker */
  activeSpeakerId?: string;
  /** Whether the council is processing a request */
  isProcessing?: boolean;
  /** Current council state (for coordinated animations) */
  councilState?: 'idle' | 'thinking' | 'responding' | 'complete';
  /** Callback to refresh member insights */
  onRefreshInsights?: (memberId: string) => void;
  /** Additional CSS class */
  className?: string;
}

export function LivingCouncilChamber({
  config,
  members,
  respondingMemberIds = [],
  activeSpeakerId,
  isProcessing = false,
  councilState = 'idle',
  onRefreshInsights,
  className,
}: LivingCouncilChamberProps) {
  // Track chamber entrance animation
  const [hasEntered, setHasEntered] = useState(false);

  // Trigger entrance animation on mount
  useEffect(() => {
    const timer = setTimeout(() => setHasEntered(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Sort members by position
  const { leftMember, centerMember, rightMember } = useMemo(() => {
    return {
      leftMember: members.find(m => m.position === 'left'),
      centerMember: members.find(m => m.position === 'center'),
      rightMember: members.find(m => m.position === 'right'),
    };
  }, [members]);

  // Determine if any member is actively speaking
  const hasActiveSpeaker = activeSpeakerId != null && activeSpeakerId.length > 0;

  // Determine atmosphere intensity based on state
  const atmosphereIntensity = useMemo(() => {
    switch (councilState) {
      case 'thinking': return 0.8;
      case 'responding': return 1.0;
      case 'complete': return 0.6;
      default: return 0.7;
    }
  }, [councilState]);

  // Handle insight refresh
  const handleRefreshInsights = useCallback((memberId: string) => {
    onRefreshInsights?.(memberId);
  }, [onRefreshInsights]);

  return (
    <div
      className={cn(
        'relative w-full min-h-[600px]',
        'flex flex-col',
        'transition-opacity duration-1000',
        hasEntered ? 'opacity-100' : 'opacity-0',
        className
      )}
    >
      {/* Atmospheric background layer */}
      <CouncilAtmosphereLayer
        enableParticles={true}
        enableGlow={true}
        enableFloor={true}
        intensity={atmosphereIntensity}
      />

      {/* Chamber header with session indicator */}
      <div className="relative z-10 text-center mb-6 pt-4">
        <div
          className={cn(
            'inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full',
            'bg-kingdom-surface/70 backdrop-blur-sm',
            'border border-kingdom-gold/25',
            'shadow-lg',
            'transform transition-all duration-500',
            hasEntered ? 'translate-y-0' : '-translate-y-4',
          )}
          style={{
            boxShadow: '0 8px 32px -8px rgba(212, 168, 83, 0.2)',
          }}
        >
          <Sparkles className="w-4 h-4 text-kingdom-gold animate-float" style={{ animationDelay: '0s' }} />
          <span className="font-display font-semibold text-sm text-kingdom-gold">
            Strategic Council Session
          </span>
          <Sparkles className="w-4 h-4 text-kingdom-gold animate-float" style={{ animationDelay: '0.5s' }} />
        </div>

        {/* Session description */}
        <p className={cn(
          'text-xs text-kingdom-dim mt-3 max-w-md mx-auto',
          'transition-all duration-700 delay-200',
          hasEntered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2',
        )}>
          {config.description}
        </p>

        {/* Processing indicator */}
        {isProcessing && (
          <div className="mt-3 inline-flex items-center gap-2 text-kingdom-arcane-light text-xs animate-pulse">
            <div className="flex gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-kingdom-arcane animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-kingdom-arcane animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-kingdom-arcane animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
            <span>Council deliberating...</span>
          </div>
        )}
      </div>

      {/* Council members arrangement */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 pb-8">
        <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-6 items-end">
          {/* Left member - Strategist (Strategus) */}
          {leftMember && (
            <div
              className={cn(
                'flex justify-center lg:justify-end',
                'transform transition-all duration-700 delay-300',
                hasEntered ? 'translate-x-0 opacity-100' : '-translate-x-8 opacity-0',
              )}
            >
              <CouncilAgentPanel
                member={leftMember}
                isResponding={respondingMemberIds.includes(leftMember.id)}
                isActiveSpeaker={activeSpeakerId === leftMember.id}
                othersDimmed={hasActiveSpeaker}
                onRefreshInsights={() => handleRefreshInsights(leftMember.id)}
                usePixelAvatar={true}
                animateSpeechBubbles={true}
              />
            </div>
          )}

          {/* Center member - Coordinator (Orchestron) - Elevated */}
          {centerMember && (
            <div
              className={cn(
                'flex justify-center lg:-mt-16',
                'order-first lg:order-none',
                'transform transition-all duration-700 delay-200',
                hasEntered ? 'translate-y-0 opacity-100' : '-translate-y-8 opacity-0',
              )}
            >
              <CouncilAgentPanel
                member={centerMember}
                isHighlighted={true}
                isResponding={respondingMemberIds.includes(centerMember.id)}
                isActiveSpeaker={activeSpeakerId === centerMember.id}
                othersDimmed={hasActiveSpeaker && activeSpeakerId !== centerMember.id}
                onRefreshInsights={() => handleRefreshInsights(centerMember.id)}
                usePixelAvatar={true}
                animateSpeechBubbles={true}
              />
            </div>
          )}

          {/* Right member - Executor (Fabricius) */}
          {rightMember && (
            <div
              className={cn(
                'flex justify-center lg:justify-start',
                'transform transition-all duration-700 delay-400',
                hasEntered ? 'translate-x-0 opacity-100' : 'translate-x-8 opacity-0',
              )}
            >
              <CouncilAgentPanel
                member={rightMember}
                isResponding={respondingMemberIds.includes(rightMember.id)}
                isActiveSpeaker={activeSpeakerId === rightMember.id}
                othersDimmed={hasActiveSpeaker}
                onRefreshInsights={() => handleRefreshInsights(rightMember.id)}
                usePixelAvatar={true}
                animateSpeechBubbles={true}
              />
            </div>
          )}
        </div>
      </div>

      {/* Bottom decorative elements */}
      <div className="relative z-10">
        {/* Center platform glow line */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-px bg-gradient-to-r from-transparent via-kingdom-gold/30 to-transparent" />

        {/* Subtle crown emblem at bottom center */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 opacity-20">
          <Crown className="w-6 h-6 text-kingdom-gold" />
        </div>
      </div>
    </div>
  );
}

export default LivingCouncilChamber;
