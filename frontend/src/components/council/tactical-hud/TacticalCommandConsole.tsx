/**
 * Tactical Command Console
 * 
 * A premium input bar styled like a tactical RPG command interface.
 * Combines usability with pixel-RPG aesthetic.
 * 
 * Features:
 * - RPG-style panel framing
 * - Quick command buttons
 * - Status indicators
 * - Processing animation
 * - Auto-resize textarea
 */

'use client';

import React, { useState, useRef, useEffect, KeyboardEvent, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { 
  Send, 
  Crown, 
  Wifi, 
  WifiOff, 
  AlertCircle, 
  Loader2,
  Target,
  Hammer,
  Wand2,
  Sparkles,
  Zap,
  ChevronUp,
  MessageSquare,
} from 'lucide-react';
import { TacticalPanel, PixelDivider, TacticalStatusIndicator, AgentStatus } from './TacticalHUDComponents';

// ============================================================
// TYPES
// ============================================================

export type ConnectionStatus = 'connected' | 'connecting' | 'disconnected' | 'error';

export interface TacticalCommandConsoleProps {
  /** Send message callback */
  onSendMessage: (content: string) => void;
  /** Connection status */
  connectionStatus?: ConnectionStatus;
  /** Processing state */
  isProcessing?: boolean;
  /** Processing agent status */
  processingStatus?: AgentStatus;
  /** Placeholder text */
  placeholder?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Quick action callback */
  onQuickAction?: (action: 'plan' | 'build' | 'review' | 'ask') => void;
  /** Additional CSS class */
  className?: string;
}

// ============================================================
// CONSTANTS
// ============================================================

const CONNECTION_CONFIG: Record<ConnectionStatus, { 
  color: string; 
  label: string; 
  Icon: React.ElementType;
  pulseClass?: string;
}> = {
  connected: { 
    color: 'text-kingdom-active', 
    label: 'Ready', 
    Icon: Wifi,
  },
  connecting: { 
    color: 'text-kingdom-gold', 
    label: 'Connecting', 
    Icon: Wifi,
    pulseClass: 'animate-pulse',
  },
  disconnected: { 
    color: 'text-kingdom-dim', 
    label: 'Offline', 
    Icon: WifiOff,
  },
  error: { 
    color: 'text-kingdom-error', 
    label: 'Error', 
    Icon: AlertCircle,
  },
};

const QUICK_ACTIONS: Array<{
  id: 'plan' | 'build' | 'review' | 'ask';
  icon: React.ElementType;
  label: string;
  shortcut: string;
  color: string;
}> = [
  { id: 'plan', icon: Target, label: 'Plan', shortcut: 'P', color: '#3b82f6' },
  { id: 'build', icon: Hammer, label: 'Build', shortcut: 'B', color: '#22c55e' },
  { id: 'review', icon: Wand2, label: 'Review', shortcut: 'R', color: '#f59e0b' },
  { id: 'ask', icon: MessageSquare, label: 'Ask', shortcut: 'A', color: '#8b5cf6' },
];

// ============================================================
// COMPONENT
// ============================================================

export function TacticalCommandConsole({
  onSendMessage,
  connectionStatus = 'connected',
  isProcessing = false,
  processingStatus = 'thinking',
  placeholder = 'Issue a directive to the council...',
  disabled = false,
  onQuickAction,
  className,
}: TacticalCommandConsoleProps) {
  const [message, setMessage] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const connection = CONNECTION_CONFIG[connectionStatus];
  const canSend = message.trim().length > 0 && !isProcessing && !disabled && connectionStatus === 'connected';

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const newHeight = Math.min(textareaRef.current.scrollHeight, 100);
      textareaRef.current.style.height = `${newHeight}px`;
    }
  }, [message]);

  // Send handler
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
    if (onQuickAction && !isProcessing) {
      onQuickAction(action);
    }
  };

  return (
    <div className={cn(
      'relative',
      className
    )}>
      {/* Main console panel */}
      <div className={cn(
        'relative rounded-t-2xl',
        'bg-kingdom-surface/95 backdrop-blur-md',
        'border-2 border-b-0',
        isFocused ? 'border-kingdom-gold/60' : 'border-kingdom-gold/30',
        isFocused && 'shadow-[0_-10px_40px_rgba(212,168,83,0.15)]',
        'transition-all duration-300',
      )}>
        {/* Corner decorations */}
        <div className="absolute -top-px -left-px w-4 h-4 border-t-2 border-l-2 border-kingdom-gold/60 rounded-tl-2xl" />
        <div className="absolute -top-px -right-px w-4 h-4 border-t-2 border-r-2 border-kingdom-gold/60 rounded-tr-2xl" />
        
        {/* Status bar */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-kingdom-gold/20">
          <div className="flex items-center gap-3">
            {/* Connection status */}
            <div className={cn('flex items-center gap-1.5', connection.color)}>
              <connection.Icon className={cn('w-3 h-3', connection.pulseClass)} />
              <span className="text-[10px] font-medium uppercase tracking-wider">
                {connection.label}
              </span>
            </div>
            
            <PixelDivider variant="vertical" className="h-4" />
            
            {/* Council title */}
            <div className="flex items-center gap-1.5 text-kingdom-gold">
              <Crown className="w-3 h-3" />
              <span className="text-[10px] font-semibold uppercase tracking-wider">
                Command Console
              </span>
            </div>
          </div>
          
          {/* Processing indicator */}
          {isProcessing && (
            <TacticalStatusIndicator 
              status={processingStatus} 
              size="sm"
            />
          )}
        </div>

        {/* Input area */}
        <div className="p-3">
          <div className={cn(
            'relative rounded-lg',
            'bg-kingdom-bg/80',
            'border',
            isFocused ? 'border-kingdom-gold/40' : 'border-kingdom-gold/20',
            'transition-all duration-200'
          )}>
            <textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder={isProcessing ? 'Council is deliberating...' : placeholder}
              disabled={disabled || isProcessing}
              rows={1}
              className={cn(
                'w-full px-4 py-3 pr-14',
                'bg-transparent text-sm text-kingdom-text',
                'placeholder:text-kingdom-dim',
                'resize-none outline-none',
                'font-mono',
                disabled && 'opacity-50 cursor-not-allowed',
              )}
            />
            
            {/* Send button */}
            <button
              onClick={handleSend}
              disabled={!canSend}
              className={cn(
                'absolute right-2 top-1/2 -translate-y-1/2',
                'w-10 h-10 rounded-lg',
                'flex items-center justify-center',
                'transition-all duration-200',
                canSend
                  ? [
                      'bg-kingdom-gold text-kingdom-bg',
                      'hover:bg-kingdom-gold/90 hover:shadow-glow-gold',
                      'active:scale-95',
                    ]
                  : [
                      'bg-kingdom-surface text-kingdom-dim',
                      'cursor-not-allowed',
                    ],
              )}
            >
              {isProcessing ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </button>
          </div>

          {/* Quick actions */}
          {onQuickAction && (
            <div className="flex items-center gap-2 mt-3">
              <span className="text-[10px] text-kingdom-dim uppercase tracking-wider mr-1">
                Quick:
              </span>
              {QUICK_ACTIONS.map((action) => {
                const ActionIcon = action.icon;
                return (
                  <button
                    key={action.id}
                    onClick={() => handleQuickAction(action.id)}
                    disabled={isProcessing}
                    className={cn(
                      'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg',
                      'border border-kingdom-gold/20',
                      'bg-kingdom-surface/50',
                      'text-xs font-medium',
                      'transition-all duration-200',
                      isProcessing
                        ? 'opacity-50 cursor-not-allowed'
                        : 'hover:bg-kingdom-surface hover:border-kingdom-gold/40',
                    )}
                    style={{ 
                      color: isProcessing ? undefined : action.color,
                    }}
                  >
                    <ActionIcon className="w-3.5 h-3.5" />
                    <span>{action.label}</span>
                    <kbd className="hidden sm:inline text-[9px] text-kingdom-dim px-1 rounded bg-kingdom-bg">
                      {action.shortcut}
                    </kbd>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
      
      {/* Bottom bar with gradient fade */}
      <div className={cn(
        'h-4',
        'bg-gradient-to-b from-kingdom-surface/95 to-kingdom-bg',
        'border-x-2 border-kingdom-gold/30',
      )} />
    </div>
  );
}

export default TacticalCommandConsole;
