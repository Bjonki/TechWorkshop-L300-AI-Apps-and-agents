/**
 * Entity Overlay
 * 
 * Renders overlay UI positioned relative to scene entities.
 * Used for hover cards, selection highlights, and contextual UI.
 */

'use client';

import React, { ReactNode, useMemo } from 'react';
import { useSceneEntities, useSceneEntity, useSceneSelection } from '../core/scene-context';
import { SceneEntity } from '../types';

// ============================================================
// ENTITY OVERLAY CONTAINER
// ============================================================

interface EntityOverlayContainerProps {
  children: ReactNode;
  className?: string;
}

/**
 * Container for entity overlays - handles positioning context
 */
export function EntityOverlayContainer({
  children,
  className = '',
}: EntityOverlayContainerProps) {
  return (
    <div className={`absolute inset-0 pointer-events-none ${className}`}>
      {children}
    </div>
  );
}

// ============================================================
// POSITIONED ENTITY OVERLAY
// ============================================================

interface PositionedEntityOverlayProps {
  entity: SceneEntity;
  children: ReactNode;
  offset?: { x: number; y: number };
  anchor?: 'top' | 'bottom' | 'left' | 'right' | 'center';
  className?: string;
}

/**
 * Renders children positioned relative to an entity's screen position
 */
export function PositionedEntityOverlay({
  entity,
  children,
  offset = { x: 0, y: 0 },
  anchor = 'top',
  className = '',
}: PositionedEntityOverlayProps) {
  const position = entity.screenPosition;
  
  if (!position) return null;
  
  const anchorTransform = {
    top: 'translate(-50%, -100%)',
    bottom: 'translate(-50%, 0%)',
    left: 'translate(-100%, -50%)',
    right: 'translate(0%, -50%)',
    center: 'translate(-50%, -50%)',
  };
  
  return (
    <div
      className={`absolute pointer-events-auto ${className}`}
      style={{
        left: position.x + offset.x,
        top: position.y + offset.y,
        transform: anchorTransform[anchor],
      }}
    >
      {children}
    </div>
  );
}

// ============================================================
// HOVER CARD OVERLAY
// ============================================================

interface HoverCardOverlayProps {
  entityId: string | null;
  renderCard: (entity: SceneEntity) => ReactNode;
  offset?: { x: number; y: number };
  anchor?: 'top' | 'bottom' | 'left' | 'right';
}

/**
 * Renders a hover card for the currently hovered entity
 */
export function HoverCardOverlay({
  entityId,
  renderCard,
  offset = { x: 0, y: -10 },
  anchor = 'top',
}: HoverCardOverlayProps) {
  const entity = useSceneEntity(entityId);
  
  if (!entity || !entity.screenPosition) return null;
  
  return (
    <PositionedEntityOverlay
      entity={entity}
      offset={offset}
      anchor={anchor}
      className="z-20"
    >
      {renderCard(entity)}
    </PositionedEntityOverlay>
  );
}

// ============================================================
// SELECTION INDICATOR
// ============================================================

interface SelectionIndicatorProps {
  entityId: string | null;
  renderIndicator?: (entity: SceneEntity) => ReactNode;
}

/**
 * Renders a selection indicator for the selected entity
 */
export function SelectionIndicator({
  entityId,
  renderIndicator,
}: SelectionIndicatorProps) {
  const entity = useSceneEntity(entityId);
  
  if (!entity || !entity.screenPosition) return null;
  
  const defaultIndicator = (
    <div className="absolute w-8 h-8 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
      <div className="absolute inset-0 border-2 border-cyan-400 rounded-full animate-pulse" />
      <div className="absolute inset-1 border border-cyan-300/50 rounded-full" />
    </div>
  );
  
  return (
    <div
      className="absolute z-10"
      style={{
        left: entity.screenPosition.x,
        top: entity.screenPosition.y,
      }}
    >
      {renderIndicator ? renderIndicator(entity) : defaultIndicator}
    </div>
  );
}

// ============================================================
// ENTITY LIST OVERLAY
// ============================================================

interface EntityListOverlayProps {
  typeFilter?: string;
  renderEntity: (entity: SceneEntity, index: number) => ReactNode;
  className?: string;
}

/**
 * Renders overlays for multiple entities of a specific type
 */
export function EntityListOverlay({
  typeFilter,
  renderEntity,
  className = '',
}: EntityListOverlayProps) {
  const entities = useSceneEntities(typeFilter);
  
  return (
    <div className={`${className}`}>
      {entities.map((entity, index) => (
        <React.Fragment key={entity.id}>
          {entity.screenPosition && renderEntity(entity, index)}
        </React.Fragment>
      ))}
    </div>
  );
}

// ============================================================
// CONTEXTUAL OVERLAY HOOK
// ============================================================

/**
 * Hook to get hovered and selected entities with their render data
 */
export function useEntityOverlayState() {
  const { selectedId, hoveredId } = useSceneSelection();
  const selectedEntity = useSceneEntity(selectedId);
  const hoveredEntity = useSceneEntity(hoveredId);
  
  return useMemo(() => ({
    selectedEntity,
    hoveredEntity,
    hasSelection: selectedEntity !== null,
    hasHover: hoveredEntity !== null,
  }), [selectedEntity, hoveredEntity]);
}

// ============================================================
// EXPORTS
// ============================================================

export default EntityOverlayContainer;
