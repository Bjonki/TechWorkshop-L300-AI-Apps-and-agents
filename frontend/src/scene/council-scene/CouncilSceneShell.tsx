/**
 * Council Scene Shell
 * 
 * @deprecated This component is superseded by TacticalCouncilScene.
 * Kept for reference but not actively used. Consider removing in a future cleanup.
 * 
 * A reusable scene shell for the Little Council experience.
 * Combines the SceneHost with council-specific HUD and state mapping.
 * 
 * This shell can be used to render the council chamber as a pixel scene
 * while maintaining the existing route contracts and session behavior.
 */

'use client';

import React, { ReactNode, useMemo } from 'react';
import { SceneHost } from '../core/SceneHost';
import { LITTLE_COUNCIL_SCENE_CONFIG, getSceneConfig } from '../types/scene-config';
import { SceneConfig, SceneEvent } from '../types';
import { createCouncilStateMapper } from '../state-mappers/council-mapper';
import { CouncilSceneState } from '../state-mappers/mapper-types';
import { HUDContainer, HUDSlotWrapper, HUDPanel } from '../hud';

// ============================================================
// COUNCIL SCENE SHELL
// ============================================================

interface CouncilSceneShellProps {
  /** Council state from useCouncil hook or similar */
  councilState?: unknown;
  
  /** Override scene configuration */
  configOverrides?: Partial<SceneConfig>;
  
  /** Scene event handler */
  onSceneEvent?: (event: SceneEvent) => void;
  
  /** Whether to show the scene canvas (false = DOM-only mode) */
  enableCanvas?: boolean;
  
  /** Custom HUD elements rendered in slots */
  children?: ReactNode;
  
  /** Header slot content */
  headerContent?: ReactNode;
  
  /** Footer slot content (e.g., input bar) */
  footerContent?: ReactNode;
  
  /** Left panel content */
  leftPanelContent?: ReactNode;
  
  /** Right panel content */
  rightPanelContent?: ReactNode;
  
  /** Additional className */
  className?: string;
}

/**
 * CouncilSceneShell - Scene-enabled wrapper for Little Council
 * 
 * @example
 * ```tsx
 * <CouncilSceneShell
 *   councilState={councilData}
 *   enableCanvas={true}
 *   footerContent={<CouncilInputBar />}
 * >
 *   <CouncilChatFeed />
 * </CouncilSceneShell>
 * ```
 */
export function CouncilSceneShell({
  councilState,
  configOverrides,
  onSceneEvent,
  enableCanvas = true,
  children,
  headerContent,
  footerContent,
  leftPanelContent,
  rightPanelContent,
  className = '',
}: CouncilSceneShellProps) {
  // Merge config with overrides
  const config = useMemo(() => {
    if (!configOverrides) return LITTLE_COUNCIL_SCENE_CONFIG;
    return getSceneConfig('little-council', configOverrides);
  }, [configOverrides]);
  
  // Create state mapper
  const stateMapper = useMemo(() => createCouncilStateMapper(), []);
  
  // If canvas is disabled, render DOM-only mode
  if (!enableCanvas) {
    return (
      <div className={`relative w-full h-full ${className}`}>
        <CouncilDOMShell
          headerContent={headerContent}
          footerContent={footerContent}
          leftPanelContent={leftPanelContent}
          rightPanelContent={rightPanelContent}
        >
          {children}
        </CouncilDOMShell>
      </div>
    );
  }
  
  // Render with SceneHost
  return (
    <SceneHost
      config={config}
      state={councilState}
      stateMapper={stateMapper}
      onSceneEvent={onSceneEvent}
      className={className}
    >
      <CouncilHUDLayout
        headerContent={headerContent}
        footerContent={footerContent}
        leftPanelContent={leftPanelContent}
        rightPanelContent={rightPanelContent}
      >
        {children}
      </CouncilHUDLayout>
    </SceneHost>
  );
}

// ============================================================
// COUNCIL HUD LAYOUT
// ============================================================

interface CouncilHUDLayoutProps {
  children?: ReactNode;
  headerContent?: ReactNode;
  footerContent?: ReactNode;
  leftPanelContent?: ReactNode;
  rightPanelContent?: ReactNode;
}

/**
 * Internal HUD layout for council scene
 */
function CouncilHUDLayout({
  children,
  headerContent,
  footerContent,
  leftPanelContent,
  rightPanelContent,
}: CouncilHUDLayoutProps) {
  return (
    <HUDContainer padding="p-4">
      {/* Header */}
      {headerContent && (
        <HUDSlotWrapper slot="top-center">
          {headerContent}
        </HUDSlotWrapper>
      )}
      
      {/* Left Panel */}
      {leftPanelContent && (
        <HUDSlotWrapper slot="left-center">
          <HUDPanel variant="glass" className="max-w-xs">
            {leftPanelContent}
          </HUDPanel>
        </HUDSlotWrapper>
      )}
      
      {/* Center Content */}
      {children && (
        <HUDSlotWrapper slot="center">
          {children}
        </HUDSlotWrapper>
      )}
      
      {/* Right Panel */}
      {rightPanelContent && (
        <HUDSlotWrapper slot="right-center">
          <HUDPanel variant="glass" className="max-w-xs">
            {rightPanelContent}
          </HUDPanel>
        </HUDSlotWrapper>
      )}
      
      {/* Footer (Input Bar) */}
      {footerContent && (
        <HUDSlotWrapper slot="bottom-center">
          <div className="w-full max-w-2xl">
            {footerContent}
          </div>
        </HUDSlotWrapper>
      )}
    </HUDContainer>
  );
}

// ============================================================
// COUNCIL DOM SHELL (Fallback)
// ============================================================

interface CouncilDOMShellProps {
  children?: ReactNode;
  headerContent?: ReactNode;
  footerContent?: ReactNode;
  leftPanelContent?: ReactNode;
  rightPanelContent?: ReactNode;
}

/**
 * DOM-only fallback shell (no canvas)
 */
function CouncilDOMShell({
  children,
  headerContent,
  footerContent,
  leftPanelContent,
  rightPanelContent,
}: CouncilDOMShellProps) {
  return (
    <div className="flex flex-col h-full bg-slate-900">
      {/* Header */}
      {headerContent && (
        <div className="flex-shrink-0 flex justify-center p-4">
          {headerContent}
        </div>
      )}
      
      {/* Main Content */}
      <div className="flex-1 flex min-h-0">
        {/* Left Panel */}
        {leftPanelContent && (
          <div className="flex-shrink-0 w-80 p-4">
            {leftPanelContent}
          </div>
        )}
        
        {/* Center */}
        <div className="flex-1 flex flex-col items-center justify-center p-4">
          {children}
        </div>
        
        {/* Right Panel */}
        {rightPanelContent && (
          <div className="flex-shrink-0 w-80 p-4">
            {rightPanelContent}
          </div>
        )}
      </div>
      
      {/* Footer */}
      {footerContent && (
        <div className="flex-shrink-0 flex justify-center p-4">
          <div className="w-full max-w-2xl">
            {footerContent}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// EXPORTS
// ============================================================

export default CouncilSceneShell;
