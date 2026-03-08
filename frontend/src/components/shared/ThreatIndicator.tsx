/**
 * Threat Indicator Component
 * 
 * Visual indicator for failures, threats, and corruption states.
 * Provides escalating visual urgency based on severity.
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import {
  THREAT_SEVERITY_STYLES,
  ANIMATION_PRESETS,
} from '@/lib/visual-theme';

// ============================================================
// TYPES
// ============================================================

export type ThreatSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface ThreatIndicatorProps {
  severity: ThreatSeverity;
  title: string;
  description?: string;
  category?: string;
  showIcon?: boolean;
  compact?: boolean;
  onClick?: () => void;
  className?: string;
}

// ============================================================
// SEVERITY ICONS & LABELS
// ============================================================

const SEVERITY_ICONS: Record<ThreatSeverity, string> = {
  low: '⚠️',
  medium: '⚠️',
  high: '⛔',
  critical: '🔥',
};

const SEVERITY_LABELS: Record<ThreatSeverity, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
};

const CATEGORY_ICONS: Record<string, string> = {
  performance: '⚡',
  connectivity: '🔗',
  resource: '💾',
  error: '❌',
  security: '🛡️',
  quota: '📊',
  timeout: '⏱️',
  default: '⚠️',
};

// ============================================================
// THREAT INDICATOR COMPONENT
// ============================================================

export function ThreatIndicator({
  severity,
  title,
  description,
  category,
  showIcon = true,
  compact = false,
  onClick,
  className,
}: ThreatIndicatorProps) {
  const style = THREAT_SEVERITY_STYLES[severity];
  const categoryIcon = category ? CATEGORY_ICONS[category] || CATEGORY_ICONS.default : '';
  
  if (compact) {
    return (
      <div
        className={cn(
          'inline-flex items-center gap-2 px-2 py-1 rounded-lg',
          'border transition-all duration-300 cursor-pointer',
          style.animationClass,
          onClick && 'hover:opacity-80',
          className
        )}
        style={{
          backgroundColor: style.backgroundColor,
          borderColor: `#${style.borderColor.toString(16)}40`,
        }}
        onClick={onClick}
        role={onClick ? 'button' : undefined}
      >
        {showIcon && <span className="text-sm">{SEVERITY_ICONS[severity]}</span>}
        <span 
          className="text-xs font-medium"
          style={{ color: `#${style.borderColor.toString(16)}` }}
        >
          {title}
        </span>
      </div>
    );
  }
  
  return (
    <div
      className={cn(
        'p-3 rounded-lg border-l-2 transition-all duration-300',
        style.animationClass,
        onClick && 'cursor-pointer hover:translate-x-1',
        className
      )}
      style={{
        backgroundColor: style.backgroundColor,
        borderLeftColor: `#${style.borderColor.toString(16)}`,
      }}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
    >
      <div className="flex items-start gap-3">
        {showIcon && (
          <span className="text-lg flex-shrink-0">{style.icon}</span>
        )}
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {category && (
              <span className="text-sm" title={category}>
                {categoryIcon}
              </span>
            )}
            <h4 
              className="text-sm font-medium truncate"
              style={{ color: `#${style.borderColor.toString(16)}` }}
            >
              {title}
            </h4>
          </div>
          
          {description && (
            <p className="text-xs text-slate-400 line-clamp-2">
              {description}
            </p>
          )}
        </div>
        
        <div 
          className="px-2 py-0.5 rounded-full text-[10px] font-medium uppercase flex-shrink-0"
          style={{
            backgroundColor: `#${style.borderColor.toString(16)}20`,
            color: `#${style.borderColor.toString(16)}`,
          }}
        >
          {SEVERITY_LABELS[severity]}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// THREAT BADGE (Minimal for HUD)
// ============================================================

export interface ThreatBadgeProps {
  count: number;
  maxSeverity: ThreatSeverity;
  onClick?: () => void;
  className?: string;
}

export function ThreatBadge({
  count,
  maxSeverity,
  onClick,
  className,
}: ThreatBadgeProps) {
  if (count === 0) return null;
  
  const style = THREAT_SEVERITY_STYLES[maxSeverity];
  const shouldPulse = maxSeverity === 'high' || maxSeverity === 'critical';
  
  return (
    <button
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full',
        'border transition-all duration-200',
        'hover:scale-105',
        shouldPulse && ANIMATION_PRESETS.pulseSlow.cssClass,
        className
      )}
      style={{
        backgroundColor: style.backgroundColor,
        borderColor: `#${style.borderColor.toString(16)}60`,
      }}
      onClick={onClick}
    >
      <span>{style.icon}</span>
      <span 
        className="text-sm font-bold"
        style={{ color: `#${style.borderColor.toString(16)}` }}
      >
        {count}
      </span>
    </button>
  );
}

// ============================================================
// CORRUPTION OVERLAY (for Kingdom view)
// ============================================================

export interface CorruptionOverlayProps {
  intensity: number; // 0-1
  className?: string;
}

export function CorruptionOverlay({
  intensity,
  className,
}: CorruptionOverlayProps) {
  if (intensity === 0) return null;
  
  const criticalStyle = THREAT_SEVERITY_STYLES.critical;
  
  return (
    <div 
      className={cn(
        'absolute inset-0 pointer-events-none transition-opacity duration-1000',
        className
      )}
    >
      {/* Red vignette effect */}
      <div 
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at center, transparent 40%, ${criticalStyle.backgroundColor} 100%)`,
          opacity: intensity * 0.8,
        }}
      />
      
      {/* Pulsing border glow */}
      {intensity > 0.3 && (
        <div 
          className={cn(
            'absolute inset-0 border-4 rounded-lg',
            ANIMATION_PRESETS.pulse.cssClass
          )}
          style={{
            borderColor: `#${criticalStyle.borderColor.toString(16)}`,
            opacity: intensity * 0.5,
          }}
        />
      )}
      
      {/* Ember particles for high intensity */}
      {intensity > 0.6 && (
        <div className="corruption-embers">
          <div 
            className="absolute w-1 h-1 bg-red-500/40 rounded-full animate-float-up"
            style={{ bottom: '5%', left: '10%', animationDelay: '0s' }}
          />
          <div 
            className="absolute w-1.5 h-1.5 bg-orange-500/30 rounded-full animate-float-up"
            style={{ bottom: '8%', left: '30%', animationDelay: '0.3s' }}
          />
          <div 
            className="absolute w-1 h-1 bg-red-400/35 rounded-full animate-float-up"
            style={{ bottom: '3%', left: '70%', animationDelay: '0.7s' }}
          />
          <div 
            className="absolute w-1.5 h-1.5 bg-orange-400/25 rounded-full animate-float-up"
            style={{ bottom: '10%', left: '90%', animationDelay: '1s' }}
          />
        </div>
      )}
    </div>
  );
}

// ============================================================
// FAILURE FLASH (momentary visual alert)
// ============================================================

export interface FailureFlashProps {
  isActive: boolean;
  message?: string;
  onDismiss?: () => void;
  className?: string;
}

export function FailureFlash({
  isActive,
  message = 'Failure Detected',
  onDismiss,
  className,
}: FailureFlashProps) {
  if (!isActive) return null;
  
  return (
    <div
      className={cn(
        'fixed top-4 left-1/2 -translate-x-1/2 z-50',
        'px-4 py-2 rounded-lg border-2',
        'bg-red-950/90 border-red-500',
        'text-red-200 text-sm font-medium',
        'animate-bounce-in',
        'shadow-2xl shadow-red-500/30',
        className
      )}
      onClick={onDismiss}
    >
      <div className="flex items-center gap-2">
        <span>⚠️</span>
        <span>{message}</span>
        {onDismiss && (
          <button 
            className="ml-2 text-red-400 hover:text-red-200 text-xs"
            onClick={onDismiss}
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}

// ============================================================
// THREAT LIST PANEL
// ============================================================

export interface ThreatListProps {
  threats: Array<{
    id: string;
    severity: ThreatSeverity;
    title: string;
    description?: string;
    category?: string;
  }>;
  onThreatClick?: (threatId: string) => void;
  maxVisible?: number;
  className?: string;
}

export function ThreatList({
  threats,
  onThreatClick,
  maxVisible = 5,
  className,
}: ThreatListProps) {
  // Sort by severity (critical first)
  const sortedThreats = [...threats].sort((a, b) => {
    const severityOrder: Record<ThreatSeverity, number> = {
      critical: 0,
      high: 1,
      medium: 2,
      low: 3,
    };
    return severityOrder[a.severity] - severityOrder[b.severity];
  });
  
  const visibleThreats = sortedThreats.slice(0, maxVisible);
  const hiddenCount = threats.length - visibleThreats.length;
  
  if (threats.length === 0) {
    return (
      <div className={cn('text-center py-6 text-slate-500', className)}>
        <span className="text-2xl block mb-2">✅</span>
        <span className="text-sm">No active threats</span>
      </div>
    );
  }
  
  return (
    <div className={cn('space-y-2', className)}>
      {visibleThreats.map(threat => (
        <ThreatIndicator
          key={threat.id}
          severity={threat.severity}
          title={threat.title}
          description={threat.description}
          category={threat.category}
          onClick={onThreatClick ? () => onThreatClick(threat.id) : undefined}
        />
      ))}
      
      {hiddenCount > 0 && (
        <div className="text-center py-2">
          <span className="text-xs text-slate-500">
            +{hiddenCount} more {hiddenCount === 1 ? 'threat' : 'threats'}
          </span>
        </div>
      )}
    </div>
  );
}

export default ThreatIndicator;
