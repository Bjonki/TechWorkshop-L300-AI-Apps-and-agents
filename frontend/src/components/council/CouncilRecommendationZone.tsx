/**
 * CouncilRecommendationZone Component
 * 
 * Displays a synthesized "Council Recommendation" or "Recommended Next Move"
 * that combines guidance from all three council members into actionable advice.
 * 
 * Features:
 * - Visual synthesis of all council input
 * - Priority-based styling
 * - Animated entrance
 * - Action buttons
 * - Agent attribution indicators
 * - Premium card styling
 * 
 * NOTE: Uses placeholder synthesis logic. Replace with actual orchestration
 * integration when backend synthesis is available.
 */

'use client';

import React, { useState, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { CouncilMember } from '@/types';
import { 
  Crown, 
  Target, 
  Hammer, 
  ChevronRight, 
  Sparkles, 
  CheckCircle2,
  ArrowRight,
  Copy,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-react';

export interface CouncilRecommendationZoneProps {
  /** Council members for attribution */
  members: CouncilMember[];
  /** Whether the recommendation is loading */
  isLoading?: boolean;
  /** Whether to show the recommendation zone */
  isVisible?: boolean;
  /** Current recommendation content (from backend or synthesized) */
  recommendation?: {
    title: string;
    summary: string;
    nextSteps: string[];
    confidence: 'high' | 'medium' | 'low';
    contributors: string[]; // member IDs
  };
  /** Callback when user approves the recommendation */
  onApprove?: () => void;
  /** Callback when user requests changes */
  onRequestChanges?: () => void;
  /** Callback to copy recommendation */
  onCopy?: () => void;
  /** Additional CSS class */
  className?: string;
}

// Role icons for attribution
const ROLE_ICONS: Record<string, React.ElementType> = {
  coordinator: Crown,
  strategist: Target,
  executor: Hammer,
};

// Confidence styling
const CONFIDENCE_STYLES = {
  high: {
    border: 'border-kingdom-active/40',
    bg: 'bg-kingdom-active/5',
    badge: 'bg-kingdom-active/20 text-kingdom-active',
    glow: 'rgba(34, 197, 94, 0.2)',
  },
  medium: {
    border: 'border-kingdom-gold/40',
    bg: 'bg-kingdom-gold/5',
    badge: 'bg-kingdom-gold/20 text-kingdom-gold',
    glow: 'rgba(212, 168, 83, 0.2)',
  },
  low: {
    border: 'border-kingdom-arcane/40',
    bg: 'bg-kingdom-arcane/5',
    badge: 'bg-kingdom-arcane/20 text-kingdom-arcane-light',
    glow: 'rgba(139, 92, 246, 0.2)',
  },
};

export function CouncilRecommendationZone({
  members,
  isLoading = false,
  isVisible = true,
  recommendation,
  onApprove,
  onRequestChanges,
  onCopy,
  className,
}: CouncilRecommendationZoneProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [copiedFeedback, setCopiedFeedback] = useState(false);

  // Get contributing member details
  const contributors = useMemo(() => {
    if (!recommendation?.contributors) return [];
    return recommendation.contributors
      .map(id => members.find(m => m.id === id))
      .filter(Boolean) as CouncilMember[];
  }, [recommendation?.contributors, members]);

  const confidenceStyle = recommendation 
    ? CONFIDENCE_STYLES[recommendation.confidence]
    : CONFIDENCE_STYLES.medium;

  // Handle copy action
  const handleCopy = () => {
    if (!recommendation) return;
    
    const text = `${recommendation.title}\n\n${recommendation.summary}\n\nNext Steps:\n${recommendation.nextSteps.map((s, i) => `${i + 1}. ${s}`).join('\n')}`;
    navigator.clipboard.writeText(text);
    setCopiedFeedback(true);
    setTimeout(() => setCopiedFeedback(false), 2000);
    onCopy?.();
  };

  if (!isVisible) return null;

  // Loading state
  if (isLoading) {
    return (
      <div className={cn(
        'relative rounded-2xl p-6',
        'bg-kingdom-elevated/80 backdrop-blur-sm',
        'border border-kingdom-gold/20',
        'animate-pulse',
        className
      )}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-kingdom-surface" />
          <div className="flex-1">
            <div className="h-5 w-48 bg-kingdom-surface rounded mb-2" />
            <div className="h-3 w-32 bg-kingdom-surface/50 rounded" />
          </div>
        </div>
        <div className="space-y-2">
          <div className="h-4 bg-kingdom-surface rounded w-full" />
          <div className="h-4 bg-kingdom-surface rounded w-4/5" />
          <div className="h-4 bg-kingdom-surface rounded w-3/5" />
        </div>
      </div>
    );
  }

  // Empty state - no recommendation yet
  if (!recommendation) {
    return (
      <div className={cn(
        'relative rounded-2xl p-6',
        'bg-kingdom-elevated/60 backdrop-blur-sm',
        'border border-dashed border-kingdom-gold/20',
        'text-center',
        className
      )}>
        <div className="flex items-center justify-center gap-2 mb-3">
          <Sparkles className="w-5 h-5 text-kingdom-gold/50" />
          <span className="text-sm font-medium text-kingdom-muted">
            Council Recommendation
          </span>
          <Sparkles className="w-5 h-5 text-kingdom-gold/50" />
        </div>
        <p className="text-sm text-kingdom-dim">
          Submit a request to receive strategic guidance from the council.
        </p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative rounded-2xl overflow-hidden',
        'bg-kingdom-elevated/90 backdrop-blur-sm',
        'border transition-all duration-500',
        'recommendation-shine',
        confidenceStyle.border,
        className
      )}
      style={{
        boxShadow: `0 8px 32px -8px ${confidenceStyle.glow}`,
      }}
    >
      {/* Header gradient accent */}
      <div
        className={cn(
          'absolute top-0 left-0 right-0 h-1',
          'bg-gradient-to-r from-kingdom-arcane via-kingdom-gold to-kingdom-active',
        )}
      />

      {/* Content */}
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            {/* Icon */}
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-kingdom-arcane/20 to-kingdom-gold/20 flex items-center justify-center border border-kingdom-gold/20">
              <Crown className="w-5 h-5 text-kingdom-gold" />
            </div>

            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <h3 className="font-display font-bold text-kingdom-text">
                  {recommendation.title}
                </h3>
                {/* Confidence badge */}
                <span className={cn(
                  'px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wide',
                  confidenceStyle.badge
                )}>
                  {recommendation.confidence} confidence
                </span>
              </div>
              
              {/* Contributors */}
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-kingdom-dim uppercase tracking-wide">
                  Advised by:
                </span>
                <div className="flex -space-x-1">
                  {contributors.map((contributor) => {
                    const Icon = ROLE_ICONS[contributor.councilRole] || Crown;
                    return (
                      <div
                        key={contributor.id}
                        className="w-5 h-5 rounded-full flex items-center justify-center border border-kingdom-surface"
                        style={{ backgroundColor: `${contributor.themeColor}30` }}
                        title={contributor.name}
                      >
                        <Icon className="w-2.5 h-2.5" style={{ color: contributor.themeColor }} />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Expand/collapse toggle */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-lg text-kingdom-dim hover:text-kingdom-muted hover:bg-kingdom-surface/50 transition-colors"
          >
            <ChevronRight
              className={cn(
                'w-4 h-4 transition-transform duration-200',
                isExpanded && 'rotate-90'
              )}
            />
          </button>
        </div>

        {/* Expandable content */}
        <div
          className={cn(
            'overflow-hidden transition-all duration-300',
            isExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
          )}
        >
          {/* Summary */}
          <p className="text-sm text-kingdom-text/90 leading-relaxed mb-4">
            {recommendation.summary}
          </p>

          {/* Next Steps */}
          {recommendation.nextSteps.length > 0 && (
            <div className="mb-4">
              <h4 className="text-xs font-medium text-kingdom-muted uppercase tracking-wide mb-2">
                Recommended Next Steps
              </h4>
              <ul className="space-y-2">
                {recommendation.nextSteps.map((step, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-sm text-kingdom-text/80"
                  >
                    <span
                      className="flex-shrink-0 w-5 h-5 rounded-full bg-kingdom-gold/20 text-kingdom-gold text-xs font-bold flex items-center justify-center mt-0.5"
                    >
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-2 pt-2 border-t border-kingdom-gold/10">
            {/* Primary action - Approve */}
            <button
              onClick={onApprove}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg',
                'bg-kingdom-active/20 text-kingdom-active',
                'hover:bg-kingdom-active/30',
                'border border-kingdom-active/30',
                'text-sm font-medium transition-all duration-200',
              )}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Approve & Proceed</span>
            </button>

            {/* Secondary action - Request changes */}
            <button
              onClick={onRequestChanges}
              className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-lg',
                'text-kingdom-muted hover:text-kingdom-text',
                'hover:bg-kingdom-surface/50',
                'text-sm transition-colors',
              )}
            >
              <ArrowRight className="w-4 h-4" />
              <span>Refine</span>
            </button>

            {/* Copy button */}
            <button
              onClick={handleCopy}
              className={cn(
                'ml-auto p-2 rounded-lg',
                'text-kingdom-dim hover:text-kingdom-muted',
                'hover:bg-kingdom-surface/50',
                'transition-colors',
              )}
              title="Copy recommendation"
            >
              {copiedFeedback ? (
                <CheckCircle2 className="w-4 h-4 text-kingdom-active" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>

            {/* Feedback buttons */}
            <div className="flex items-center gap-1 border-l border-kingdom-gold/10 pl-2 ml-2">
              <button
                className="p-1.5 rounded text-kingdom-dim hover:text-kingdom-active hover:bg-kingdom-active/10 transition-colors"
                title="Good recommendation"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
              </button>
              <button
                className="p-1.5 rounded text-kingdom-dim hover:text-kingdom-error hover:bg-kingdom-error/10 transition-colors"
                title="Needs improvement"
              >
                <ThumbsDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CouncilRecommendationZone;
