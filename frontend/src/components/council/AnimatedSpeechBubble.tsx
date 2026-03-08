/**
 * AnimatedSpeechBubble Component
 * 
 * Premium speech bubble with animated entrance, typewriter text reveal,
 * and responsive visual feedback for council member communication.
 * 
 * Features:
 * - Staged entrance animation (slide + fade)
 * - Optional typewriter text reveal effect
 * - Agent-themed glow and accents
 * - Speaking emphasis indicator
 * - Category-based visual hints
 */

'use client';

import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { CouncilInsight } from '@/types';

export interface AnimatedSpeechBubbleProps {
  /** The insight to display */
  insight: CouncilInsight;
  /** Agent theme color */
  themeColor: string;
  /** Position in chamber layout */
  position: 'left' | 'center' | 'right';
  /** Index for staggered animation */
  index: number;
  /** Whether to animate text reveal */
  animateText?: boolean;
  /** Text reveal speed (chars per second) */
  revealSpeed?: number;
  /** Whether this bubble is from the currently speaking agent */
  isFromSpeaker?: boolean;
  /** Whether to show entrance animation */
  animate?: boolean;
  /** Callback when text reveal completes */
  onRevealComplete?: () => void;
  /** Additional CSS class */
  className?: string;
}

// Category indicators with symbols and labels
const CATEGORY_INDICATORS: Record<string, { symbol: string; label: string }> = {
  capability: { symbol: '◆', label: 'Capability' },
  status: { symbol: '●', label: 'Status' },
  coordination: { symbol: '◇', label: 'Coordination' },
  priority: { symbol: '▲', label: 'Priority' },
  execution: { symbol: '►', label: 'Execution' },
  awareness: { symbol: '○', label: 'Awareness' },
};

export function AnimatedSpeechBubble({
  insight,
  themeColor,
  position,
  index,
  animateText = false,
  revealSpeed = 50,
  isFromSpeaker = false,
  animate = true,
  onRevealComplete,
  className,
}: AnimatedSpeechBubbleProps) {
  const [displayedText, setDisplayedText] = useState(animateText ? '' : insight.text);
  const [isRevealing, setIsRevealing] = useState(animateText);
  const [hasEntered, setHasEntered] = useState(!animate);
  const revealRef = useRef<NodeJS.Timeout | null>(null);

  const indicator = CATEGORY_INDICATORS[insight.category] || CATEGORY_INDICATORS.status;
  const animationDelay = animate ? index * 120 : 0;

  // Entrance animation trigger
  useEffect(() => {
    if (animate) {
      const timer = setTimeout(() => setHasEntered(true), animationDelay);
      return () => clearTimeout(timer);
    }
  }, [animate, animationDelay]);

  // Typewriter text reveal effect
  useEffect(() => {
    if (!animateText || !hasEntered) return;

    let charIndex = 0;
    const text = insight.text;
    
    const revealNextChar = () => {
      if (charIndex <= text.length) {
        setDisplayedText(text.slice(0, charIndex));
        charIndex++;
        revealRef.current = setTimeout(revealNextChar, 1000 / revealSpeed);
      } else {
        setIsRevealing(false);
        onRevealComplete?.();
      }
    };

    // Start revealing after entrance
    const startDelay = setTimeout(revealNextChar, 200);

    return () => {
      clearTimeout(startDelay);
      if (revealRef.current) clearTimeout(revealRef.current);
    };
  }, [animateText, hasEntered, insight.text, revealSpeed, onRevealComplete]);

  // Cleanup when text stops revealing
  useEffect(() => {
    if (!animateText) {
      setDisplayedText(insight.text);
      setIsRevealing(false);
    }
  }, [animateText, insight.text]);

  // Position-based alignment
  const alignmentStyles = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  }[position];

  // Tail position (decorative line pointing to speaker)
  const tailPosition = {
    left: 'right-6',
    center: 'left-1/2 -translate-x-1/2',
    right: 'left-6',
  }[position];

  if (!hasEntered) {
    return (
      <div 
        className="opacity-0 h-0 overflow-hidden"
        style={{ minHeight: 0 }}
      />
    );
  }

  return (
    <div
      className={cn(
        'group relative px-4 py-3 rounded-xl',
        'bg-kingdom-elevated/90 backdrop-blur-sm',
        'border border-white/5',
        'transition-all duration-300 ease-out',
        'speech-bubble-enter',
        isFromSpeaker && 'border-white/15 shadow-lg',
        alignmentStyles,
        className
      )}
      style={{
        animationDelay: `${animationDelay}ms`,
        '--agent-color': themeColor,
        boxShadow: isFromSpeaker
          ? `0 8px 32px -8px ${themeColor}40, 0 0 0 1px ${themeColor}20`
          : `0 4px 20px -5px ${themeColor}15`,
      } as React.CSSProperties}
    >
      {/* Subtle inner glow */}
      <div
        className={cn(
          'absolute inset-0 rounded-xl opacity-0 transition-opacity duration-500 pointer-events-none',
          isFromSpeaker && 'opacity-100',
        )}
        style={{
          background: `radial-gradient(
            ellipse 80% 60% at center,
            ${themeColor}08 0%,
            transparent 70%
          )`,
        }}
      />

      {/* Hover glow effect */}
      <div
        className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          background: `radial-gradient(
            ellipse at center,
            ${themeColor}10 0%,
            transparent 70%
          )`,
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex items-start gap-2.5">
        {/* Category indicator */}
        <span
          className={cn(
            'flex-shrink-0 mt-0.5 text-xs transition-all duration-300',
            isFromSpeaker ? 'opacity-100' : 'opacity-50 group-hover:opacity-80',
          )}
          style={{ color: themeColor }}
          title={indicator.label}
        >
          {indicator.symbol}
        </span>

        {/* Text content with optional typewriter effect */}
        <div className="flex-1 min-w-0">
          <p className="text-sm text-kingdom-text/90 leading-relaxed">
            {displayedText}
            {isRevealing && (
              <span
                className="inline-block w-0.5 h-4 ml-0.5 align-text-bottom"
                style={{ backgroundColor: themeColor }}
              />
            )}
          </p>
        </div>
      </div>

      {/* Priority indicator for high-priority insights */}
      {insight.priority >= 8 && (
        <div
          className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full"
          style={{
            backgroundColor: themeColor,
            boxShadow: `0 0 8px ${themeColor}80`,
          }}
          title="High priority insight"
        />
      )}

      {/* Connection tail (decorative) */}
      <div
        className={cn(
          'absolute bottom-0 w-px h-4',
          'transition-opacity duration-300',
          isFromSpeaker ? 'opacity-40' : 'opacity-15',
          tailPosition
        )}
        style={{ backgroundColor: themeColor }}
      />

      {/* Speaking indicator (animated ring) */}
      {isFromSpeaker && (
        <div
          className="absolute -inset-[2px] rounded-xl pointer-events-none"
          style={{
            boxShadow: `0 0 0 2px ${themeColor}30`,
            animation: 'council-speak-pulse 1.5s ease-in-out infinite',
            '--agent-color': themeColor,
          } as React.CSSProperties}
        />
      )}
    </div>
  );
}

export default AnimatedSpeechBubble;
