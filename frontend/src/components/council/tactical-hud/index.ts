/**
 * Tactical HUD Components
 * 
 * A suite of RPG-styled UI components for the Little Council
 * experience, blending tactical RPG aesthetics with engineering UX.
 * 
 * Components map JRPG battle UI patterns to productive engineering interfaces:
 * - ObjectiveBar → Battle header / current mission
 * - AgentRoster → Party member display with HP/MP-style status bars
 * - ActiveFocusIndicator → Turn indicator / active character spotlight
 * - CommandConsole → Command menu / action selection
 * - MessagePanel → Battle log / event history
 */

// Base components
export {
  TacticalPanel,
  TacticalStatusIndicator,
  ActiveSpeakerBadge,
  AgentStatusRow,
  SessionProgressBar,
  PixelDivider,
  type AgentStatus,
} from './TacticalHUDComponents';

// Objective bar (battle header)
export {
  TacticalObjectiveBar,
  CompactObjectiveBar,
  type TacticalObjectiveBarProps,
  type SessionPhase,
} from './TacticalObjectiveBar';

// Agent roster (party display with status bars)
export {
  TacticalAgentRoster,
  AgentStrip,
  type TacticalAgentRosterProps,
  type AgentRosterEntry,
  type AgentStripProps,
} from './TacticalAgentRoster';

// Active focus indicator (turn/speaking indicator)
export {
  ActiveFocusIndicator,
  SpeakingIndicator,
  type ActiveFocusIndicatorProps,
  type FocusedAgent,
  type SpeakingIndicatorProps,
} from './ActiveFocusIndicator';

// Command summary (recommendation zone)
export {
  CommandSummaryPanel,
  type CommandSummaryPanelProps,
} from './CommandSummaryPanel';

// Command console (input bar)
export {
  TacticalCommandConsole,
  type TacticalCommandConsoleProps,
  type ConnectionStatus,
} from './TacticalCommandConsole';

// Message panel (chat history)
export {
  TacticalMessagePanel,
  type TacticalMessagePanelProps,
} from './TacticalMessagePanel';
