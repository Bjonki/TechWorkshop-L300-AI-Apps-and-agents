/**
 * Tactical Little Council Screen
 * 
 * Enhanced version of LittleCouncilScreen with tactical pixel scene.
 * Combines the PixiJS-rendered council chamber with all existing
 * HUD elements (input bar, recommendations, message history).
 * 
 * RENDERING OWNERSHIP MODEL:
 * ==========================
 * 
 * This component OWNS state management and HUD content composition:
 * - Header slot: Navigation + TacticalObjectiveBar
 * - Footer slot: ActiveFocusIndicator + TacticalAgentRoster + 
 *                CommandSummaryPanel + TacticalMessagePanel + TacticalCommandConsole
 * 
 * It DELEGATES layer composition to TacticalCouncilScene:
 * - Background gradient (z-0)
 * - Atmosphere effects (z-5)
 * - PixiJS chamber (z-10) with agent labels (z-15)
 * - HUD overlays (z-40) - receives header/footer content from this component
 * - Floating status badge (z-50)
 * 
 * LAYOUT CONTRACT:
 * - This wrapper uses h-screen to match TacticalCouncilScene
 * - Do NOT add flex-col or min-h-screen that could compete with scene sizing
 * - Scene fills viewport; HUD overlays on top
 * 
 * STATE FLOW:
 * - useCouncil() / useCouncilChat() provide data
 * - councilState drives animations across all layers
 * - activeSpeakerId determines focused agent
 * - Atmosphere effects respond to sceneRef.current.atmosphere.onXxx()
 * 
 * Backend contracts remain unchanged.
 * Session continuity preserved.
 * 
 * See: scene/council-scene/RENDERING_ARCHITECTURE.md for full layer contract.
 */

'use client';

import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useCouncil, useCouncilChat } from '@/hooks';
import { TacticalCouncilScene, TacticalCouncilSceneHandle } from '@/scene/council-scene';
import { CouncilMessage } from '@/types';
import { 
  Crown, 
  ArrowLeft, 
} from 'lucide-react';

// Tactical HUD components
import {
  TacticalCommandConsole,
  CommandSummaryPanel,
  TacticalMessagePanel,
  AgentStatusRow,
  TacticalObjectiveBar,
  TacticalAgentRoster,
  ActiveFocusIndicator,
  type AgentStatus,
  type SessionPhase,
  type AgentRosterEntry,
  type FocusedAgent,
} from '@/components/council/tactical-hud';

// ============================================================
// TYPES
// ============================================================

export interface TacticalLittleCouncilScreenProps {
  /** Additional CSS class */
  className?: string;
  /** Disable pixel scene (use fallback) */
  disablePixelScene?: boolean;
}

type CouncilAnimationState = 
  | 'idle'
  | 'thinking'
  | 'responding'
  | 'complete';

// Helper to derive agent status from council state
function getAgentStatus(
  memberId: string,
  activeSpeakerId: string | null,
  respondingMemberIds: string[],
  isLoading: boolean,
  councilState: CouncilAnimationState
): AgentStatus {
  if (activeSpeakerId === memberId) return 'speaking';
  if (isLoading && councilState === 'thinking' && respondingMemberIds.includes(memberId)) return 'thinking';
  if (respondingMemberIds.includes(memberId) && councilState === 'responding') return 'waiting';
  return 'idle';
}

// ============================================================
// COMPONENT
// ============================================================

export function TacticalLittleCouncilScreen({ 
  className,
  disablePixelScene = false,
}: TacticalLittleCouncilScreenProps) {
  // ============================================================
  // HOOKS & STATE
  // ============================================================
  
  // Scene ref for atmosphere effects
  const sceneRef = useRef<TacticalCouncilSceneHandle>(null);
  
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
  const [sessionStartTime, setSessionStartTime] = useState<Date | undefined>(undefined);
  const [responseProgress, setResponseProgress] = useState(0);
  const [currentRecommendation, setCurrentRecommendation] = useState<{
    title: string;
    summary: string;
    nextSteps: string[];
    confidence: 'high' | 'medium' | 'low';
    contributors: string[];
  } | undefined>(undefined);

  // Start session timer on first message
  useEffect(() => {
    if (messages.length === 1 && !sessionStartTime) {
      setSessionStartTime(new Date());
    }
  }, [messages.length, sessionStartTime]);

  // Simulate response progress during processing
  useEffect(() => {
    if (chatLoading) {
      setResponseProgress(0);
      const interval = setInterval(() => {
        setResponseProgress(prev => Math.min(prev + Math.random() * 15, 95));
      }, 500);
      return () => clearInterval(interval);
    } else {
      setResponseProgress(100);
      const timer = setTimeout(() => setResponseProgress(0), 1000);
      return () => clearTimeout(timer);
    }
  }, [chatLoading]);

  // ============================================================
  // COMPUTED VALUES
  // ============================================================

  const respondingMemberIds = useMemo(() => {
    const lastCouncilMessage = [...messages].reverse().find(m => m.role === 'council');
    return lastCouncilMessage?.respondingMembers || [];
  }, [messages]);

  // Current objective from the last user message
  const currentObjective = useMemo(() => {
    const lastUserMessage = [...messages].reverse().find(m => m.role === 'user');
    return lastUserMessage?.content;
  }, [messages]);

  // Session phase for tactical objective bar
  const sessionPhase = useMemo((): SessionPhase => {
    if (councilState === 'thinking') return 'thinking';
    if (councilState === 'responding') return 'responding';
    if (councilState === 'complete') return 'complete';
    if (chatLoading) return 'deliberating';
    return 'idle';
  }, [councilState, chatLoading]);

  // Turn number (message pair count)
  const turnNumber = useMemo(() => {
    return Math.ceil(messages.filter(m => m.role === 'user').length);
  }, [messages]);

  // Agent roster data with productivity metrics
  const agentRosterData = useMemo((): AgentRosterEntry[] => {
    return members.map(m => ({
      id: m.id,
      name: m.name,
      shortName: m.name.slice(0, 3).toUpperCase(),
      icon: m.icon,
      themeColor: m.themeColor,
      status: getAgentStatus(m.id, activeSpeakerId, respondingMemberIds, chatLoading, councilState),
      readiness: 85 + Math.random() * 15, // Simulated - would come from real metrics
      confidence: 70 + Math.random() * 25,
      progress: activeSpeakerId === m.id ? responseProgress : undefined,
      specialization: m.description?.split('.')[0] || 'Council Member',
      isActiveSpeaker: activeSpeakerId === m.id,
    }));
  }, [members, activeSpeakerId, respondingMemberIds, chatLoading, councilState, responseProgress]);

  // Focused agent data for active focus indicator
  const focusedAgent = useMemo((): FocusedAgent | undefined => {
    if (!activeSpeakerId) return undefined;
    const member = members.find(m => m.id === activeSpeakerId);
    if (!member) return undefined;
    return {
      id: member.id,
      name: member.name,
      icon: member.icon,
      themeColor: member.themeColor,
      status: getAgentStatus(member.id, activeSpeakerId, respondingMemberIds, chatLoading, councilState),
      specialization: member.description?.split('.')[0] || 'Council Member',
      currentTask: currentObjective ? `Analyzing: ${currentObjective.slice(0, 60)}...` : undefined,
      progress: responseProgress,
    };
  }, [activeSpeakerId, members, respondingMemberIds, chatLoading, councilState, currentObjective, responseProgress]);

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

  useEffect(() => {
    if (chatLoading) {
      setCouncilState('thinking');
      const timer = setTimeout(() => {
        if (chatLoading) setCouncilState('responding');
      }, 1500);
      return () => clearTimeout(timer);
    } else if (messages.length > 0 && councilState === 'responding') {
      const timer = setTimeout(() => {
        setCouncilState('complete');
        setTimeout(() => setCouncilState('idle'), 2000);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [chatLoading, messages.length, councilState]);

  // ============================================================
  // HANDLERS
  // ============================================================

  const handleSendMessage = useCallback((content: string) => {
    // Trigger atmosphere prompt flash effect
    sceneRef.current?.atmosphere?.onPromptSubmit();
    
    sendMessage(content);
    setCouncilState('thinking');
    if (messages.length === 0) {
      setIsHistoryExpanded(true);
    }
  }, [sendMessage, messages.length]);

  const handleRefreshInsights = useCallback((memberId: string) => {
    refreshMemberInsights(memberId);
  }, [refreshMemberInsights]);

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
  useEffect(() => {
    const lastCouncilMessage = [...messages].reverse().find(m => m.role === 'council');
    if (lastCouncilMessage && councilState === 'complete') {
      // Trigger advisory reveal shimmer effect
      sceneRef.current?.atmosphere?.onAdvisoryReveal();
      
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
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-kingdom-arcane/20 to-kingdom-gold/20 flex items-center justify-center animate-pulse border border-kingdom-gold/30">
              <Crown className="w-10 h-10 text-kingdom-gold" />
            </div>
            <div className="absolute inset-0 animate-spin" style={{ animationDuration: '4s' }}>
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-kingdom-arcane/50" />
            </div>
          </div>
          <p className="text-kingdom-muted font-display">Preparing the tactical chamber...</p>
          <p className="text-xs text-kingdom-dim mt-2">Convening strategic council</p>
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
  // RENDER: MAIN SCREEN WITH TACTICAL SCENE
  // ============================================================

  // NOTE: TacticalCouncilScene owns the full viewport (h-screen) and layer stack.
  // This wrapper only provides className passthrough and basic styling reset.
  // Do NOT add layout constraints here that could affect scene visibility.
  return (
    <div className={cn(
      'h-screen bg-kingdom-bg text-kingdom-text overflow-hidden',
      className
    )}>
      {/* Tactical Council Scene - owns all rendering layers */}
      <TacticalCouncilScene
        ref={sceneRef}
        config={config}
        members={members}
        respondingMemberIds={respondingMemberIds}
        activeSpeakerId={activeSpeakerId || undefined}
        isProcessing={chatLoading}
        councilState={councilState}
        enablePixelScene={!disablePixelScene}
        enableAtmosphere={true}
        atmospherePreset="auto"
        onRefreshInsights={handleRefreshInsights}
        headerContent={
          <Header 
            config={config} 
            objective={currentObjective}
            sessionPhase={sessionPhase}
            turnNumber={turnNumber}
            sessionStartTime={sessionStartTime}
            responseProgress={responseProgress}
          />
        }
        footerContent={
          <div className="relative">
            {/* Active Focus Indicator - shows when an agent is speaking */}
            {focusedAgent && (
              <div className="px-4 sm:px-6 pb-3">
                <div className="max-w-3xl mx-auto">
                  <ActiveFocusIndicator
                    agent={focusedAgent}
                    variant="compact"
                    showProgress={true}
                    showTask={true}
                  />
                </div>
              </div>
            )}
            
            {/* Agent Roster with Status Bars */}
            <div className="px-4 sm:px-6 pb-2">
              <div className="max-w-4xl mx-auto">
                <TacticalAgentRoster
                  agents={agentRosterData}
                  layout="horizontal"
                  showBars={true}
                  showSpecialization={false}
                  highlightActive={true}
                />
              </div>
            </div>
            
            {/* Tactical Recommendation zone */}
            {currentRecommendation && (
              <div className="px-4 sm:px-6 pb-4">
                <div className="max-w-3xl mx-auto">
                  <CommandSummaryPanel
                    members={members}
                    recommendation={currentRecommendation}
                    isLoading={chatLoading}
                    onApprove={() => console.log('Recommendation approved')}
                    onRefine={() => handleSendMessage('Please refine the recommendation with more specific details.')}
                    onCopy={() => {
                      navigator.clipboard.writeText(currentRecommendation.summary);
                    }}
                  />
                </div>
              </div>
            )}
            
            {/* Message history */}
            {messages.length > 0 && (
              <div className="px-4 sm:px-6 pb-4">
                <div className="max-w-3xl mx-auto">
                  <TacticalMessagePanel
                    messages={messages}
                    members={members}
                    defaultExpanded={isHistoryExpanded}
                  />
                </div>
              </div>
            )}
            
            {/* Tactical Command Console */}
            <div className="px-4 sm:px-6 pb-4">
              <div className="max-w-3xl mx-auto">
                <TacticalCommandConsole
                  onSendMessage={handleSendMessage}
                  connectionStatus={connectionStatus as 'connected' | 'connecting' | 'disconnected' | 'error'}
                  isProcessing={chatLoading}
                  processingStatus={chatLoading ? (councilState === 'thinking' ? 'thinking' : 'speaking') : undefined}
                  onQuickAction={handleQuickAction}
                />
              </div>
            </div>
          </div>
        }
      />
    </div>
  );
}

// ============================================================
// SUB-COMPONENTS
// ============================================================

interface HeaderProps {
  config: { name: string; description?: string };
  objective?: string;
  sessionPhase: SessionPhase;
  turnNumber: number;
  sessionStartTime?: Date;
  responseProgress: number;
}

function Header({ 
  config, 
  objective, 
  sessionPhase, 
  turnNumber, 
  sessionStartTime,
  responseProgress,
}: HeaderProps) {
  return (
    <header className="relative">
      {/* Navigation bar */}
      <div className="px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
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

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-kingdom-arcane to-kingdom-gold flex items-center justify-center shadow-glow-arcane">
              <Crown className="w-5 h-5 text-white" />
            </div>
            <div className="hidden sm:block text-right">
              <h1 className="font-display font-bold text-lg text-kingdom-text">
                {config.name}
              </h1>
              <p className="text-xs text-kingdom-muted">Tactical Council Chamber</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tactical Objective Bar */}
      <div className="px-4 sm:px-6 pb-2">
        <div className="max-w-4xl mx-auto">
          <TacticalObjectiveBar
            objective={objective}
            phase={sessionPhase}
            progress={responseProgress}
            turnNumber={turnNumber}
            sessionStartTime={sessionStartTime}
            showElapsedTime={!!sessionStartTime}
          />
        </div>
      </div>
    </header>
  );
}

export default TacticalLittleCouncilScreen;
