'use client';

/**
 * Incident UI Components
 * 
 * React components for incident interaction overlays:
 * - IncidentHoverCard: Compact tooltip on hover
 * - IncidentDetailPanel: Expanded inspection panel
 * - IncidentSummaryBar: Compact status indicator
 * 
 * Part of Phase 4.7 (Incident/Failure Layer).
 */

import React, { useMemo, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AlertTriangle, 
  XCircle, 
  PauseCircle, 
  Ban, 
  ShieldAlert,
  Building2,
  Route,
  Clock,
  Activity,
  X,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useWorldInteraction, IncidentInfo } from '@/context/WorldInteractionContext';
import {
  WorldIncident,
  IncidentType,
  IncidentSeverity,
  IncidentStatus,
  getWorldIncidents,
  getIncidentSummary,
  INCIDENT_TYPE_DEFINITIONS,
  SEVERITY_DEFINITIONS,
  STATUS_DEFINITIONS,
  IncidentSummary,
} from '@/lib/world-incident-system';

// ============================================================
// ICON MAPPING
// ============================================================

const INCIDENT_TYPE_ICONS: Record<IncidentType, React.FC<{ className?: string }>> = {
  BLOCKED_ROUTE: Ban,
  RUNTIME_FAULT: XCircle,
  DEGRADED_BUILDING: Building2,
  CORRUPTION_ZONE: ShieldAlert,
  STALLED_QUEST: PauseCircle,
};

const SEVERITY_COLORS: Record<IncidentSeverity, string> = {
  low: 'text-green-400 bg-green-500/20 border-green-500/40',
  medium: 'text-yellow-400 bg-yellow-500/20 border-yellow-500/40',
  high: 'text-orange-400 bg-orange-500/20 border-orange-500/40',
  critical: 'text-red-400 bg-red-500/20 border-red-500/40',
};

const STATUS_COLORS: Record<IncidentStatus, string> = {
  active: 'text-red-400',
  investigating: 'text-orange-400',
  mitigating: 'text-blue-400',
  resolved: 'text-green-400',
  ignored: 'text-slate-400',
};

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

function formatTimeSince(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

function getIncidentIcon(type: IncidentType) {
  return INCIDENT_TYPE_ICONS[type] || AlertTriangle;
}

// ============================================================
// INCIDENT HOVER CARD
// ============================================================

export function IncidentHoverCard() {
  const { hoveredIncidentState, getHoveredIncidentInfo } = useWorldInteraction();
  
  const incidentInfo = getHoveredIncidentInfo();
  
  if (!hoveredIncidentState || !incidentInfo) return null;
  
  const { screenPosition } = hoveredIncidentState;
  const { incident, typeLabel, severityLabel, statusLabel } = incidentInfo;
  
  const Icon = getIncidentIcon(incident.type);
  const severityClass = SEVERITY_COLORS[incident.severity];
  const statusClass = STATUS_COLORS[incident.status];
  
  // Position card near the incident
  const style: React.CSSProperties = {
    left: screenPosition.x + 20,
    top: screenPosition.y - 10,
  };
  
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -5, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -5, scale: 0.95 }}
        transition={{ duration: 0.15 }}
        className="absolute z-50 pointer-events-none"
        style={style}
      >
        <div className="bg-slate-900/95 backdrop-blur-sm border border-slate-700 rounded-lg shadow-xl p-3 min-w-[200px] max-w-[280px]">
          {/* Header */}
          <div className="flex items-start gap-2 mb-2">
            <div className={`p-1.5 rounded ${severityClass}`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-white truncate">
                {incident.title}
              </h3>
              <p className="text-xs text-slate-400">{typeLabel}</p>
            </div>
          </div>
          
          {/* Info row */}
          <div className="flex items-center gap-3 text-xs">
            <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${severityClass} border`}>
              {severityLabel}
            </span>
            <span className={statusClass}>{statusLabel}</span>
            <span className="text-slate-500">
              {formatTimeSince(incident.startedAt)}
            </span>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// ============================================================
// INCIDENT DETAIL PANEL
// ============================================================

export function IncidentDetailPanel() {
  const { 
    selectedIncidentId, 
    selectIncident, 
    getSelectedIncidentInfo 
  } = useWorldInteraction();
  
  const incidentInfo = getSelectedIncidentInfo();
  
  if (!selectedIncidentId || !incidentInfo) return null;
  
  const { 
    incident, 
    typeLabel, 
    typeDescription,
    severityLabel, 
    statusLabel,
    affectedLandmarkName,
    affectedRouteName,
  } = incidentInfo;
  
  const Icon = getIncidentIcon(incident.type);
  const severityClass = SEVERITY_COLORS[incident.severity];
  const statusClass = STATUS_COLORS[incident.status];
  const typeDef = INCIDENT_TYPE_DEFINITIONS[incident.type];
  
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        transition={{ duration: 0.2 }}
        className="absolute top-1/2 right-4 -translate-y-1/2 z-50 w-80"
      >
        <div className="bg-slate-900/95 backdrop-blur-sm border border-slate-700 rounded-xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className={`p-4 border-b border-slate-700 ${severityClass.replace('text-', 'bg-').replace('400', '900/30')}`}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${severityClass}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white">
                    {incident.title}
                  </h3>
                  <p className="text-sm text-slate-400">{typeLabel}</p>
                </div>
              </div>
              <button
                onClick={() => selectIncident(null)}
                className="p-1.5 hover:bg-slate-700/50 rounded-lg transition-colors"
              >
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>
          
          {/* Content */}
          <div className="p-4 space-y-4">
            {/* Status badges */}
            <div className="flex items-center gap-2">
              <span className={`px-2 py-1 rounded text-xs font-medium ${severityClass} border`}>
                {severityLabel} Severity
              </span>
              <span className={`px-2 py-1 rounded text-xs font-medium bg-slate-800 ${statusClass} border border-slate-700`}>
                {statusLabel}
              </span>
            </div>
            
            {/* Description */}
            <div>
              <p className="text-sm text-slate-300">
                {incident.description}
              </p>
            </div>
            
            {/* Operational meaning */}
            <div className="bg-slate-800/50 rounded-lg p-3">
              <h4 className="text-xs font-medium text-slate-400 mb-1 uppercase tracking-wide">
                Operational Impact
              </h4>
              <p className="text-sm text-slate-300">
                {typeDef.meaning}
              </p>
            </div>
            
            {/* Affected entities */}
            {(affectedLandmarkName || affectedRouteName || incident.affectedQuestId || incident.affectedAgentId) && (
              <div className="space-y-2">
                <h4 className="text-xs font-medium text-slate-400 uppercase tracking-wide">
                  Affected Entities
                </h4>
                <div className="space-y-1.5">
                  {affectedLandmarkName && (
                    <div className="flex items-center gap-2 text-sm">
                      <Building2 className="w-4 h-4 text-slate-500" />
                      <span className="text-slate-300">{affectedLandmarkName}</span>
                    </div>
                  )}
                  {affectedRouteName && (
                    <div className="flex items-center gap-2 text-sm">
                      <Route className="w-4 h-4 text-slate-500" />
                      <span className="text-slate-300">{affectedRouteName}</span>
                    </div>
                  )}
                  {incident.affectedAgentId && (
                    <div className="flex items-center gap-2 text-sm">
                      <Activity className="w-4 h-4 text-slate-500" />
                      <span className="text-slate-300">Agent: {incident.affectedAgentId}</span>
                    </div>
                  )}
                  {incident.affectedQuestId && (
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="w-4 h-4 text-slate-500" />
                      <span className="text-slate-300">Quest: {incident.affectedQuestId}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Timeline */}
            <div className="flex items-center gap-4 text-xs text-slate-400">
              <div>
                <span className="text-slate-500">Started:</span>{' '}
                {formatTimeSince(incident.startedAt)}
              </div>
              <div>
                <span className="text-slate-500">Updated:</span>{' '}
                {formatTimeSince(incident.lastUpdatedAt)}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// ============================================================
// INCIDENT SUMMARY BAR
// ============================================================

interface IncidentSummaryBarProps {
  expanded?: boolean;
  onToggle?: () => void;
  className?: string;
}

export function IncidentSummaryBar({ expanded = false, onToggle, className = '' }: IncidentSummaryBarProps) {
  const [summary, setSummary] = useState<IncidentSummary | null>(null);
  const { selectIncident } = useWorldInteraction();
  
  // Update summary periodically
  useEffect(() => {
    const update = () => setSummary(getIncidentSummary());
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);
  
  const incidents = getWorldIncidents();
  
  if (!summary || summary.total === 0) return null;
  
  const hasCritical = summary.criticalCount > 0;
  const hasHighSeverity = summary.bySeverity.high > 0;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-slate-900/95 backdrop-blur-sm border border-slate-700 rounded-lg shadow-xl overflow-hidden ${className}`}
    >
      {/* Compact bar */}
      <button
        onClick={onToggle}
        className={`w-full px-4 py-2 flex items-center justify-between hover:bg-slate-800/50 transition-colors ${
          hasCritical ? 'bg-red-900/20' : hasHighSeverity ? 'bg-orange-900/20' : ''
        }`}
      >
        <div className="flex items-center gap-3">
          <AlertTriangle className={`w-4 h-4 ${hasCritical ? 'text-red-400' : hasHighSeverity ? 'text-orange-400' : 'text-yellow-400'}`} />
          <span className="text-sm font-medium text-white">
            {summary.activeCount} Active Incident{summary.activeCount !== 1 ? 's' : ''}
          </span>
          
          {/* Severity badges */}
          <div className="flex items-center gap-1">
            {summary.criticalCount > 0 && (
              <span className="px-1.5 py-0.5 text-xs font-medium text-red-400 bg-red-500/20 rounded">
                {summary.criticalCount} Critical
              </span>
            )}
            {summary.bySeverity.high > 0 && (
              <span className="px-1.5 py-0.5 text-xs font-medium text-orange-400 bg-orange-500/20 rounded">
                {summary.bySeverity.high} High
              </span>
            )}
          </div>
        </div>
        
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-slate-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400" />
        )}
      </button>
      
      {/* Expanded list */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="border-t border-slate-700"
          >
            <div className="max-h-64 overflow-y-auto">
              {incidents.slice(0, 5).map(incident => {
                const Icon = getIncidentIcon(incident.type);
                const severityClass = SEVERITY_COLORS[incident.severity];
                const statusClass = STATUS_COLORS[incident.status];
                const typeDef = INCIDENT_TYPE_DEFINITIONS[incident.type];
                const statusDef = STATUS_DEFINITIONS[incident.status];
                
                return (
                  <button
                    key={incident.id}
                    onClick={() => selectIncident(incident.id)}
                    className="w-full px-4 py-3 flex items-start gap-3 hover:bg-slate-800/50 transition-colors border-b border-slate-800 last:border-0 text-left"
                  >
                    <div className={`p-1.5 rounded ${severityClass}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-white truncate">
                          {incident.title}
                        </span>
                        <span className={`text-xs ${statusClass}`}>
                          {statusDef.label}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 truncate">
                        {typeDef.label} · {formatTimeSince(incident.startedAt)}
                      </p>
                    </div>
                  </button>
                );
              })}
              
              {incidents.length > 5 && (
                <div className="px-4 py-2 text-xs text-slate-500 text-center">
                  +{incidents.length - 5} more incident{incidents.length - 5 !== 1 ? 's' : ''}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ============================================================
// INCIDENT DEMO CONTROLS (Development)
// ============================================================

import {
  createDemoIncidents,
  clearIncidents,
  startDemoIncidentCycle,
  stopDemoIncidentCycle,
} from '@/lib/world-incident-system';

interface IncidentDemoControlsProps {
  className?: string;
}

export function IncidentDemoControls({ className = '' }: IncidentDemoControlsProps) {
  const [cycleActive, setCycleActive] = useState(false);
  
  const handleCreateDemo = () => {
    createDemoIncidents();
  };
  
  const handleClear = () => {
    stopDemoIncidentCycle();
    setCycleActive(false);
    clearIncidents();
  };
  
  const handleToggleCycle = () => {
    if (cycleActive) {
      stopDemoIncidentCycle();
      setCycleActive(false);
    } else {
      startDemoIncidentCycle(5000);
      setCycleActive(true);
    }
  };
  
  // Only show in development
  if (process.env.NODE_ENV !== 'development') return null;
  
  return (
    <div className={`bg-slate-800/80 backdrop-blur-sm border border-slate-700 rounded-lg p-3 ${className}`}>
      <div className="text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide">
        Incident Demo
      </div>
      <div className="flex gap-2">
        <button
          onClick={handleCreateDemo}
          className="px-2 py-1 text-xs bg-slate-700 hover:bg-slate-600 text-white rounded transition-colors"
        >
          Create Demo
        </button>
        <button
          onClick={handleToggleCycle}
          className={`px-2 py-1 text-xs rounded transition-colors ${
            cycleActive 
              ? 'bg-orange-600 hover:bg-orange-500 text-white' 
              : 'bg-slate-700 hover:bg-slate-600 text-white'
          }`}
        >
          {cycleActive ? 'Stop Cycle' : 'Start Cycle'}
        </button>
        <button
          onClick={handleClear}
          className="px-2 py-1 text-xs bg-red-700 hover:bg-red-600 text-white rounded transition-colors"
        >
          Clear
        </button>
      </div>
    </div>
  );
}
