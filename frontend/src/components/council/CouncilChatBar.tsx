/**
 * CouncilChatBar Component
 * 
 * Fixed bottom chat input for The Little Council.
 * Premium styling integrated with council aesthetic.
 * Connects to existing backend orchestrator.
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { CouncilMessage, CouncilMember } from '@/types';
import { Send, Sparkles, Crown, Wifi, WifiOff, AlertCircle, ChevronUp, ChevronDown } from 'lucide-react';

interface CouncilChatBarProps {
  messages: CouncilMessage[];
  onSendMessage: (content: string) => void;
  isLoading?: boolean;
  connectionStatus?: 'connected' | 'disconnected' | 'error';
  members?: CouncilMember[];
  className?: string;
}

export function CouncilChatBar({
  messages,
  onSendMessage,
  isLoading = false,
  connectionStatus = 'disconnected',
  members = [],
  className,
}: CouncilChatBarProps) {
  const [input, setInput] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll messages when expanded
  useEffect(() => {
    if (isExpanded && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isExpanded]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput('');
      // Auto-expand to show response
      if (!isExpanded && messages.length === 0) {
        setIsExpanded(true);
      }
    }
  };

  // Get member details for response attribution
  const getMemberDetails = (memberId: string) => {
    return members.find(m => m.id === memberId);
  };

  // Connection status indicator
  const ConnectionIndicator = () => {
    switch (connectionStatus) {
      case 'connected':
        return (
          <div className="flex items-center gap-1.5 text-xs text-kingdom-active">
            <Wifi className="w-3 h-3" />
            <span className="hidden sm:inline">Council Active</span>
          </div>
        );
      case 'error':
        return (
          <div className="flex items-center gap-1.5 text-xs text-kingdom-error">
            <AlertCircle className="w-3 h-3" />
            <span className="hidden sm:inline">Connection Error</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-1.5 text-xs text-kingdom-dim">
            <WifiOff className="w-3 h-3" />
            <span className="hidden sm:inline">Awaiting Connection</span>
          </div>
        );
    }
  };

  return (
    <div 
      className={cn(
        'fixed bottom-0 left-0 right-0 z-50',
        className
      )}
    >
      {/* Expandable message history */}
      {isExpanded && messages.length > 0 && (
        <div className="bg-kingdom-surface/95 backdrop-blur-md border-t border-kingdom-gold/10">
          <div className="max-w-4xl mx-auto max-h-64 overflow-y-auto scrollbar-thin p-4 space-y-3">
            {messages.map((message) => {
              const primaryMember = message.primaryResponder ? getMemberDetails(message.primaryResponder) : null;
              
              return (
                <div 
                  key={message.id}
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
                      <span className="text-sm">
                        {primaryMember?.icon || '👑'}
                      </span>
                    </div>
                  )}
                  
                  <div className={cn(
                    'max-w-[80%] px-4 py-2.5 rounded-xl text-sm',
                    message.role === 'user' 
                      ? 'bg-kingdom-gold/20 text-kingdom-text border border-kingdom-gold/30' 
                      : message.role === 'system'
                      ? 'bg-kingdom-bg/50 text-kingdom-muted border border-kingdom-gold/10 italic'
                      : 'bg-kingdom-elevated text-kingdom-text border border-white/5',
                  )}>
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
                    <div className="w-8 h-8 rounded-full bg-kingdom-gold/20 flex items-center justify-center flex-shrink-0 border border-kingdom-gold/30">
                      <span className="text-sm">You</span>
                    </div>
                  )}
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        </div>
      )}

      {/* Main chat bar */}
      <div className="bg-kingdom-surface/95 backdrop-blur-md border-t border-kingdom-gold/20 shadow-lg">
        <div className="max-w-4xl mx-auto px-4 py-3">
          {/* Toggle and status row */}
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className={cn(
                'flex items-center gap-1.5 text-xs text-kingdom-muted hover:text-kingdom-text transition-colors',
                messages.length === 0 && 'opacity-50 cursor-not-allowed',
              )}
              disabled={messages.length === 0}
            >
              {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
              <span>{messages.length} messages</span>
            </button>
            
            <ConnectionIndicator />
          </div>
          
          {/* Input form */}
          <form onSubmit={handleSubmit} className="relative">
            <div className="flex items-center gap-3">
              {/* Council icon */}
              <div className="hidden sm:flex w-10 h-10 rounded-full bg-gradient-to-br from-kingdom-arcane/20 to-kingdom-gold/20 items-center justify-center border border-kingdom-gold/20">
                <Crown className="w-5 h-5 text-kingdom-gold" />
              </div>
              
              {/* Input field */}
              <div className="flex-1 relative">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Address the council..."
                  disabled={isLoading}
                  className={cn(
                    'w-full px-4 py-3 pr-12 rounded-xl text-sm',
                    'bg-kingdom-bg border border-kingdom-gold/20',
                    'text-kingdom-text placeholder-kingdom-dim',
                    'focus:outline-none focus:border-kingdom-gold/40 focus:ring-1 focus:ring-kingdom-gold/20',
                    'transition-all duration-200',
                    isLoading && 'opacity-50 cursor-not-allowed',
                  )}
                />
                
                {/* Loading indicator */}
                {isLoading && (
                  <div className="absolute right-12 top-1/2 -translate-y-1/2">
                    <div className="w-5 h-5 border-2 border-kingdom-gold/30 border-t-kingdom-gold rounded-full animate-spin" />
                  </div>
                )}
              </div>
              
              {/* Send button */}
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className={cn(
                  'w-10 h-10 rounded-xl flex items-center justify-center',
                  'bg-gradient-to-br from-kingdom-gold to-kingdom-gold-dark',
                  'text-kingdom-bg',
                  'transition-all duration-200',
                  'hover:shadow-glow-gold hover:scale-105',
                  'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none',
                )}
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            
            {/* Subtle helper text */}
            <p className="text-[10px] text-kingdom-dim mt-2 text-center">
              Your message will be received by the Workbench Orchestrator and routed to the appropriate council member.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CouncilChatBar;
