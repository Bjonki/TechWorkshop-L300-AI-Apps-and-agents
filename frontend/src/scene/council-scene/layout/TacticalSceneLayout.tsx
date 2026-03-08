/**
 * Tactical Scene Layout System
 * 
 * Provides proper centering, scaling, and layout grid for the Little Council
 * tactical scene. Ensures the scene reads like a classic JRPG battle screen:
 * 
 * - Centered tactical chamber viewport
 * - Consistent aspect ratio (4:3 for SNES aesthetic)
 * - Proper scaling for different screen sizes
 * - Anchored HUD regions (top, bottom, sides)
 * 
 * ## Layout Structure
 * 
 * ```
 * ┌─────────────────────────────────────────────────────────┐
 * │                    TOP HUD REGION                       │
 * │              (objective, turn, status)                  │
 * ├─────────────────────────────────────────────────────────┤
 * │     ┌─────────────────────────────────────┐             │
 * │     │                                     │             │
 * │     │     TACTICAL SCENE VIEWPORT         │             │
 * │     │     (PixiJS Canvas - 4:3)          │             │
 * │     │                                     │             │
 * │     │        [Orchestron]                 │             │
 * │     │         /       \                   │             │
 * │     │    [Strategus] [Fabricius]          │             │
 * │     │                                     │             │
 * │     └─────────────────────────────────────┘             │
 * ├─────────────────────────────────────────────────────────┤
 * │                   BOTTOM HUD REGION                     │
 * │            (roster, command console)                    │
 * └─────────────────────────────────────────────────────────┘
 * ```
 * 
 * ## Scaling Behavior
 * 
 * - **Desktop (>1024px)**: Scene fills ~70% height, HUD in remaining space
 * - **Tablet (768-1024px)**: Scene fills ~60% height
 * - **Mobile (<768px)**: Scene fills ~50% height, stacked HUD
 */

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo, ReactNode } from 'react';
import { cn } from '@/lib/utils';

// ============================================================
// CONSTANTS
// ============================================================

/**
 * Base scene dimensions (SNES-style 4:3 aspect ratio)
 */
export const SCENE_DIMENSIONS = {
  /** Base width */
  width: 640,
  /** Base height */
  height: 480,
  /** Aspect ratio (4:3) */
  aspectRatio: 640 / 480,
} as const;

/**
 * Layout breakpoints
 */
export const LAYOUT_BREAKPOINTS = {
  mobile: 640,
  tablet: 1024,
  desktop: 1280,
} as const;

/**
 * HUD region heights (in viewport percentage)
 */
export const HUD_HEIGHTS = {
  desktop: {
    top: 80,     // Fixed px - reduced for more scene space
    bottom: 200, // Fixed px - reduced for cleaner separation
  },
  tablet: {
    top: 70,
    bottom: 180,
  },
  mobile: {
    top: 56,
    bottom: 160,
  },
} as const;

/**
 * Scene scaling configuration
 * 
 * SIZING CONTRACT:
 * - Scene maintains 4:3 aspect ratio (SNES aesthetic)
 * - Scene fills available space WITHOUT overflow
 * - HUD regions have fixed heights that reduce scene space
 * - Scene is centered horizontally, vertically offset to center arena floor
 */
export const SCALING_CONFIG = {
  /** Minimum scale factor */
  minScale: 0.6,
  /** Maximum scale factor */
  maxScale: 2.8,
  /** Scene padding from edges (px) */
  scenePadding: 8,
  /** 
   * Fill percentage of available height (0.0-1.0)
   * Values >1.0 can cause overflow - keep at or below 1.0
   */
  fillPercentage: 0.95,
  /** Target width fill percentage (0.0-1.0) */
  widthFillPercentage: 0.75,
} as const;

// ============================================================
// TYPES
// ============================================================

/**
 * Current layout mode based on viewport
 */
export type LayoutMode = 'mobile' | 'tablet' | 'desktop';

/**
 * Scene layout state
 */
export interface SceneLayoutState {
  /** Current layout mode */
  mode: LayoutMode;
  /** Viewport dimensions */
  viewport: {
    width: number;
    height: number;
  };
  /** Scene container dimensions (the PixiJS viewport) */
  sceneContainer: {
    width: number;
    height: number;
    x: number;
    y: number;
  };
  /** Scene scale factor */
  sceneScale: number;
  /** HUD region dimensions */
  hudRegions: {
    top: { height: number };
    bottom: { height: number };
    center: { height: number };
  };
  /** Is layout ready */
  isReady: boolean;
}

/**
 * Layout context value
 */
export interface LayoutContextValue extends SceneLayoutState {
  /** Force recalculate layout */
  recalculate: () => void;
  /** Convert scene coordinates to viewport coordinates */
  sceneToViewport: (x: number, y: number) => { x: number; y: number };
  /** Convert viewport coordinates to scene coordinates */
  viewportToScene: (x: number, y: number) => { x: number; y: number };
}

// ============================================================
// CONTEXT
// ============================================================

const defaultLayoutState: SceneLayoutState = {
  mode: 'desktop',
  viewport: { width: 1280, height: 720 },
  sceneContainer: { width: 640, height: 480, x: 320, y: 120 },
  sceneScale: 1,
  hudRegions: {
    top: { height: 100 },
    bottom: { height: 240 },
    center: { height: 380 },
  },
  isReady: false,
};

const LayoutContext = createContext<LayoutContextValue>({
  ...defaultLayoutState,
  recalculate: () => {},
  sceneToViewport: (x, y) => ({ x, y }),
  viewportToScene: (x, y) => ({ x, y }),
});

/**
 * Hook to access layout context
 */
export function useSceneLayout(): LayoutContextValue {
  return useContext(LayoutContext);
}

// ============================================================
// LAYOUT CALCULATIONS
// ============================================================

/**
 * Determine layout mode from viewport width
 */
function getLayoutMode(width: number): LayoutMode {
  if (width < LAYOUT_BREAKPOINTS.mobile) return 'mobile';
  if (width < LAYOUT_BREAKPOINTS.desktop) return 'tablet';
  return 'desktop';
}

/**
 * Calculate scene layout from viewport dimensions
 * 
 * LAYOUT ALGORITHM:
 * 1. Determine layout mode from viewport width (mobile/tablet/desktop)
 * 2. Calculate available scene space (viewport - top HUD - bottom HUD)
 * 3. Calculate scale to fit scene in available space while maintaining 4:3 aspect
 * 4. Clamp scale to min/max bounds
 * 5. Center scene horizontally, offset vertically to center arena floor
 * 
 * The arena floor is at ~340px in the 480px scene, so the scene is shifted
 * upward slightly to make the arena appear centered rather than the full scene.
 */
function calculateLayout(viewportWidth: number, viewportHeight: number): SceneLayoutState {
  const mode = getLayoutMode(viewportWidth);
  const hudConfig = HUD_HEIGHTS[mode];
  
  // Calculate available height for scene (between top and bottom HUD)
  const availableHeight = viewportHeight - hudConfig.top - hudConfig.bottom;
  const availableWidth = viewportWidth - SCALING_CONFIG.scenePadding * 2;
  
  // Calculate scale to fit scene while maintaining aspect ratio
  // Use width fill percentage for horizontal constraint (target ~70-75% width)
  const targetWidth = availableWidth * (SCALING_CONFIG.widthFillPercentage ?? 0.75);
  const scaleByWidth = targetWidth / SCENE_DIMENSIONS.width;
  const scaleByHeight = (availableHeight * SCALING_CONFIG.fillPercentage) / SCENE_DIMENSIONS.height;
  
  // Use the smaller scale to ensure scene fits, but favor width for wider scenes
  let scale = Math.min(scaleByWidth, scaleByHeight);
  
  // Clamp scale
  scale = Math.max(SCALING_CONFIG.minScale, Math.min(SCALING_CONFIG.maxScale, scale));
  
  // Calculate actual scene dimensions
  const sceneWidth = Math.floor(SCENE_DIMENSIONS.width * scale);
  const sceneHeight = Math.floor(SCENE_DIMENSIONS.height * scale);
  
  // Calculate scene position (centered horizontally, shifted UP to center arena visually)
  // The arena floor is at ~380px in the 480px scene, so offset upward slightly
  const sceneX = Math.floor((viewportWidth - sceneWidth) / 2);
  // Position scene higher to center the arena floor in viewport
  const arenaVerticalOffset = -20 * scale; // Shift scene up to raise arena floor
  const sceneY = hudConfig.top + Math.floor((availableHeight - sceneHeight) / 2) + arenaVerticalOffset;
  
  return {
    mode,
    viewport: { width: viewportWidth, height: viewportHeight },
    sceneContainer: {
      width: sceneWidth,
      height: sceneHeight,
      x: sceneX,
      y: Math.max(hudConfig.top, sceneY), // Ensure scene doesn't overlap top HUD
    },
    sceneScale: scale,
    hudRegions: {
      top: { height: hudConfig.top },
      bottom: { height: hudConfig.bottom },
      center: { height: availableHeight },
    },
    isReady: true,
  };
}

// ============================================================
// LAYOUT PROVIDER
// ============================================================

export interface SceneLayoutProviderProps {
  children: ReactNode;
  /** Optional container ref (uses window if not provided) */
  containerRef?: React.RefObject<HTMLElement>;
}

/**
 * Provides scene layout context to children
 */
export function SceneLayoutProvider({ children, containerRef }: SceneLayoutProviderProps) {
  const [layout, setLayout] = useState<SceneLayoutState>(defaultLayoutState);
  
  const recalculate = useCallback(() => {
    const element = containerRef?.current;
    const width = element?.clientWidth ?? window.innerWidth;
    const height = element?.clientHeight ?? window.innerHeight;
    
    const newLayout = calculateLayout(width, height);
    setLayout(newLayout);
  }, [containerRef]);
  
  // Initial calculation and resize listener
  useEffect(() => {
    recalculate();
    
    const handleResize = () => {
      recalculate();
    };
    
    window.addEventListener('resize', handleResize);
    
    // Also observe container if provided
    let resizeObserver: ResizeObserver | undefined;
    if (containerRef?.current) {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(containerRef.current);
    }
    
    return () => {
      window.removeEventListener('resize', handleResize);
      resizeObserver?.disconnect();
    };
  }, [recalculate, containerRef]);
  
  // Coordinate transform functions
  const sceneToViewport = useCallback((x: number, y: number) => {
    const { sceneContainer, sceneScale } = layout;
    return {
      x: sceneContainer.x + x * sceneScale,
      y: sceneContainer.y + y * sceneScale,
    };
  }, [layout]);
  
  const viewportToScene = useCallback((x: number, y: number) => {
    const { sceneContainer, sceneScale } = layout;
    return {
      x: (x - sceneContainer.x) / sceneScale,
      y: (y - sceneContainer.y) / sceneScale,
    };
  }, [layout]);
  
  const contextValue = useMemo<LayoutContextValue>(() => ({
    ...layout,
    recalculate,
    sceneToViewport,
    viewportToScene,
  }), [layout, recalculate, sceneToViewport, viewportToScene]);
  
  return (
    <LayoutContext.Provider value={contextValue}>
      {children}
    </LayoutContext.Provider>
  );
}

// ============================================================
// LAYOUT COMPONENTS
// ============================================================

export interface TacticalLayoutFrameProps {
  children: ReactNode;
  className?: string;
}

/**
 * Main layout frame that provides the tactical screen structure
 */
export function TacticalLayoutFrame({ children, className }: TacticalLayoutFrameProps) {
  return (
    <div className={cn(
      'relative w-full h-screen overflow-hidden',
      'bg-kingdom-bg',
      className
    )}>
      <SceneLayoutProvider>
        {children}
      </SceneLayoutProvider>
    </div>
  );
}

export interface HudRegionProps {
  children: ReactNode;
  region: 'top' | 'bottom';
  className?: string;
}

/**
 * HUD region container that stays anchored during scene scaling
 */
export function HudRegion({ children, region, className }: HudRegionProps) {
  const layout = useSceneLayout();
  const height = layout.hudRegions[region]?.height ?? 100;
  
  return (
    <div 
      className={cn(
        'absolute left-0 right-0 z-20',
        region === 'top' && 'top-0',
        region === 'bottom' && 'bottom-0',
        className
      )}
      style={{
        height: `${height}px`,
      }}
    >
      <div className="w-full h-full">
        {children}
      </div>
    </div>
  );
}

export interface SceneViewportProps {
  children: ReactNode;
  className?: string;
  /** Show debug border */
  debug?: boolean;
}

/**
 * The centered scene viewport container
 */
export function SceneViewport({ children, className, debug }: SceneViewportProps) {
  const layout = useSceneLayout();
  const { sceneContainer, isReady } = layout;
  
  return (
    <div 
      className={cn(
        'absolute z-10',
        'transition-all duration-300',
        debug && 'ring-2 ring-red-500',
        !isReady && 'opacity-0',
        className
      )}
      style={{
        left: `${sceneContainer.x}px`,
        top: `${sceneContainer.y}px`,
        width: `${sceneContainer.width}px`,
        height: `${sceneContainer.height}px`,
      }}
    >
      {children}
    </div>
  );
}

export interface SceneCanvasContainerProps {
  children: ReactNode;
  className?: string;
}

/**
 * Container for the PixiJS canvas with proper styling
 */
export function SceneCanvasContainer({ children, className }: SceneCanvasContainerProps) {
  return (
    <div className={cn(
      'absolute inset-0',
      'overflow-hidden',
      className
    )}
    style={{
      imageRendering: 'pixelated',
    }}
    >
      {children}
    </div>
  );
}

// ============================================================
// GRID HELPERS
// ============================================================

/**
 * HUD grid positions for consistent element placement
 */
export const HUD_GRID = {
  top: {
    left: 'justify-start',
    center: 'justify-center',
    right: 'justify-end',
  },
  bottom: {
    left: 'justify-start',
    center: 'justify-center',
    right: 'justify-end',
  },
} as const;

export interface HudGridRowProps {
  children: ReactNode;
  align?: 'left' | 'center' | 'right' | 'between' | 'around';
  className?: string;
}

/**
 * Grid row for HUD elements
 */
export function HudGridRow({ children, align = 'center', className }: HudGridRowProps) {
  const alignClass = {
    left: 'justify-start',
    center: 'justify-center',
    right: 'justify-end',
    between: 'justify-between',
    around: 'justify-around',
  }[align];
  
  return (
    <div className={cn(
      'w-full flex items-center',
      alignClass,
      className
    )}>
      {children}
    </div>
  );
}

// ============================================================
// SCENE POSITION HELPERS
// ============================================================

/**
 * Agent floor positions in scene coordinates
 * 
 * LABEL ANCHORING CONTRACT:
 * - Agents are rendered by PixiJS at these scene positions
 * - HTML labels are positioned using getAgentLabelPosition()
 * - Labels appear BELOW the sprite floor position for visual grounding
 * - When layout changes, labels automatically reposition
 */
export const AGENT_FLOOR_POSITIONS = {
  /** Center-back: Orchestrator position (command position) */
  orchestrator: {
    sceneX: 320,  // Center of 640px scene
    sceneY: 260,  // Higher up (commander at back)
    floorY: 290,  // Floor level for grounding
  },
  /** Left-front: Planner/Strategist position */
  planner: {
    sceneX: 180,
    sceneY: 320,
    floorY: 350,  // Floor level for grounding
  },
  /** Right-front: Builder/Executor position */
  builder: {
    sceneX: 460,
    sceneY: 320,
    floorY: 350,  // Floor level for grounding
  },
} as const;

/**
 * Get agent label position in viewport coordinates
 * 
 * OWNERSHIP: TacticalCouncilChamber renders these labels.
 * This function converts scene-space positions to viewport-space
 * so HTML labels align with PixiJS sprites regardless of scale.
 * 
 * @param agentPosition - 'left' | 'center' | 'right' mapping
 * @param layout - Current layout state with scale and offsets
 * @returns Viewport pixel coordinates for label placement
 */
export function getAgentLabelPosition(
  agentPosition: 'left' | 'center' | 'right',
  layout: SceneLayoutState
): { x: number; y: number } {
  const positions = {
    left: AGENT_FLOOR_POSITIONS.planner,
    center: AGENT_FLOOR_POSITIONS.orchestrator,
    right: AGENT_FLOOR_POSITIONS.builder,
  };
  
  const agentPos = positions[agentPosition];
  
  // Convert scene coordinates to viewport coordinates
  // Labels positioned directly below the sprite floor position with small offset
  const x = layout.sceneContainer.x + agentPos.sceneX * layout.sceneScale;
  const y = layout.sceneContainer.y + agentPos.floorY * layout.sceneScale + (8 * layout.sceneScale);
  
  return { x, y };
}

// ============================================================
// EXPORTS
// ============================================================

export default {
  SceneLayoutProvider,
  TacticalLayoutFrame,
  HudRegion,
  SceneViewport,
  SceneCanvasContainer,
  HudGridRow,
  useSceneLayout,
  SCENE_DIMENSIONS,
  AGENT_FLOOR_POSITIONS,
  getAgentLabelPosition,
};
