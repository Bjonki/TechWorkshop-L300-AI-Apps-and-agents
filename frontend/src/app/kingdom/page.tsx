/**
 * Kingdom View - Page Route
 * 
 * Route: /kingdom
 * Status: SECONDARY/TRANSITION — May be consolidated into /kingdom-world
 * 
 * Top-down tilemap overview of the entire Agent Kingdom system.
 * Shows buildings (zones), roads (pipelines), agents, quests, and system health.
 * 
 * NOTE: This route uses KingdomTilemapCanvas which has a subset of features
 * compared to /kingdom-world (PixiWorldCanvas). Consider using /kingdom-world
 * for the full Phase 4 feature set.
 * 
 * Part of Living AI City implementation.
 * Source of Truth: docs/AGENT-KINGDOM-DESIGN-DOCTRINE.md
 */

import { KingdomViewContent } from './KingdomViewContent';

export const metadata = {
  title: 'Kingdom | Agent Kingdom',
  description: 'Top-down system overview map showing all agents, zones, and system health',
};

export default function KingdomPage() {
  return <KingdomViewContent />;
}
