/**
 * Council Visual Helpers
 * 
 * Styling utilities for Council view components.
 * Provides consistent, domain-themed styling for panels, cards, and interactions.
 */

import {
  DOMAIN_THEMES,
  PANEL_STYLES,
  HEALTH_STATUS_STYLES,
  ANIMATION_PRESETS,
  getPanelClasses,
  DomainTheme,
} from './visual-theme';

// ============================================================
// COUNCIL MEMBER STYLING
// ============================================================

export interface CouncilMemberStyle {
  containerClasses: string;
  borderStyle: string;
  backgroundStyle: string;
  glowStyle: string;
  textColor: string;
  accentColor: string;
}

/**
 * Get computed styles for a council member card
 */
export function getCouncilMemberStyle(
  domain: string,
  isHighlighted: boolean = false,
  isResponding: boolean = false,
  position: 'left' | 'center' | 'right' = 'center'
): CouncilMemberStyle {
  const theme = DOMAIN_THEMES[domain] || DOMAIN_THEMES.neutral;
  
  // Base container classes
  const containerClasses = [
    'relative',
    'flex flex-col items-center',
    'transition-all duration-300',
    isHighlighted ? 'scale-105 z-20' : 'z-10',
    isResponding ? 'animate-pulse-slow' : '',
  ].filter(Boolean).join(' ');
  
  // Border with domain color
  const borderStyle = `border: 2px solid ${theme.border}`;
  
  // Background with domain tint
  const backgroundStyle = isHighlighted 
    ? `background: linear-gradient(135deg, ${theme.bg}, rgba(30, 41, 59, 0.9))`
    : `background: rgba(30, 41, 59, 0.8)`;
  
  // Glow effect for responding state
  const glowStyle = isResponding
    ? `box-shadow: 0 0 30px ${theme.bg}, 0 0 60px ${theme.bg.replace('0.15', '0.05')}`
    : isHighlighted
    ? `box-shadow: 0 0 20px ${theme.bg}`
    : '';
  
  return {
    containerClasses,
    borderStyle,
    backgroundStyle,
    glowStyle,
    textColor: theme.text,
    accentColor: theme.text,
  };
}

// ============================================================
// SPEECH BUBBLE STYLING
// ============================================================

export interface SpeechBubbleStyle {
  containerClasses: string;
  backgroundGradient: string;
  borderColor: string;
  tailDirection: 'left' | 'right' | 'center';
  animationClass: string;
}

/**
 * Get computed styles for a speech bubble
 */
export function getSpeechBubbleStyle(
  domain: string,
  position: 'left' | 'center' | 'right' = 'center',
  priority: 'low' | 'normal' | 'high' = 'normal',
  isNew: boolean = false
): SpeechBubbleStyle {
  const theme = DOMAIN_THEMES[domain] || DOMAIN_THEMES.neutral;
  
  // Tail direction based on position
  const tailDirection = position;
  
  // Container classes
  const containerClasses = [
    getPanelClasses('card'),
    'p-4',
    isNew ? 'animate-fade-in' : '',
    priority === 'high' ? 'ring-1 ring-kingdom-gold/30' : '',
  ].filter(Boolean).join(' ');
  
  // Background gradient with domain tint
  const backgroundGradient = `linear-gradient(135deg, ${theme.bg} 0%, rgba(30, 41, 59, 0.95) 100%)`;
  
  // Animation for new insights
  const animationClass = isNew ? ANIMATION_PRESETS.breathe.cssClass : '';
  
  return {
    containerClasses,
    backgroundGradient,
    borderColor: theme.border,
    tailDirection,
    animationClass,
  };
}

// ============================================================
// COUNCIL CHAMBER STYLING
// ============================================================

export interface ChamberAmbientStyle {
  glowGradient: string;
  particleOpacity: number;
  floorGradient: string;
  weatherOverlay: string;
}

/**
 * Get ambient styling for the council chamber
 */
export function getChamberAmbientStyle(
  systemHealth: 'healthy' | 'degraded' | 'critical' | 'offline' = 'healthy',
  isSessionActive: boolean = true
): ChamberAmbientStyle {
  const healthStyle = HEALTH_STATUS_STYLES[systemHealth];
  
  // Glow intensity based on health
  const glowIntensity = systemHealth === 'healthy' ? 0.4 :
                        systemHealth === 'degraded' ? 0.3 :
                        systemHealth === 'critical' ? 0.5 : 0.2;
  
  // Central glow gradient
  const glowColor = systemHealth === 'critical' 
    ? 'rgba(239, 68, 68, 0.15)' 
    : 'rgba(139, 92, 246, 0.15)';
  
  const glowGradient = `radial-gradient(ellipse at center, ${glowColor} 0%, transparent 70%)`;
  
  // Particles only when active and healthy
  const particleOpacity = isSessionActive && systemHealth !== 'offline' ? 0.3 : 0;
  
  // Floor gradient
  const floorGradient = 'linear-gradient(to top, rgba(15, 23, 42, 0.5) 0%, transparent 100%)';
  
  // Weather overlay for degraded/critical
  const weatherOverlay = systemHealth === 'critical' 
    ? 'rgba(127, 29, 29, 0.08)'
    : systemHealth === 'degraded'
    ? 'rgba(146, 64, 14, 0.05)'
    : 'transparent';
  
  return {
    glowGradient,
    particleOpacity,
    floorGradient,
    weatherOverlay,
  };
}

// ============================================================
// PANEL HIERARCHY
// ============================================================

export interface PanelHierarchyStyle {
  level: 1 | 2 | 3;
  classes: string;
  zIndex: number;
  borderWeight: string;
}

/**
 * Get panel styles based on hierarchy level
 * Level 1 = Primary (main content)
 * Level 2 = Secondary (details, sidebars)
 * Level 3 = Tertiary (tooltips, dropdowns)
 */
export function getPanelHierarchyStyle(level: 1 | 2 | 3): PanelHierarchyStyle {
  switch (level) {
    case 1:
      return {
        level: 1,
        classes: getPanelClasses('elevated'),
        zIndex: 10,
        borderWeight: 'border-2',
      };
    case 2:
      return {
        level: 2,
        classes: getPanelClasses('card'),
        zIndex: 5,
        borderWeight: 'border',
      };
    case 3:
      return {
        level: 3,
        classes: getPanelClasses('inline'),
        zIndex: 20,
        borderWeight: 'border',
      };
  }
}

// ============================================================
// COUNCIL IDENTITY BADGES
// ============================================================

export interface CouncilIdentityBadge {
  icon: string;
  label: string;
  colorClasses: string;
  borderClasses: string;
}

export const COUNCIL_IDENTITY_BADGES: Record<string, CouncilIdentityBadge> = {
  coordinator: {
    icon: '👑',
    label: 'Coordinator',
    colorClasses: 'text-yellow-400 bg-yellow-400/10',
    borderClasses: 'border-yellow-400/30',
  },
  strategist: {
    icon: '🎯',
    label: 'Strategist',
    colorClasses: 'text-purple-400 bg-purple-400/10',
    borderClasses: 'border-purple-400/30',
  },
  executor: {
    icon: '🔨',
    label: 'Executor',
    colorClasses: 'text-amber-400 bg-amber-400/10',
    borderClasses: 'border-amber-400/30',
  },
  observer: {
    icon: '👁️',
    label: 'Observer',
    colorClasses: 'text-blue-400 bg-blue-400/10',
    borderClasses: 'border-blue-400/30',
  },
} as const;

/**
 * Get identity badge style for a council role
 */
export function getCouncilIdentityBadge(role: string): CouncilIdentityBadge {
  return COUNCIL_IDENTITY_BADGES[role] || {
    icon: '◆',
    label: role.charAt(0).toUpperCase() + role.slice(1),
    colorClasses: 'text-slate-400 bg-slate-400/10',
    borderClasses: 'border-slate-400/30',
  };
}

// ============================================================
// INSIGHT PRIORITY STYLING
// ============================================================

export interface InsightPriorityStyle {
  ringClasses: string;
  iconClasses: string;
  labelClasses: string;
  animation: string;
}

export const INSIGHT_PRIORITY_STYLES: Record<string, InsightPriorityStyle> = {
  low: {
    ringClasses: '',
    iconClasses: 'text-slate-400',
    labelClasses: 'text-slate-500',
    animation: '',
  },
  normal: {
    ringClasses: '',
    iconClasses: 'text-blue-400',
    labelClasses: 'text-blue-400/80',
    animation: '',
  },
  high: {
    ringClasses: 'ring-1 ring-amber-400/30',
    iconClasses: 'text-amber-400',
    labelClasses: 'text-amber-400/80',
    animation: ANIMATION_PRESETS.breathe.cssClass,
  },
  urgent: {
    ringClasses: 'ring-2 ring-red-400/40',
    iconClasses: 'text-red-400',
    labelClasses: 'text-red-400/80',
    animation: ANIMATION_PRESETS.pulseSlow.cssClass,
  },
} as const;

/**
 * Get insight styling based on priority
 */
export function getInsightPriorityStyle(priority: string): InsightPriorityStyle {
  return INSIGHT_PRIORITY_STYLES[priority] || INSIGHT_PRIORITY_STYLES.normal;
}

// ============================================================
// RESPONSIVE COUNCIL LAYOUT
// ============================================================

export interface CouncilLayoutConfig {
  chamberMinHeight: string;
  memberCardWidth: {
    center: string;
    side: string;
  };
  avatarSize: {
    center: string;
    side: string;
  };
  speechBubbleWidth: {
    center: string;
    side: string;
  };
  gap: string;
}

export const COUNCIL_LAYOUT: CouncilLayoutConfig = {
  chamberMinHeight: '600px',
  memberCardWidth: {
    center: '320px',
    side: '280px',
  },
  avatarSize: {
    center: '112px', // 28 * 4
    side: '80px',     // 20 * 4
  },
  speechBubbleWidth: {
    center: '360px',
    side: '300px',
  },
  gap: '32px',
};

// ============================================================
// CSS CLASS UTILITIES
// ============================================================

/**
 * Generate council member avatar glow CSS
 */
export function getAvatarGlowCSS(domain: string, isActive: boolean = false): Record<string, string> {
  const theme = DOMAIN_THEMES[domain] || DOMAIN_THEMES.neutral;
  
  return {
    background: `radial-gradient(circle, ${theme.bg} 0%, transparent 70%)`,
    boxShadow: isActive
      ? `0 0 40px ${theme.bg}, 0 0 80px ${theme.bg.replace('0.15', '0.08')}`
      : `0 0 20px ${theme.bg}`,
  };
}

/**
 * Generate responsive text size classes
 */
export function getResponsiveTextClasses(base: 'xs' | 'sm' | 'base' | 'lg' | 'xl'): string {
  const sizes = {
    xs: 'text-xs sm:text-xs',
    sm: 'text-xs sm:text-sm',
    base: 'text-sm sm:text-base',
    lg: 'text-base sm:text-lg',
    xl: 'text-lg sm:text-xl',
  };
  return sizes[base];
}
