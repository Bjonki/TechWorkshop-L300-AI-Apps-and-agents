/**
 * Transition Effects
 * 
 * Event-triggered visual effects for council interactions:
 * - Prompt submission flash
 * - Agent activation ripple
 * - Advisory reveal shimmer
 * 
 * Uses imperative trigger pattern for one-shot effects.
 */

'use client';

import React, { 
  useImperativeHandle, 
  forwardRef, 
  useState, 
  useCallback,
  useRef,
} from 'react';
import { cn } from '@/lib/utils';
import { TransitionConfig } from './AtmosphereConfig';

// ============================================================
// TYPES
// ============================================================

export interface TransitionEffectsHandle {
  /** Trigger prompt submission effect */
  triggerPromptFlash: () => void;
  /** Trigger agent activation effect */
  triggerAgentRipple: (position?: 'left' | 'center' | 'right') => void;
  /** Trigger advisory reveal effect */
  triggerAdvisoryShimmer: () => void;
  /** Trigger state change effect */
  triggerStateChange: (state: 'thinking' | 'responding' | 'complete') => void;
}

interface TransitionEffectsProps {
  /** Transition configuration */
  config: TransitionConfig;
  /** Color for arcane effects */
  arcaneColor?: string;
  /** Color for gold effects */
  goldColor?: string;
  /** Additional className */
  className?: string;
}

interface ActiveEffect {
  id: number;
  type: 'flash' | 'ripple' | 'shimmer' | 'state';
  position?: 'left' | 'center' | 'right';
  color?: string;
}

// ============================================================
// COMPONENT
// ============================================================

export const TransitionEffects = forwardRef<
  TransitionEffectsHandle,
  TransitionEffectsProps
>(function TransitionEffects(
  { 
    config, 
    arcaneColor = '#8b5cf6',
    goldColor = '#d4a853',
    className 
  },
  ref
) {
  const [effects, setEffects] = useState<ActiveEffect[]>([]);
  const effectIdRef = useRef(0);
  
  // Add and automatically remove effects
  const addEffect = useCallback((effect: Omit<ActiveEffect, 'id'>) => {
    if (!config.enabled) return;
    
    const id = ++effectIdRef.current;
    setEffects(prev => [...prev, { ...effect, id }]);
    
    // Auto-remove after duration
    setTimeout(() => {
      setEffects(prev => prev.filter(e => e.id !== id));
    }, config.duration + 100);
  }, [config.enabled, config.duration]);
  
  // Expose trigger methods
  useImperativeHandle(ref, () => ({
    triggerPromptFlash: () => {
      if (config.promptFlash) {
        addEffect({ type: 'flash', color: goldColor });
      }
    },
    
    triggerAgentRipple: (position = 'center') => {
      if (config.agentRipple) {
        addEffect({ type: 'ripple', position, color: arcaneColor });
      }
    },
    
    triggerAdvisoryShimmer: () => {
      if (config.advisoryShimmer) {
        addEffect({ type: 'shimmer', color: goldColor });
      }
    },
    
    triggerStateChange: (state) => {
      const color = state === 'thinking' ? arcaneColor 
        : state === 'responding' ? goldColor 
        : '#10b981';
      addEffect({ type: 'state', color });
    },
  }), [config, arcaneColor, goldColor, addEffect]);
  
  if (!config.enabled || effects.length === 0) {
    return null;
  }
  
  // Calculate ripple position
  const getRipplePosition = (position?: 'left' | 'center' | 'right') => {
    switch (position) {
      case 'left': return '25%';
      case 'right': return '75%';
      default: return '50%';
    }
  };
  
  return (
    <div 
      className={cn('absolute inset-0 pointer-events-none overflow-hidden', className)}
      aria-hidden="true"
    >
      {effects.map((effect) => {
        switch (effect.type) {
          case 'flash':
            return (
              <div
                key={effect.id}
                className="absolute inset-0 animate-flash"
                style={{
                  background: `radial-gradient(ellipse at center bottom,
                    ${effect.color}40 0%,
                    transparent 50%
                  )`,
                  '--duration': `${config.duration}ms`,
                } as React.CSSProperties}
              />
            );
          
          case 'ripple':
            return (
              <div
                key={effect.id}
                className="absolute top-1/2 transform -translate-y-1/2 animate-ripple"
                style={{
                  left: getRipplePosition(effect.position),
                  width: 200,
                  height: 200,
                  marginLeft: -100,
                  marginTop: -100,
                  borderRadius: '50%',
                  border: `2px solid ${effect.color}`,
                  boxShadow: `0 0 20px ${effect.color}40, inset 0 0 20px ${effect.color}20`,
                  '--duration': `${config.duration}ms`,
                } as React.CSSProperties}
              />
            );
          
          case 'shimmer':
            return (
              <div
                key={effect.id}
                className="absolute inset-x-0 bottom-0 h-1/3 animate-shimmer"
                style={{
                  background: `linear-gradient(to top,
                    ${effect.color}20 0%,
                    ${effect.color}10 50%,
                    transparent 100%
                  )`,
                  '--duration': `${config.duration}ms`,
                } as React.CSSProperties}
              />
            );
          
          case 'state':
            return (
              <div
                key={effect.id}
                className="absolute inset-0 animate-state-pulse"
                style={{
                  background: `radial-gradient(ellipse at center,
                    ${effect.color}15 0%,
                    transparent 60%
                  )`,
                  '--duration': `${config.duration}ms`,
                } as React.CSSProperties}
              />
            );
          
          default:
            return null;
        }
      })}
      
      {/* Inline keyframes */}
      <style jsx>{`
        @keyframes flash {
          0% { opacity: 0; }
          20% { opacity: 1; }
          100% { opacity: 0; }
        }
        
        @keyframes ripple {
          0% { 
            transform: translate(-50%, -50%) scale(0.3); 
            opacity: 1; 
          }
          100% { 
            transform: translate(-50%, -50%) scale(2); 
            opacity: 0; 
          }
        }
        
        @keyframes shimmer {
          0% { 
            opacity: 0;
            transform: translateY(20px);
          }
          30% { 
            opacity: 1;
            transform: translateY(0);
          }
          100% { 
            opacity: 0;
            transform: translateY(-10px);
          }
        }
        
        @keyframes state-pulse {
          0% { 
            opacity: 0;
            transform: scale(0.8);
          }
          30% { 
            opacity: 1;
            transform: scale(1);
          }
          100% { 
            opacity: 0;
            transform: scale(1.1);
          }
        }
        
        .animate-flash {
          animation: flash var(--duration, 400ms) ease-out forwards;
        }
        
        .animate-ripple {
          animation: ripple var(--duration, 400ms) ease-out forwards;
        }
        
        .animate-shimmer {
          animation: shimmer var(--duration, 400ms) ease-out forwards;
        }
        
        .animate-state-pulse {
          animation: state-pulse var(--duration, 400ms) ease-out forwards;
        }
      `}</style>
    </div>
  );
});

export default TransitionEffects;
