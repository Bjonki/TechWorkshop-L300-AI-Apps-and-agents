/**
 * SpeechBubble Component
 * 
 * Displays a single insight from a council member in an elegant speech bubble style.
 * Premium, subtle, strategic appearance.
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { CouncilInsight } from '@/types';

interface SpeechBubbleProps {
  insight: CouncilInsight;
  themeColor: string;
  position: 'left' | 'center' | 'right';
  index: number;
  className?: string;
}

// Category to subtle indicator mapping
const categoryIndicators: Record<string, { symbol: string; label: string }> = {
  capability: { symbol: '◆', label: 'Capability' },
  status: { symbol: '●', label: 'Status' },
  coordination: { symbol: '◇', label: 'Coordination' },
  priority: { symbol: '▲', label: 'Priority' },
  execution: { symbol: '►', label: 'Execution' },
  awareness: { symbol: '○', label: 'Awareness' },
};

export function SpeechBubble({ 
  insight, 
  themeColor, 
  position, 
  index,
  className 
}: SpeechBubbleProps) {
  const indicator = categoryIndicators[insight.category] || categoryIndicators.status;
  
  // Animation delay based on index for staggered appearance
  const animationDelay = `${index * 150}ms`;
  
  // Position-based alignment
  const alignmentClass = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  }[position];

  return (
    <div 
      className={cn(
        'group relative px-4 py-3 rounded-xl',
        'bg-kingdom-elevated/80 backdrop-blur-sm',
        'border border-white/5',
        'transition-all duration-500 ease-out',
        'hover:bg-kingdom-elevated hover:border-white/10',
        'animate-fade-in-up',
        alignmentClass,
        className
      )}
      style={{ 
        animationDelay,
        boxShadow: `0 4px 20px -5px ${themeColor}20`,
      }}
    >
      {/* Subtle glow accent */}
      <div 
        className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at center, ${themeColor}08 0%, transparent 70%)`,
        }}
      />
      
      {/* Category indicator */}
      <div className="flex items-start gap-2 relative z-10">
        <span 
          className="text-xs mt-0.5 opacity-60 transition-opacity group-hover:opacity-100"
          style={{ color: themeColor }}
          title={indicator.label}
        >
          {indicator.symbol}
        </span>
        
        {/* Insight text */}
        <p className="text-sm text-kingdom-text/90 leading-relaxed flex-1">
          {insight.text}
        </p>
      </div>
      
      {/* Subtle connection line to member (decorative) */}
      <div 
        className={cn(
          'absolute bottom-0 w-px h-3 opacity-20',
          position === 'left' && 'right-4',
          position === 'center' && 'left-1/2 -translate-x-1/2',
          position === 'right' && 'left-4',
        )}
        style={{ backgroundColor: themeColor }}
      />
    </div>
  );
}

export default SpeechBubble;
