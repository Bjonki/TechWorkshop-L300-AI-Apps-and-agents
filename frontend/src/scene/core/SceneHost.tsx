/**
 * SceneHost Component
 * 
 * The main container component for hybrid React + PixiJS scene rendering.
 * Handles PixiJS Application lifecycle, viewport management, and provides
 * the foundation for scene-driven rendering.
 * 
 * Architecture:
 * - Creates and manages PixiJS Application
 * - Optionally creates pixi-viewport for pan/zoom
 * - Provides context for child HUD/overlay components
 * - Handles resize and cleanup
 * - Delegates actual scene rendering to SceneRenderer implementations
 */

'use client';

import React, { useEffect, useRef, useCallback, useState, useMemo } from 'react';
import { Application, Container } from 'pixi.js';
import { Viewport } from 'pixi-viewport';
import {
  SceneConfig,
  SceneRenderer,
  SceneHostProps,
  SceneEvent,
} from '../types';
import { SceneContextProvider } from './scene-context';
import { createSceneRenderer, registerActiveScene, unregisterActiveScene } from './scene-registry';
import { SceneLoadingOverlay } from '../hud/SceneLoadingOverlay';

// ============================================================
// SCENE HOST COMPONENT
// ============================================================

/**
 * SceneHost - Hybrid React + PixiJS scene container
 * 
 * @example
 * ```tsx
 * <SceneHost
 *   config={KINGDOM_WORLD_SCENE_CONFIG}
 *   state={worldState}
 *   stateMapper={mapWorldToScene}
 *   onSceneEvent={handleEvent}
 * >
 *   <KingdomHUD />
 * </SceneHost>
 * ```
 */
export function SceneHost({
  config,
  state,
  stateMapper,
  renderer: customRenderer,
  onSceneEvent,
  className = '',
  children,
}: SceneHostProps) {
  // Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<Application | null>(null);
  const viewportRef = useRef<Viewport | null>(null);
  const rendererRef = useRef<SceneRenderer | null>(null);
  const sceneIdRef = useRef<string>(`scene-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  const animationFrameRef = useRef<number | null>(null);
  
  // State
  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(config.showLoadingScreen ?? true);
  const [error, setError] = useState<Error | null>(null);
  
  // Memoize mapped state
  const mappedState = useMemo(() => {
    if (!state) return undefined;
    return stateMapper ? stateMapper(state) : state;
  }, [state, stateMapper]);
  
  // Event emission helper
  const emitEvent = useCallback((event: SceneEvent) => {
    if (onSceneEvent) {
      onSceneEvent(event);
    }
  }, [onSceneEvent]);
  
  // Initialize PixiJS Application
  const initializeApp = useCallback(async () => {
    if (!canvasContainerRef.current) return;
    
    try {
      // Create PixiJS Application
      const app = new Application();
      
      await app.init({
        background: config.backgroundColor ?? 0x1a1a2e,
        resizeTo: canvasContainerRef.current,
        antialias: true,
        resolution: window.devicePixelRatio || 1,
        autoDensity: true,
      });
      
      // Store reference
      appRef.current = app;
      
      // Append canvas to container
      canvasContainerRef.current.appendChild(app.canvas as HTMLCanvasElement);
      
      // Create viewport if configured
      let viewport: Viewport | null = null;
      
      if (config.hasViewport && config.viewport) {
        viewport = new Viewport({
          screenWidth: canvasContainerRef.current.clientWidth,
          screenHeight: canvasContainerRef.current.clientHeight,
          worldWidth: config.viewport.worldWidth,
          worldHeight: config.viewport.worldHeight,
          events: app.renderer.events,
        });
        
        // Configure viewport interactions
        if (config.viewport.enableDrag) viewport.drag();
        if (config.viewport.enablePinch) viewport.pinch();
        if (config.viewport.enableWheel) viewport.wheel();
        if (config.viewport.clampZoom) {
          viewport.clampZoom({
            minScale: config.viewport.minScale,
            maxScale: config.viewport.maxScale,
          });
        }
        if (config.viewport.clampWorld) {
          viewport.clamp({ direction: 'all' });
        }
        
        // Set initial scale and position
        if (config.viewport.initialScale) {
          viewport.scaled = config.viewport.initialScale;
        }
        if (config.viewport.initialCenter) {
          viewport.moveCenter(
            config.viewport.initialCenter.x,
            config.viewport.initialCenter.y
          );
        }
        
        // Add viewport to stage
        app.stage.addChild(viewport);
        viewportRef.current = viewport;
      }
      
      // Create or use provided renderer
      const renderer = customRenderer ?? createSceneRenderer(config);
      
      if (renderer) {
        await renderer.init(app, viewport, config);
        rendererRef.current = renderer;
      }
      
      // Register active scene
      registerActiveScene(sceneIdRef.current, config, renderer);
      
      // Mark ready
      setIsReady(true);
      setIsLoading(false);
      
      emitEvent({
        type: 'ready',
        payload: { sceneId: sceneIdRef.current },
        timestamp: Date.now(),
      });
      
    } catch (err) {
      console.error('Failed to initialize scene:', err);
      setError(err instanceof Error ? err : new Error(String(err)));
      setIsLoading(false);
      
      emitEvent({
        type: 'error',
        payload: err,
        timestamp: Date.now(),
      });
    }
  }, [config, customRenderer, emitEvent]);
  
  // Resize handler
  const handleResize = useCallback(() => {
    const container = canvasContainerRef.current;
    const app = appRef.current;
    const viewport = viewportRef.current;
    const renderer = rendererRef.current;
    
    if (!container || !app) return;
    
    const width = container.clientWidth;
    const height = container.clientHeight;
    
    // Resize PixiJS app
    app.renderer.resize(width, height);
    
    // Resize viewport if present
    if (viewport) {
      viewport.resize(width, height);
    }
    
    // Notify renderer
    if (renderer) {
      renderer.resize(width, height);
    }
    
    emitEvent({
      type: 'resize',
      payload: { width, height },
      timestamp: Date.now(),
    });
  }, [emitEvent]);
  
  // Animation loop
  const startAnimationLoop = useCallback(() => {
    const renderer = rendererRef.current;
    const app = appRef.current;
    
    if (!renderer || !app) return;
    
    let lastTime = performance.now();
    
    const animate = (currentTime: number) => {
      const deltaTime = (currentTime - lastTime) / 1000; // Convert to seconds
      lastTime = currentTime;
      
      // Update renderer with current state
      renderer.update(deltaTime, mappedState);
      
      animationFrameRef.current = requestAnimationFrame(animate);
    };
    
    animationFrameRef.current = requestAnimationFrame(animate);
  }, [mappedState]);
  
  // Initialize on mount
  useEffect(() => {
    initializeApp();
    
    return () => {
      // Cleanup
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      
      unregisterActiveScene(sceneIdRef.current);
      
      if (appRef.current) {
        appRef.current.destroy(true, { children: true });
        appRef.current = null;
      }
      
      viewportRef.current = null;
      rendererRef.current = null;
    };
  }, [initializeApp]);
  
  // Start animation loop when ready
  useEffect(() => {
    if (isReady) {
      startAnimationLoop();
    }
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };
  }, [isReady, startAnimationLoop]);
  
  // Handle resize
  useEffect(() => {
    const resizeObserver = new ResizeObserver(handleResize);
    
    if (canvasContainerRef.current) {
      resizeObserver.observe(canvasContainerRef.current);
    }
    
    return () => {
      resizeObserver.disconnect();
    };
  }, [handleResize]);
  
  // Update renderer when state changes
  useEffect(() => {
    const renderer = rendererRef.current;
    if (renderer && mappedState) {
      // State is consumed in animation loop
    }
  }, [mappedState]);
  
  return (
    <SceneContextProvider config={config} onSceneEvent={onSceneEvent}>
      <div
        ref={containerRef}
        className={`relative w-full h-full overflow-hidden ${className}`}
        data-scene-type={config.type}
        data-scene-id={sceneIdRef.current}
      >
        {/* Canvas Layer */}
        <div
          ref={canvasContainerRef}
          className="absolute inset-0 z-0"
        />
        
        {/* Loading Overlay */}
        {isLoading && config.showLoadingScreen && (
          <SceneLoadingOverlay sceneName={config.name} />
        )}
        
        {/* Error Overlay */}
        {error && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-red-900/80">
            <div className="text-center p-6">
              <p className="text-xl font-bold text-white mb-2">Scene Error</p>
              <p className="text-red-200">{error.message}</p>
            </div>
          </div>
        )}
        
        {/* HUD/Overlay Layer (children) */}
        {isReady && !error && (
          <div className="absolute inset-0 z-10 pointer-events-none">
            <div className="relative w-full h-full [&>*]:pointer-events-auto">
              {children}
            </div>
          </div>
        )}
      </div>
    </SceneContextProvider>
  );
}

// ============================================================
// EXPORTS
// ============================================================

export default SceneHost;
