/**
 * Council View - Page Route
 * 
 * Route: /council
 * 
 * Decision-making interface for agent coordination and task routing.
 * Shows agent cards, task queue, and routing decisions.
 * 
 * Part of Living AI City implementation.
 * Source of Truth: docs/AGENT-KINGDOM-DESIGN-DOCTRINE.md
 */

import { CouncilViewContent } from './CouncilViewContent';

export const metadata = {
  title: 'Council | Agent Kingdom',
  description: 'Agent coordination and task routing interface',
};

export default function CouncilPage() {
  return <CouncilViewContent />;
}
