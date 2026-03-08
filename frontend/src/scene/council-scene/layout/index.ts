/**
 * Tactical Scene Layout Module
 * 
 * Provides layout infrastructure for the Little Council tactical scene.
 * 
 * ## Components
 * 
 * - `SceneLayoutProvider` - Context provider for layout state
 * - `TacticalLayoutFrame` - Main layout wrapper
 * - `HudRegion` - Anchored HUD containers (top/bottom)
 * - `SceneViewport` - Centered scene container
 * - `SceneCanvasContainer` - PixiJS canvas wrapper
 * - `HudGridRow` - Grid-aligned HUD row
 * 
 * ## Hooks
 * 
 * - `useSceneLayout` - Access current layout state
 * 
 * ## Usage
 * 
 * ```tsx
 * import { TacticalLayoutFrame, HudRegion, SceneViewport, useSceneLayout } from './layout';
 * 
 * function TacticalScreen() {
 *   return (
 *     <TacticalLayoutFrame>
 *       <HudRegion region="top">
 *         <ObjectiveBar />
 *       </HudRegion>
 *       
 *       <SceneViewport>
 *         <PixiJSCanvas />
 *       </SceneViewport>
 *       
 *       <HudRegion region="bottom">
 *         <CommandConsole />
 *       </HudRegion>
 *     </TacticalLayoutFrame>
 *   );
 * }
 * ```
 */

export {
  // Types
  type LayoutMode,
  type SceneLayoutState,
  type LayoutContextValue,
  type SceneLayoutProviderProps,
  type TacticalLayoutFrameProps,
  type HudRegionProps,
  type SceneViewportProps,
  type SceneCanvasContainerProps,
  type HudGridRowProps,
  
  // Constants
  SCENE_DIMENSIONS,
  LAYOUT_BREAKPOINTS,
  HUD_HEIGHTS,
  SCALING_CONFIG,
  HUD_GRID,
  AGENT_FLOOR_POSITIONS,
  
  // Components
  SceneLayoutProvider,
  TacticalLayoutFrame,
  HudRegion,
  SceneViewport,
  SceneCanvasContainer,
  HudGridRow,
  
  // Hooks
  useSceneLayout,
  
  // Helpers
  getAgentLabelPosition,
} from './TacticalSceneLayout';
