'use client';

/**
 * Council View Content
 * 
 * Client component that renders the Council decision layer.
 * The focused decision-making surface for human-agent coordination.
 * 
 * Part of Living AI City implementation.
 */

import React, { useState, useCallback, useMemo } from 'react';
import { ShellLayout } from '@/components/shell';
import { CouncilSeatBar, CouncilFeed, CouncilInputBar } from '@/components/council';
import { 
  councilDecisionAdapter, 
  createInitialCouncilState,
} from '@/lib/council-decision-data';
import { CouncilSeat, CouncilViewState } from '@/lib/council-decision-types';

export function CouncilViewContent() {
  // State management
  const [state, setState] = useState<CouncilViewState>(() => 
    createInitialCouncilState()
  );
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  
  // Derived state
  const { seats, feed, connectionStatus, isProcessing } = state;
  
  // Get fresh data from adapter
  const recommendations = useMemo(() => 
    councilDecisionAdapter.getRecommendations(),
    [feed] // Re-fetch when feed changes
  );
  
  // Handlers
  const handleSeatClick = useCallback((seat: CouncilSeat) => {
    setSelectedAgentId(prev => prev === seat.agentId ? null : seat.agentId);
  }, []);
  
  const handleRecommendationAction = useCallback(async (actionId: string, recommendationId: string) => {
    if (actionId.includes('accept') || actionId.includes('enable')) {
      await councilDecisionAdapter.acceptRecommendation(recommendationId);
    } else if (actionId.includes('defer') || actionId.includes('reject')) {
      await councilDecisionAdapter.rejectRecommendation(recommendationId);
    }
    
    // Refresh state
    setState(prev => ({
      ...prev,
      feed: councilDecisionAdapter.getFeed(),
    }));
  }, []);
  
  const handleSendMessage = useCallback(async (content: string) => {
    setState(prev => ({ ...prev, isProcessing: true }));
    
    try {
      await councilDecisionAdapter.sendMessage(content);
      
      // Refresh state after a delay to include agent response
      setTimeout(() => {
        setState(prev => ({
          ...prev,
          feed: councilDecisionAdapter.getFeed(),
          seats: councilDecisionAdapter.getSeats(),
          activeConversation: councilDecisionAdapter.getActiveConversation(),
          isProcessing: false,
        }));
      }, 1500);
    } catch (error) {
      setState(prev => ({ ...prev, isProcessing: false }));
    }
  }, []);

  return (
    <ShellLayout>
      <div className="h-full flex flex-col bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950">
        {/* Header */}
        <header className="flex-shrink-0 px-6 py-4 border-b border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-white flex items-center gap-3">
                <span className="text-2xl">⚔️</span>
                The Council
              </h1>
              <p className="text-sm text-slate-400 mt-0.5">
                Decision layer for human-agent coordination
              </p>
            </div>
            
            {/* Entry context indicator (if coming from Kingdom) */}
            {state.entryContext?.sourceLandmark && (
              <div className="px-3 py-1.5 bg-slate-800/50 rounded-lg border border-slate-700/50">
                <span className="text-xs text-slate-400">
                  📍 From: {state.entryContext.sourceLandmark}
                </span>
              </div>
            )}
          </div>
        </header>
        
        {/* Agent Seats */}
        <div className="flex-shrink-0 border-b border-slate-700/30 bg-slate-900/50">
          <CouncilSeatBar
            seats={seats}
            selectedAgentId={selectedAgentId}
            onSeatClick={handleSeatClick}
          />
        </div>
        
        {/* Feed Area */}
        <div className="flex-1 overflow-hidden">
          <CouncilFeed
            items={feed}
            onRecommendationAction={handleRecommendationAction}
            className="h-full px-6 py-4"
            autoScroll
          />
        </div>
        
        {/* Input Bar */}
        <CouncilInputBar
          onSendMessage={handleSendMessage}
          connectionStatus={connectionStatus}
          isProcessing={isProcessing}
        />
      </div>
    </ShellLayout>
  );
}
