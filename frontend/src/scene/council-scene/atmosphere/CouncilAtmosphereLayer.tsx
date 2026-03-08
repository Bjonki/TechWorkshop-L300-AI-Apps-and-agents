/**
 * Council Atmosphere Layer
 * 
 * Unified atmosphere system that combines all visual effects:
 * - Ambient particles
 * - Environmental glow
 * - Transition effects
 * 
 * This is the main component to use in TacticalCouncilScene.
 */

'use client';

import React, { useRef, useEffect, useMemo, forwardRef, useImperativeHandle } from 'react';
import { cn } from '@/lib/utils';
import { AmbientParticles } from './AmbientParticles';
import { EnvironmentalGlow } from './EnvironmentalGlow';
import { TransitionEffects, TransitionEffectsHandle } from './TransitionEffects';
import { 
  AtmosphereConfig, 
  DEFAULT_ATMOSPHERE_CONFIG,
  detectPerformancePreset,
  ATMOSPHERE_PRESETS,
  mergeAtmosphereConfig,
} from './AtmosphereConfig';

// ============================================================
// TYPES
// ============================================================

export interface CouncilAtmosphereHandle {
  /** Trigger prompt submission flash effect */
  onPromptSubmit: () => void;
  /** Trigger agent activation ripple */
  onAgentActivate: (position?: 'left' | 'center' | 'right') => void;
  /** Trigger advisory reveal shimmer */
  onAdvisoryReveal: () => void;
  /** Trigger state change effect */
  onStateChange: (state: 'thinking' | 'responding' | 'complete') => void;
}

export interface CouncilAtmosphereLayerProps {
  /** Custom atmosphere configuration */
  config?: Partial<AtmosphereConfig>;
  /** Use a preset configuration */
  preset?: 'full' | 'reduced' | 'minimal' | 'none' | 'auto';
  /** Current council state */
  councilState?: 'idle' | 'thinking' | 'responding' | 'complete';
  /** Active speaking agent ID */
  activeAgentId?: string;
  /** Whether atmosphere is enabled */
  enabled?: boolean;
  /** Additional className */
  className?: string;
}

// ============================================================
// COMPONENT
// ============================================================

export const CouncilAtmosphereLayer = forwardRef<
  CouncilAtmosphereHandle,
  CouncilAtmosphereLayerProps
>(function CouncilAtmosphereLayer(
  {
    config: customConfig,
    preset = 'auto',
    councilState = 'idle',
    activeAgentId,
    enabled = true,
    className,
  },
  ref
) {
  const transitionRef = useRef<TransitionEffectsHandle>(null);
  const prevStateRef = useRef<string>(councilState);
  
  // Resolve configuration
  const resolvedConfig = useMemo(() => {
    if (!enabled) return ATMOSPHERE_PRESETS.none;
    
    // Get base config from preset
    let baseConfig: AtmosphereConfig;
    if (preset === 'auto') {
      const detectedPreset = detectPerformancePreset();
      baseConfig = ATMOSPHERE_PRESETS[detectedPreset];
    } else {
      baseConfig = ATMOSPHERE_PRESETS[preset];
    }
    
    // Merge with custom config
    if (customConfig) {
      return mergeAtmosphereConfig({ ...baseConfig, ...customConfig });
    }
    
    return baseConfig;
  }, [enabled, preset, customConfig]);
  
  // Auto-trigger state change effects
  useEffect(() => {
    if (councilState !== prevStateRef.current && councilState !== 'idle') {
      transitionRef.current?.triggerStateChange(councilState);
    }
    prevStateRef.current = councilState;
  }, [councilState]);
  
  // Expose effect triggers
  useImperativeHandle(ref, () => ({
    onPromptSubmit: () => {
      transitionRef.current?.triggerPromptFlash();
    },
    onAgentActivate: (position) => {
      transitionRef.current?.triggerAgentRipple(position);
    },
    onAdvisoryReveal: () => {
      transitionRef.current?.triggerAdvisoryShimmer();
    },
    onStateChange: (state) => {
      transitionRef.current?.triggerStateChange(state);
    },
  }), []);
  
  if (!enabled) {
    return null;
  }
  
  return (
    <div 
      className={cn(
        'absolute inset-0 pointer-events-none z-5',
        className
      )}
      aria-hidden="true"
    >
      {/* Layer 1: Environmental glow (lowest) */}
      <EnvironmentalGlow
        glowConfig={resolvedConfig.glow}
        ambientConfig={resolvedConfig.ambient}
        councilState={councilState}
        activeAgentId={activeAgentId}
      />
      
      {/* Layer 2: Ambient particles */}
      <AmbientParticles
        config={resolvedConfig.particles}
        councilState={councilState}
      />
      
      {/* Layer 3: Transition effects (top) */}
      <TransitionEffects
        ref={transitionRef}
        config={resolvedConfig.transitions}
        arcaneColor={resolvedConfig.glow.arcaneColor}
        goldColor={resolvedConfig.glow.goldColor}
      />
    </div>
  );
});

export default CouncilAtmosphereLayer;
