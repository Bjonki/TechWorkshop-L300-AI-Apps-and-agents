'use client';

/**
 * CouncilInputBar
 * 
 * Persistent bottom input bar for council conversations.
 * Shows connection status and allows user to send messages.
 */

import React, { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { CouncilConnectionStatus } from '@/lib/council-decision-types';

interface CouncilInputBarProps {
  onSendMessage: (content: string) => void;
  connectionStatus?: CouncilConnectionStatus;
  isProcessing?: boolean;
  placeholder?: string;
  className?: string;
}

const CONNECTION_INDICATORS: Record<CouncilConnectionStatus, { color: string; label: string }> = {
  connected: { color: 'bg-green-500', label: 'Connected' },
  connecting: { color: 'bg-yellow-500', label: 'Connecting...' },
  disconnected: { color: 'bg-red-500', label: 'Disconnected' },
  error: { color: 'bg-red-600', label: 'Error' },
};

export function CouncilInputBar({
  onSendMessage,
  connectionStatus = 'connected',
  isProcessing = false,
  placeholder = 'Send a message to the Council...',
  className = '',
}: CouncilInputBarProps) {
  const [message, setMessage] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const connection = CONNECTION_INDICATORS[connectionStatus];
  const canSend = message.trim().length > 0 && !isProcessing && connectionStatus === 'connected';
  
  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
    }
  }, [message]);
  
  const handleSend = () => {
    if (canSend) {
      onSendMessage(message.trim());
      setMessage('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };
  
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };
  
  return (
    <div className={`bg-slate-900/95 border-t border-slate-700/50 ${className}`}>
      {/* Connection status */}
      <div className="flex items-center justify-between px-4 py-1.5 bg-slate-800/50">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${connection.color}`} />
          <span className="text-[10px] text-slate-400 uppercase tracking-wide">
            {connection.label}
          </span>
        </div>
        
        {isProcessing && (
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-[10px] text-slate-400">Processing...</span>
          </div>
        )}
      </div>
      
      {/* Input area */}
      <div className={`
        flex items-end gap-3 p-4
        transition-all duration-200
        ${isFocused ? 'bg-slate-800/30' : ''}
      `}>
        {/* User indicator */}
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
          <span className="text-sm">👤</span>
        </div>
        
        {/* Text input */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={placeholder}
            disabled={connectionStatus !== 'connected'}
            rows={1}
            className={`
              w-full px-4 py-2.5 rounded-xl
              bg-slate-700/50 text-white placeholder-slate-500
              border border-slate-600/50 
              focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50
              resize-none overflow-y-auto
              text-sm leading-relaxed
              disabled:opacity-50 disabled:cursor-not-allowed
            `}
          />
          
          {/* Character hint */}
          {message.length > 100 && (
            <span className="absolute right-3 bottom-2 text-[10px] text-slate-500">
              {message.length}/500
            </span>
          )}
        </div>
        
        {/* Send button */}
        <button
          onClick={handleSend}
          disabled={!canSend}
          className={`
            flex-shrink-0 p-2.5 rounded-xl
            transition-all duration-200
            ${canSend 
              ? 'bg-violet-600 hover:bg-violet-500 text-white cursor-pointer'
              : 'bg-slate-700 text-slate-500 cursor-not-allowed'
            }
          `}
          title={canSend ? 'Send message (Enter)' : 'Type a message to send'}
        >
          <SendIcon className="w-5 h-5" />
        </button>
      </div>
      
      {/* Quick actions (optional, can be expanded) */}
      <div className="flex items-center gap-2 px-4 pb-3">
        <QuickActionButton icon="🎯" label="Plan" />
        <QuickActionButton icon="⚒️" label="Build" />
        <QuickActionButton icon="📊" label="Review" />
        <QuickActionButton icon="❓" label="Ask" />
      </div>
    </div>
  );
}

function QuickActionButton({ icon, label }: { icon: string; label: string }) {
  return (
    <button className="
      flex items-center gap-1.5 px-2.5 py-1 rounded-lg
      bg-slate-800/50 hover:bg-slate-700/50
      text-slate-400 hover:text-slate-300
      text-xs transition-all duration-200
    ">
      <span>{icon}</span>
      <span>{label}</span>
    </button>
  );
}

function SendIcon({ className }: { className?: string }) {
  return (
    <svg 
      className={className} 
      fill="none" 
      viewBox="0 0 24 24" 
      stroke="currentColor"
    >
      <path 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        strokeWidth={2} 
        d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" 
      />
    </svg>
  );
}

export default CouncilInputBar;
