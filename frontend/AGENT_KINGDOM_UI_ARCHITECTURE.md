# Agent Kingdom UI Architecture

## Overview

The Agentic Engineering Workbench uses a **fully data-driven architecture** where agents are loaded from the backend API rather than being hardcoded in the frontend. This enables the UI to support 50+ agents across any number of zones without code changes.

## Core Principles

1. **No Hardcoded Agents** - Agent types and lists come from the API
2. **Zone-Based Organization** - Agents are grouped by zones (Castle, War Room, Forge, etc.)
3. **Persona Separation** - Character data (names, descriptions) is separate from runtime data
4. **Scalable Design** - UI components work with any number of agents

## Data Flow

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Backend API   │────▶│  Agent Service  │────▶│    UI Layer     │
│  /api/agents    │     │  (loadAgents)   │     │  (KingdomMap)   │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                               │
                               ▼
                        ┌─────────────────┐
                        │   Personas      │
                        │ (merged data)   │
                        └─────────────────┘
```

## Key Types

### AgentRuntime (from API)
```typescript
interface AgentRuntime {
  id: string;          // Unique identifier
  name: string;        // Display name
  role: string;        // Functional role
  zone: AgentZone;     // Zone assignment
  status: AgentStatus; // active|idle|busy|offline|error
  currentTask?: string;
  capabilities?: string[];
  stats?: AgentStats;
}
```

### AgentPersona (character data)
```typescript
interface AgentPersona {
  id: string;          // Matches AgentRuntime.id
  name: string;        // Character name (e.g., "Archimedes")
  title: string;       // Title (e.g., "Master Architect")
  description: string; // Character description
  speechStyle?: string;
  avatar: string;
  zone: AgentZone;
  themeColor?: string;
  icon?: string;
}
```

### Agent (merged for UI)
```typescript
interface Agent = AgentRuntime & {
  title: string;
  description: string;
  speechStyle?: string;
  avatar: string;
  themeColor?: string;
  icon?: string;
}
```

## Zone System

Agents are organized into zones representing different functional areas:

| Zone ID | Name | Purpose | Icon |
|---------|------|---------|------|
| `castle` | The Castle | Leadership & Architecture | 🏰 |
| `war-room` | War Room | Planning & Strategy | ⚔️ |
| `forge` | The Forge | Code Implementation | 🔨 |
| `library` | The Library | Documentation & Research | 📚 |
| `watchtower` | Watchtower | Review & Quality | 🗼 |
| `marketplace` | Marketplace | Integration & APIs | 🏪 |

## File Structure

```
frontend/src/
├── types/
│   └── agent.ts            # Type definitions
├── lib/
│   ├── agent-service.ts    # Agent loading & merging
│   ├── agent-personas.ts   # Persona definitions
│   ├── agent-events.ts     # WebSocket event system
│   ├── agent-registry.ts   # Styling utilities
│   ├── api-client.ts       # REST API client
│   └── mock-data.ts        # Development mock data
├── components/
│   ├── zones/
│   │   ├── KingdomMap.tsx  # Main zone-based layout
│   │   └── ZoneSection.tsx # Individual zone section
│   ├── agents/
│   │   ├── AgentCard.tsx   # Agent display card
│   │   └── AgentGrid.tsx   # Simple grid layout
│   └── activity/
│       └── ActivityStream.tsx # Event feed
└── hooks/
    └── useAgentKingdom.ts  # Data hooks
```

## Adding a New Agent

### Option 1: Backend Only (Recommended)
Simply add the agent to the backend `/api/agents` response. The frontend will automatically display it based on its zone.

### Option 2: With Custom Persona
1. Add runtime data to backend
2. Add persona to `agent-personas.ts`:
```typescript
'new-agent': {
  id: 'new-agent',
  name: 'New Agent Name',
  title: 'Agent Title',
  description: 'What this agent does...',
  zone: 'forge',  // Choose appropriate zone
  avatar: '/avatars/new-agent.svg',
  icon: '🔧',
},
```

## WebSocket Events

Real-time events from the backend:

| Event Type | Description |
|------------|-------------|
| `agent_started_task` | Agent began working on a task |
| `agent_finished_task` | Agent completed a task |
| `agent_generated_code` | Agent produced code output |
| `agent_reviewed_code` | Agent completed code review |
| `agent_collaboration` | Agent coordination event |
| `agent_insight` | Agent generated an insight |
| `agent_warning` | Warning from an agent |
| `agent_error` | Error from an agent |

## Styling

Zone-based styling is automatic. Each zone has predefined colors:

```typescript
const ZONE_COLORS = {
  'castle': { text: 'text-violet-400', bg: 'bg-violet-950/30' },
  'war-room': { text: 'text-blue-400', bg: 'bg-blue-950/30' },
  'forge': { text: 'text-emerald-400', bg: 'bg-emerald-950/30' },
  'library': { text: 'text-amber-400', bg: 'bg-amber-950/30' },
  'watchtower': { text: 'text-rose-400', bg: 'bg-rose-950/30' },
  'marketplace': { text: 'text-cyan-400', bg: 'bg-cyan-950/30' },
};
```

## Usage Example

```tsx
import { useAgents } from '@/hooks';
import { KingdomMap } from '@/components';

function MyPage() {
  const { agents, zones, loading } = useAgents();
  
  if (loading) return <LoadingSkeleton />;
  
  return (
    <KingdomMap
      agents={agents}
      zones={zones}
      onSelectAgent={(agent) => console.log('Selected:', agent)}
    />
  );
}
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/agents` | GET | List all agents with runtime data |
| `/api/agents/{id}` | GET | Get single agent details |
| `/api/zones` | GET | List zone configurations |
| `/api/personas` | GET | List agent personas |
| `/api/quests` | GET | List active quests |
| `/ws/events` | WebSocket | Real-time agent events |

## Migration Notes

### From Hardcoded Agents
If migrating from a system with hardcoded agents (e.g., `AgentRole = 'architect' | 'planner'`):

1. Remove the fixed `AgentRole` type
2. Update components to use zone-based styling
3. Move agent definitions to personas file
4. Ensure backend returns proper zone assignments

### Key Changes
- `AgentRole` → `string` (dynamic)
- `getAgentByRole()` → `getPersona()` (deprecated, use for compat)
- `AGENT_REGISTRY` → `PERSONAS` (moved to agent-personas.ts)
- `AgentGrid` → `KingdomMap` (zone-based layout)

---

## The Little Council

### Purpose

The Little Council is a premium, intimate, narrative-driven sub-experience within the Agent Kingdom UI. It provides a strategic engineering council where users engage with three core agents.

### Route / Screen Role

- **Route**: `/little-council`
- **File**: `src/app/little-council/page.tsx`
- **Purpose**: Private strategic council for software engineering tasks

### Visual Interaction Model

The screen presents a council chamber aesthetic with:
- Three council members arranged in a strategic composition
- Center position: Coordinator (elevated, highlighted)
- Left position: Strategist
- Right position: Executor
- Ambient arcane glow and floating particles
- Premium, fantasy-meets-engineering atmosphere

### Council Agent Selection

| Agent ID | Name | Title | Council Role | Position |
|----------|------|-------|--------------|----------|
| `workbench-orchestrator` | Orchestron | Workbench Orchestrator | Coordinator | Center |
| `planner-agent` | Strategus | Planner Agent | Strategist | Left |
| `builder-agent` | Fabricius | Builder Agent | Executor | Right |

### Content Sourcing Model

Content is derived from repository documentation:
- `AGENT_REGISTRY.md` - Agent definitions and locations
- `AGENT_CAPABILITY_MAP.md` - Agent capabilities
- `AGENT_ORCHESTRATION_FLOW.md` - Workflow patterns

Content mapping:
- **Orchestron**: Orchestration, system awareness, coordination, strategic context
- **Strategus**: Priorities, decomposition, sequencing, planning
- **Fabricius**: Implementation, code changes, execution, technical progress

### Speech-Bubble System

Each council member displays **3 visible insights** from a larger pool:

```typescript
interface CouncilInsight {
  id: string;
  text: string;
  category: 'capability' | 'status' | 'coordination' | 'priority' | 'execution' | 'awareness';
  priority: number; // 1-10
  agentId: string;
}

interface CouncilMember {
  availableInsights: CouncilInsight[];  // Full pool (8+ items)
  displayedInsights: CouncilInsight[];  // Visible subset (3 items)
}
```

Users can refresh insights to rotate through the available pool.

### Chat Interaction Model

The council chat integrates with the existing orchestrator backend:

1. User types message in fixed bottom chat bar
2. Message is prefixed with council context
3. Sent to backend orchestrator via existing API
4. Response is parsed for agent attribution
5. Displayed with council member highlighting

API integration:
- Uses existing `sendMessageToOrchestrator()` from `api-client.ts`
- Maintains session continuity via `session_id`
- Parses responses for `primaryResponder` and `respondingMembers`

### Scalability Approach

The system is designed for future expansion:

1. **Data-Driven Members**: Council composition loaded from configuration
2. **Flexible Positions**: Position system supports any number of members
3. **Insight Rotation**: Content pool allows dynamic refresh
4. **Theme Configuration**: Visual theming via `CouncilConfig.theme`
5. **Reusable Components**: All components work with any council configuration

### File Structure

```
frontend/src/
├── app/
│   └── little-council/
│       └── page.tsx              # Council page route
├── components/
│   └── council/
│       ├── index.ts              # Barrel export
│       ├── CouncilChamber.tsx    # Main chamber layout
│       ├── CouncilMemberCard.tsx # Member display card
│       ├── CouncilChatBar.tsx    # Fixed bottom chat
│       └── SpeechBubble.tsx      # Insight bubble
├── hooks/
│   └── useCouncil.ts             # Council state hooks
├── lib/
│   └── council-content.ts        # Council data source
└── types/
    └── council.ts                # Council type definitions
```

### Components

| Component | Purpose |
|-----------|---------|
| `CouncilChamber` | Main chamber layout with ambient effects |
| `CouncilMemberCard` | Individual member with avatar and insights |
| `SpeechBubble` | Single insight display with category indicator |
| `CouncilChatBar` | Fixed bottom chat with expandable history |

### Hooks

| Hook | Purpose |
|------|---------|
| `useCouncil()` | Council configuration and member management |
| `useCouncilChat()` | Chat state with orchestrator integration |

### Navigation

- Header navigation link: "The Little Council" button
- Back link from council page to main dashboard
- Mobile-responsive navigation
