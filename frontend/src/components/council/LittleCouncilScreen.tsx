/**
 * LittleCouncilScreen Component
 * 
 * The complete "wow-factor" Little Council experience.
 * A living strategic council chamber with animated agents, atmospheric effects,
 * and premium interaction design.
 * 
 * This is the main screen component that combines:
 * - Living chamber with atmosphere
 * - Three animated council agents
 * - Synthesized recommendations
 * - Premium input bar
 * - Message history
 * 
 * Architecture notes:
 * - Uses existing hooks (useCouncil, useCouncilChat) for data/backend integration
 * - All visual upgrades are frontend-only
 * - Backend contracts remain unchanged
 * - Session continuity preserved
 */

'use client';

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useCouncil, useCouncilChat } from '@/hooks';
import { LivingCouncilChamber } from './LivingCouncilChamber';
import { CouncilRecommendationZone } from './CouncilRecommendationZone';
import { PremiumCouncilInputBar } from './PremiumCouncilInputBar';
import { CouncilMessage } from '@/types';
import { 
  Crown, 
  ArrowLeft, 
  Sparkles, 
  ChevronUp, 
  ChevronDown,
  MessageSquare,
} from 'lucide-react';

export interface LittleCouncilScreenProps {
  /** Additional CSS class */
  className?: string;
}

// Council state machine for coordinated animations
type CouncilAnimationState = 
  | 'idle'       // Default state
  | 'thinking'   // Processing user input
  | 'responding' // Agents actively responding
  | 'complete';  // Response delivered

export function LittleCouncilScreen({ className }: LittleCouncilScreenProps) {
  // ============================================================
  // HOOKS & STATE
  // ============================================================
  
  const { 
    config, 
    members, 
    loading, 
    error, 
    refreshMemberInsights 
  } = useCouncil();

  const {
    messages,
    isLoading: chatLoading,
    sendMessage,
    connectionStatus,
  } = useCouncilChat();

  // Local UI state
  const [councilState, setCouncilState] = useState<CouncilAnimationState>('idle');
  const [activeSpeakerId, setActiveSpeakerId] = useState<string | null>(null);
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(false);
  const [currentRecommendation, setCurrentRecommendation] = useState<{
    title: string;
    summary: string;
    nextSteps: string[];
    confidence: 'high' | 'medium' | 'low';
    contributors: string[];
  } | undefined>(undefined);

  // ============================================================
  // COMPUTED VALUES
  // ============================================================

  // Get responding member IDs from the latest council message
  const respondingMemberIds = useMemo(() => {
    const lastCouncilMessage = [...messages].reverse().find(m => m.role === 'council');
    return lastCouncilMessage?.respondingMembers || [];
  }, [messages]);

  // Determine primary speaker from last message
  useEffect(() => {
    const lastCouncilMessage = [...messages].reverse().find(m => m.role === 'council');
    if (lastCouncilMessage?.primaryResponder && councilState === 'responding') {
      setActiveSpeakerId(lastCouncilMessage.primaryResponder);
    } else if (councilState === 'idle' || councilState === 'complete') {
      setActiveSpeakerId(null);
    }
  }, [messages, councilState]);

  // ============================================================
  // STATE TRANSITIONS
  // ============================================================

  // Handle state machine for coordinated animations
  useEffect(() => {
    if (chatLoading) {
      setCouncilState('thinking');
      // Simulate moving to responding after delay
      const timer = setTimeout(() => {
        if (chatLoading) setCouncilState('responding');
      }, 1500);
      return () => clearTimeout(timer);
    } else if (messages.length > 0 && councilState === 'responding') {
      // Stay in responding briefly, then complete
      const timer = setTimeout(() => {
        setCouncilState('complete');
        // Then return to idle
        setTimeout(() => setCouncilState('idle'), 2000);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [chatLoading, messages.length, councilState]);

  // ============================================================
  // HANDLERS
  // ============================================================

  // Handle sending a message
  const handleSendMessage = useCallback((content: string) => {
    sendMessage(content);
    setCouncilState('thinking');
    // Auto-expand history on first message
    if (messages.length === 0) {
      setIsHistoryExpanded(true);
    }
  }, [sendMessage, messages.length]);

  // Handle insight refresh
  const handleRefreshInsights = useCallback((memberId: string) => {
    refreshMemberInsights(memberId);
  }, [refreshMemberInsights]);

  // Handle quick actions
  const handleQuickAction = useCallback((action: 'plan' | 'build' | 'review' | 'ask') => {
    const prompts: Record<string, string> = {
      plan: 'Help me create a strategic plan for this project.',
      build: 'I need to implement the next feature. What should I build?',
      review: 'Review the current state and suggest improvements.',
      ask: 'I have a question about the architecture.',
    };
    handleSendMessage(prompts[action]);
  }, [handleSendMessage]);

  // Generate recommendation from latest response
  // NOTE: This is placeholder logic - replace with actual backend synthesis
  useEffect(() => {
    const lastCouncilMessage = [...messages].reverse().find(m => m.role === 'council');
    if (lastCouncilMessage && councilState === 'complete') {
      // Placeholder synthesis logic
      setCurrentRecommendation({
        title: 'Council Recommendation',
        summary: lastCouncilMessage.content.slice(0, 200) + (lastCouncilMessage.content.length > 200 ? '...' : ''),
        nextSteps: [
          'Review the council\'s analysis',
          'Identify key action items',
          'Proceed with implementation',
        ],
        confidence: 'medium',
        contributors: lastCouncilMessage.respondingMembers || ['workbench-orchestrator'],
      });
    }
  }, [messages, councilState]);

  // ============================================================
  // RENDER: LOADING STATE
  // ============================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-kingdom-bg flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            {/* Animated loading crown */}
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-kingdom-arcane/20 to-kingdom-gold/20 flex items-center justify-center animate-pulse border border-kingdom-gold/30">
              <Crown className="w-10 h-10 text-kingdom-gold" />
            </div>
            {/* Orbiting particles */}
            <div className="absolute inset-0 animate-spin" style={{ animationDuration: '4s' }}>
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-kingdom-arcane/50" />
            </div>
          </div>
          <p className="text-kingdom-muted font-display">Convening the council...</p>
          <p className="text-xs text-kingdom-dim mt-2">Preparing the strategic chamber</p>
        </div>
      </div>
    );
  }

  // ============================================================
  // RENDER: ERROR STATE
  // ============================================================

  if (error || !config) {
    return (
      <div className="min-h-screen bg-kingdom-bg flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-kingdom-error/20 flex items-center justify-center border border-kingdom-error/30">
            <Crown className="w-8 h-8 text-kingdom-error" />
          </div>
          <h2 className="font-display font-bold text-xl text-kingdom-text mb-2">
            Council Unavailable
          </h2>
          <p className="text-kingdom-muted mb-6">
            {error?.message || 'Failed to convene the strategic council. Please try again.'}
          </p>
          <Link
            href="/"
            className={cn(
              'inline-flex items-center gap-2 px-4 py-2 rounded-lg',
              'bg-kingdom-gold/20 text-kingdom-gold',
              'hover:bg-kingdom-gold/30',
              'border border-kingdom-gold/30',
              'transition-colors',
            )}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Kingdom</span>
          </Link>
        </div>
      </div>
    );
  }

  // ============================================================
  // RENDER: MAIN SCREEN
  // ============================================================

  return (
    <div className={cn(
      'min-h-screen bg-kingdom-bg text-kingdom-text overflow-hidden',
      'flex flex-col',
      className
    )}>
      {/* Background gradient layer */}
      <div className="fixed inset-0 bg-gradient-to-b from-kingdom-bg via-kingdom-bg to-kingdom-arcane/5 pointer-events-none" />

      {/* Navigation header */}
      <header className="relative z-50 px-4 sm:px-6 py-4 flex-shrink-0">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Back link */}
          <Link
            href="/"
            className={cn(
              'flex items-center gap-2 px-3 py-2 rounded-lg',
              'text-kingdom-muted hover:text-kingdom-text',
              'hover:bg-kingdom-surface/50',
              'transition-all duration-200',
            )}
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm hidden sm:inline">Return to Kingdom</span>
          </Link>

          {/* Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-kingdom-arcane to-kingdom-gold flex items-center justify-center shadow-glow-arcane">
              <Crown className="w-5 h-5 text-white" />
            </div>
            <div className="hidden sm:block text-right">
              <h1 className="font-display font-bold text-lg text-kingdom-text">
                {config.name}
              </h1>
              <p className="text-xs text-kingdom-muted">Strategic Engineering Council</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main content area */}
      <main className="relative z-10 flex-1 flex flex-col overflow-hidden">
        {/* Living council chamber */}
        <div className="flex-1 overflow-auto">
          <LivingCouncilChamber
            config={config}
            members={members}
            respondingMemberIds={respondingMemberIds}
            activeSpeakerId={activeSpeakerId || undefined}
            isProcessing={chatLoading}
            councilState={councilState}
            onRefreshInsights={handleRefreshInsights}
          />
        </div>

        {/* Recommendation zone (when available) */}
        {currentRecommendation && (
          <div className="relative z-20 px-4 sm:px-6 pb-4">
            <div className="max-w-3xl mx-auto">
              <CouncilRecommendationZone
                members={members}
                recommendation={currentRecommendation}
                isLoading={chatLoading}
                isVisible={true}
                onApprove={() => console.log('Recommendation approved')}
                onRequestChanges={() => handleSendMessage('Please refine the recommendation with more specific details.')}
              />
            </div>
          </div>
        )}
      </main>

      {/* Message history overlay */}
      {messages.length > 0 && (
        <div className={cn(
          'fixed bottom-[180px] left-0 right-0 z-40',
          'transition-all duration-300',
          isHistoryExpanded ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none h-0',
        )}>
          <div className="max-w-3xl mx-auto px-4">
            <div className="bg-kingdom-surface/95 backdrop-blur-md rounded-t-2xl border border-b-0 border-kingdom-gold/20 shadow-xl max-h-64 overflow-y-auto">
              <div className="p-4 space-y-3">
                {messages.map((message) => (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    members={members}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* History toggle button */}
      {messages.length > 0 && (
        <button
          onClick={() => setIsHistoryExpanded(!isHistoryExpanded)}
          className={cn(
            'fixed bottom-[192px] left-1/2 -translate-x-1/2 z-50',
            'flex items-center gap-2 px-3 py-1.5 rounded-full',
            'bg-kingdom-surface/90 backdrop-blur-sm',
            'border border-kingdom-gold/20',
            'text-xs text-kingdom-muted hover:text-kingdom-text',
            'transition-all duration-200',
            'shadow-lg',
          )}
        >
          {isHistoryExpanded ? (
            <>
              <ChevronDown className="w-3 h-3" />
              <span>Hide history</span>
            </>
          ) : (
            <>
              <MessageSquare className="w-3 h-3" />
              <span>{messages.length} messages</span>
              <ChevronUp className="w-3 h-3" />
            </>
          )}
        </button>
      )}

      {/* Fixed bottom input bar */}
      <div className="relative z-50 flex-shrink-0">
        <PremiumCouncilInputBar
          onSendMessage={handleSendMessage}
          connectionStatus={connectionStatus as 'connected' | 'connecting' | 'disconnected' | 'error'}
          isProcessing={chatLoading}
          onQuickAction={handleQuickAction}
        />
      </div>
    </div>
  );
}

// ============================================================
// HELPER: MESSAGE BUBBLE
// ============================================================

interface MessageBubbleProps {
  message: CouncilMessage;
  members: { id: string; name: string; icon: string; themeColor: string }[];
}

function MessageBubble({ message, members }: MessageBubbleProps) {
  const primaryMember = message.primaryResponder
    ? members.find(m => m.id === message.primaryResponder)
    : null;

  return (
    <div
      className={cn(
        'flex gap-3',
        message.role === 'user' && 'justify-end',
      )}
    >
      {message.role !== 'user' && (
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border"
          style={{
            backgroundColor: primaryMember ? `${primaryMember.themeColor}20` : 'rgba(139, 92, 246, 0.2)',
            borderColor: primaryMember ? `${primaryMember.themeColor}40` : 'rgba(139, 92, 246, 0.4)',
          }}
        >
          <span className="text-sm">{primaryMember?.icon || '👑'}</span>
        </div>
      )}

      <div
        className={cn(
          'max-w-[80%] px-4 py-2.5 rounded-xl text-sm',
          message.role === 'user'
            ? 'bg-kingdom-gold/20 text-kingdom-text border border-kingdom-gold/30'
            : message.role === 'system'
            ? 'bg-kingdom-bg/50 text-kingdom-muted border border-kingdom-gold/10 italic'
            : 'bg-kingdom-elevated text-kingdom-text border border-white/5',
        )}
      >
        {message.role === 'council' && primaryMember && (
          <div
            className="text-xs font-medium mb-1"
            style={{ color: primaryMember.themeColor }}
          >
            {primaryMember.name}
          </div>
        )}
        <p className="leading-relaxed">{message.content}</p>
      </div>

      {message.role === 'user' && (
        <div className="w-8 h-8 rounded-full bg-kingdom-gold/20 flex items-center justify-center flex-shrink-0 border border-kingdom-gold/30 text-xs font-medium text-kingdom-gold">
          You
        </div>
      )}
    </div>
  );
}

export default LittleCouncilScreen;
