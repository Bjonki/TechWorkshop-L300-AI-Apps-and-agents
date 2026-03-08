/**
 * Health Weather Indicator Component
 * 
 * Visual indicator component that shows system health state
 * using weather metaphor visuals. Can be used across all views.
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import {
  WEATHER_OVERLAYS,
  HEALTH_STATUS_STYLES,
  ANIMATION_PRESETS,
} from '@/lib/visual-theme';

// ============================================================
// TYPES
// ============================================================

export type HealthWeatherLevel = 'clear' | 'cloudy' | 'stormy' | 'corrupted';

export interface HealthWeatherIndicatorProps {
  level: HealthWeatherLevel;
  showLabel?: boolean;
  showIcon?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

// ============================================================
// WEATHER ICONS & LABELS
// ============================================================

const WEATHER_ICONS: Record<HealthWeatherLevel, string> = {
  clear: '☀️',
  cloudy: '⛅',
  stormy: '⛈️',
  corrupted: '🔥',
};

const WEATHER_LABELS: Record<HealthWeatherLevel, string> = {
  clear: 'All Clear',
  cloudy: 'Minor Issues',
  stormy: 'Degraded',
  corrupted: 'Critical',
};

const WEATHER_DESCRIPTIONS: Record<HealthWeatherLevel, string> = {
  clear: 'All systems nominal',
  cloudy: 'Some warnings detected',
  stormy: 'Performance degraded',
  corrupted: 'Critical failures',
};

// ============================================================
// COMPONENT
// ============================================================

export function HealthWeatherIndicator({
  level,
  showLabel = true,
  showIcon = true,
  size = 'md',
  className,
}: HealthWeatherIndicatorProps) {
  const weather = WEATHER_OVERLAYS[level];
  const statusStyle = level === 'clear' ? HEALTH_STATUS_STYLES.healthy :
                      level === 'cloudy' ? HEALTH_STATUS_STYLES.degraded :
                      level === 'stormy' ? HEALTH_STATUS_STYLES.degraded :
                      HEALTH_STATUS_STYLES.critical;
  
  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-base px-4 py-2',
  };
  
  const iconSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-xl',
  };
  
  // Animation class for non-clear states
  const animationClass = level === 'corrupted' ? ANIMATION_PRESETS.pulse.cssClass :
                         level === 'stormy' ? ANIMATION_PRESETS.pulseSlow.cssClass :
                         '';
  
  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 rounded-full',
        'border transition-all duration-300',
        sizeClasses[size],
        animationClass,
        className
      )}
      style={{
        backgroundColor: `${statusStyle.cssColor}15`,
        borderColor: `${statusStyle.cssColor}40`,
      }}
      title={WEATHER_DESCRIPTIONS[level]}
    >
      {showIcon && (
        <span className={iconSizes[size]}>{WEATHER_ICONS[level]}</span>
      )}
      {showLabel && (
        <span 
          className="font-medium"
          style={{ color: statusStyle.cssColor }}
        >
          {WEATHER_LABELS[level]}
        </span>
      )}
    </div>
  );
}

// ============================================================
// WEATHER OVERLAY COMPONENT (for Kingdom/Council backgrounds)
// ============================================================

export interface WeatherOverlayProps {
  level: HealthWeatherLevel;
  className?: string;
}

export function WeatherOverlay({ level, className }: WeatherOverlayProps) {
  const weather = WEATHER_OVERLAYS[level];
  
  if (weather.ambientOpacity === 0) return null;
  
  return (
    <div 
      className={cn(
        'absolute inset-0 pointer-events-none transition-opacity duration-1000',
        className
      )}
      style={{
        backgroundColor: weather.cssOverlay,
      }}
    >
      {/* Fog effect */}
      {weather.fogDensity > 0 && (
        <>
          <div 
            className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b"
            style={{
              background: `linear-gradient(to bottom, ${weather.cssOverlay}, transparent)`,
              opacity: weather.fogDensity * 2,
            }}
          />
          <div 
            className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t"
            style={{
              background: `linear-gradient(to top, ${weather.cssOverlay}, transparent)`,
              opacity: weather.fogDensity * 1.5,
            }}
          />
        </>
      )}
      
      {/* Particle effects based on type */}
      {weather.particleType === 'sparkle' && (
        <div className="weather-particles-sparkle">
          <div className="absolute w-1 h-1 bg-yellow-400/20 rounded-full animate-float" 
               style={{ top: '20%', left: '15%', animationDelay: '0s' }} />
          <div className="absolute w-0.5 h-0.5 bg-purple-400/15 rounded-full animate-float" 
               style={{ top: '40%', left: '70%', animationDelay: '1s' }} />
          <div className="absolute w-1 h-1 bg-yellow-400/15 rounded-full animate-float" 
               style={{ top: '70%', left: '30%', animationDelay: '2s' }} />
        </div>
      )}
      
      {weather.particleType === 'embers' && (
        <div className="weather-particles-embers">
          <div className="absolute w-1.5 h-1.5 bg-red-500/30 rounded-full animate-float-up" 
               style={{ bottom: '10%', left: '20%', animationDelay: '0s' }} />
          <div className="absolute w-1 h-1 bg-orange-500/25 rounded-full animate-float-up" 
               style={{ bottom: '5%', left: '60%', animationDelay: '0.5s' }} />
          <div className="absolute w-1.5 h-1.5 bg-red-400/20 rounded-full animate-float-up" 
               style={{ bottom: '15%', left: '80%', animationDelay: '1s' }} />
        </div>
      )}
      
      {weather.particleType === 'storm' && (
        <div className="weather-particles-storm opacity-30">
          <div className="absolute w-0.5 h-8 bg-slate-400/20 rotate-12 animate-rain" 
               style={{ top: '0%', left: '25%', animationDelay: '0s' }} />
          <div className="absolute w-0.5 h-6 bg-slate-400/15 rotate-12 animate-rain" 
               style={{ top: '0%', left: '55%', animationDelay: '0.3s' }} />
          <div className="absolute w-0.5 h-10 bg-slate-400/20 rotate-12 animate-rain" 
               style={{ top: '0%', left: '75%', animationDelay: '0.6s' }} />
        </div>
      )}
    </div>
  );
}

// ============================================================
// HEALTH BAR COMPONENT
// ============================================================

export interface HealthBarProps {
  value: number; // 0-100
  maxValue?: number;
  showValue?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function HealthBar({
  value,
  maxValue = 100,
  showValue = false,
  size = 'md',
  className,
}: HealthBarProps) {
  const percentage = Math.min(100, Math.max(0, (value / maxValue) * 100));
  
  // Color based on percentage
  const getColor = () => {
    if (percentage >= 70) return HEALTH_STATUS_STYLES.healthy.cssColor;
    if (percentage >= 40) return HEALTH_STATUS_STYLES.degraded.cssColor;
    return HEALTH_STATUS_STYLES.critical.cssColor;
  };
  
  const heights = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
  };
  
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div 
        className={cn(
          'flex-1 bg-slate-800 rounded-full overflow-hidden',
          heights[size]
        )}
      >
        <div 
          className={cn(
            'h-full rounded-full transition-all duration-500',
            percentage < 30 && ANIMATION_PRESETS.pulseSlow.cssClass
          )}
          style={{
            width: `${percentage}%`,
            backgroundColor: getColor(),
          }}
        />
      </div>
      {showValue && (
        <span 
          className="text-xs font-medium tabular-nums"
          style={{ color: getColor() }}
        >
          {Math.round(percentage)}%
        </span>
      )}
    </div>
  );
}

// ============================================================
// ACTIVITY PULSE INDICATOR
// ============================================================

export interface ActivityPulseProps {
  isActive: boolean;
  status?: 'idle' | 'active' | 'busy' | 'processing';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ActivityPulse({
  isActive,
  status = 'active',
  size = 'md',
  className,
}: ActivityPulseProps) {
  const statusColors: Record<string, string> = {
    idle: '#6b7280',
    active: '#22c55e',
    busy: '#f59e0b',
    processing: '#3b82f6',
  };
  
  const sizes = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4',
  };
  
  const color = statusColors[status];
  
  return (
    <div className={cn('relative', sizes[size], className)}>
      {/* Core dot */}
      <div 
        className={cn(
          'absolute inset-0 rounded-full',
          isActive && 'animate-pulse'
        )}
        style={{ backgroundColor: color }}
      />
      
      {/* Pulse ring for active state */}
      {isActive && status !== 'idle' && (
        <div 
          className="absolute inset-0 rounded-full animate-ping opacity-30"
          style={{ backgroundColor: color }}
        />
      )}
    </div>
  );
}

export default HealthWeatherIndicator;
