# Little Council Implementation Summary

**Date:** March 8, 2026  
**Status:** ✅ Complete  
**Route:** `/little-council`

## Overview

The Little Council is a dedicated route/page in the Agentic Engineering Workbench where users interact with exactly three core engineering agents:

1. **Orchestron** (Workbench Orchestrator) - Central coordinator, center position
2. **Strategus** (Planner Agent) - Strategic planning voice, left position  
3. **Fabricius** (Builder Agent) - Implementation executor, right position

## Files Added/Changed

### Route Page
| File | Description |
|------|-------------|
| [src/app/little-council/page.tsx](../app/little-council/page.tsx) | Main route page with council chamber layout |

### Reusable Components
| Component | File | Description |
|-----------|------|-------------|
| CouncilChamber | [src/components/council/CouncilChamber.tsx](../components/council/CouncilChamber.tsx) | Council chamber shell with 3-agent layout |
| CouncilMemberCard | [src/components/council/CouncilMemberCard.tsx](../components/council/CouncilMemberCard.tsx) | Agent card/panel with avatar and info |
| CouncilAgentAvatar | [src/components/council/CouncilAgentAvatar.tsx](../components/council/CouncilAgentAvatar.tsx) | **NEW** Animated pixel avatar with PixiJS |
| SpeechBubble | [src/components/council/SpeechBubble.tsx](../components/council/SpeechBubble.tsx) | Speech bubble message block |
| CouncilChatBar | [src/components/council/CouncilChatBar.tsx](../components/council/CouncilChatBar.tsx) | Shared council input bar at bottom |
| Barrel Export | [src/components/council/index.ts](../components/council/index.ts) | Component exports |

### Animated Avatar System (NEW)
| File | Description |
|------|-------------|
| [src/lib/council-avatar-types.ts](../lib/council-avatar-types.ts) | Avatar types, animation states, sprite sheet config |
| [src/lib/council-avatar-loader.ts](../lib/council-avatar-loader.ts) | Aseprite sprite sheet loader with caching |
| [public/council/avatars/README.md](../../public/council/avatars/README.md) | Asset pipeline documentation |
| [public/council/avatars/_template-spritesheet.json](../../public/council/avatars/_template-spritesheet.json) | Template for Aseprite JSON exports |

### State Management
| File | Description |
|------|-------------|
| [src/hooks/useCouncil.ts](../hooks/useCouncil.ts) | `useCouncil` and `useCouncilChat` hooks |
| [src/hooks/index.ts](../hooks/index.ts) | Hook exports |

### Types & Data
| File | Description |
|------|-------------|
| [src/types/council.ts](../types/council.ts) | TypeScript interfaces (CouncilMember, CouncilMessage, etc.) |
| [src/lib/council-content.ts](../lib/council-content.ts) | Static council data and insight content |

## Architecture Decisions

### Backend Integration
- Uses existing backend orchestrator via `sendMessageToOrchestrator()` from `@/lib/api-client.ts`
- No new backend contracts required
- Council context prefix added to messages: `[Council Session]`
- Response attribution via `parseCouncilResponse()` pattern matching

### Visual Design
- Aligned with Agent Kingdom aesthetic (fantasy-meets-engineering)
- Premium, intimate council chamber atmosphere
- Theme colors: Arcane purple, Gold accents
- Responsive 3-column layout (stacks on mobile)
- Ambient particle animations

### Animated Pixel Avatar System
- **PixiJS AnimatedSprite** for frame-based animations
- **Nearest-neighbor scaling** for crisp pixel edges at any size
- **Aseprite Integration** - Load sprite sheets exported from Aseprite
- **Animation States**: idle, thinking, speaking, working, error
- **Graceful Fallback** - Emoji icons when sprites not available
- **State-Driven** - Animation auto-switches based on agent status
- **Optional Effects** - Pedestal beneath avatar, ambient particles

### State Model
- `useCouncil()` - Council config and member management
- `useCouncilChat()` - Chat state with session tracking
- Messages attributed to responding council members
- Insight rotation for speech bubbles

## Key Implementation Details

### Council Positions
```typescript
type CouncilPosition = 'center' | 'left' | 'right';
type CouncilRole = 'coordinator' | 'strategist' | 'executor';
```

### Message Attribution
The `parseCouncilResponse()` function analyzes backend responses to attribute them to specific council members:
- Checks for `[AgentName]` prefix patterns
- Defaults to orchestrator if no match
- Detects multi-agent mentions in response content

### Speech Bubble System
Each council member displays 3 "insights" (speech bubbles) from a pool of 8+ available insights. Users can rotate to see different insights.

## Assumptions

1. **Backend API Compatibility** - Existing `/api/chat/orchestrator` endpoint can handle council-prefixed messages
2. **Session State** - Session IDs from existing chat flow work for council sessions
3. **No Multi-Agent Fan-Out Yet** - Responses still come from single orchestrator; attribution is heuristic

## Risks

| Risk | Mitigation |
|------|------------|
| Orchestrator response attribution may be inaccurate | Add structured response format in backend (future) |
| No true parallel agent consultation | Marked with TODO comments for future orchestration |
| Session state may conflict with main chat | Council uses distinct session prefix |

## TODO: Future Orchestration Work

The following locations in code contain TODO markers for true multi-agent orchestration:

```typescript
// TODO: Replace heuristic parsing with structured agent responses
// In: src/hooks/useCouncil.ts - parseCouncilResponse()

// TODO: Implement true council fan-out where all 3 agents respond
// In: src/hooks/useCouncil.ts - sendMessage()

// TODO: Add agent-specific response streams
// In: src/components/council/CouncilChatBar.tsx
```

## Validation Checklist

- [x] Route `/little-council` loads without errors
- [x] Build succeeds (`npm run build`)
- [x] Dev server runs (`npm run dev`)
- [x] Existing routes still work (`/`, `/workbench`, `/kingdom`)
- [x] No TypeScript errors
- [x] Council chamber layout displays three agents
- [x] Chat input bar functional
- [x] Speech bubbles display insights
- [x] Connection status indicator works
- [x] Animated avatars fallback to emoji when sprites unavailable
- [x] Avatar animation state changes based on agent status

## Follow-Up Recommendations

### Short Term
1. **Add Loading States** - Skeleton UI for council chamber while loading
2. **Connection Retry** - Auto-reconnect on connection errors
3. **Keyboard Shortcuts** - Enter to send, Escape to clear

### Medium Term
1. **Structured Backend Responses** - Update orchestrator to emit structured JSON with agent attribution
2. **Real-Time Streaming** - WebSocket integration for streaming council responses
3. **Agent Presence Indicators** - Show which agents are "typing" or processing

### Long Term
1. **True Multi-Agent Fan-Out** - Backend routes to all 3 agents in parallel
2. **Agent Memory** - Per-agent conversation context
3. **Council History** - Persist and browse past council sessions

## Related Documentation

- [AGENT_KINGDOM_UI_ARCHITECTURE.md](../../AGENT_KINGDOM_UI_ARCHITECTURE.md)
- [LITTLE_COUNCIL_VALIDATION_REPORT.md](../../LITTLE_COUNCIL_VALIDATION_REPORT.md)
- [AGENT-KINGDOM-DESIGN-DOCTRINE.md](../../docs/AGENT-KINGDOM-DESIGN-DOCTRINE.md)
