/**
 * Command Summary Panel
 * 
 * An upgraded recommendation zone styled like a tactical RPG command summary.
 * Displays synthesized council advice with clear action items.
 * 
 * Visual design inspired by:
 * - Final Fantasy Tactics command menus
 * - Fire Emblem info panels
 * - XCOM mission briefings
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
  ChevronDown,
  CheckCircle2,
  Copy,
  ThumbsUp,
  MessageSquarePlus,
  Sparkles,
  Zap,
  Shield,
  Scroll,
} from 'lucide-react';
import { TacticalPanel, PixelDivider } from './TacticalHUDComponents';

// ============================================================
// TYPES
// ============================================================

export interface CommandRecommendation {
  title: string;
  summary: string;
  nextSteps: string[];
  confidence: 'high' | 'medium' | 'low';
  contributors: string[]; // member IDs
  timestamp?: Date;
}

export interface CommandSummaryPanelProps {
  /** Council members for attribution */
  members: CouncilMember[];
  /** Current recommendation */
  recommendation?: CommandRecommendation;
  /** Loading state */
  isLoading?: boolean;
  /** Callback when user approves */
  onApprove?: () => void;
  /** Callback when user requests refinement */
  onRefine?: () => void;
  /** Callback to copy content */
  onCopy?: () => void;
  /** Additional CSS class */
  className?: string;
}

// ============================================================
// CONSTANTS
// ============================================================

const ROLE_ICONS: Record<string, React.ElementType> = {
  coordinator: Crown,
  strategist: Target,
  executor: Hammer,
};

const CONFIDENCE_CONFIG = {
  high: {
    label: 'High Confidence',
    color: 'kingdom-active',
    bgClass: 'bg-kingdom-active/10',
    borderClass: 'border-kingdom-active/40',
    icon: Shield,
  },
  medium: {
    label: 'Moderate Confidence',
    color: 'kingdom-gold',
    bgClass: 'bg-kingdom-gold/10',
    borderClass: 'border-kingdom-gold/40',
    icon: Target,
  },
  low: {
    label: 'Exploratory',
    color: 'kingdom-arcane',
    bgClass: 'bg-kingdom-arcane/10',
    borderClass: 'border-kingdom-arcane/40',
    icon: Sparkles,
  },
};

// ============================================================
// COMPONENT
// ============================================================

export function CommandSummaryPanel({
  members,
  recommendation,
  isLoading = false,
  onApprove,
  onRefine,
  onCopy,
  className,
}: CommandSummaryPanelProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [copiedFeedback, setCopiedFeedback] = useState(false);

  // Get contributing member details
  const contributors = useMemo(() => {
    if (!recommendation?.contributors) return [];
    return recommendation.contributors
      .map(id => members.find(m => m.id === id))
      .filter(Boolean) as CouncilMember[];
  }, [recommendation?.contributors, members]);

  const confidenceConfig = recommendation 
    ? CONFIDENCE_CONFIG[recommendation.confidence]
    : CONFIDENCE_CONFIG.medium;

  // Handle copy
  const handleCopy = () => {
    if (!recommendation) return;
    
    const text = [
      `📋 ${recommendation.title}`,
      '',
      recommendation.summary,
      '',
      '📌 Next Steps:',
      ...recommendation.nextSteps.map((s, i) => `  ${i + 1}. ${s}`),
    ].join('\n');
    
    navigator.clipboard.writeText(text);
    setCopiedFeedback(true);
    setTimeout(() => setCopiedFeedback(false), 2000);
    onCopy?.();
  };

  // Loading state
  if (isLoading) {
    return (
      <TacticalPanel 
        className={cn('animate-pulse', className)}
        title="Council Directive"
        icon={<Scroll className="w-3 h-3 text-kingdom-gold" />}
      >
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-kingdom-surface/50" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 bg-kingdom-surface/50 rounded" />
              <div className="h-3 w-1/2 bg-kingdom-surface/30 rounded" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="h-3 w-full bg-kingdom-surface/30 rounded" />
            <div className="h-3 w-4/5 bg-kingdom-surface/30 rounded" />
          </div>
        </div>
      </TacticalPanel>
    );
  }

  // No recommendation
  if (!recommendation) {
    return (
      <TacticalPanel 
        className={className}
        title="Council Directive"
        icon={<Scroll className="w-3 h-3 text-kingdom-gold" />}
      >
        <div className="text-center py-4">
          <Crown className="w-8 h-8 mx-auto text-kingdom-muted/50 mb-2" />
          <p className="text-sm text-kingdom-muted">
            Awaiting council deliberation
          </p>
          <p className="text-xs text-kingdom-dim mt-1">
            Send a query to receive strategic guidance
          </p>
        </div>
      </TacticalPanel>
    );
  }

  const ConfidenceIcon = confidenceConfig.icon;

  return (
    <TacticalPanel 
      className={className}
      variant={recommendation.confidence === 'high' ? 'success' : 'gold'}
      glow={recommendation.confidence === 'high'}
      title="Council Directive"
      icon={<Scroll className="w-3 h-3 text-kingdom-gold" />}
    >
      {/* Header with confidence and contributors */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          {/* Primary icon */}
          <div className={cn(
            'w-10 h-10 rounded-lg flex items-center justify-center',
            'bg-gradient-to-br from-kingdom-gold/20 to-kingdom-arcane/20',
            'border border-kingdom-gold/40'
          )}>
            <Zap className="w-5 h-5 text-kingdom-gold" />
          </div>
          
          <div>
            <h3 className="font-semibold text-sm text-kingdom-text">
              {recommendation.title}
            </h3>
            <div className="flex items-center gap-2 mt-0.5">
              {/* Confidence badge */}
              <div className={cn(
                'inline-flex items-center gap-1 px-1.5 py-0.5 rounded',
                'text-[10px] font-medium',
                confidenceConfig.bgClass,
                confidenceConfig.borderClass,
                'border'
              )}>
                <ConfidenceIcon className="w-2.5 h-2.5" />
                <span style={{ color: `rgb(var(--${confidenceConfig.color}))` }}>
                  {confidenceConfig.label}
                </span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Collapse toggle */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-1 rounded hover:bg-kingdom-surface/50 text-kingdom-muted hover:text-kingdom-text transition-colors"
        >
          {isExpanded ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Contributors row */}
      <div className="flex items-center gap-1 mb-3">
        <span className="text-[10px] text-kingdom-dim uppercase tracking-wider mr-1">
          Advisors:
        </span>
        {contributors.map((member) => {
          const RoleIcon = ROLE_ICONS[member.role] || Crown;
          return (
            <div
              key={member.id}
              className={cn(
                'flex items-center gap-1 px-1.5 py-0.5 rounded',
                'bg-kingdom-surface/50 border border-kingdom-gold/20',
                'text-[10px]'
              )}
              style={{ color: member.themeColor }}
            >
              <span>{member.icon}</span>
              <span className="font-medium">{member.name}</span>
            </div>
          );
        })}
      </div>

      {isExpanded && (
        <>
          <PixelDivider className="my-3" />

          {/* Summary */}
          <div className="mb-3">
            <p className="text-sm text-kingdom-text/90 leading-relaxed">
              {recommendation.summary}
            </p>
          </div>

          {/* Next Steps */}
          {recommendation.nextSteps.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-3 h-3 text-kingdom-gold" />
                <span className="text-[10px] text-kingdom-dim uppercase tracking-wider font-semibold">
                  Recommended Actions
                </span>
              </div>
              <ul className="space-y-1.5">
                {recommendation.nextSteps.map((step, index) => (
                  <li 
                    key={index}
                    className="flex items-start gap-2 text-sm"
                  >
                    <span className={cn(
                      'flex-shrink-0 w-4 h-4 rounded flex items-center justify-center',
                      'bg-kingdom-gold/20 text-kingdom-gold',
                      'text-[10px] font-bold mt-0.5'
                    )}>
                      {index + 1}
                    </span>
                    <span className="text-kingdom-text/80">{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <PixelDivider className="my-3" />

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={onApprove}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg',
                'bg-kingdom-active/20 text-kingdom-active',
                'border border-kingdom-active/40',
                'hover:bg-kingdom-active/30 hover:border-kingdom-active/60',
                'transition-all duration-200',
                'text-xs font-semibold'
              )}
            >
              <ThumbsUp className="w-3.5 h-3.5" />
              <span>Approve</span>
            </button>
            
            <button
              onClick={onRefine}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg',
                'bg-kingdom-arcane/20 text-kingdom-arcane-light',
                'border border-kingdom-arcane/40',
                'hover:bg-kingdom-arcane/30 hover:border-kingdom-arcane/60',
                'transition-all duration-200',
                'text-xs font-semibold'
              )}
            >
              <MessageSquarePlus className="w-3.5 h-3.5" />
              <span>Refine</span>
            </button>
            
            <button
              onClick={handleCopy}
              className={cn(
                'flex items-center justify-center px-3 py-2 rounded-lg',
                'bg-kingdom-surface text-kingdom-muted',
                'border border-kingdom-gold/20',
                'hover:bg-kingdom-surface/80 hover:text-kingdom-text',
                'transition-all duration-200',
                'text-xs'
              )}
            >
              {copiedFeedback ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-kingdom-active" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </>
      )}
    </TacticalPanel>
  );
}

export default CommandSummaryPanel;
