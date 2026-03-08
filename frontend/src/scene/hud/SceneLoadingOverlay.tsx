/**
 * Scene Loading Overlay
 * 
 * A visual loading state shown while the scene initializes.
 * Can be customized per-scene type.
 */

'use client';

import React from 'react';

interface SceneLoadingOverlayProps {
  sceneName?: string;
  message?: string;
}

export function SceneLoadingOverlay({
  sceneName,
  message,
}: SceneLoadingOverlayProps) {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-900/95">
      <div className="text-center">
        {/* Loading Animation */}
        <div className="mb-6 flex justify-center">
          <div className="relative w-16 h-16">
            {/* Outer ring */}
            <div className="absolute inset-0 border-4 border-cyan-500/30 rounded-full" />
            {/* Spinning ring */}
            <div className="absolute inset-0 border-4 border-transparent border-t-cyan-400 rounded-full animate-spin" />
            {/* Inner pulse */}
            <div className="absolute inset-3 bg-cyan-500/20 rounded-full animate-pulse" />
          </div>
        </div>
        
        {/* Scene Name */}
        {sceneName && (
          <p className="text-xl font-semibold text-cyan-300 mb-2">
            {sceneName}
          </p>
        )}
        
        {/* Loading Message */}
        <p className="text-slate-400 text-sm">
          {message ?? 'Initializing scene...'}
        </p>
      </div>
    </div>
  );
}

export default SceneLoadingOverlay;
