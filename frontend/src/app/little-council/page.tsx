/**
 * The Little Council - Page Route
 * 
 * A premium, intimate, narrative-driven sub-experience inside the Agent Kingdom UI.
 * A council chamber where the user engages with three core engineering agents:
 * - Workbench Orchestrator (Orchestron - Coordinator)
 * - Planner Agent (Strategus - Strategist)
 * - Builder Agent (Fabricius - Executor)
 * 
 * TACTICAL SCENE UPGRADE: This page now uses the TacticalLittleCouncilScreen
 * component which renders a PixiJS-based tactical council chamber with
 * spatially placed agents and JRPG-style visuals.
 * 
 * ARCHITECTURE OVERVIEW:
 * =====================
 * 
 * Route (this file)
 *   └── TacticalLittleCouncilScreen (state management, HUD content)
 *         └── TacticalCouncilScene (layer composition)
 *               ├── Background gradient [z-0]
 *               ├── CouncilAtmosphereLayer [z-5] (particles, glow)
 *               ├── TacticalCouncilChamber [z-10] (PixiJS canvas)
 *               │     └── Agent Labels [z-15] (HTML anchored to scene)
 *               ├── Side Panels [z-20] (optional)
 *               ├── HUD Overlays [z-40] (header, footer)
 *               └── SessionStatusBadge [z-50] (floating)
 * 
 * LAYER CONTRACT:
 * - Scene fills viewport; HUD overlays on top (not flex column)
 * - z-index scale defined in tailwind.config.ts
 * - See: scene/council-scene/RENDERING_ARCHITECTURE.md
 * 
 * RENDERING OWNERSHIP:
 * - PixiJS owns: chamber background, floor, agent sprites, effects
 * - React owns: HUD overlays, command console, agent labels, recommendations
 * 
 * Fallback: Set SCENE_MODE to 'dom' to use the DOM-based version.
 */

'use client';

import React from 'react';
import { TacticalLittleCouncilScreen, LittleCouncilScreen } from '@/components/council';
import MinimalTacticalScene from '@/scene/council-scene/MinimalTacticalScene';

/**
 * Scene mode selector:
 * - 'minimal': Baseline test - simple visible PixiJS scene (for debugging)
 * - 'tactical': Full TacticalLittleCouncilScreen with all features
 * - 'dom': Original DOM-based LittleCouncilScreen
 */
type SceneMode = 'minimal' | 'tactical' | 'dom';

/**
 * CHANGE THIS TO TEST DIFFERENT MODES:
 * - Set to 'minimal' to test the baseline visible scene
 * - Set to 'tactical' for the full experience
 * - Set to 'dom' for original fallback
 */
const SCENE_MODE: SceneMode = 'tactical';

/**
 * Little Council Page
 * 
 * Renders based on SCENE_MODE:
 * - minimal: Simple visible PixiJS test scene
 * - tactical: Full TacticalLittleCouncilScreen
 * - dom: DOM-based enhanced chamber
 */
export default function LittleCouncilPage() {
  if (SCENE_MODE === 'minimal') {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-8">
        <h1 className="text-2xl font-bold text-white mb-4">Minimal Scene Baseline Test</h1>
        <p className="text-slate-400 mb-6">If a chamber with 3 agents appears below, PixiJS works.</p>
        <MinimalTacticalScene className="border-2 border-purple-500" />
        <p className="text-slate-500 mt-4 text-sm">
          Change SCENE_MODE to &apos;tactical&apos; in page.tsx to re-enable full features.
        </p>
      </div>
    );
  }
  
  if (SCENE_MODE === 'tactical') {
    return <TacticalLittleCouncilScreen />;
  }
  
  return <LittleCouncilScreen />;
}
