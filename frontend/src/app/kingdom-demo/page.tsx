/**
 * Agent Kingdom Demo Page
 * 
 * Route: /kingdom-demo
 * Status: DEMO ONLY — Not for production use
 * 
 * Showcases the Kingdom Map and Council Chamber views
 * with the integrated AppShell view switcher using SVG-based WorldMap.
 * 
 * This route is preserved for demonstration purposes only.
 * For production use, see /kingdom-world (PixiJS) or /kingdom.
 */

'use client';

import React, { useState } from 'react';
import { AppShell } from '@/components/shared/AppShell';
import { ViewMode } from '@/components/shared/ViewSwitcher';
import { WorldMap } from '@/components/map/WorldMap';
import { CouncilChamber } from '@/components/council/CouncilChamber';
import { AnimatedEntrance } from '@/components/motion/AnimatedEntrance';
import { PulseGlow } from '@/components/motion/PulseGlow';
import { Panel } from '@/components/dashboard/Panel';
import { MOCK_AGENTS, MOCK_ZONES, MOCK_ROUTES, MOCK_ACTIVE_ROUTES, MOCK_COUNCIL_MEMBERS, MOCK_COUNCIL_CONFIG } from '@/data/mockData';
import { Map, Users2, Zap } from 'lucide-react';

export default function KingdomDemoPage() {
  const [selectedZoneId, setSelectedZoneId] = useState<string | undefined>();
  const [selectedAgentId, setSelectedAgentId] = useState<string | undefined>();

  return (
    <AppShell showViewSwitcher={true} initialView="kingdom">
      {(currentView: ViewMode) => (
        <AnimatedEntrance type="fade" delay={0.1}>
          {currentView === 'kingdom' ? (
            <KingdomView
              selectedZoneId={selectedZoneId}
              selectedAgentId={selectedAgentId}
              onZoneClick={setSelectedZoneId}
              onAgentClick={setSelectedAgentId}
            />
          ) : (
            <CouncilView />
          )}
        </AnimatedEntrance>
      )}
    </AppShell>
  );
}

/**
 * Kingdom Map View
 */
function KingdomView({
  selectedZoneId,
  selectedAgentId,
  onZoneClick,
  onAgentClick,
}: {
  selectedZoneId?: string;
  selectedAgentId?: string;
  onZoneClick: (zoneId: string) => void;
  onAgentClick: (agentId: string) => void;
}) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <PulseGlow color="#7c3aed" intensity="subtle" enabled>
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-kingdom-arcane to-kingdom-arcane-dark flex items-center justify-center">
              <Map className="w-6 h-6 text-white" />
            </div>
          </PulseGlow>
          <div>
            <h1 className="text-2xl font-display font-bold text-kingdom-text">
              Kingdom Map
            </h1>
            <p className="text-sm text-kingdom-muted">
              Strategic overview of all agent territories
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 text-sm text-kingdom-muted">
          <Zap className="w-4 h-4 text-kingdom-active" />
          <span>{MOCK_ACTIVE_ROUTES.length} active routes</span>
        </div>
      </div>

      {/* Map Panel */}
      <Panel
        title="Agent Territories"
        subtitle={`${MOCK_AGENTS.length} agents across ${MOCK_ZONES.length} zones`}
        className="p-0 overflow-hidden"
      >
        <WorldMap
          zones={MOCK_ZONES}
          agents={MOCK_AGENTS}
          routes={MOCK_ROUTES}
          activeRouteIds={MOCK_ACTIVE_ROUTES}
          selectedZoneId={selectedZoneId}
          selectedAgentId={selectedAgentId}
          onZoneClick={onZoneClick}
          onAgentClick={onAgentClick}
          className="h-[600px]"
        />
      </Panel>

      {/* Legend */}
      <div className="flex flex-wrap gap-6 text-sm">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-green-500" />
          <span className="text-kingdom-muted">Active</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-amber-500" />
          <span className="text-kingdom-muted">Busy</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-gray-500" />
          <span className="text-kingdom-muted">Idle</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-6 h-0.5 bg-kingdom-arcane" />
          <span className="text-kingdom-muted">Active Route</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-6 h-0.5 bg-red-500" />
          <span className="text-kingdom-muted">Urgent</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Council Chamber View
 */
function CouncilView() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <PulseGlow color="#d4a853" intensity="subtle" enabled>
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-kingdom-gold to-kingdom-gold-dark flex items-center justify-center">
            <Users2 className="w-6 h-6 text-kingdom-bg" />
          </div>
        </PulseGlow>
        <div>
          <h1 className="text-2xl font-display font-bold text-kingdom-text">
            The Little Council
          </h1>
          <p className="text-sm text-kingdom-muted">
            Multi-agent collaboration chamber
          </p>
        </div>
      </div>

      {/* Council Chamber */}
      <CouncilChamber
        config={MOCK_COUNCIL_CONFIG}
        members={MOCK_COUNCIL_MEMBERS}
        className="min-h-[600px]"
      />
    </div>
  );
}
