/**
 * The Little Council - Page Route
 * 
 * A premium, intimate, narrative-driven sub-experience inside the Agent Kingdom UI.
 * A council chamber where the user engages with three core engineering agents:
 * - Workbench Orchestrator (Coordinator)
 * - Planner Agent (Strategist)
 * - Builder Agent (Executor)
 */

'use client';

import React, { useCallback, useMemo } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useCouncil, useCouncilChat } from '@/hooks';
import { CouncilChamber, CouncilChatBar } from '@/components/council';
import { Crown, ArrowLeft, Sparkles } from 'lucide-react';

export default function LittleCouncilPage() {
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

  // Get responding member IDs from the latest council message
  const respondingMemberIds = useMemo(() => {
    const lastCouncilMessage = [...messages].reverse().find(m => m.role === 'council');
    return lastCouncilMessage?.respondingMembers || [];
  }, [messages]);

  // Handle insight refresh
  const handleRefreshInsights = useCallback((memberId: string) => {
    refreshMemberInsights(memberId);
  }, [refreshMemberInsights]);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-kingdom-bg flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-kingdom-arcane/20 flex items-center justify-center animate-pulse">
            <Crown className="w-8 h-8 text-kingdom-arcane" />
          </div>
          <p className="text-kingdom-muted">Convening the council...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !config) {
    return (
      <div className="min-h-screen bg-kingdom-bg flex items-center justify-center">
        <div className="text-center">
          <p className="text-kingdom-error mb-4">Failed to convene the council.</p>
          <Link 
            href="/"
            className="text-kingdom-gold hover:text-kingdom-gold-light transition-colors"
          >
            Return to the Kingdom
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-kingdom-bg text-kingdom-text overflow-hidden">
      {/* Background gradient */}
      <div className="fixed inset-0 bg-gradient-to-b from-kingdom-bg via-kingdom-bg to-kingdom-arcane/5 pointer-events-none" />
      
      {/* Navigation header */}
      <header className="relative z-50 px-6 py-4">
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
            <span className="text-sm">Return to Kingdom</span>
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

      {/* Main council chamber */}
      <main className="relative z-10 pb-40">
        <CouncilChamber
          config={config}
          members={members}
          respondingMemberIds={respondingMemberIds}
          onRefreshInsights={handleRefreshInsights}
        />
      </main>

      {/* Fixed bottom chat bar */}
      <CouncilChatBar
        messages={messages}
        onSendMessage={sendMessage}
        isLoading={chatLoading}
        connectionStatus={connectionStatus}
        members={members}
      />
    </div>
  );
}
