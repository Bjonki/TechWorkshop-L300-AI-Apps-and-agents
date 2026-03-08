'use client';

/**
 * World HUD (Heads-Up Display)
 * 
 * Overlay UI for the world canvas showing:
 * - Navigation controls
 * - Agent/zone count
 * - Selected entity details
 * 
 * Part of Phase 4 (World Visualization).
 */

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Users, MapPin, Zap, X } from 'lucide-react';
import { useWorldState } from '@/context/WorldStateContext';

export function WorldHUD() {
  const { 
    state, 
    selectedAgentId, 
    selectedZoneId,
    selectAgent, 
    selectZone,
    getSelectedAgent,
    getSelectedZone,
  } = useWorldState();
  
  const activeCount = state.agents.filter(a => a.status === 'active').length;
  const selectedAgent = getSelectedAgent();
  const selectedZone = getSelectedZone();

  return (
    <>
      {/* Top Left - Navigation & Stats */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-3">
        {/* Exit button */}
        <Link 
          href="/"
          className="flex items-center gap-2 px-3 py-2 bg-gray-900/90 backdrop-blur-sm rounded-lg text-gray-200 hover:bg-gray-800 transition-colors border border-gray-700/50"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm font-medium">Exit World</span>
        </Link>
        
        {/* Agent count */}
        <div className="flex items-center gap-2 px-3 py-2 bg-gray-900/90 backdrop-blur-sm rounded-lg border border-gray-700/50">
          <Users className="w-4 h-4 text-amber-500" />
          <span className="text-sm text-gray-200">
            <span className="text-green-400 font-medium">{activeCount}</span>
            <span className="text-gray-400"> / {state.agents.length} agents</span>
          </span>
        </div>

        {/* Zone count */}
        <div className="flex items-center gap-2 px-3 py-2 bg-gray-900/90 backdrop-blur-sm rounded-lg border border-gray-700/50">
          <MapPin className="w-4 h-4 text-purple-500" />
          <span className="text-sm text-gray-200">
            <span className="font-medium">{state.zones.length}</span>
            <span className="text-gray-400"> zones</span>
          </span>
        </div>
      </div>

      {/* Top Right - Instructions */}
      <div className="absolute top-4 right-4 z-10">
        <div className="px-3 py-2 bg-gray-900/90 backdrop-blur-sm rounded-lg text-xs text-gray-400 border border-gray-700/50">
          <span className="text-gray-300">Drag</span> to pan • <span className="text-gray-300">Scroll</span> to zoom
        </div>
      </div>

      {/* Bottom Center - Selected Entity Panel */}
      {(selectedAgent || selectedZone) && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10">
          <div className="px-6 py-4 bg-gray-900/95 backdrop-blur-sm rounded-xl border border-gray-700/50 shadow-xl min-w-[300px]">
            <div className="flex items-center gap-4">
              {/* Icon */}
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                selectedAgent 
                  ? 'bg-purple-600/30' 
                  : 'bg-amber-600/30'
              }`}>
                {selectedAgent ? (
                  <Zap className="w-6 h-6 text-purple-400" />
                ) : (
                  <MapPin className="w-6 h-6 text-amber-400" />
                )}
              </div>
              
              {/* Details */}
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-100">
                  {selectedAgent?.name || selectedZone?.name}
                </h3>
                <p className="text-sm text-gray-400">
                  {selectedAgent && (
                    <>
                      <span className="capitalize">{selectedAgent.status}</span>
                      {' • '}
                      <span>{selectedAgent.zone}</span>
                    </>
                  )}
                  {selectedZone && (
                    <span className="capitalize">{selectedZone.buildingType}</span>
                  )}
                </p>
              </div>
              
              {/* Close button */}
              <button
                onClick={() => {
                  selectAgent(null);
                  selectZone(null);
                }}
                className="p-2 text-gray-400 hover:text-gray-200 hover:bg-gray-800 rounded-lg transition-colors"
                aria-label="Close panel"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
