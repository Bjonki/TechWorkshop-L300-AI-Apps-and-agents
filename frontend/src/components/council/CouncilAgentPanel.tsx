/**
 * CouncilAgentPanel Component
 * 
 * Premium display panel for a single council member.
 * Combines animated avatar, role information, name badge, and speech bubbles
 * into a cohesive, visually striking presentation.
 * 
 * Features:
 * - Animated pixel avatar with state transitions
 * - Glowing role badge
 * - Visual state indicators (idle/thinking/speaking/working/error)
 * - Speech bubble stack with animated delivery
 * - Spotlight effect for active speakers
 * - Hover interactions
 */

'use client';

import React, { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { CouncilMember } from '@/types';
import { CouncilAgentAvatar } from './CouncilAgentAvatar';
import { AnimatedSpeechBubble } from './AnimatedSpeechBubble';
import { Crown, Target, Hammer, RefreshCw, Zap, Sparkles } from 'lucide-react';
import {
  CouncilAgentId,
  AvatarAnimationState,
  statusToAnimationState,
} from '@/lib/council-avatar-types';

export interface CouncilAgentPanelProps {
  /** Council member data */
  member: CouncilMember;
  /** Whether this is the center/highlighted position */
  isHighlighted?: boolean;
  /** Whether this member is currently responding */
  isResponding?: boolean;
  /** Whether this is the primary/active speaker */
  isActiveSpeaker?: boolean;
  /** Whether other members are dimmed (this one stays bright) */
  othersDimmed?: boolean;
  /** Callback to refresh insights */
  onRefreshInsights?: () => void;
  /** Whether to use animated pixel avatar */
  usePixelAvatar?: boolean;
  /** Whether to animate speech bubbles */
  animateSpeechBubbles?: boolean;
  /** Additional CSS class */
  className?: string;
}

// Role configuration with icons and labels
const ROLE_CONFIG: Record<string, { 
  icon: React.ElementType; 
  label: string; 
  subtitle: string;
  kingdomName: string;
}> = {
  coordinator: {
    icon: Crown,
    label: 'Coordinator',
    subtitle: 'Orchestration & Architecture',
    kingdomName: 'Orchestron',
  },
  strategist: {
    icon: Target,
    label: 'Strategist',
    subtitle: 'Planning & Decomposition',
    kingdomName: 'Strategus',
  },
  executor: {
    icon: Hammer,
    label: 'Executor',
    subtitle: 'Building & Implementation',
    kingdomName: 'Fabricius',
  },
};

export function CouncilAgentPanel({
  member,
  isHighlighted = false,
  isResponding = false,
  isActiveSpeaker = false,
  othersDimmed = false,
  onRefreshInsights,
  usePixelAvatar = true,
  animateSpeechBubbles = true,
  className,
}: CouncilAgentPanelProps) {
  const roleConfig = ROLE_CONFIG[member.councilRole] || ROLE_CONFIG.coordinator;
  const RoleIcon = roleConfig.icon;
  const isCenter = member.position === 'center';

  // Compute animation state from member status
  const animationState = useMemo<AvatarAnimationState>(() => {
    if (isActiveSpeaker) return 'speaking';
    return statusToAnimationState(member.status, isResponding);
  }, [member.status, isResponding, isActiveSpeaker]);

  // Avatar size based on position
  const avatarSize = isCenter ? 120 : 96;

  // Determine if this panel should be dimmed
  const isDimmed = othersDimmed && !isActiveSpeaker && !isResponding;

  return (
    <div
      className={cn(
        'relative flex flex-col items-center',
        'transition-all duration-500 ease-out',
        isHighlighted && 'z-20',
        !isHighlighted && 'z-10',
        isDimmed && 'opacity-40',
        className
      )}
      style={{
        '--agent-color': member.themeColor,
      } as React.CSSProperties}
    >
      {/* Speech bubbles - displayed above the avatar */}
      <div
        className={cn(
          'w-full mb-6 space-y-3',
          isCenter ? 'max-w-sm' : 'max-w-xs',
        )}
      >
        {member.displayedInsights.map((insight, index) => (
          <AnimatedSpeechBubble
            key={insight.id}
            insight={insight}
            themeColor={member.themeColor}
            position={member.position}
            index={index}
            animate={animateSpeechBubbles}
            animateText={isActiveSpeaker && index === 0}
            isFromSpeaker={isActiveSpeaker}
          />
        ))}

        {/* Refresh insights button */}
        {onRefreshInsights && member.displayedInsights.length > 0 && (
          <button
            onClick={onRefreshInsights}
            className={cn(
              'flex items-center gap-1.5 mx-auto',
              'text-xs text-kingdom-dim hover:text-kingdom-muted',
              'transition-all duration-200',
              'opacity-0 hover:opacity-100 focus:opacity-100',
              'group/refresh',
              'px-2 py-1 rounded-lg hover:bg-kingdom-surface/50',
            )}
            title="Show different insights"
          >
            <RefreshCw className="w-3 h-3 group-hover/refresh:rotate-180 transition-transform duration-500" />
            <span>More insights</span>
          </button>
        )}
      </div>

      {/* Avatar section with glow and state indicators */}
      <div
        className={cn(
          'relative flex flex-col items-center',
          'transition-transform duration-500',
          isHighlighted && 'scale-105',
          isActiveSpeaker && 'scale-110',
        )}
      >
        {/* Spotlight effect for active speaker */}
        {isActiveSpeaker && (
          <div
            className="absolute -inset-8 pointer-events-none council-spotlight"
            style={{ '--agent-color': member.themeColor } as React.CSSProperties}
          />
        )}

        {/* Avatar container */}
        <div
          className={cn(
            'relative',
            isCenter ? 'w-32 h-32' : 'w-24 h-24',
          )}
        >
          {/* Outer glow ring */}
          <div
            className={cn(
              'absolute inset-0 rounded-full transition-all duration-500',
              isActiveSpeaker && 'animate-council-glow',
            )}
            style={{
              background: `radial-gradient(
                circle,
                ${member.themeColor}${isActiveSpeaker ? '40' : '20'} 0%,
                transparent 70%
              )`,
              transform: 'scale(1.4)',
              '--tw-shadow-color': member.themeColor,
            } as React.CSSProperties}
          />

          {/* Inner border ring */}
          <div
            className={cn(
              'absolute inset-0 rounded-full border-2 transition-all duration-300',
              isActiveSpeaker && 'council-active-ring',
            )}
            style={{
              borderColor: `${member.themeColor}${isActiveSpeaker ? '60' : '30'}`,
              boxShadow: `inset 0 0 20px ${member.themeColor}15`,
              '--agent-color': member.themeColor,
            } as React.CSSProperties}
          />

          {/* Avatar display */}
          <div
            className={cn(
              'absolute inset-1 rounded-full overflow-hidden',
              'bg-kingdom-surface',
              'flex items-center justify-center',
              'border border-white/10',
            )}
          >
            {usePixelAvatar ? (
              <CouncilAgentAvatar
                agentId={member.id as CouncilAgentId}
                animationState={animationState}
                size={avatarSize - 8}
                themeColor={member.themeColor}
                isHighlighted={isHighlighted}
                isResponding={isResponding || isActiveSpeaker}
                showPedestal={false}
                showParticles={isCenter || isActiveSpeaker}
              />
            ) : (
              <span
                className={cn(
                  isCenter ? 'text-5xl' : 'text-4xl',
                  'select-none',
                )}
              >
                {member.icon}
              </span>
            )}
          </div>

          {/* Status indicator dot */}
          <div
            className={cn(
              'absolute bottom-1 right-1',
              'w-4 h-4 rounded-full',
              'border-2 border-kingdom-surface',
              'transition-all duration-300',
              member.status === 'active' && 'bg-kingdom-active',
              member.status === 'busy' && 'bg-kingdom-busy animate-pulse',
              member.status === 'idle' && 'bg-kingdom-idle',
              member.status === 'error' && 'bg-kingdom-error',
              isActiveSpeaker && 'ring-2 ring-white/30',
            )}
          />

          {/* Speaking indicator (animated) */}
          {isActiveSpeaker && (
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex gap-0.5">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-1 bg-current rounded-full"
                  style={{
                    color: member.themeColor,
                    height: '8px',
                    animation: `council-speak 0.6s ease-in-out infinite`,
                    animationDelay: `${i * 0.1}s`,
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Name and role info */}
        <div className="mt-5 text-center">
          {/* Kingdom name (fantasy name) */}
          <h3
            className={cn(
              'font-display font-bold text-lg mb-1 transition-colors duration-300',
              isActiveSpeaker && 'text-white',
            )}
            style={{
              color: isActiveSpeaker ? undefined : member.themeColor,
            }}
          >
            {roleConfig.kingdomName}
          </h3>

          {/* Role badge */}
          <div
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1 rounded-full',
              'text-xs font-medium mb-1.5',
              'border transition-all duration-300',
              isActiveSpeaker && 'scale-105',
            )}
            style={{
              backgroundColor: `${member.themeColor}15`,
              borderColor: `${member.themeColor}${isActiveSpeaker ? '50' : '30'}`,
              color: member.themeColor,
              boxShadow: isActiveSpeaker
                ? `0 0 12px ${member.themeColor}30`
                : undefined,
            }}
          >
            <RoleIcon className="w-3 h-3" />
            <span>{roleConfig.label}</span>
          </div>

          {/* Role subtitle */}
          <p
            className={cn(
              'text-[11px] text-kingdom-dim',
              'max-w-[160px] mx-auto',
              'transition-opacity duration-300',
              isActiveSpeaker && 'text-kingdom-muted',
            )}
          >
            {roleConfig.subtitle}
          </p>

          {/* State indicator text */}
          {animationState !== 'idle' && (
            <div
              className={cn(
                'mt-2 flex items-center justify-center gap-1',
                'text-[10px] uppercase tracking-wider',
              )}
              style={{ color: member.themeColor }}
            >
              {animationState === 'thinking' && (
                <>
                  <Sparkles className="w-3 h-3 animate-pulse" />
                  <span>Analyzing</span>
                </>
              )}
              {animationState === 'speaking' && (
                <>
                  <Zap className="w-3 h-3" />
                  <span>Speaking</span>
                </>
              )}
              {animationState === 'working' && (
                <>
                  <Hammer className="w-3 h-3 animate-bounce" />
                  <span>Working</span>
                </>
              )}
              {animationState === 'error' && (
                <>
                  <span className="text-kingdom-error">⚠ Error</span>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CouncilAgentPanel;
