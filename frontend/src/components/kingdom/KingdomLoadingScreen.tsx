'use client';

/**
 * Kingdom Loading Screen
 * 
 * Displays while the PixiJS canvas is initializing.
 */

import React from 'react';

interface KingdomLoadingScreenProps {
  message?: string;
}

export default function KingdomLoadingScreen({ 
  message = 'Loading kingdom...' 
}: KingdomLoadingScreenProps) {
  return (
    <div className="fixed inset-0 bg-[#0d0f1a] flex items-center justify-center z-50">
      <div className="text-center">
        {/* Kingdom icon */}
        <div className="text-6xl mb-6 animate-pulse">🏰</div>
        
        {/* Loading spinner */}
        <div className="relative w-16 h-16 mx-auto mb-4">
          <div className="absolute inset-0 border-4 border-purple-900 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-transparent border-t-purple-500 rounded-full animate-spin"></div>
        </div>
        
        {/* Message */}
        <p className="text-gray-400 text-sm">{message}</p>
      </div>
    </div>
  );
}
