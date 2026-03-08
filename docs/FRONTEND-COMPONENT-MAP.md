# Frontend Component Map

> **Document Version**: 1.0  
> **Last Updated**: 2026-03-07  
> **Status**: Active Development

---

## Overview

This document provides a comprehensive inventory of all frontend components for the Agent Kingdom Workbench, organized by mode and functional area. Each component includes its purpose, props interface, behavioral characteristics, and migration risk level.

---

## Component Status Legend

| Status | Meaning |
|--------|---------|
| ✅ Implemented | Component exists and is functional |
| 🔨 In Progress | Component is being developed |
| 📋 Planned | Component is designed, awaiting implementation |
| 💡 Proposed | Component is proposed, needs design review |

### Risk Levels
| Level | Meaning |
|-------|---------|
| 🟢 Low | Pure visual, no API dependencies |
| 🟡 Medium | Has API dependencies or state management |
| 🔴 High | Affects other components or API contracts |

---

## Kingdom Map Mode Components

### KingdomShell
**Status**: 📋 Planned  
**Risk**: 🟢 Low

```typescript
interface KingdomShellProps {
  children: React.ReactNode;
  sidebar?: React.ReactNode;
  header?: React.ReactNode;
  className?: string;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Main layout wrapper for Kingdom Map view |
| Behavior | Pure layout, no business logic |
| Location | `frontend/src/components/zones/KingdomShell.tsx` |
| Dependencies | None |

---

### KingdomMap
**Status**: ✅ Implemented  
**Risk**: 🟡 Medium

```typescript
interface KingdomMapProps {
  agents: Agent[];
  zones?: ZoneDefinition[];
  selectedAgentId?: string;
  onSelectAgent?: (agent: Agent) => void;
  onEngageAgent?: (agent: Agent) => void;
  className?: string;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Main zone-based layout rendering all agents |
| Behavior | Data-driven, groups agents by zone, supports search/filter |
| Location | `frontend/src/components/zones/KingdomMap.tsx` |
| Dependencies | `ZoneSection`, `agent-service` |
| API | Consumes `/api/agents` data shape |

---

### ZoneSection
**Status**: ✅ Implemented  
**Risk**: 🟢 Low

```typescript
interface ZoneSectionProps {
  zone: ZoneDefinition;
  agents: Agent[];
  expanded: boolean;
  viewMode: 'grid' | 'list' | 'compact';
  selectedAgentId?: string;
  onToggle: () => void;
  onSelectAgent?: (agent: Agent) => void;
  onEngageAgent?: (agent: Agent) => void;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Collapsible section for a single zone |
| Behavior | Pure rendering, delegates events upward |
| Location | `frontend/src/components/zones/ZoneSection.tsx` |
| Dependencies | `AgentCard` |

---

### WorldMap (SVG)
**Status**: 📋 Planned  
**Risk**: 🟡 Medium

```typescript
interface WorldMapProps {
  zones: ZoneDefinition[];
  agents: Agent[];
  routes?: RouteConnection[];
  activeRouteIds?: string[];
  onZoneClick?: (zoneId: string) => void;
  onAgentClick?: (agentId: string) => void;
  enablePanZoom?: boolean;
  className?: string;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | SVG-based map visualization of the kingdom |
| Behavior | Interactive map with zone territories and agent markers |
| Location | `frontend/src/components/map/WorldMap.tsx` (planned) |
| Dependencies | `RegionNode`, `AgentTower`, `RouteGlow` |
| Motion | Pan/zoom transitions, route animations |

---

### RegionNode
**Status**: 📋 Planned  
**Risk**: 🟢 Low

```typescript
interface RegionNodeProps {
  zone: ZoneDefinition;
  pathData: string;  // SVG path d attribute
  isActive?: boolean;
  isHighlighted?: boolean;
  agentCount: number;
  onClick?: () => void;
  onHover?: (hovering: boolean) => void;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | SVG territory shape for a zone |
| Behavior | Pure SVG rendering with hover/click states |
| Location | `frontend/src/components/map/RegionNode.tsx` (planned) |
| Motion | Hover glow, selection pulse |

---

### AgentTower
**Status**: 📋 Planned  
**Risk**: 🟢 Low

```typescript
interface AgentTowerProps {
  agent: Agent;
  position: { x: number; y: number };
  size?: 'small' | 'medium' | 'large';
  showLabel?: boolean;
  isActive?: boolean;
  onClick?: () => void;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Agent marker icon on the map |
| Behavior | Displays agent status, triggers hover card |
| Location | `frontend/src/components/map/AgentTower.tsx` (planned) |
| Motion | Idle pulse, active glow |

---

### RouteGlow
**Status**: 📋 Planned  
**Risk**: 🟢 Low

```typescript
interface RouteGlowProps {
  from: { x: number; y: number };
  to: { x: number; y: number };
  isActive?: boolean;
  color?: string;
  intensity?: 'subtle' | 'normal' | 'bright';
  animated?: boolean;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Glowing path visualization between agents |
| Behavior | SVG line with animated stroke |
| Location | `frontend/src/components/map/RouteGlow.tsx` (planned) |
| Motion | Dash animation, pulse effect |

---

### HoverCard (Floating UI)
**Status**: 📋 Planned  
**Risk**: 🟢 Low

```typescript
interface HoverCardProps {
  trigger: React.ReactNode;
  agent: Agent;
  placement?: Placement;  // Floating UI placement
  showStats?: boolean;
  showActions?: boolean;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Agent detail popover on hover |
| Behavior | Floating UI positioned tooltip |
| Location | `frontend/src/components/map/HoverCard.tsx` (planned) |
| Dependencies | `@floating-ui/react` |
| Motion | Fade in/out, slight scale |

---

### StatusRibbon
**Status**: 📋 Planned  
**Risk**: 🟢 Low

```typescript
interface StatusRibbonProps {
  zone: ZoneDefinition;
  agentCount: number;
  activeCount: number;
  alerts?: number;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Zone status banner showing quick stats |
| Behavior | Pure visual display |
| Location | `frontend/src/components/map/StatusRibbon.tsx` (planned) |

---

### QuestPanel
**Status**: 📋 Planned  
**Risk**: 🟡 Medium

```typescript
interface QuestPanelProps {
  quests: Quest[];
  activeQuestId?: string;
  onSelectQuest?: (questId: string) => void;
  onCreateQuest?: () => void;
  collapsed?: boolean;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Sidebar panel showing active tasks/quests |
| Behavior | Lists quests, supports selection |
| Location | `frontend/src/components/quests/QuestPanel.tsx` (planned) |
| API | May fetch from `/api/quests` (future) |

---

## Council Chamber Mode Components

### CouncilShell
**Status**: 📋 Planned  
**Risk**: 🟢 Low

```typescript
interface CouncilShellProps {
  children: React.ReactNode;
  sidebar?: React.ReactNode;
  inputBar?: React.ReactNode;
  className?: string;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Main layout wrapper for Council Chamber view |
| Behavior | Pure layout with slots for chamber, sidebar, input |
| Location | `frontend/src/components/council/CouncilShell.tsx` (planned) |

---

### CouncilChamber
**Status**: ✅ Implemented  
**Risk**: 🟢 Low

```typescript
interface CouncilChamberProps {
  config: CouncilConfig;
  members: CouncilMember[];
  respondingMemberIds?: string[];
  onRefreshInsights?: (memberId: string) => void;
  className?: string;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Main chamber layout arranging council members |
| Behavior | Positions members (left/center/right), ambient effects |
| Location | `frontend/src/components/council/CouncilChamber.tsx` |
| Motion | Floating particles, ambient glow |

---

### CouncilMemberCard
**Status**: ✅ Implemented  
**Risk**: 🟢 Low

```typescript
interface CouncilMemberCardProps {
  member: CouncilMember;
  isHighlighted?: boolean;
  isResponding?: boolean;
  onRefreshInsights?: () => void;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Visual card for a council member with insights |
| Behavior | Displays avatar, title, speech bubbles |
| Location | `frontend/src/components/council/CouncilMemberCard.tsx` |
| Motion | Responding glow, insight refresh |

---

### SpeechBubble
**Status**: ✅ Implemented  
**Risk**: 🟢 Low

```typescript
interface SpeechBubbleProps {
  insight: CouncilInsight;
  variant?: 'default' | 'highlighted' | 'faded';
  showCategory?: boolean;
  className?: string;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Individual insight bubble from council member |
| Behavior | Pure visual with category styling |
| Location | `frontend/src/components/council/SpeechBubble.tsx` |
| Motion | Entrance animation |

---

### CouncilChatBar
**Status**: ✅ Implemented  
**Risk**: 🟡 Medium

```typescript
interface CouncilChatBarProps {
  onSendMessage: (message: string) => void;
  isLoading?: boolean;
  disabled?: boolean;
  placeholder?: string;
  maxLength?: number;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | User input bar for council conversations |
| Behavior | Text input with send action |
| Location | `frontend/src/components/council/CouncilChatBar.tsx` |
| API | Triggers `/api/chat/message` via hook |

---

### CouncilFeed
**Status**: 📋 Planned  
**Risk**: 🟡 Medium

```typescript
interface CouncilFeedProps {
  messages: CouncilMessage[];
  respondingMemberIds?: string[];
  onScrollToBottom?: () => void;
  className?: string;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Conversation history panel for council |
| Behavior | Scrollable message list with agent attribution |
| Location | `frontend/src/components/council/CouncilFeed.tsx` (planned) |

---

### AgentSeat
**Status**: 📋 Planned  
**Risk**: 🟢 Low

```typescript
interface AgentSeatProps {
  member: CouncilMember;
  position: CouncilPosition;
  rankStyle?: 'standard' | 'elevated' | 'paramount';
  showInsights?: boolean;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Positioned agent container with rank styling |
| Behavior | Layout positioning, delegates to card |
| Location | `frontend/src/components/council/AgentSeat.tsx` (planned) |

---

### AgentPresenceBadge
**Status**: 📋 Planned  
**Risk**: 🟢 Low

```typescript
interface AgentPresenceBadgeProps {
  status: AgentStatus;
  size?: 'small' | 'medium' | 'large';
  showLabel?: boolean;
  pulse?: boolean;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Status indicator (online/busy/idle/offline) |
| Behavior | Pure visual with optional pulse animation |
| Location | `frontend/src/components/agents/AgentPresenceBadge.tsx` (planned) |
| Motion | Pulse animation for active status |

---

### TaskCard
**Status**: 📋 Planned  
**Risk**: 🟡 Medium

```typescript
interface TaskCardProps {
  task: Quest;
  agent?: Agent;
  showProgress?: boolean;
  onClick?: () => void;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Current task/assignment display card |
| Behavior | Shows task details, progress, assigned agent |
| Location | `frontend/src/components/quests/TaskCard.tsx` (planned) |

---

### RecommendationCard
**Status**: 📋 Planned  
**Risk**: 🟡 Medium

```typescript
interface RecommendationCardProps {
  recommendation: AgentRecommendation;
  onAccept?: () => void;
  onDismiss?: () => void;
  showReasoning?: boolean;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Agent suggestion/recommendation display |
| Behavior | Action buttons for accept/dismiss |
| Location | `frontend/src/components/agents/RecommendationCard.tsx` (planned) |

---

## Shared Components

### AgentCard
**Status**: ✅ Implemented  
**Risk**: 🟢 Low

```typescript
interface AgentCardProps {
  agent: Agent;
  variant?: 'default' | 'compact' | 'detailed';
  isSelected?: boolean;
  onClick?: () => void;
  onEngage?: () => void;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Standard agent display card (reused across modes) |
| Behavior | Shows agent info, status, optional actions |
| Location | `frontend/src/components/agents/AgentCard.tsx` |

---

### AgentGrid
**Status**: ✅ Implemented  
**Risk**: 🟢 Low

```typescript
interface AgentGridProps {
  agents: Agent[];
  viewMode?: 'grid' | 'list' | 'compact';
  onSelectAgent?: (agent: Agent) => void;
  loading?: boolean;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Grid/list layout for multiple agents |
| Behavior | Pure layout, delegates to AgentCard |
| Location | `frontend/src/components/agents/AgentGrid.tsx` |

---

### ActivityStream
**Status**: ✅ Implemented  
**Risk**: 🟡 Medium

```typescript
interface ActivityStreamProps {
  events: AgentEvent[];
  maxEvents?: number;
  autoScroll?: boolean;
  showTimestamp?: boolean;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Real-time event feed from agents |
| Behavior | Scrollable list, auto-updates |
| Location | `frontend/src/components/activity/ActivityStream.tsx` |
| API | Consumes WebSocket events |

---

## Animation Components (Motion)

### AnimatedEntrance
**Status**: 📋 Planned  
**Risk**: 🟢 Low

```typescript
interface AnimatedEntranceProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  type?: 'fade' | 'slide' | 'scale' | 'blur';
  direction?: 'up' | 'down' | 'left' | 'right';
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Reusable entrance animation wrapper |
| Behavior | Motion-based animation on mount |
| Location | `frontend/src/components/motion/AnimatedEntrance.tsx` (planned) |
| Dependencies | `framer-motion` |

---

### PulseGlow
**Status**: 📋 Planned  
**Risk**: 🟢 Low

```typescript
interface PulseGlowProps {
  children: React.ReactNode;
  color?: string;
  intensity?: 'subtle' | 'normal' | 'bright';
  enabled?: boolean;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Pulsing glow effect wrapper |
| Behavior | Motion-based repeating animation |
| Location | `frontend/src/components/motion/PulseGlow.tsx` (planned) |
| Dependencies | `framer-motion` |

---

## Future Components (Rive)

### RiveAgentPortrait
**Status**: 💡 Proposed (Phase 2)  
**Risk**: 🟡 Medium

```typescript
interface RiveAgentPortraitProps {
  agentId: string;
  animationFile: string;
  state?: 'idle' | 'thinking' | 'speaking' | 'active';
  size?: number;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Animated agent portrait using Rive |
| Behavior | Vector animation with state machine |
| Location | `frontend/src/components/rive/RiveAgentPortrait.tsx` (future) |
| Dependencies | `@rive-app/react-canvas` |

---

### RiveSeal
**Status**: 💡 Proposed (Phase 2)  
**Risk**: 🟢 Low

```typescript
interface RiveSealProps {
  zone: AgentZone;
  variant?: 'small' | 'large' | 'banner';
  animated?: boolean;
}
```

| Aspect | Description |
|--------|-------------|
| Purpose | Animated zone seal/insignia |
| Behavior | Rive animation, may respond to hover |
| Location | `frontend/src/components/rive/RiveSeal.tsx` (future) |
| Dependencies | `@rive-app/react-canvas` |

---

## Component Dependency Graph

```
┌─────────────────────────────────────────────────────────────────┐
│                          App Shell                               │
├─────────────────────────────────────────────────────────────────┤
│                    ┌──────────────┬──────────────┐              │
│                    │ KingdomShell │ CouncilShell │              │
│                    └──────┬───────┴──────┬───────┘              │
│            ┌──────────────┴──────┐       │                      │
│            ▼                     │       ▼                      │
│     ┌─────────────┐              │  ┌──────────────┐           │
│     │ KingdomMap  │              │  │CouncilChamber│           │
│     └──────┬──────┘              │  └──────┬───────┘           │
│            │                     │         │                    │
│     ┌──────┴──────┐              │  ┌──────┴───────┐           │
│     │ ZoneSection │              │  │CouncilMember │           │
│     └──────┬──────┘              │  │    Card      │           │
│            │                     │  └──────┬───────┘           │
│     ┌──────┴──────┐              │         │                    │
│     │  AgentCard  │◄─────────────┼─────────┤                    │
│     └─────────────┘              │  ┌──────┴───────┐           │
│                                  │  │ SpeechBubble │           │
│     ┌─────────────┐              │  └──────────────┘           │
│     │HoverCard    │              │                              │
│     │(Floating UI)│              │  ┌──────────────┐           │
│     └─────────────┘              │  │CouncilChatBar│           │
│                                  │  └──────────────┘           │
│     ┌─────────────┐              │                              │
│     │ActivityStrm │◄─────────────┴────────────────►            │
│     └─────────────┘              (Shared)                       │
└─────────────────────────────────────────────────────────────────┘
```

---

## Implementation Priority

### Sprint 1 (Current)
1. ✅ KingdomMap
2. ✅ ZoneSection
3. ✅ AgentCard
4. ✅ CouncilChamber
5. ✅ CouncilMemberCard
6. ✅ SpeechBubble
7. ✅ CouncilChatBar

### Sprint 2
1. 📋 WorldMap (SVG)
2. 📋 RegionNode
3. 📋 AgentTower
4. 📋 HoverCard
5. 📋 AnimatedEntrance
6. 📋 PulseGlow

### Sprint 3
1. 📋 RouteGlow
2. 📋 QuestPanel
3. 📋 TaskCard
4. 📋 CouncilFeed
5. 📋 AgentPresenceBadge

### Future Sprints
1. 💡 RiveAgentPortrait
2. 💡 RiveSeal
3. 💡 PixiJS components (if needed)
