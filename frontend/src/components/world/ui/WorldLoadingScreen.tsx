'use client';

/**
 * World Loading Screen
 * 
 * Full-screen loading indicator shown while PixiJS initializes.
 * Part of Phase 4 (World Visualization).
 */

import React from 'react';
import { Crown } from 'lucide-react';

interface WorldLoadingScreenProps {
  progress?: number;
  message?: string;
}

export function WorldLoadingScreen({ 
  progress, 
  message = 'Entering the kingdom...' 
}: WorldLoadingScreenProps) {
  return (
    <div className="fixed inset-0 bg-[#0d0f1a] flex items-center justify-center z-50">
      <div className="text-center">
        {/* Crown icon with pulse animation */}
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-purple-600/20 flex items-center justify-center animate-pulse">
          <Crown className="w-10 h-10 text-purple-500" />
        </div>
        
        {/* Loading message */}
        <p className="text-gray-200 text-lg font-medium">{message}</p>
        
        {/* Progress bar (optional) */}
        {progress !== undefined && (
          <div className="mt-4 w-48 mx-auto h-2 bg-gray-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-amber-500 transition-all duration-300 ease-out"
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
        )}
        
        {/* Decorative subtitle */}
        <p className="mt-4 text-gray-500 text-sm">
          Preparing world view...
        </p>
      </div>
    </div>
  );
}
