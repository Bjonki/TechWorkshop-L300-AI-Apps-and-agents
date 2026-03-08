/**
 * Minimal Tactical Scene - Baseline Visibility Test
 * 
 * A deliberately minimal PixiJS scene to prove canvas renders correctly.
 * Once visible, we can progressively enable more complex features.
 * 
 * WHAT THIS RENDERS:
 * - A visible blue background rectangle
 * - A visible dark platform rectangle
 * - Three visible colored agent placeholder rectangles
 * - Simple labels below each
 * 
 * NO complex transforms, masks, opacity tricks, or layer systems.
 */

'use client';

import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { Application, Graphics, Text, Container, TextStyle } from 'pixi.js';

// ============================================================
// CONSTANTS
// ============================================================

const SCENE_WIDTH = 640;
const SCENE_HEIGHT = 480;

const AGENT_POSITIONS = {
  left: { x: 160, y: 280 },
  center: { x: 320, y: 220 },
  right: { x: 480, y: 280 },
};

const AGENT_COLORS = {
  strategist: 0x3b82f6, // Blue
  coordinator: 0x8b5cf6, // Purple
  executor: 0x10b981, // Green
};

// ============================================================
// COMPONENT
// ============================================================

export interface MinimalTacticalSceneProps {
  className?: string;
}

export function MinimalTacticalScene({ className }: MinimalTacticalSceneProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<Application | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    let mounted = true;
    
    const init = async () => {
      try {
        console.log('[MinimalTacticalScene] Initializing PixiJS...');
        
        // Create application with fixed dimensions
        const app = new Application();
        
        await app.init({
          width: SCENE_WIDTH,
          height: SCENE_HEIGHT,
          background: 0x1a1a2e,
          antialias: false,
          resolution: 1,
        });
        
        if (!mounted) {
          app.destroy();
          return;
        }
        
        appRef.current = app;
        
        // Add canvas to DOM
        const canvas = app.canvas as HTMLCanvasElement;
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.objectFit = 'contain';
        canvas.style.imageRendering = 'pixelated';
        canvasRef.current!.appendChild(canvas);
        
        // ============================================
        // RENDER VISIBLE CONTENT
        // ============================================
        
        // 1. Background fill - VISIBLE BLUE GRADIENT
        const background = new Graphics();
        background.rect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
        background.fill({ color: 0x1e293b }); // Slate dark
        app.stage.addChild(background);
        console.log('[MinimalTacticalScene] Background added');
        
        // 2. Floor area
        const floor = new Graphics();
        floor.rect(40, 300, SCENE_WIDTH - 80, 150);
        floor.fill({ color: 0x374151 }); // Gray floor
        app.stage.addChild(floor);
        console.log('[MinimalTacticalScene] Floor added');
        
        // 3. Platform - CLEARLY VISIBLE
        const platform = new Graphics();
        platform.roundRect(120, 200, 400, 180, 8);
        platform.fill({ color: 0x4a5568 }); // Visible platform
        platform.stroke({ width: 3, color: 0x8b5cf6 }); // Purple border
        app.stage.addChild(platform);
        console.log('[MinimalTacticalScene] Platform added');
        
        // 4. Visible agents
        const agents = [
          { key: 'left', name: 'Strategus', role: 'strategist', color: AGENT_COLORS.strategist },
          { key: 'center', name: 'Orchestron', role: 'coordinator', color: AGENT_COLORS.coordinator },
          { key: 'right', name: 'Fabricius', role: 'executor', color: AGENT_COLORS.executor },
        ];
        
        agents.forEach(agent => {
          const pos = AGENT_POSITIONS[agent.key as keyof typeof AGENT_POSITIONS];
          
          // Agent body - VISIBLE RECTANGLE
          const body = new Graphics();
          body.roundRect(pos.x - 25, pos.y - 40, 50, 60, 6);
          body.fill({ color: agent.color });
          body.stroke({ width: 2, color: 0xffffff });
          app.stage.addChild(body);
          
          // Agent head
          const head = new Graphics();
          head.circle(pos.x, pos.y - 55, 18);
          head.fill({ color: agent.color });
          head.stroke({ width: 2, color: 0xffffff });
          app.stage.addChild(head);
          
          // Name label
          const nameStyle = new TextStyle({
            fontFamily: 'Arial',
            fontSize: 14,
            fontWeight: 'bold',
            fill: 0xffffff,
          });
          const nameText = new Text({ text: agent.name, style: nameStyle });
          nameText.anchor.set(0.5, 0);
          nameText.x = pos.x;
          nameText.y = pos.y + 25;
          app.stage.addChild(nameText);
          
          console.log(`[MinimalTacticalScene] Agent ${agent.name} added at (${pos.x}, ${pos.y})`);
        });
        
        // 5. Title text - VISIBLE PROOF
        const titleStyle = new TextStyle({
          fontFamily: 'Arial',
          fontSize: 24,
          fontWeight: 'bold',
          fill: 0xffffff,
        });
        const title = new Text({ text: 'The Little Council', style: titleStyle });
        title.anchor.set(0.5, 0);
        title.x = SCENE_WIDTH / 2;
        title.y = 20;
        app.stage.addChild(title);
        
        // 6. Debug border - PROVES CANVAS SIZE
        const border = new Graphics();
        border.rect(2, 2, SCENE_WIDTH - 4, SCENE_HEIGHT - 4);
        border.stroke({ width: 2, color: 0xff00ff }); // Magenta border for debug
        app.stage.addChild(border);
        
        console.log('[MinimalTacticalScene] ✓ Scene fully initialized');
        setIsReady(true);
        
      } catch (err) {
        console.error('[MinimalTacticalScene] Initialization failed:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
      }
    };

    init();

    return () => {
      mounted = false;
      if (appRef.current) {
        appRef.current.destroy(true);
        appRef.current = null;
      }
    };
  }, []);

  if (error) {
    return (
      <div className={cn('flex items-center justify-center bg-red-900/30 rounded-lg p-8', className)}>
        <p className="text-red-400">Scene error: {error}</p>
      </div>
    );
  }

  return (
    <div
      ref={canvasRef}
      className={cn(
        'relative bg-slate-900 rounded-lg overflow-hidden',
        // CRITICAL: Explicit sizing - no min-h-0, no flex-1, just fixed
        'w-full max-w-[800px] mx-auto',
        isReady ? 'opacity-100' : 'opacity-50',
        className
      )}
      style={{
        // Explicit aspect ratio container
        aspectRatio: `${SCENE_WIDTH} / ${SCENE_HEIGHT}`,
      }}
    >
      {!isReady && (
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="text-yellow-400 animate-pulse">Loading minimal scene...</p>
        </div>
      )}
    </div>
  );
}

export default MinimalTacticalScene;
