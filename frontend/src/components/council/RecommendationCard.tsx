'use client';

/**
 * RecommendationCard
 * 
 * Displays an agent recommendation with actions.
 * Part of the council decision feed.
 */

import React from 'react';
import { CouncilRecommendation, RecommendationPriority } from '@/lib/council-decision-types';
import { MOCK_COUNCIL_SEATS } from '@/lib/council-decision-data';

interface RecommendationCardProps {
  recommendation: CouncilRecommendation;
  onAction?: (actionId: string, recommendationId: string) => void;
  className?: string;
}

const PRIORITY_STYLES: Record<RecommendationPriority, { border: string; badge: string; text: string }> = {
  critical: { 
    border: 'border-red-500/50', 
    badge: 'bg-red-500/20 text-red-400',
    text: 'Critical',
  },
  high: { 
    border: 'border-orange-500/50', 
    badge: 'bg-orange-500/20 text-orange-400',
    text: 'High Priority',
  },
  medium: { 
    border: 'border-yellow-500/50', 
    badge: 'bg-yellow-500/20 text-yellow-400',
    text: 'Medium',
  },
  low: { 
    border: 'border-slate-500/50', 
    badge: 'bg-slate-500/20 text-slate-400',
    text: 'Low',
  },
};

export function RecommendationCard({
  recommendation,
  onAction,
  className = '',
}: RecommendationCardProps) {
  const priorityStyle = PRIORITY_STYLES[recommendation.priority];
  const agent = MOCK_COUNCIL_SEATS.find(s => s.agentId === recommendation.agentId);
  
  return (
    <div 
      className={`
        relative bg-slate-800/80 rounded-xl border ${priorityStyle.border}
        overflow-hidden transition-all duration-300 hover:bg-slate-800
        ${className}
      `}
    >
      {/* Header */}
      <div className="flex items-start justify-between p-4 pb-2">
        <div className="flex items-center gap-3">
          {/* Agent avatar */}
          {agent && (
            <div 
              className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
              style={{ backgroundColor: `${agent.agentColor}30` }}
            >
              {agent.agentIcon}
            </div>
          )}
          
          <div>
            <h3 className="text-sm font-semibold text-white">
              {recommendation.title}
            </h3>
            <p className="text-xs text-slate-400">
              {agent?.agentName || 'Agent'} • {formatTimeAgo(recommendation.timestamp)}
            </p>
          </div>
        </div>
        
        {/* Priority badge */}
        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${priorityStyle.badge}`}>
          {priorityStyle.text}
        </span>
      </div>
      
      {/* Description */}
      <div className="px-4 pb-3">
        <p className="text-sm text-slate-300 leading-relaxed">
          {recommendation.description}
        </p>
        
        {/* Reasoning */}
        {recommendation.reasoning && (
          <div className="mt-2 p-2 bg-slate-900/50 rounded-lg">
            <p className="text-xs text-slate-400 italic">
              💡 {recommendation.reasoning}
            </p>
          </div>
        )}
        
        {/* Related landmark */}
        {recommendation.relatedLandmark && (
          <p className="mt-2 text-xs text-slate-500">
            📍 Related: {recommendation.relatedLandmark}
          </p>
        )}
      </div>
      
      {/* Actions */}
      <div className="flex gap-2 p-4 pt-2 border-t border-slate-700/50">
        {recommendation.actions.map((action) => (
          <button
            key={action.id}
            onClick={() => onAction?.(action.id, recommendation.id)}
            disabled={action.disabled}
            className={`
              px-3 py-1.5 rounded-lg text-xs font-medium
              transition-all duration-200
              ${action.variant === 'primary' 
                ? 'bg-violet-600 hover:bg-violet-500 text-white'
                : action.variant === 'danger'
                  ? 'bg-red-600/20 hover:bg-red-600/30 text-red-400'
                  : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
              }
              ${action.disabled ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            {action.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function formatTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export default RecommendationCard;
