/**
 * HUD Container
 * 
 * A composable container for HUD elements that positions them in
 * predefined slots around the scene viewport.
 * 
 * Uses CSS Grid for reliable positioning regardless of scene size.
 */

'use client';

import React, { ReactNode } from 'react';
import { HUDSlot } from '../types';

// ============================================================
// SLOT CONFIGURATION
// ============================================================

/**
 * CSS classes for each HUD slot position
 */
const SLOT_CLASSES: Record<HUDSlot, string> = {
  'top-left': 'col-start-1 row-start-1 justify-self-start self-start',
  'top-center': 'col-start-2 row-start-1 justify-self-center self-start',
  'top-right': 'col-start-3 row-start-1 justify-self-end self-start',
  'left-center': 'col-start-1 row-start-2 justify-self-start self-center',
  'center': 'col-start-2 row-start-2 justify-self-center self-center',
  'right-center': 'col-start-3 row-start-2 justify-self-end self-center',
  'bottom-left': 'col-start-1 row-start-3 justify-self-start self-end',
  'bottom-center': 'col-start-2 row-start-3 justify-self-center self-end',
  'bottom-right': 'col-start-3 row-start-3 justify-self-end self-end',
  'fullscreen': 'col-span-3 row-span-3',
};

// ============================================================
// HUD CONTAINER
// ============================================================

interface HUDContainerProps {
  children: ReactNode;
  className?: string;
  padding?: string;
}

/**
 * HUDContainer - Grid-based container for HUD elements
 * 
 * @example
 * ```tsx
 * <HUDContainer>
 *   <HUDSlotWrapper slot="top-left">
 *     <MinimapWidget />
 *   </HUDSlotWrapper>
 *   <HUDSlotWrapper slot="bottom-center">
 *     <ActionBar />
 *   </HUDSlotWrapper>
 * </HUDContainer>
 * ```
 */
export function HUDContainer({
  children,
  className = '',
  padding = 'p-4',
}: HUDContainerProps) {
  return (
    <div
      className={`
        absolute inset-0 z-10
        grid grid-cols-[auto_1fr_auto] grid-rows-[auto_1fr_auto]
        ${padding}
        pointer-events-none
        ${className}
      `}
    >
      {children}
    </div>
  );
}

// ============================================================
// HUD SLOT WRAPPER
// ============================================================

interface HUDSlotWrapperProps {
  slot: HUDSlot;
  children: ReactNode;
  className?: string;
  order?: number;
}

/**
 * HUDSlotWrapper - Positions children in a specific HUD slot
 */
export function HUDSlotWrapper({
  slot,
  children,
  className = '',
  order = 0,
}: HUDSlotWrapperProps) {
  return (
    <div
      className={`
        ${SLOT_CLASSES[slot]}
        pointer-events-auto
        ${className}
      `}
      style={{ order }}
    >
      {children}
    </div>
  );
}

// ============================================================
// COMMON HUD COMPONENTS
// ============================================================

interface HUDPanelProps {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'dark' | 'transparent' | 'glass';
}

/**
 * HUDPanel - A styled panel for HUD content
 */
export function HUDPanel({
  children,
  className = '',
  variant = 'default',
}: HUDPanelProps) {
  const variantClasses = {
    default: 'bg-slate-900/90 border-slate-700/50',
    dark: 'bg-slate-950/95 border-slate-800/60',
    transparent: 'bg-transparent border-transparent',
    glass: 'bg-slate-800/40 backdrop-blur-sm border-slate-600/30',
  };
  
  return (
    <div
      className={`
        rounded-lg border
        ${variantClasses[variant]}
        ${className}
      `}
    >
      {children}
    </div>
  );
}

interface HUDLabelProps {
  children: ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * HUDLabel - Styled label for HUD elements
 */
export function HUDLabel({
  children,
  className = '',
  size = 'md',
}: HUDLabelProps) {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1',
    lg: 'text-base px-4 py-1.5',
  };
  
  return (
    <span
      className={`
        inline-block
        bg-slate-800/80 text-slate-200
        rounded-full
        font-medium
        ${sizeClasses[size]}
        ${className}
      `}
    >
      {children}
    </span>
  );
}

// ============================================================
// HUD STATUS BAR
// ============================================================

interface HUDStatusBarProps {
  items: Array<{
    id: string;
    label: string;
    value?: string | number;
    icon?: ReactNode;
  }>;
  className?: string;
}

/**
 * HUDStatusBar - A horizontal bar showing status items
 */
export function HUDStatusBar({ items, className = '' }: HUDStatusBarProps) {
  return (
    <div
      className={`
        flex items-center gap-4
        bg-slate-900/80 backdrop-blur-sm
        rounded-full px-4 py-2
        border border-slate-700/50
        ${className}
      `}
    >
      {items.map((item, index) => (
        <React.Fragment key={item.id}>
          {index > 0 && (
            <div className="w-px h-4 bg-slate-700/50" />
          )}
          <div className="flex items-center gap-2">
            {item.icon && (
              <span className="text-slate-400">{item.icon}</span>
            )}
            <span className="text-slate-400 text-sm">{item.label}:</span>
            <span className="text-slate-200 text-sm font-medium">
              {item.value ?? '--'}
            </span>
          </div>
        </React.Fragment>
      ))}
    </div>
  );
}

// ============================================================
// EXPORTS
// ============================================================

export default HUDContainer;
