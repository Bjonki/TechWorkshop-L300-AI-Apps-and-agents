'use client';

/**
 * DiagnosticPanel
 * 
 * Shows diagnostic summary and individual diagnostic items.
 */

import React from 'react';
import { 
  DiagnosticSummary, 
  DiagnosticItem,
  DiagnosticSeverity,
  DIAGNOSTIC_SEVERITY_COLORS,
} from '@/lib/workbench-types';

interface DiagnosticPanelProps {
  diagnostics: DiagnosticSummary;
  className?: string;
}

const SEVERITY_LABELS: Record<DiagnosticSeverity, string> = {
  ok: 'OK',
  warning: 'Warning',
  error: 'Error',
  critical: 'Critical',
};

const SEVERITY_ICONS: Record<DiagnosticSeverity, string> = {
  ok: '✅',
  warning: '⚠️',
  error: '❌',
  critical: '🔥',
};

const CATEGORY_ICONS: Record<string, string> = {
  performance: '⚡',
  connectivity: '🔗',
  resource: '💾',
  error: '❌',
  config: '⚙️',
};

function DiagnosticItemCard({ item }: { item: DiagnosticItem }) {
  const color = DIAGNOSTIC_SEVERITY_COLORS[item.severity];
  
  return (
    <div className={`
      p-3 rounded-lg border-l-2 bg-slate-800/50
      ${item.severity === 'ok' ? 'border-green-500/50' : ''}
      ${item.severity === 'warning' ? 'border-yellow-500/50' : ''}
      ${item.severity === 'error' ? 'border-red-500/50' : ''}
      ${item.severity === 'critical' ? 'border-red-600/50' : ''}
    `}>
      <div className="flex items-start justify-between mb-1">
        <div className="flex items-center gap-2">
          <span>{CATEGORY_ICONS[item.category] || '📋'}</span>
          <h4 className="text-sm font-medium text-white">{item.title}</h4>
        </div>
        <span 
          className="px-2 py-0.5 rounded-full text-[10px] font-medium"
          style={{ 
            backgroundColor: `${color}20`,
            color: color,
          }}
        >
          {SEVERITY_LABELS[item.severity]}
        </span>
      </div>
      
      <p className="text-xs text-slate-400 mb-2">{item.description}</p>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {item.value !== undefined && (
            <span className="text-sm font-medium text-white">{item.value}</span>
          )}
          {item.threshold !== undefined && (
            <span className="text-xs text-slate-500">/ threshold: {item.threshold}</span>
          )}
        </div>
      </div>
      
      {item.recommendation && (
        <div className="mt-2 p-2 bg-slate-900/50 rounded text-xs text-slate-400 flex items-start gap-2">
          <span className="flex-shrink-0">💡</span>
          <span>{item.recommendation}</span>
        </div>
      )}
    </div>
  );
}

export function DiagnosticPanel({ diagnostics, className = '' }: DiagnosticPanelProps) {
  const overallColor = DIAGNOSTIC_SEVERITY_COLORS[diagnostics.overall];
  
  // Group items by category
  const byCategory = diagnostics.items.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, DiagnosticItem[]>);
  
  // Count by severity
  const counts = {
    ok: diagnostics.items.filter(i => i.severity === 'ok').length,
    warning: diagnostics.items.filter(i => i.severity === 'warning').length,
    error: diagnostics.items.filter(i => i.severity === 'error').length,
    critical: diagnostics.items.filter(i => i.severity === 'critical').length,
  };

  return (
    <div className={`bg-slate-900/30 rounded-xl border border-slate-700/30 p-4 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-white flex items-center gap-2">
          <span>🔬</span>
          System Diagnostics
        </h3>
        
        {/* Overall status */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span
              className="px-3 py-1 rounded-full text-sm font-medium"
              style={{ 
                backgroundColor: `${overallColor}20`,
                color: overallColor,
              }}
            >
              {SEVERITY_ICONS[diagnostics.overall]} Overall: {SEVERITY_LABELS[diagnostics.overall]}
            </span>
          </div>
        </div>
      </div>
      
      {/* Summary counts */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        {(['ok', 'warning', 'error', 'critical'] as DiagnosticSeverity[]).map(severity => (
          <div
            key={severity}
            className="text-center p-2 rounded-lg bg-slate-800/50"
          >
            <div 
              className="text-lg font-bold"
              style={{ color: DIAGNOSTIC_SEVERITY_COLORS[severity] }}
            >
              {counts[severity]}
            </div>
            <div className="text-[10px] text-slate-400 uppercase">{severity}</div>
          </div>
        ))}
      </div>
      
      {/* Diagnostic items grouped by category */}
      <div className="space-y-4">
        {Object.entries(byCategory).map(([category, items]) => (
          <div key={category}>
            <h4 className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2 flex items-center gap-2">
              <span>{CATEGORY_ICONS[category] || '📋'}</span>
              {category}
            </h4>
            <div className="space-y-2">
              {items.map(item => (
                <DiagnosticItemCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        ))}
      </div>
      
      {/* Last updated */}
      <div className="mt-4 text-right text-[10px] text-slate-500">
        Last updated: {diagnostics.lastUpdated.toLocaleTimeString()}
      </div>
    </div>
  );
}

export default DiagnosticPanel;
