/**
 * Kingdom Scene Shell
 * 
 * A reusable scene shell for the Kingdom World experience.
 * Combines the SceneHost with kingdom-specific HUD and state mapping.
 * 
 * This shell can be used to render the kingdom world as a pixel scene
 * while maintaining the existing route contracts and interaction patterns.
 * 
 * ## Evolution Path: Tactical Pixel-World Shell
 * 
 * This component is evolving toward a unified tactical pixel-scene system
 * shared with the council-scene (TacticalCouncilScene). Current state and
 * planned changes:
 * 
 * ### Current (Phase 1)
 * - Uses SceneHost for PixiJS integration
 * - Tilemap-based world rendering
 * - Separate entity and atmosphere systems
 * 
 * ### Next (Phase 2) - In Progress
 * - Import shared render config from `@/scene/shared`
 * - Use shared entity types for agent representation
 * - Prepare for shared atmosphere layer
 * 
 * ### Future (Phase 3)
 * - KingdomAtmosphereLayer using KINGDOM_ATMOSPHERE_PRESET
 * - Shared agent entities visible in world map
 * - Unified choreography for agent movement
 * - Seamless transitions between kingdom and council views
 * 
 * ## Shared Infrastructure Usage
 * 
 * ```tsx
 * import { 
 *   KINGDOM_RENDER_CONFIG,
 *   KINGDOM_ATMOSPHERE_PRESET,
 *   COUNCIL_AGENT_ENTITIES,
 * } from '@/scene/shared';
 * 
 * // Future: use shared render config
 * const renderConfig = KINGDOM_RENDER_CONFIG;
 * 
 * // Future: use shared atmosphere
 * <KingdomAtmosphereLayer config={KINGDOM_ATMOSPHERE_PRESET} />
 * 
 * // Future: use shared agent entities
 * const worldAgents = COUNCIL_AGENT_ENTITIES.map(agent => ({
 *   ...agent,
 *   // Adapt to kingdom context
 * }));
 * ```
 * 
 * @see TacticalCouncilScene for the parallel council implementation
 * @see SharedSceneConfig for render configuration
 * @see SharedEntityTypes for shared agent entities
 * @see SharedAtmosphere for atmosphere presets
 */

'use client';

import React, { ReactNode, useMemo, useCallback } from 'react';
import { SceneHost } from '../core/SceneHost';
import { KINGDOM_WORLD_SCENE_CONFIG, getSceneConfig } from '../types/scene-config';
import { SceneConfig, SceneEvent, SceneAction } from '../types';
import { createKingdomStateMapper } from '../state-mappers/kingdom-mapper';
import { KingdomSceneState, KingdomQuestData } from '../state-mappers/mapper-types';
import { HUDContainer, HUDSlotWrapper, HUDPanel, HUDStatusBar } from '../hud';

// Shared infrastructure imports (Phase 2 preparation)
// These are imported but not yet actively used - uncomment when integrating
import {
  // Render configuration
  KINGDOM_RENDER_CONFIG,
  // Atmosphere presets (for future KingdomAtmosphereLayer)
  KINGDOM_ATMOSPHERE_PRESET,
  // Shared entity types (for unified agent representation)
  COUNCIL_AGENT_ENTITIES,
  type AgentEntity,
  // Color palette (for consistent theming)
  TACTICAL_COLORS,
} from '../shared';

// ============================================================
// SHARED INFRASTRUCTURE HOOKS (Phase 2 - Preparation)
// ============================================================

/**
 * Hook to prepare kingdom agents from shared entity definitions.
 * 
 * TODO (Phase 3): This will be used when agents appear in the kingdom world.
 * Currently returns empty array as agents are not yet on the world map.
 */
function useKingdomAgents(): AgentEntity[] {
  return useMemo(() => {
    // Phase 2: Prepare structure, return empty
    // Phase 3: Map council agents to kingdom context
    // return COUNCIL_AGENT_ENTITIES.map(agent => ({
    //   ...agent,
    //   position: agent.context.kingdom 
    //     ? getZonePosition(agent.context.kingdom.zone)
    //     : agent.position,
    // }));
    return [];
  }, []);
}

// ============================================================
// KINGDOM SCENE SHELL
// ============================================================

interface KingdomSceneShellProps {
  /** Kingdom world state */
  kingdomState?: unknown;
  
  /** Override scene configuration */
  configOverrides?: Partial<SceneConfig>;
  
  /** Scene event handler */
  onSceneEvent?: (event: SceneEvent) => void;
  
  /** Entity selection handler */
  onEntitySelect?: (entityId: string | null, entityType: string) => void;
  
  /** Whether to show the scene canvas */
  enableCanvas?: boolean;
  
  /** Show minimap HUD */
  showMinimap?: boolean;
  
  /** Show status bar HUD */
  showStatusBar?: boolean;
  
  /** Custom HUD elements */
  children?: ReactNode;
  
  /** Header slot content */
  headerContent?: ReactNode;
  
  /** Detail panel content (shown when entity selected) */
  detailPanelContent?: ReactNode;
  
  /** Bottom toolbar content */
  toolbarContent?: ReactNode;
  
  /** Additional className */
  className?: string;
}

/**
 * KingdomSceneShell - Scene-enabled wrapper for Kingdom World
 * 
 * @example
 * ```tsx
 * <KingdomSceneShell
 *   kingdomState={worldState}
 *   enableCanvas={true}
 *   showMinimap={true}
 *   showStatusBar={true}
 *   onEntitySelect={handleSelect}
 * >
 *   <LandmarkDetailPanel />
 * </KingdomSceneShell>
 * ```
 */
export function KingdomSceneShell({
  kingdomState,
  configOverrides,
  onSceneEvent,
  onEntitySelect,
  enableCanvas = true,
  showMinimap = true,
  showStatusBar = true,
  children,
  headerContent,
  detailPanelContent,
  toolbarContent,
  className = '',
}: KingdomSceneShellProps) {
  // Merge config with overrides
  const config = useMemo(() => {
    if (!configOverrides) return KINGDOM_WORLD_SCENE_CONFIG;
    return getSceneConfig('kingdom-world', configOverrides);
  }, [configOverrides]);
  
  // Create state mapper
  const stateMapper = useMemo(() => createKingdomStateMapper(), []);
  
  // Map the state for status bar display
  const mappedState = useMemo(() => {
    if (!kingdomState) return null;
    return stateMapper(kingdomState) as KingdomSceneState;
  }, [kingdomState, stateMapper]);
  
  // Handle scene events
  const handleSceneEvent = useCallback((event: SceneEvent) => {
    if (event.type === 'entity-select' && onEntitySelect) {
      const payload = event.payload as { entityId: string; entityType: string } | undefined;
      if (payload) {
        onEntitySelect(payload.entityId, payload.entityType);
      }
    }
    onSceneEvent?.(event);
  }, [onSceneEvent, onEntitySelect]);
  
  // If canvas is disabled, render DOM-only mode
  if (!enableCanvas) {
    return (
      <div className={`relative w-full h-full bg-slate-900 ${className}`}>
        {children}
      </div>
    );
  }
  
  // Render with SceneHost
  return (
    <SceneHost
      config={config}
      state={kingdomState}
      stateMapper={stateMapper}
      onSceneEvent={handleSceneEvent}
      className={className}
    >
      <KingdomHUDLayout
        mappedState={mappedState}
        showMinimap={showMinimap}
        showStatusBar={showStatusBar}
        headerContent={headerContent}
        detailPanelContent={detailPanelContent}
        toolbarContent={toolbarContent}
      >
        {children}
      </KingdomHUDLayout>
    </SceneHost>
  );
}

// ============================================================
// KINGDOM HUD LAYOUT
// ============================================================

interface KingdomHUDLayoutProps {
  mappedState: KingdomSceneState | null;
  showMinimap: boolean;
  showStatusBar: boolean;
  children?: ReactNode;
  headerContent?: ReactNode;
  detailPanelContent?: ReactNode;
  toolbarContent?: ReactNode;
}

/**
 * Internal HUD layout for kingdom scene
 */
function KingdomHUDLayout({
  mappedState,
  showMinimap,
  showStatusBar,
  children,
  headerContent,
  detailPanelContent,
  toolbarContent,
}: KingdomHUDLayoutProps) {
  // Build status items
  const statusItems = useMemo(() => {
    if (!mappedState) return [];
    
    return [
      {
        id: 'landmarks',
        label: 'Landmarks',
        value: mappedState.landmarks.length,
      },
      {
        id: 'agents',
        label: 'Agents',
        value: mappedState.agents.length,
      },
      {
        id: 'quests',
        label: 'Active Quests',
        value: mappedState.quests.filter((q: KingdomQuestData) => q.status === 'active').length,
      },
      ...(mappedState.weather ? [{
        id: 'weather',
        label: 'Weather',
        value: mappedState.weather.condition,
      }] : []),
    ];
  }, [mappedState]);
  
  return (
    <HUDContainer padding="p-4">
      {/* Header */}
      {headerContent && (
        <HUDSlotWrapper slot="top-center">
          {headerContent}
        </HUDSlotWrapper>
      )}
      
      {/* Minimap Placeholder */}
      {showMinimap && (
        <HUDSlotWrapper slot="top-right">
          <HUDPanel variant="dark" className="w-48 h-36">
            <div className="p-2 text-center text-slate-500 text-xs">
              Minimap
            </div>
          </HUDPanel>
        </HUDSlotWrapper>
      )}
      
      {/* Detail Panel */}
      {detailPanelContent && (
        <HUDSlotWrapper slot="right-center">
          <HUDPanel variant="glass" className="max-w-sm">
            {detailPanelContent}
          </HUDPanel>
        </HUDSlotWrapper>
      )}
      
      {/* Custom HUD Content */}
      {children}
      
      {/* Status Bar */}
      {showStatusBar && statusItems.length > 0 && (
        <HUDSlotWrapper slot="bottom-left">
          <HUDStatusBar items={statusItems} />
        </HUDSlotWrapper>
      )}
      
      {/* Toolbar */}
      {toolbarContent && (
        <HUDSlotWrapper slot="bottom-center">
          {toolbarContent}
        </HUDSlotWrapper>
      )}
    </HUDContainer>
  );
}

// ============================================================
// EXPORTS
// ============================================================

export default KingdomSceneShell;
