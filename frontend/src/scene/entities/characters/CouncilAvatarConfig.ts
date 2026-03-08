/**
 * Council Avatar Configuration
 * 
 * Fantasy-themed visual identity configuration for Little Council members.
 * Each avatar reflects the agent's documented role, skills, and responsibilities.
 * 
 * VISUAL IDENTITY DERIVATION (from agent-personas.ts):
 * 
 * ┌─────────────────────────────────────────────────────────────────────────────┐
 * │ STRATEGUS - The Planner Agent                                               │
 * │ Role: Engineering planning, task structuring, work prioritization           │
 * │ Fantasy Archetype: SAGE-SCHOLAR / MAGE-TACTICIAN                           │
 * │ Visual Theme: Blue robes, gold trim, silver hair, scroll/tome props        │
 * │ Silhouette: Flowing scholarly robes with hood/cowl                         │
 * │ Motifs: Scrolls, strategy maps, monocle/spectacles                         │
 * │ Stance: Contemplative, measured, deliberate                                │
 * ├─────────────────────────────────────────────────────────────────────────────┤
 * │ ORCHESTRON - The Workbench Orchestrator                                     │
 * │ Role: Request coordination, workflow management, agent synchronization      │
 * │ Fantasy Archetype: ROYAL COMMANDER / CROWNED COORDINATOR                   │
 * │ Visual Theme: Purple regalia, silver/gold accents, royal cape              │
 * │ Silhouette: Regal robes with pauldrons and mantle                          │
 * │ Motifs: Crown/circlet, command scepter, gemstones                          │
 * │ Stance: Commanding, authoritative, central                                 │
 * ├─────────────────────────────────────────────────────────────────────────────┤
 * │ FABRICIUS - The Builder Agent                                               │
 * │ Role: Implementation reasoning, code design, module architecture            │
 * │ Fantasy Archetype: FORGE-SMITH / ENGINEER-ARTIFICER                        │
 * │ Visual Theme: Green work clothes, leather apron, tool belt                 │
 * │ Silhouette: Practical artisan build with sturdy stance                     │
 * │ Motifs: Hammer, wrench, gears, crafting tools                              │
 * │ Stance: Energetic, ready to build, practical                               │
 * └─────────────────────────────────────────────────────────────────────────────┘
 * 
 * INTERIM SCAFFOLDING:
 * - All visuals are procedurally generated using PixiJS Graphics
 * - Ready for replacement with Aseprite sprite sheets
 * - Asset paths configured in sprite config but set to null (use procedural)
 * 
 * FINAL SPRITE REPLACEMENT:
 * When pixel art assets are ready:
 * 1. Export from Aseprite with matching animation states
 * 2. Place in /public/council/avatars/{characterId}/
 * 3. Update imagePath and jsonPath in AVATAR_CONFIGS
 * 4. The character factory will automatically use sprites instead of procedural
 */

import { 
  STRATEGUS_PALETTE, 
  ORCHESTRON_PALETTE, 
  FABRICIUS_PALETTE,
  CHARACTER_DIMENSIONS,
} from './CharacterConstants';

// ============================================================
// FANTASY ARCHETYPE DEFINITIONS
// ============================================================

/**
 * Fantasy archetype descriptor for mapping agent roles to visuals
 */
export interface FantasyArchetype {
  /** Primary archetype name */
  archetype: string;
  /** Secondary archetype traits */
  traits: string[];
  /** Key visual motifs */
  motifs: string[];
  /** Stance/posture keywords */
  stance: string;
  /** Primary color identity (hex) */
  colorIdentity: string;
  /** Silhouette description */
  silhouette: string;
}

/**
 * Complete avatar configuration for a council member
 */
export interface CouncilAvatarConfig {
  /** Agent system ID (matches API) */
  agentId: string;
  /** Display name */
  name: string;
  /** Council position */
  position: 'left' | 'center' | 'right';
  /** Fantasy archetype definition */
  fantasy: FantasyArchetype;
  /** Whether this is interim scaffolding vs final art */
  isInterim: boolean;
  /** Path to sprite sheet (null = use procedural) */
  spritePath: string | null;
  /** Animation speed multiplier */
  animationSpeed: number;
}

// ============================================================
// AVATAR CONFIGURATIONS
// ============================================================

export const STRATEGUS_CONFIG: CouncilAvatarConfig = {
  agentId: 'planner-agent',
  name: 'Strategus',
  position: 'left',
  fantasy: {
    archetype: 'Sage-Scholar',
    traits: ['wise', 'methodical', 'foresighted', 'analytical'],
    motifs: ['scroll', 'tome', 'map', 'monocle', 'quill'],
    stance: 'contemplative',
    colorIdentity: '#3b82f6', // Blue
    silhouette: 'Flowing robes with scholarly hood, silver-gray hair visible',
  },
  isInterim: true,
  spritePath: null,
  animationSpeed: 1.2, // Slower, more deliberate
};

export const ORCHESTRON_CONFIG: CouncilAvatarConfig = {
  agentId: 'workbench-orchestrator',
  name: 'Orchestron',
  position: 'center',
  fantasy: {
    archetype: 'Royal-Commander',
    traits: ['authoritative', 'coordinating', 'central', 'decisive'],
    motifs: ['crown', 'scepter', 'gemstone', 'cape', 'pauldrons'],
    stance: 'commanding',
    colorIdentity: '#8b5cf6', // Purple
    silhouette: 'Regal robes with royal cape and ornate shoulder pieces',
  },
  isInterim: true,
  spritePath: null,
  animationSpeed: 1.0, // Standard timing
};

export const FABRICIUS_CONFIG: CouncilAvatarConfig = {
  agentId: 'builder-agent',
  name: 'Fabricius',
  position: 'right',
  fantasy: {
    archetype: 'Forge-Smith',
    traits: ['industrious', 'practical', 'creative', 'energetic'],
    motifs: ['hammer', 'wrench', 'gear', 'apron', 'tool-belt'],
    stance: 'ready-to-build',
    colorIdentity: '#10b981', // Green
    silhouette: 'Sturdy build with leather apron and visible tool belt',
  },
  isInterim: true,
  spritePath: null,
  animationSpeed: 0.8, // Faster, more energetic
};

// ============================================================
// REGISTRY
// ============================================================

/**
 * All council avatar configurations
 */
export const COUNCIL_AVATAR_CONFIGS: CouncilAvatarConfig[] = [
  STRATEGUS_CONFIG,
  ORCHESTRON_CONFIG,
  FABRICIUS_CONFIG,
];

/**
 * Get avatar config by agent ID
 */
export function getAvatarConfigByAgentId(agentId: string): CouncilAvatarConfig | undefined {
  return COUNCIL_AVATAR_CONFIGS.find(c => c.agentId === agentId);
}

/**
 * Get avatar config by character name
 */
export function getAvatarConfigByName(name: string): CouncilAvatarConfig | undefined {
  return COUNCIL_AVATAR_CONFIGS.find(
    c => c.name.toLowerCase() === name.toLowerCase()
  );
}

/**
 * Get avatar config by position
 */
export function getAvatarConfigByPosition(
  position: 'left' | 'center' | 'right'
): CouncilAvatarConfig | undefined {
  return COUNCIL_AVATAR_CONFIGS.find(c => c.position === position);
}

// ============================================================
// COLOR ACCESSORS
// ============================================================

/**
 * Get the primary theme color for an agent
 */
export function getAgentThemeColor(agentId: string): number {
  switch (agentId) {
    case 'planner-agent':
      return STRATEGUS_PALETTE.robePrimary;
    case 'workbench-orchestrator':
      return ORCHESTRON_PALETTE.regalPrimary;
    case 'builder-agent':
      return FABRICIUS_PALETTE.clothPrimary;
    default:
      return 0x888888;
  }
}

/**
 * Get secondary/accent color for an agent
 */
export function getAgentAccentColor(agentId: string): number {
  switch (agentId) {
    case 'planner-agent':
      return STRATEGUS_PALETTE.trimGold;
    case 'workbench-orchestrator':
      return ORCHESTRON_PALETTE.crownGold;
    case 'builder-agent':
      return FABRICIUS_PALETTE.leatherPrimary;
    default:
      return 0xaaaaaa;
  }
}

// ============================================================
// CHARACTER ID MAPPING
// ============================================================

/**
 * Map agent system ID to character renderer ID
 */
export function agentIdToCharacterId(agentId: string): string {
  switch (agentId) {
    case 'planner-agent':
      return 'strategus';
    case 'workbench-orchestrator':
      return 'orchestron';
    case 'builder-agent':
      return 'fabricius';
    default:
      return agentId.toLowerCase();
  }
}

/**
 * Map position to character ID
 */
export function positionToCharacterId(position: 'left' | 'center' | 'right'): string {
  switch (position) {
    case 'left':
      return 'strategus';
    case 'center':
      return 'orchestron';
    case 'right':
      return 'fabricius';
  }
}

// ============================================================
// DOCUMENTATION
// ============================================================

/**
 * Get visual identity documentation for an agent
 */
export function getVisualIdentityDoc(agentId: string): string {
  const config = getAvatarConfigByAgentId(agentId);
  if (!config) return 'Unknown agent';
  
  return `
${config.name} (${config.fantasy.archetype})
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Position: ${config.position.toUpperCase()}
Color: ${config.fantasy.colorIdentity}
Traits: ${config.fantasy.traits.join(', ')}
Motifs: ${config.fantasy.motifs.join(', ')}
Stance: ${config.fantasy.stance}
Silhouette: ${config.fantasy.silhouette}
Status: ${config.isInterim ? 'INTERIM (procedural)' : 'FINAL (sprite sheet)'}
`.trim();
}
