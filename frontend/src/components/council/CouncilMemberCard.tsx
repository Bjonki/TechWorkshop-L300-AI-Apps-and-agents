/**
 * CouncilMemberCard Component
 * 
 * Displays a council member as a strategic participant in the chamber.
 * Includes animated pixel avatar, role information, and speech bubbles for insights.
 * Premium, intimate, fantasy-meets-engineering aesthetic.
 */

'use client';

import React, { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { CouncilMember } from '@/types';
import { SpeechBubble } from './SpeechBubble';
import { CouncilAgentAvatar } from './CouncilAgentAvatar';
import { Crown, Target, Hammer, RefreshCw } from 'lucide-react';
import { 
  CouncilAgentId, 
  AvatarAnimationState,
  statusToAnimationState 
} from '@/lib/council-avatar-types';

interface CouncilMemberCardProps {
  member: CouncilMember;
  isHighlighted?: boolean;
  isResponding?: boolean;
  onRefreshInsights?: () => void;
  className?: string;
  /** Use animated pixel avatar instead of emoji */
  usePixelAvatar?: boolean;
}

// Role to icon mapping
const roleIcons: Record<string, React.ElementType> = {
  coordinator: Crown,
  strategist: Target,
  executor: Hammer,
};

export function CouncilMemberCard({
  member,
  isHighlighted = false,
  isResponding = false,
  onRefreshInsights,
  className,
  usePixelAvatar = true,
}: CouncilMemberCardProps) {
  const RoleIcon = roleIcons[member.councilRole] || Crown;
  
  // Position-based layout adjustments
  const isCenter = member.position === 'center';
  const isLeft = member.position === 'left';

  // Compute animation state from member status
  const animationState = useMemo<AvatarAnimationState>(() => {
    return statusToAnimationState(member.status, isResponding);
  }, [member.status, isResponding]);

  // Avatar size based on position
  const avatarSize = isCenter ? 112 : 80;
  
  return (
    <div 
      className={cn(
        'relative flex flex-col items-center',
        isCenter && 'z-20',
        !isCenter && 'z-10',
        className
      )}
    >
      {/* Speech bubbles - displayed above member */}
      <div className={cn(
        'w-full mb-6 space-y-3',
        isCenter ? 'max-w-sm' : 'max-w-xs',
      )}>
        {member.displayedInsights.map((insight, index) => (
          <SpeechBubble
            key={insight.id}
            insight={insight}
            themeColor={member.themeColor}
            position={member.position}
            index={index}
          />
        ))}
        
        {/* Refresh insights button */}
        {onRefreshInsights && (
          <button
            onClick={onRefreshInsights}
            className={cn(
              'flex items-center gap-1.5 mx-auto',
              'text-xs text-kingdom-dim hover:text-kingdom-muted',
              'transition-colors duration-200',
              'opacity-0 hover:opacity-100 focus:opacity-100',
              'group',
            )}
            title="Show different insights"
          >
            <RefreshCw className="w-3 h-3 group-hover:rotate-180 transition-transform duration-500" />
            <span>More insights</span>
          </button>
        )}
      </div>
      
      {/* Member avatar and info */}
      <div 
        className={cn(
          'relative flex flex-col items-center',
          'transition-all duration-500',
          isHighlighted && 'scale-105',
          isResponding && 'animate-pulse-glow',
        )}
      >
        {/* Avatar container with glow */}
        <div 
          className={cn(
            'relative',
            isCenter ? 'w-28 h-28' : 'w-20 h-20',
          )}
        >
          {/* Outer glow ring */}
          <div 
            className={cn(
              'absolute inset-0 rounded-full',
              'transition-all duration-500',
              (isHighlighted || isResponding) && 'animate-pulse',
            )}
            style={{
              background: `radial-gradient(circle, ${member.themeColor}30 0%, transparent 70%)`,
              transform: 'scale(1.3)',
            }}
          />
          
          {/* Inner glow ring */}
          <div 
            className={cn(
              'absolute inset-0 rounded-full',
              'border-2 transition-all duration-300',
            )}
            style={{
              borderColor: `${member.themeColor}40`,
              boxShadow: `0 0 20px ${member.themeColor}20, inset 0 0 15px ${member.themeColor}10`,
            }}
          />
          
          {/* Avatar - Animated pixel sprite or emoji fallback */}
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
                isResponding={isResponding}
                showPedestal={false}
                showParticles={isCenter}
              />
            ) : (
              /* Emoji fallback */
              <span className={cn(
                isCenter ? 'text-4xl' : 'text-3xl',
              )}>
                {member.icon}
              </span>
            )}
          </div>
          
          {/* Status indicator */}
          <div 
            className={cn(
              'absolute bottom-0 right-1',
              'w-4 h-4 rounded-full',
              'border-2 border-kingdom-surface',
              member.status === 'active' && 'bg-kingdom-active',
              member.status === 'busy' && 'bg-kingdom-busy animate-pulse',
              member.status === 'idle' && 'bg-kingdom-idle',
              member.status === 'error' && 'bg-kingdom-error',
            )}
          />
        </div>
        
        {/* Member info */}
        <div className="mt-4 text-center">
          {/* Role badge */}
          <div 
            className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full',
              'text-xs font-medium mb-2',
              'border',
            )}
            style={{
              backgroundColor: `${member.themeColor}15`,
              borderColor: `${member.themeColor}30`,
              color: member.themeColor,
            }}
          >
            <RoleIcon className="w-3 h-3" />
            <span>{member.councilRole.charAt(0).toUpperCase() + member.councilRole.slice(1)}</span>
          </div>
          
          {/* Name */}
          <h3 className={cn(
            'font-display font-bold text-kingdom-text',
            isCenter ? 'text-xl' : 'text-lg',
          )}>
            {member.name}
          </h3>
          
          {/* Title */}
          <p className="text-sm text-kingdom-muted mt-0.5">
            {member.title}
          </p>
          
          {/* Role description (center member only) */}
          {isCenter && (
            <p className="text-xs text-kingdom-dim mt-2 max-w-xs">
              {member.role}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default CouncilMemberCard;
