/**
 * Agent Registry - Dynamic styling utilities for agents
 * 
 * ARCHITECTURE: This file provides utility functions for styling agents
 * based on their zone. No hardcoded agent list - agents come from the API.
 * 
 * Zone-based styling allows consistent visual grouping of agents.
 */

import { AgentZone } from '@/types';
import { getPersona } from './agent-personas';

// Zone-based color classes for dynamic styling
const ZONE_COLORS: Record<string, { text: string; bg: string; accent: string }> = {
  'castle': {
    text: 'text-violet-400',
    bg: 'bg-violet-950/30',
    accent: 'to-violet-500/10',
  },
  'war-room': {
    text: 'text-blue-400',
    bg: 'bg-blue-950/30',
    accent: 'to-blue-500/10',
  },
  'forge': {
    text: 'text-emerald-400',
    bg: 'bg-emerald-950/30',
    accent: 'to-emerald-500/10',
  },
  'library': {
    text: 'text-amber-400',
    bg: 'bg-amber-950/30',
    accent: 'to-amber-500/10',
  },
  'watchtower': {
    text: 'text-rose-400',
    bg: 'bg-rose-950/30',
    accent: 'to-rose-500/10',
  },
  'marketplace': {
    text: 'text-cyan-400',
    bg: 'bg-cyan-950/30',
    accent: 'to-cyan-500/10',
  },
};

const DEFAULT_ZONE_STYLES = {
  text: 'text-kingdom-text',
  bg: 'bg-kingdom-surface',
  accent: 'to-kingdom-gold/10',
};

/**
 * Get text color class for an agent based on their zone
 */
export function getAgentColorClass(zoneOrRole: AgentZone | string): string {
  // Check if it's a direct zone match
  if (ZONE_COLORS[zoneOrRole]) {
    return ZONE_COLORS[zoneOrRole].text;
  }
  
  // Try to get zone from persona
  const persona = getPersona(zoneOrRole);
  if (persona && ZONE_COLORS[persona.zone]) {
    return ZONE_COLORS[persona.zone].text;
  }
  
  return DEFAULT_ZONE_STYLES.text;
}

/**
 * Get background color class for an agent based on their zone
 */
export function getAgentBgClass(zoneOrRole: AgentZone | string): string {
  if (ZONE_COLORS[zoneOrRole]) {
    return ZONE_COLORS[zoneOrRole].bg;
  }
  
  const persona = getPersona(zoneOrRole);
  if (persona && ZONE_COLORS[persona.zone]) {
    return ZONE_COLORS[persona.zone].bg;
  }
  
  return DEFAULT_ZONE_STYLES.bg;
}

/**
 * Get accent/glow color class for an agent based on their zone
 */
export function getAgentAccentClass(zoneOrRole: AgentZone | string): string {
  if (ZONE_COLORS[zoneOrRole]) {
    return ZONE_COLORS[zoneOrRole].accent;
  }
  
  const persona = getPersona(zoneOrRole);
  if (persona && ZONE_COLORS[persona.zone]) {
    return ZONE_COLORS[persona.zone].accent;
  }
  
  return DEFAULT_ZONE_STYLES.accent;
}

/**
 * Get status indicator color class
 */
export function getStatusColor(status: string): string {
  const statusMap: Record<string, string> = {
    active: 'bg-kingdom-active',
    idle: 'bg-kingdom-idle',
    busy: 'bg-kingdom-busy',
    offline: 'bg-gray-600',
    error: 'bg-kingdom-error',
  };
  return statusMap[status] || 'bg-kingdom-idle';
}

/**
 * @deprecated Use getPersona from agent-personas instead
 * Kept for backwards compatibility during migration
 */
export function getAgentByRole(role: string) {
  const persona = getPersona(role);
  if (!persona) return undefined;
  
  // Return in old AgentConfig format for compatibility
  return {
    role: persona.id,
    name: persona.name,
    title: persona.title,
    description: persona.description,
    capabilities: [], // Capabilities are now on runtime agent, not persona
  };
}
