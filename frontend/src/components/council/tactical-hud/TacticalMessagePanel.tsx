/**
 * Tactical Message Panel
 * 
 * An RPG-styled message/chat history panel that displays council
 * communications in a tactical interface style.
 * 
 * Features:
 * - Collapsible message log
 * - Role-based message styling
 * - Timestamp display
 * - Tactical panel framing
 */

'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { CouncilMember, CouncilMessage } from '@/types';
import { 
  ChevronUp,
  ChevronDown,
  MessageSquare,
  User,
  Crown,
  Clock,
  Scroll,
} from 'lucide-react';
import { TacticalPanel, PixelDivider } from './TacticalHUDComponents';

// ============================================================
// TYPES
// ============================================================

export interface TacticalMessagePanelProps {
  /** Messages to display */
  messages: CouncilMessage[];
  /** Council members for attribution */
  members: CouncilMember[];
  /** Whether panel starts expanded */
  defaultExpanded?: boolean;
  /** Maximum height when expanded */
  maxHeight?: number;
  /** Additional CSS class */
  className?: string;
}

// ============================================================
// COMPONENT
// ============================================================

export function TacticalMessagePanel({
  messages,
  members,
  defaultExpanded = false,
  maxHeight = 280,
  className,
}: TacticalMessagePanelProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current && isExpanded) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isExpanded]);

  // Get member by ID
  const getMember = (id?: string) => {
    if (!id) return null;
    return members.find(m => m.id === id);
  };

  // Format timestamp
  const formatTime = (date?: Date) => {
    if (!date) return '';
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  // Count by role
  const messageCounts = useMemo(() => ({
    user: messages.filter(m => m.role === 'user').length,
    council: messages.filter(m => m.role === 'council').length,
    system: messages.filter(m => m.role === 'system').length,
  }), [messages]);

  if (messages.length === 0) {
    return null;
  }

  return (
    <div className={cn('relative', className)}>
      {/* Toggle button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={cn(
          'absolute -top-10 left-1/2 -translate-x-1/2 z-10',
          'flex items-center gap-2 px-4 py-2 rounded-t-lg',
          'bg-kingdom-surface/95 backdrop-blur-sm',
          'border-2 border-b-0 border-kingdom-gold/30',
          'text-xs text-kingdom-muted hover:text-kingdom-text',
          'transition-all duration-200',
          'hover:bg-kingdom-surface hover:border-kingdom-gold/50',
        )}
      >
        <MessageSquare className="w-3.5 h-3.5" />
        <span className="font-medium">{messages.length} Messages</span>
        {isExpanded ? (
          <ChevronDown className="w-3.5 h-3.5" />
        ) : (
          <ChevronUp className="w-3.5 h-3.5" />
        )}
      </button>

      {/* Message panel */}
      <div className={cn(
        'overflow-hidden transition-all duration-300',
        isExpanded ? 'opacity-100' : 'opacity-0 max-h-0 pointer-events-none',
      )}>
        <TacticalPanel
          title="Communication Log"
          icon={<Scroll className="w-3 h-3 text-kingdom-gold" />}
        >
          {/* Stats bar */}
          <div className="flex items-center gap-3 mb-2 text-[10px]">
            <div className="flex items-center gap-1 text-kingdom-gold">
              <User className="w-3 h-3" />
              <span>{messageCounts.user} queries</span>
            </div>
            <div className="flex items-center gap-1 text-kingdom-arcane-light">
              <Crown className="w-3 h-3" />
              <span>{messageCounts.council} responses</span>
            </div>
          </div>

          <PixelDivider className="mb-3" />

          {/* Messages container */}
          <div 
            ref={scrollRef}
            className="space-y-3 overflow-y-auto pr-1 custom-scrollbar"
            style={{ maxHeight }}
          >
            {messages.map((message) => (
              <TacticalMessageBubble
                key={message.id}
                message={message}
                member={getMember(message.primaryResponder)}
                formatTime={formatTime}
              />
            ))}
          </div>
        </TacticalPanel>
      </div>
    </div>
  );
}

// ============================================================
// MESSAGE BUBBLE
// ============================================================

interface TacticalMessageBubbleProps {
  message: CouncilMessage;
  member?: CouncilMember | null;
  formatTime: (date?: Date) => string;
}

function TacticalMessageBubble({
  message,
  member,
  formatTime,
}: TacticalMessageBubbleProps) {
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';

  return (
    <div className={cn(
      'flex gap-2',
      isUser && 'flex-row-reverse',
    )}>
      {/* Avatar */}
      {!isUser && (
        <div 
          className={cn(
            'flex-shrink-0 w-8 h-8 rounded-lg',
            'flex items-center justify-center',
            'border text-sm',
          )}
          style={{
            backgroundColor: member ? `${member.themeColor}15` : 'rgba(139, 92, 246, 0.1)',
            borderColor: member ? `${member.themeColor}40` : 'rgba(139, 92, 246, 0.3)',
          }}
        >
          {member?.icon || (isSystem ? '⚙️' : '👑')}
        </div>
      )}

      {/* Message content */}
      <div className={cn(
        'flex-1 max-w-[85%]',
        isUser && 'text-right',
      )}>
        {/* Header */}
        <div className={cn(
          'flex items-center gap-2 mb-1',
          isUser && 'flex-row-reverse',
        )}>
          <span 
            className="text-xs font-semibold"
            style={{ color: member?.themeColor || (isUser ? 'rgb(var(--kingdom-gold))' : 'rgb(var(--kingdom-arcane-light))') }}
          >
            {isUser ? 'You' : (member?.name || 'Council')}
          </span>
          {message.timestamp && (
            <span className="text-[10px] text-kingdom-dim flex items-center gap-1">
              <Clock className="w-2.5 h-2.5" />
              {formatTime(message.timestamp)}
            </span>
          )}
        </div>

        {/* Bubble */}
        <div className={cn(
          'relative px-3 py-2 rounded-lg',
          'text-sm leading-relaxed',
          isUser ? [
            'bg-kingdom-gold/15',
            'border border-kingdom-gold/30',
            'text-kingdom-text',
          ] : isSystem ? [
            'bg-kingdom-bg/50',
            'border border-kingdom-gold/10',
            'text-kingdom-muted italic',
          ] : [
            'bg-kingdom-surface',
            'border border-white/5',
            'text-kingdom-text/90',
          ],
        )}>
          {/* Pixel corner decorations for council messages */}
          {!isUser && !isSystem && (
            <>
              <div 
                className="absolute -top-px -left-px w-2 h-2 border-t border-l"
                style={{ borderColor: member?.themeColor || 'rgba(139, 92, 246, 0.5)' }}
              />
              <div 
                className="absolute -bottom-px -right-px w-2 h-2 border-b border-r"
                style={{ borderColor: member?.themeColor || 'rgba(139, 92, 246, 0.5)' }}
              />
            </>
          )}
          
          <p>{message.content}</p>
          
          {/* Contributing members indicator */}
          {message.respondingMembers && message.respondingMembers.length > 1 && (
            <div className="flex items-center gap-1 mt-2 pt-2 border-t border-kingdom-gold/10">
              <span className="text-[10px] text-kingdom-dim">Contributors:</span>
              {message.respondingMembers.map((memberId) => (
                <span key={memberId} className="text-[10px] text-kingdom-muted">
                  {memberId.split('-').map(w => w[0]?.toUpperCase()).join('')}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* User avatar */}
      {isUser && (
        <div className={cn(
          'flex-shrink-0 w-8 h-8 rounded-lg',
          'bg-kingdom-gold/15 border border-kingdom-gold/40',
          'flex items-center justify-center',
          'text-xs font-bold text-kingdom-gold',
        )}>
          U
        </div>
      )}
    </div>
  );
}

export default TacticalMessagePanel;
