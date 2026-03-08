'use client';

/**
 * CouncilFeed
 * 
 * Scrollable feed of council activities including messages,
 * recommendations, task updates, and decisions.
 */

import React, { useRef, useEffect } from 'react';
import { CouncilFeedItem, CouncilRecommendation } from '@/lib/council-decision-types';
import { MOCK_COUNCIL_SEATS } from '@/lib/council-decision-data';
import { RecommendationCard } from './RecommendationCard';

interface CouncilFeedProps {
  items: CouncilFeedItem[];
  onRecommendationAction?: (actionId: string, recommendationId: string) => void;
  className?: string;
  autoScroll?: boolean;
}

interface FeedItemProps {
  item: CouncilFeedItem;
  onRecommendationAction?: (actionId: string, recommendationId: string) => void;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function MessageItem({ item }: { item: CouncilFeedItem }) {
  const agent = MOCK_COUNCIL_SEATS.find(s => s.agentId === item.agentId);
  const isUser = item.agentId === 'user';
  
  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div 
        className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm"
        style={{ 
          backgroundColor: isUser ? '#3b82f6' : agent ? `${agent.agentColor}30` : '#475569',
        }}
      >
        {isUser ? '👤' : agent?.agentIcon || '🤖'}
      </div>
      
      {/* Message bubble */}
      <div className={`flex-1 max-w-[80%] ${isUser ? 'text-right' : ''}`}>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-medium text-slate-300">
            {isUser ? 'You' : agent?.agentName || 'Agent'}
          </span>
          <span className="text-[10px] text-slate-500">
            {formatTime(item.timestamp)}
          </span>
        </div>
        <div 
          className={`
            inline-block px-3 py-2 rounded-xl text-sm
            ${isUser 
              ? 'bg-blue-600/80 text-white rounded-br-sm'
              : 'bg-slate-700/80 text-slate-200 rounded-bl-sm'
            }
          `}
        >
          {item.content}
        </div>
      </div>
    </div>
  );
}

function StatusItem({ item }: { item: CouncilFeedItem }) {
  return (
    <div className="flex justify-center py-2">
      <div className="px-3 py-1 bg-slate-800/50 rounded-full">
        <span className="text-xs text-slate-400">
          📋 {item.content}
        </span>
      </div>
    </div>
  );
}

function TaskUpdateItem({ item }: { item: CouncilFeedItem }) {
  const agent = MOCK_COUNCIL_SEATS.find(s => s.agentId === item.agentId);
  const status = item.metadata?.status as string | undefined;
  
  return (
    <div className="flex gap-3">
      <div 
        className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm"
        style={{ backgroundColor: agent ? `${agent.agentColor}30` : '#475569' }}
      >
        {agent?.agentIcon || '📋'}
      </div>
      
      <div className="flex-1">
        <div className="bg-slate-700/50 rounded-lg p-3 border-l-2 border-green-500">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-medium text-slate-300">
              {agent?.agentName || 'System'}
            </span>
            {status && (
              <span className={`
                px-1.5 py-0.5 rounded text-[10px] font-medium
                ${status === 'completed' ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'}
              `}>
                {status}
              </span>
            )}
          </div>
          <p className="text-sm text-slate-300">{item.content}</p>
        </div>
      </div>
    </div>
  );
}

function DecisionItem({ item }: { item: CouncilFeedItem }) {
  const action = item.metadata?.action as string | undefined;
  
  return (
    <div className="flex justify-center py-2">
      <div className={`
        px-4 py-2 rounded-lg border
        ${action === 'accepted' 
          ? 'bg-green-500/10 border-green-500/30 text-green-400'
          : 'bg-orange-500/10 border-orange-500/30 text-orange-400'
        }
      `}>
        <span className="text-sm font-medium">
          {action === 'accepted' ? '✓' : '⏸'} {item.content}
        </span>
      </div>
    </div>
  );
}

function FeedItemComponent({ item, onRecommendationAction }: FeedItemProps) {
  switch (item.type) {
    case 'recommendation':
      return (
        <RecommendationCard
          recommendation={item as CouncilRecommendation}
          onAction={onRecommendationAction}
        />
      );
    case 'message':
      return <MessageItem item={item} />;
    case 'status':
      return <StatusItem item={item} />;
    case 'task-update':
      return <TaskUpdateItem item={item} />;
    case 'decision':
      return <DecisionItem item={item} />;
    default:
      return <MessageItem item={item} />;
  }
}

export function CouncilFeed({
  items,
  onRecommendationAction,
  className = '',
  autoScroll = true,
}: CouncilFeedProps) {
  const feedRef = useRef<HTMLDivElement>(null);
  
  // Auto-scroll to bottom on new items
  useEffect(() => {
    if (autoScroll && feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [items.length, autoScroll]);

  // Group items by date
  const sortedItems = [...items].sort(
    (a, b) => a.timestamp.getTime() - b.timestamp.getTime()
  );

  return (
    <div 
      ref={feedRef}
      className={`
        flex flex-col gap-4 overflow-y-auto
        scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent
        ${className}
      `}
    >
      {sortedItems.length === 0 ? (
        <div className="flex items-center justify-center h-full text-slate-500">
          <p className="text-sm">No activity yet. Start a conversation below.</p>
        </div>
      ) : (
        sortedItems.map((item) => (
          <FeedItemComponent
            key={item.id}
            item={item}
            onRecommendationAction={onRecommendationAction}
          />
        ))
      )}
    </div>
  );
}

export default CouncilFeed;
