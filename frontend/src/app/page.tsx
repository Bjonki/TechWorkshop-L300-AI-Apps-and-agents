'use client';

import React, { useState, useCallback } from 'react';
import { 
  DashboardLayout, 
  ChatPanel, 
  ActivityStream, 
  QuestLog,
  Panel,
  KingdomMap
} from '@/components';
import { useAgents, useQuests, useActivityStream, useChat } from '@/hooks';
import { Agent } from '@/types';
import { cn } from '@/lib/utils';
import { Map, Sparkles, MessageSquare } from 'lucide-react';

export default function HomePage() {
  const { agents, zones, loading: agentsLoading } = useAgents();
  const { quests, selectedQuest, setSelectedQuest } = useQuests();
  const { events } = useActivityStream();
  const { 
    messages, 
    isLoading: chatLoading, 
    sendMessage, 
    engagedAgent, 
    engageAgent, 
    disengageAgent,
    connectionStatus,
  } = useChat();
  
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);

  /**
   * Handle agent engagement from agent cards or the detail overlay.
   * This bridges the agent selection to the chat system.
   */
  const handleEngageAgent = useCallback((agent: Agent) => {
    // Map frontend agent to engagement context
    const engagementContext = {
      id: agent.id,
      name: agent.name,
      role: agent.role || agent.id,
    };
    
    // Engage the agent in chat
    engageAgent(engagementContext);
    
    // Close the detail overlay if open
    setSelectedAgent(null);
    
    // Scroll to chat (on mobile this would need attention)
    const chatElement = document.querySelector('[data-chat-panel]');
    chatElement?.scrollIntoView({ behavior: 'smooth' });
  }, [engageAgent]);

  return (
    <DashboardLayout>
      {/* Kingdom Dashboard Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-kingdom-arcane to-kingdom-gold flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-display font-bold text-kingdom-text">
              Agentic Engineering Workbench
            </h2>
            <p className="text-sm text-kingdom-muted">
              Monitor your AI agents across kingdom zones
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column - Kingdom Map (Zone-based agents) + Chat */}
        <div className="lg:col-span-8 space-y-6">
          {/* Kingdom Map - Zone-based Agent View */}
          <Panel
            title="The Kingdom"
            subtitle="Agents organized by zone"
            icon={<Map className="w-4 h-4 text-kingdom-gold" />}
            className="p-4"
            headerActions={
              <span className="text-xs text-kingdom-muted">
                {agents.length} agents across {zones.length} zones
              </span>
            }
          >
            {agentsLoading ? (
              <KingdomMapSkeleton />
            ) : (
              <KingdomMap
                agents={agents}
                zones={zones}
                selectedAgentId={selectedAgent?.id}
                onSelectAgent={setSelectedAgent}
                onEngageAgent={handleEngageAgent}
              />
            )}
          </Panel>

          {/* Chat Panel */}
          <div className="h-[400px]" data-chat-panel>
            <ChatPanel
              messages={messages}
              onSendMessage={sendMessage}
              isLoading={chatLoading}
              engagedAgent={engagedAgent}
              onDisengageAgent={disengageAgent}
              connectionStatus={connectionStatus}
              className="h-full"
            />
          </div>
        </div>

        {/* Right Column - Activity + Quests */}
        <div className="lg:col-span-4 space-y-6">
          {/* Activity Stream */}
          <div className="h-[350px]">
            <ActivityStream 
              events={events}
              className="h-full"
            />
          </div>

          {/* Quest Log */}
          <div className="h-[450px]">
            <QuestLog
              quests={quests}
              selectedQuestId={selectedQuest?.id}
              onSelectQuest={setSelectedQuest}
              className="h-full"
            />
          </div>
        </div>
      </div>

      {/* Selected Agent Detail Modal/Panel (expandable feature) */}
      {selectedAgent && (
        <SelectedAgentOverlay 
          agent={selectedAgent} 
          onClose={() => setSelectedAgent(null)}
          onEngage={handleEngageAgent}
        />
      )}
    </DashboardLayout>
  );
}

// Loading skeleton for kingdom map
function KingdomMapSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="space-y-3">
          <div className="h-12 rounded-lg bg-kingdom-bg animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 px-2">
            {[1, 2, 3].map((j) => (
              <div 
                key={j} 
                className="h-40 rounded-xl bg-kingdom-bg/50 animate-pulse"
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// Selected agent overlay
function SelectedAgentOverlay({ 
  agent, 
  onClose,
  onEngage,
}: { 
  agent: Agent; 
  onClose: () => void;
  onEngage?: (agent: Agent) => void;
}) {
  return (
    <div 
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="bg-kingdom-surface rounded-2xl border border-kingdom-gold/30 shadow-2xl max-w-lg w-full p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-xl font-bold text-kingdom-text">
            {agent.name}
          </h3>
          <button 
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-kingdom-bg text-kingdom-muted hover:text-kingdom-text transition-colors"
          >
            ✕
          </button>
        </div>
        <p className="text-kingdom-muted mb-4">{agent.title}</p>
        <p className="text-sm text-kingdom-text mb-4">{agent.description}</p>
        {agent.currentTask && (
          <div className="p-3 rounded-lg bg-kingdom-bg border border-kingdom-gold/10">
            <p className="text-xs text-kingdom-dim uppercase mb-1">Current Quest</p>
            <p className="text-sm text-kingdom-text">{agent.currentTask}</p>
          </div>
        )}
        {agent.stats && (
          <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-kingdom-gold/10">
            <div className="text-center">
              <p className="text-2xl font-bold text-kingdom-gold">{agent.stats.tasksCompleted}</p>
              <p className="text-xs text-kingdom-muted">Completed</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-kingdom-active">{agent.stats.successRate}%</p>
              <p className="text-xs text-kingdom-muted">Success</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-kingdom-arcane-light">{agent.stats.avgResponseTime}s</p>
              <p className="text-xs text-kingdom-muted">Avg Time</p>
            </div>
          </div>
        )}
        {/* Engage Action */}
        {onEngage && agent.status !== 'offline' && (
          <div className="mt-6 pt-4 border-t border-kingdom-gold/10">
            <button
              onClick={() => onEngage(agent)}
              className={cn(
                'w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg',
                'bg-kingdom-gold hover:bg-kingdom-gold-light',
                'text-kingdom-bg font-semibold transition-all duration-200',
                'shadow-lg hover:shadow-glow-gold'
              )}
            >
              <MessageSquare className="w-5 h-5" />
              Start Conversation with {agent.name}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
