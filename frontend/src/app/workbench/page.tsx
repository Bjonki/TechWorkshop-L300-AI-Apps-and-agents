/**
 * Workbench View - Page Route
 * 
 * Route: /workbench
 * 
 * Task execution interface with chat, streaming output, and artifacts.
 * The focused single-task workspace for active work.
 * 
 * Part of Living AI City implementation.
 * Source of Truth: docs/AGENT-KINGDOM-DESIGN-DOCTRINE.md
 */

import { WorkbenchViewContent } from './WorkbenchViewContent';

export const metadata = {
  title: 'Workbench | Agent Kingdom',
  description: 'Task execution interface with chat and streaming output',
};

export default function WorkbenchPage() {
  return <WorkbenchViewContent />;
}
