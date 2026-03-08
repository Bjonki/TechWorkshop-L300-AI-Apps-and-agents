'use client';

/**
 * Health Status Indicator
 * 
 * Compact UI component that displays current system health state.
 * Provides operational meaning for the weather metaphor.
 * 
 * Part of Phase 4.6 (Weather/Environment Layer).
 * 
 * FEATURES:
 * - Current health state with icon
 * - Short operational description
 * - Severity badge (if applicable)
 * - Smooth state transitions
 * - Expandable details (optional)
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sun,
  Cloud,
  CloudRain,
  CloudLightning,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Activity,
  Clock,
} from 'lucide-react';
import {
  HealthWeatherState,
  SystemHealthState,
  HealthStateDefinition,
  HEALTH_STATE_DEFINITIONS,
  getGlobalHealthState,
  getCurrentHealthDefinition,
} from '@/lib/world-health-weather';

// ============================================================
// ICON MAPPING
// ============================================================

function getWeatherIcon(state: HealthWeatherState, size: number = 20) {
  const props = { size, className: 'flex-shrink-0' };
  
  switch (state) {
    case 'CLEAR':
      return <Sun {...props} className="text-green-400" />;
    case 'FOGGY':
      return <Cloud {...props} className="text-gray-400" />;
    case 'RAIN':
      return <CloudRain {...props} className="text-blue-400" />;
    case 'STORM':
      return <CloudLightning {...props} className="text-red-400" />;
    case 'AURORA':
      return <Sparkles {...props} className="text-purple-400" />;
    default:
      return <Activity {...props} className="text-gray-400" />;
  }
}

function getStateColor(state: HealthWeatherState): string {
  switch (state) {
    case 'CLEAR':
      return 'text-green-400';
    case 'FOGGY':
      return 'text-gray-400';
    case 'RAIN':
      return 'text-blue-400';
    case 'STORM':
      return 'text-red-400';
    case 'AURORA':
      return 'text-purple-400';
    default:
      return 'text-gray-400';
  }
}

function getStateBgColor(state: HealthWeatherState): string {
  switch (state) {
    case 'CLEAR':
      return 'bg-green-500/10 border-green-500/30';
    case 'FOGGY':
      return 'bg-gray-500/10 border-gray-500/30';
    case 'RAIN':
      return 'bg-blue-500/10 border-blue-500/30';
    case 'STORM':
      return 'bg-red-500/10 border-red-500/30';
    case 'AURORA':
      return 'bg-purple-500/10 border-purple-500/30';
    default:
      return 'bg-gray-500/10 border-gray-500/30';
  }
}

// ============================================================
// COMPACT HEALTH INDICATOR
// ============================================================

interface HealthStatusIndicatorProps {
  /** Show expanded details by default */
  expanded?: boolean;
  /** Allow expanding/collapsing */
  collapsible?: boolean;
  /** Update interval in ms */
  updateInterval?: number;
  /** Custom class name */
  className?: string;
}

export function HealthStatusIndicator({
  expanded: initialExpanded = false,
  collapsible = true,
  updateInterval = 500,
  className = '',
}: HealthStatusIndicatorProps) {
  const [healthState, setHealthState] = useState<SystemHealthState>(getGlobalHealthState());
  const [definition, setDefinition] = useState<HealthStateDefinition>(getCurrentHealthDefinition());
  const [isExpanded, setIsExpanded] = useState(initialExpanded);
  
  // Poll for state updates
  useEffect(() => {
    const interval = setInterval(() => {
      setHealthState(getGlobalHealthState());
      setDefinition(getCurrentHealthDefinition());
    }, updateInterval);
    
    return () => clearInterval(interval);
  }, [updateInterval]);
  
  const timeSinceChange = Math.floor((Date.now() - healthState.lastChanged) / 1000);
  
  return (
    <motion.div
      className={`
        backdrop-blur-md rounded-lg border shadow-lg
        ${getStateBgColor(healthState.weatherState)}
        ${className}
      `}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Compact Header */}
      <button
        onClick={() => collapsible && setIsExpanded(!isExpanded)}
        disabled={!collapsible}
        className={`
          w-full flex items-center gap-3 px-4 py-3
          ${collapsible ? 'hover:bg-white/5 cursor-pointer' : 'cursor-default'}
          transition-colors
        `}
      >
        {/* Weather Icon */}
        <div className="relative">
          {getWeatherIcon(healthState.weatherState, 24)}
          {healthState.severity && (
            <span className={`
              absolute -bottom-1 -right-1 w-2 h-2 rounded-full
              ${healthState.severity === 'high' ? 'bg-red-500' : 
                healthState.severity === 'medium' ? 'bg-yellow-500' : 'bg-gray-500'}
            `} />
          )}
        </div>
        
        {/* State Label */}
        <div className="flex-1 text-left">
          <div className={`text-sm font-medium ${getStateColor(healthState.weatherState)}`}>
            {healthState.label}
          </div>
          <div className="text-xs text-gray-400">
            {healthState.description}
          </div>
        </div>
        
        {/* Expand Toggle */}
        {collapsible && (
          <div className="text-gray-500">
            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>
        )}
      </button>
      
      {/* Expanded Details */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-3 space-y-2 border-t border-white/10">
              {/* Operational Meaning */}
              <div className="pt-2">
                <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                  Operational Meaning
                </div>
                <div className="text-sm text-gray-300">
                  {definition.meaning}
                </div>
              </div>
              
              {/* Time Since Change */}
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Clock size={12} />
                <span>
                  {timeSinceChange < 60 
                    ? `${timeSinceChange}s ago`
                    : timeSinceChange < 3600
                    ? `${Math.floor(timeSinceChange / 60)}m ago`
                    : `${Math.floor(timeSinceChange / 3600)}h ago`
                  }
                </span>
                {healthState.source && (
                  <span className="opacity-60">• {healthState.source}</span>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ============================================================
// MINIMAL HEALTH BADGE
// ============================================================

interface HealthBadgeProps {
  /** Size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Show label */
  showLabel?: boolean;
  /** Custom class */
  className?: string;
}

export function HealthBadge({
  size = 'md',
  showLabel = true,
  className = '',
}: HealthBadgeProps) {
  const [healthState, setHealthState] = useState<SystemHealthState>(getGlobalHealthState());
  
  useEffect(() => {
    const interval = setInterval(() => {
      setHealthState(getGlobalHealthState());
    }, 500);
    
    return () => clearInterval(interval);
  }, []);
  
  const iconSize = size === 'sm' ? 14 : size === 'md' ? 18 : 22;
  const padding = size === 'sm' ? 'px-2 py-1' : size === 'md' ? 'px-3 py-1.5' : 'px-4 py-2';
  const textSize = size === 'sm' ? 'text-xs' : size === 'md' ? 'text-sm' : 'text-base';
  
  return (
    <motion.div
      className={`
        inline-flex items-center gap-2 rounded-full border backdrop-blur-sm
        ${getStateBgColor(healthState.weatherState)}
        ${padding}
        ${className}
      `}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      key={healthState.weatherState}
    >
      {getWeatherIcon(healthState.weatherState, iconSize)}
      {showLabel && (
        <span className={`${textSize} font-medium ${getStateColor(healthState.weatherState)}`}>
          {healthState.weatherState}
        </span>
      )}
    </motion.div>
  );
}

// ============================================================
// WEATHER DEMO CONTROLS (for development)
// ============================================================

interface WeatherDemoControlsProps {
  className?: string;
}

export function WeatherDemoControls({ className = '' }: WeatherDemoControlsProps) {
  const [healthState, setHealthState] = useState<SystemHealthState>(getGlobalHealthState());
  
  // Import these dynamically to avoid SSR issues
  const { setDemoWeather, startDemoWeatherCycle, stopDemoWeatherCycle } = require('@/lib/world-health-weather');
  
  useEffect(() => {
    const interval = setInterval(() => {
      setHealthState(getGlobalHealthState());
    }, 500);
    return () => clearInterval(interval);
  }, []);
  
  const states: HealthWeatherState[] = ['CLEAR', 'FOGGY', 'RAIN', 'STORM', 'AURORA'];
  
  return (
    <div className={`p-4 bg-gray-900/80 backdrop-blur rounded-lg border border-gray-700 ${className}`}>
      <div className="text-xs text-gray-500 uppercase tracking-wide mb-3">
        Weather Demo Controls
      </div>
      
      {/* State Buttons */}
      <div className="flex flex-wrap gap-2 mb-3">
        {states.map(state => (
          <button
            key={state}
            onClick={() => setDemoWeather(state)}
            className={`
              px-3 py-1.5 rounded text-xs font-medium transition-colors
              ${healthState.weatherState === state 
                ? getStateBgColor(state) + ' ' + getStateColor(state)
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }
            `}
          >
            {HEALTH_STATE_DEFINITIONS[state].icon} {state}
          </button>
        ))}
      </div>
      
      {/* Cycle Controls */}
      <div className="flex gap-2">
        <button
          onClick={() => startDemoWeatherCycle(6000)}
          className="px-3 py-1.5 rounded text-xs bg-blue-600 hover:bg-blue-500 text-white"
        >
          Start Cycle
        </button>
        <button
          onClick={() => stopDemoWeatherCycle()}
          className="px-3 py-1.5 rounded text-xs bg-gray-700 hover:bg-gray-600 text-white"
        >
          Stop
        </button>
      </div>
    </div>
  );
}

export default HealthStatusIndicator;
