'use client';

/**
 * Landmark Detail Panel
 * 
 * Side panel that shows detailed information about a selected landmark.
 * Includes agents list, status details, and actions.
 */

import React from 'react';
import { X, Users, AlertTriangle, CheckCircle, Activity, Clock, ExternalLink } from 'lucide-react';
import { useKingdomTilemap } from './KingdomTilemapContext';
import { HEALTH_COLORS, ACTIVITY_COLORS, DOMAIN_COLORS } from '@/lib/kingdom-tilemap-types';
import Link from 'next/link';

// Convert hex to CSS color
function hexToRgb(hex: number): string {
  const r = (hex >> 16) & 0xff;
  const g = (hex >> 8) & 0xff;
  const b = hex & 0xff;
  return `rgb(${r}, ${g}, ${b})`;
}

export default function LandmarkDetailPanel() {
  const { selectedLandmark, selectedLandmarkId, selectLandmark } = useKingdomTilemap();
  
  if (!selectedLandmark || !selectedLandmarkId) return null;
  
  const domainColors = DOMAIN_COLORS[selectedLandmark.domain];
  const healthColor = HEALTH_COLORS[selectedLandmark.health];
  const activityColor = ACTIVITY_COLORS[selectedLandmark.activity];
  
  // Determine which route to link to based on domain
  const domainRoute = 
    selectedLandmark.domain === 'planner' ? '/council' :
    selectedLandmark.domain === 'builder' ? '/workbench' :
    selectedLandmark.domain === 'workbench' ? '/workbench' :
    null;
  
  return (
    <div className="fixed right-0 top-0 h-full w-96 bg-gray-900/95 border-l border-gray-700 shadow-2xl z-50 backdrop-blur-sm overflow-y-auto">
      {/* Header */}
      <div
        className="sticky top-0 px-6 py-4 border-b border-gray-700"
        style={{ backgroundColor: hexToRgb(domainColors.primary) + '20' }}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className="text-4xl">{selectedLandmark.icon}</span>
            <div>
              <h2 className="text-xl font-bold text-white">{selectedLandmark.name}</h2>
              <span
                className="text-sm px-2 py-0.5 rounded capitalize"
                style={{ backgroundColor: hexToRgb(domainColors.primary), color: 'white' }}
              >
                {selectedLandmark.domain} Domain
              </span>
            </div>
          </div>
          <button
            onClick={() => selectLandmark(null)}
            className="text-gray-400 hover:text-white transition-colors p-1"
          >
            <X size={24} />
          </button>
        </div>
      </div>
      
      {/* Description */}
      <div className="px-6 py-4 border-b border-gray-800">
        <p className="text-sm text-gray-300">{selectedLandmark.description}</p>
      </div>
      
      {/* Status Section */}
      <div className="px-6 py-4 border-b border-gray-800">
        <h3 className="text-sm font-semibold text-gray-400 uppercase mb-3">Status</h3>
        
        <div className="grid grid-cols-2 gap-4">
          {/* Health */}
          <div className="bg-gray-800/50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              {selectedLandmark.health === 'healthy' ? (
                <CheckCircle size={16} style={{ color: hexToRgb(healthColor) }} />
              ) : (
                <AlertTriangle size={16} style={{ color: hexToRgb(healthColor) }} />
              )}
              <span className="text-xs text-gray-400">Health</span>
            </div>
            <span
              className="text-lg font-semibold capitalize"
              style={{ color: hexToRgb(healthColor) }}
            >
              {selectedLandmark.health}
            </span>
          </div>
          
          {/* Activity */}
          <div className="bg-gray-800/50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <Activity size={16} style={{ color: hexToRgb(activityColor) }} />
              <span className="text-xs text-gray-400">Activity</span>
            </div>
            <span
              className="text-lg font-semibold capitalize"
              style={{ color: hexToRgb(activityColor) }}
            >
              {selectedLandmark.activity}
            </span>
          </div>
        </div>
      </div>
      
      {/* Metrics Section */}
      <div className="px-6 py-4 border-b border-gray-800">
        <h3 className="text-sm font-semibold text-gray-400 uppercase mb-3">Metrics</h3>
        
        <div className="grid grid-cols-3 gap-3">
          {/* Active Tasks */}
          <div className="text-center bg-gray-800/50 rounded-lg p-3">
            <div className="text-2xl font-bold text-blue-400">{selectedLandmark.activeTaskCount}</div>
            <div className="text-xs text-gray-400">Active Tasks</div>
          </div>
          
          {/* Errors */}
          <div className="text-center bg-gray-800/50 rounded-lg p-3">
            <div className={`text-2xl font-bold ${selectedLandmark.errorCount > 0 ? 'text-red-400' : 'text-green-400'}`}>
              {selectedLandmark.errorCount}
            </div>
            <div className="text-xs text-gray-400">Errors</div>
          </div>
          
          {/* Agents */}
          <div className="text-center bg-gray-800/50 rounded-lg p-3">
            <div className="text-2xl font-bold text-purple-400">{selectedLandmark.agents.length}</div>
            <div className="text-xs text-gray-400">Agents</div>
          </div>
        </div>
      </div>
      
      {/* Agents Section */}
      <div className="px-6 py-4 border-b border-gray-800">
        <h3 className="text-sm font-semibold text-gray-400 uppercase mb-3 flex items-center gap-2">
          <Users size={14} />
          Assigned Agents
        </h3>
        
        <div className="space-y-2">
          {selectedLandmark.agents.map((agentId) => (
            <div
              key={agentId}
              className="flex items-center justify-between bg-gray-800/50 rounded-lg px-3 py-2"
            >
              <span className="text-sm text-gray-200 capitalize">
                {agentId.replace(/-/g, ' ')}
              </span>
              <span className="w-2 h-2 rounded-full bg-green-400" title="Online" />
            </div>
          ))}
        </div>
      </div>
      
      {/* Connections Section */}
      {selectedLandmark.connections.length > 0 && (
        <div className="px-6 py-4 border-b border-gray-800">
          <h3 className="text-sm font-semibold text-gray-400 uppercase mb-3">
            Connected To
          </h3>
          
          <div className="flex flex-wrap gap-2">
            {selectedLandmark.connections.map((connectionId) => (
              <button
                key={connectionId}
                onClick={() => selectLandmark(connectionId)}
                className="text-xs px-2 py-1 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded transition-colors"
              >
                {connectionId.replace(/-/g, ' ')}
              </button>
            ))}
          </div>
        </div>
      )}
      
      {/* Actions Section */}
      <div className="px-6 py-4">
        <h3 className="text-sm font-semibold text-gray-400 uppercase mb-3">Actions</h3>
        
        <div className="space-y-2">
          {domainRoute && (
            <Link
              href={domainRoute}
              className="flex items-center justify-center gap-2 w-full bg-gray-800 hover:bg-gray-700 text-white rounded-lg px-4 py-3 transition-colors"
            >
              <ExternalLink size={16} />
              Enter {selectedLandmark.domain === 'planner' ? 'Council' : 'Workbench'}
            </Link>
          )}
          
          <button
            className="flex items-center justify-center gap-2 w-full border border-gray-700 hover:bg-gray-800 text-gray-300 rounded-lg px-4 py-3 transition-colors"
            onClick={() => {
              console.log(`View logs for ${selectedLandmark.id}`);
            }}
          >
            <Clock size={16} />
            View Activity Log
          </button>
        </div>
      </div>
    </div>
  );
}
