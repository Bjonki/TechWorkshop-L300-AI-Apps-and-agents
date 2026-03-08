/**
 * Shared Components
 * 
 * Reusable UI components used across Kingdom Map, Council Chamber, and Workbench views.
 */

export { ViewSwitcher, type ViewMode } from './ViewSwitcher';
export { StatusBadge } from './StatusBadge';
export { AppShell } from './AppShell';

// Health & Weather Indicators
export {
  HealthWeatherIndicator,
  WeatherOverlay,
  HealthBar,
  ActivityPulse,
  type HealthWeatherLevel,
  type HealthWeatherIndicatorProps,
  type WeatherOverlayProps,
  type HealthBarProps,
  type ActivityPulseProps,
} from './HealthWeatherIndicator';

// Threat & Failure Indicators
export {
  ThreatIndicator,
  ThreatBadge,
  CorruptionOverlay,
  FailureFlash,
  ThreatList,
  type ThreatSeverity,
  type ThreatIndicatorProps,
  type ThreatBadgeProps,
  type CorruptionOverlayProps,
  type FailureFlashProps,
  type ThreatListProps,
} from './ThreatIndicator';
