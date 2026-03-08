'use client';

import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { formatRelativeTime, generateId } from '@/lib/utils';
import { ChatMessage } from '@/types';
import { Send, Bot, User, Sparkles, ChevronDown, X, Wifi, WifiOff, AlertCircle, Crown, Hammer, Compass, Eye } from 'lucide-react';

interface EngagedAgent {
  id: string;
  name: string;
  role: string;
}

interface ChatPanelProps {
  messages: ChatMessage[];
  onSendMessage: (content: string) => void;
  isLoading?: boolean;
  className?: string;
  engagedAgent?: EngagedAgent | null;
  onDisengageAgent?: () => void;
  connectionStatus?: 'connected' | 'disconnected' | 'error';
}

// Agent role to icon mapping
const agentIcons: Record<string, React.ElementType> = {
  orchestrator: Crown,
  builder: Hammer,
  planner: Compass,
  reviewer: Eye,
};

// Agent role to color class mapping
const agentColors: Record<string, string> = {
  orchestrator: 'text-kingdom-gold',
  builder: 'text-green-400',
  planner: 'text-blue-400',
  reviewer: 'text-purple-400',
};

export function ChatPanel({ 
  messages, 
  onSendMessage, 
  isLoading = false,
  className,
  engagedAgent,
  onDisengageAgent,
  connectionStatus = 'disconnected',
}: ChatPanelProps) {
  const [input, setInput] = useState('');
  const [showScrollButton, setShowScrollButton] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (!showScrollButton) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, showScrollButton]);

  // Handle scroll to detect if user scrolled up
  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (container) {
      const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 100;
      setShowScrollButton(!isNearBottom);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  return (
    <div className={cn(
      'flex flex-col h-full bg-kingdom-surface rounded-xl border border-kingdom-gold/20',
      'shadow-kingdom-card',
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-kingdom-gold/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-kingdom-arcane/20 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-kingdom-arcane-light" />
          </div>
          <div>
            <h3 className="font-display font-bold text-kingdom-text">
              {engagedAgent ? engagedAgent.name : 'Kingdom Council'}
            </h3>
            <p className="text-xs text-kingdom-muted">
              {engagedAgent 
                ? `Direct conversation with ${engagedAgent.role}` 
                : 'Communicate with the orchestrator'
              }
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Connection Status */}
          <div className={cn(
            'flex items-center gap-1.5 px-2 py-1 rounded-full text-xs',
            connectionStatus === 'connected' && 'bg-green-500/10 text-green-400',
            connectionStatus === 'disconnected' && 'bg-gray-500/10 text-gray-400',
            connectionStatus === 'error' && 'bg-red-500/10 text-red-400',
          )}>
            {connectionStatus === 'connected' && <Wifi className="w-3 h-3" />}
            {connectionStatus === 'disconnected' && <WifiOff className="w-3 h-3" />}
            {connectionStatus === 'error' && <AlertCircle className="w-3 h-3" />}
            <span className="capitalize">{connectionStatus}</span>
          </div>
          {/* Disengage button */}
          {engagedAgent && onDisengageAgent && (
            <button
              onClick={onDisengageAgent}
              className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs
                         bg-kingdom-bg hover:bg-kingdom-elevated text-kingdom-muted hover:text-kingdom-text
                         transition-colors"
            >
              <X className="w-3 h-3" />
              Return to Council
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div 
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-kingdom-gold/20"
      >
        {messages.length === 0 ? (
          <EmptyState />
        ) : (
          messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))
        )}
        
        {isLoading && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Scroll to bottom button */}
      {showScrollButton && (
        <button
          onClick={scrollToBottom}
          className="absolute bottom-20 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full
                     bg-kingdom-elevated border border-kingdom-gold/30 shadow-lg
                     text-xs text-kingdom-muted hover:text-kingdom-text transition-colors"
        >
          <ChevronDown className="w-4 h-4" />
        </button>
      )}

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-kingdom-gold/10">
        {/* Engaged agent context */}
        {engagedAgent && (
          <div className="flex items-center gap-2 mb-2 px-2 py-1.5 rounded-lg bg-kingdom-bg/50 text-xs">
            <span className="text-kingdom-dim">Addressing:</span>
            <span className={cn('font-medium', agentColors[engagedAgent.role] || 'text-kingdom-text')}>
              {engagedAgent.name}
            </span>
          </div>
        )}
        <div className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={engagedAgent 
              ? `Message ${engagedAgent.name}...` 
              : 'Send a message to the council...'
            }
            disabled={isLoading}
            className={cn(
              'flex-1 px-4 py-2.5 rounded-lg text-sm',
              'bg-kingdom-bg border border-kingdom-gold/20',
              'text-kingdom-text placeholder-kingdom-dim',
              'focus:outline-none focus:border-kingdom-gold/50 focus:ring-1 focus:ring-kingdom-gold/30',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'transition-colors'
            )}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className={cn(
              'px-4 py-2.5 rounded-lg font-medium text-sm',
              'bg-kingdom-gold text-kingdom-bg',
              'hover:bg-kingdom-gold-light active:bg-kingdom-gold-dark',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'transition-colors'
            )}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}

// Message bubble component
function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';
  
  // Determine agent role for styling
  const role = message.agentRole || 'orchestrator';
  const AgentIcon = agentIcons[role] || Bot;
  const agentColor = agentColors[role] || 'text-kingdom-arcane-light';

  if (isSystem) {
    return (
      <div className="flex justify-center my-2">
        <p className="text-xs text-kingdom-dim px-3 py-1.5 bg-kingdom-bg/50 rounded-full border border-kingdom-gold/10">
          {message.content}
        </p>
      </div>
    );
  }

  return (
    <div className={cn(
      'flex gap-3',
      isUser ? 'flex-row-reverse' : 'flex-row'
    )}>
      {/* Avatar */}
      <div className={cn(
        'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
        isUser 
          ? 'bg-kingdom-gold/20 text-kingdom-gold' 
          : 'bg-kingdom-arcane/20'
      )}>
        {isUser ? (
          <User className="w-4 h-4" />
        ) : (
          <AgentIcon className={cn('w-4 h-4', agentColor)} />
        )}
      </div>

      {/* Bubble */}
      <div className={cn(
        'max-w-[75%] rounded-xl px-4 py-2.5',
        isUser 
          ? 'bg-kingdom-gold/10 border border-kingdom-gold/20' 
          : 'bg-kingdom-elevated border border-kingdom-arcane/20'
      )}>
        {/* Agent attribution header */}
        {!isUser && (message.agentName || message.agentRole) && (
          <div className="flex items-center gap-1.5 mb-1.5">
            <AgentIcon className={cn('w-3 h-3', agentColor)} />
            <p className={cn('text-xs font-medium', agentColor)}>
              {message.agentName || message.agentRole}
            </p>
            {message.orchestrationSource && message.orchestrationSource !== 'unknown' && (
              <span className="text-[10px] text-kingdom-dim px-1.5 py-0.5 bg-kingdom-bg/50 rounded">
                via {message.orchestrationSource}
              </span>
            )}
          </div>
        )}
        <p className="text-sm text-kingdom-text whitespace-pre-wrap">
          {message.content}
        </p>
        <p className="text-[10px] text-kingdom-dim mt-1.5">
          {formatRelativeTime(new Date(message.timestamp))}
        </p>
      </div>
    </div>
  );
}

// Empty state
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full py-12 text-center">
      <div className="w-16 h-16 rounded-full bg-kingdom-arcane/10 flex items-center justify-center mb-4">
        <Sparkles className="w-8 h-8 text-kingdom-arcane animate-pulse-glow" />
      </div>
      <h4 className="font-display text-lg text-kingdom-text mb-2">
        Welcome to the Council Chamber
      </h4>
      <p className="text-sm text-kingdom-muted max-w-xs">
        Send a message to communicate with the agent kingdom. They will respond with insights and updates.
      </p>
    </div>
  );
}

// Typing indicator
function TypingIndicator() {
  return (
    <div className="flex gap-3">
      <div className="w-8 h-8 rounded-full bg-kingdom-arcane/20 flex items-center justify-center">
        <Bot className="w-4 h-4 text-kingdom-arcane-light" />
      </div>
      <div className="bg-kingdom-elevated rounded-xl px-4 py-3 border border-kingdom-arcane/20">
        <div className="flex gap-1">
          <span className="w-2 h-2 rounded-full bg-kingdom-arcane animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-2 h-2 rounded-full bg-kingdom-arcane animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-2 h-2 rounded-full bg-kingdom-arcane animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  );
}

export default ChatPanel;
