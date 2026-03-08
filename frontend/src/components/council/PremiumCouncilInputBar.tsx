/**
 * PremiumCouncilInputBar Component
 * 
 * A visually upgraded input bar for council communications.
 * Premium styling with glowing accents, smooth animations, and enhanced UX.
 * 
 * Features:
 * - Glowing focus state with gradient border
 * - Connection status indicator
 * - Processing state with animated feedback
 * - Quick action buttons
 * - Auto-resizing textarea
 * - Premium send button with hover/active states
 * - Keyboard shortcuts (Enter to send, Shift+Enter for newline)
 */

'use client';

import React, { useState, useRef, useEffect, KeyboardEvent, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { 
  Send, 
  Crown, 
  Sparkles, 
  Wifi, 
  WifiOff, 
  AlertCircle, 
  Loader2,
  Target,
  Hammer,
  Wand2,
} from 'lucide-react';

export type ConnectionStatus = 'connected' | 'connecting' | 'disconnected' | 'error';

export interface PremiumCouncilInputBarProps {
  /** Callback when user sends a message */
  onSendMessage: (content: string) => void;
  /** Current connection status */
  connectionStatus?: ConnectionStatus;
  /** Whether the council is processing */
  isProcessing?: boolean;
  /** Agent currently processing (for visual feedback) */
  processingAgentId?: string;
  /** Placeholder text */
  placeholder?: string;
  /** Whether input is disabled */
  disabled?: boolean;
  /** Quick action callbacks */
  onQuickAction?: (action: 'plan' | 'build' | 'review' | 'ask') => void;
  /** Additional CSS class */
  className?: string;
}

// Connection status configurations
const CONNECTION_CONFIG: Record<ConnectionStatus, { 
  color: string; 
  bgColor: string;
  label: string; 
  Icon: React.ElementType;
}> = {
  connected: { 
    color: 'text-kingdom-active', 
    bgColor: 'bg-kingdom-active',
    label: 'Council Active', 
    Icon: Wifi,
  },
  connecting: { 
    color: 'text-kingdom-gold', 
    bgColor: 'bg-kingdom-gold',
    label: 'Connecting...', 
    Icon: Wifi,
  },
  disconnected: { 
    color: 'text-kingdom-dim', 
    bgColor: 'bg-kingdom-dim',
    label: 'Disconnected', 
    Icon: WifiOff,
  },
  error: { 
    color: 'text-kingdom-error', 
    bgColor: 'bg-kingdom-error',
    label: 'Connection Error', 
    Icon: AlertCircle,
  },
};

// Quick action configurations
const QUICK_ACTIONS: Array<{
  id: 'plan' | 'build' | 'review' | 'ask';
  icon: string;
  label: string;
  color: string;
}> = [
  { id: 'plan', icon: '🎯', label: 'Plan', color: '#3b82f6' },
  { id: 'build', icon: '⚒️', label: 'Build', color: '#22c55e' },
  { id: 'review', icon: '📊', label: 'Review', color: '#f59e0b' },
  { id: 'ask', icon: '❓', label: 'Ask', color: '#8b5cf6' },
];

export function PremiumCouncilInputBar({
  onSendMessage,
  connectionStatus = 'connected',
  isProcessing = false,
  processingAgentId,
  placeholder = 'Address the council...',
  disabled = false,
  onQuickAction,
  className,
}: PremiumCouncilInputBarProps) {
  const [message, setMessage] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const connection = CONNECTION_CONFIG[connectionStatus];
  const canSend = message.trim().length > 0 && !isProcessing && !disabled && connectionStatus === 'connected';

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const newHeight = Math.min(textareaRef.current.scrollHeight, 120);
      textareaRef.current.style.height = `${newHeight}px`;
    }
  }, [message]);

  // Handle message sending
  const handleSend = useCallback(() => {
    if (canSend) {
      onSendMessage(message.trim());
      setMessage('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  }, [canSend, message, onSendMessage]);

  // Keyboard handling
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Quick action handler
  const handleQuickAction = (action: 'plan' | 'build' | 'review' | 'ask') => {
    if (onQuickAction) {
      onQuickAction(action);
    }
  };

  return (
    <div className={cn(
      'relative bg-kingdom-surface/95 backdrop-blur-md',
      'border-t border-kingdom-gold/20',
      className
    )}>
      {/* Ambient glow accent at top */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-px bg-gradient-to-r from-transparent via-kingdom-gold/30 to-transparent" />

      {/* Status bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-kingdom-gold/10">
        {/* Connection status */}
        <div className={cn('flex items-center gap-2', connection.color)}>
          <span className={cn('w-2 h-2 rounded-full', connection.bgColor, connectionStatus === 'connecting' && 'animate-pulse')} />
          <connection.Icon className="w-3.5 h-3.5" />
          <span className="text-xs font-medium">{connection.label}</span>
        </div>

        {/* Processing indicator */}
        {isProcessing && (
          <div className="flex items-center gap-2 text-kingdom-arcane-light">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span className="text-xs">
              {processingAgentId ? `Processing (${processingAgentId})...` : 'Council deliberating...'}
            </span>
          </div>
        )}

        {/* Character count (when typing long messages) */}
        {message.length > 100 && (
          <span className={cn(
            'text-[10px]',
            message.length > 450 ? 'text-kingdom-error' : 'text-kingdom-dim'
          )}>
            {message.length}/500
          </span>
        )}
      </div>

      {/* Main input area */}
      <div className="p-4">
        <div
          className={cn(
            'relative flex items-end gap-3',
            'council-input-glow',
          )}
        >
          {/* Council emblem */}
          <div className={cn(
            'hidden sm:flex flex-shrink-0',
            'w-11 h-11 rounded-xl',
            'bg-gradient-to-br from-kingdom-arcane/20 to-kingdom-gold/20',
            'border border-kingdom-gold/20',
            'items-center justify-center',
            'transition-all duration-300',
            isFocused && 'border-kingdom-gold/40 shadow-glow-gold',
          )}>
            <Crown className="w-5 h-5 text-kingdom-gold" />
          </div>

          {/* Input container */}
          <div className="flex-1 relative">
            {/* Textarea */}
            <textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder={placeholder}
              disabled={disabled || connectionStatus !== 'connected'}
              rows={1}
              className={cn(
                'w-full px-4 py-3 pr-14 rounded-xl',
                'bg-kingdom-bg/80 border border-kingdom-gold/20',
                'text-kingdom-text placeholder-kingdom-dim',
                'text-sm leading-relaxed',
                'resize-none overflow-hidden',
                'transition-all duration-300',
                'focus:outline-none focus:border-kingdom-gold/40',
                'focus:ring-2 focus:ring-kingdom-gold/20',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                isFocused && 'bg-kingdom-bg border-kingdom-gold/40',
              )}
              style={{
                boxShadow: isFocused
                  ? '0 0 20px rgba(212, 168, 83, 0.1), inset 0 0 20px rgba(212, 168, 83, 0.03)'
                  : undefined,
              }}
            />

            {/* Inline send button */}
            <button
              onClick={handleSend}
              disabled={!canSend}
              className={cn(
                'absolute right-2 bottom-2',
                'w-9 h-9 rounded-lg',
                'flex items-center justify-center',
                'transition-all duration-200',
                canSend
                  ? 'bg-gradient-to-br from-kingdom-arcane to-kingdom-gold text-white shadow-glow-gold hover:scale-105 active:scale-95'
                  : 'bg-kingdom-surface text-kingdom-dim cursor-not-allowed',
              )}
              title={canSend ? 'Send message (Enter)' : 'Type a message to send'}
            >
              {isProcessing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Quick actions */}
        {onQuickAction && (
          <div className="flex items-center gap-2 mt-3 pl-0 sm:pl-14">
            <span className="text-[10px] text-kingdom-dim uppercase tracking-wide mr-1">
              Quick:
            </span>
            {QUICK_ACTIONS.map((action) => (
              <button
                key={action.id}
                onClick={() => handleQuickAction(action.id)}
                disabled={disabled || connectionStatus !== 'connected'}
                className={cn(
                  'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg',
                  'text-xs font-medium',
                  'bg-kingdom-surface/50 border border-kingdom-gold/10',
                  'text-kingdom-muted hover:text-kingdom-text',
                  'hover:bg-kingdom-surface hover:border-kingdom-gold/20',
                  'transition-all duration-200',
                  'disabled:opacity-50 disabled:cursor-not-allowed',
                )}
                style={{
                  '--action-color': action.color,
                } as React.CSSProperties}
              >
                <span>{action.icon}</span>
                <span>{action.label}</span>
              </button>
            ))}

            {/* Magic/AI action */}
            <button
              onClick={() => handleQuickAction('ask')}
              disabled={disabled || connectionStatus !== 'connected'}
              className={cn(
                'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg',
                'text-xs font-medium',
                'bg-kingdom-arcane/10 border border-kingdom-arcane/20',
                'text-kingdom-arcane-light hover:text-kingdom-arcane-light',
                'hover:bg-kingdom-arcane/20 hover:border-kingdom-arcane/30',
                'transition-all duration-200',
                'disabled:opacity-50 disabled:cursor-not-allowed',
              )}
            >
              <Wand2 className="w-3 h-3" />
              <span>Suggest</span>
            </button>
          </div>
        )}

        {/* Hint text */}
        <div className="flex items-center justify-between mt-2 pl-0 sm:pl-14">
          <span className="text-[10px] text-kingdom-dim">
            Press <kbd className="px-1 py-0.5 rounded bg-kingdom-surface text-kingdom-muted">Enter</kbd> to send
            • <kbd className="px-1 py-0.5 rounded bg-kingdom-surface text-kingdom-muted">Shift+Enter</kbd> for newline
          </span>
        </div>
      </div>
    </div>
  );
}

export default PremiumCouncilInputBar;
