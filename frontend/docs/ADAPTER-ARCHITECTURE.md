# Adapter Architecture

## Overview

The adapter architecture provides a clean separation between frontend views and backend data sources. This enables:

1. **Safe development**: Work with mock data while backend evolves
2. **Easy switching**: Seamless transition from mock to live data
3. **View isolation**: Each view receives precisely shaped data
4. **Contract preservation**: Backend endpoints remain unchanged

## Design Principles

### 1. Single Direction Data Flow

```
Backend Endpoints → Adapters → View Models → React Components → PixiJS Renderers
```

### 2. Frontend Derivation Over Backend Rewrites

All view-specific transformations happen client-side. The backend provides raw data; the frontend shapes it for each view.

### 3. Adapter Abstraction

Components never call `fetch()` directly. All data flows through typed adapter interfaces, enabling mock/live switching.

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                           FRONTEND                                  │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐             │
│  │   Kingdom   │    │   Council   │    │  Workbench  │  Views      │
│  │    View     │    │    View     │    │    View     │             │
│  └──────┬──────┘    └──────┬──────┘    └──────┬──────┘             │
│         │                  │                  │                     │
│         ▼                  ▼                  ▼                     │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐             │
│  │  Kingdom    │    │  Council    │    │  Workbench  │  View       │
│  │  ViewModel  │    │  ViewModel  │    │  ViewModel  │  Models     │
│  └──────┬──────┘    └──────┬──────┘    └──────┬──────┘             │
│         │                  │                  │                     │
│         └────────────┬─────┴──────────────────┘                     │
│                      ▼                                              │
│           ┌───────────────────┐                                     │
│           │   System Adapter  │  Unified Data Source                │
│           │   (Mock or Live)  │                                     │
│           └─────────┬─────────┘                                     │
│                     │                                               │
├─────────────────────┼───────────────────────────────────────────────┤
│                     │           ADAPTER BOUNDARY                    │
├─────────────────────┼───────────────────────────────────────────────┤
│                     ▼                                               │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                     BACKEND ENDPOINTS                        │   │
│  │                                                              │   │
│  │  GET  /health           → { status, service }               │   │
│  │  POST /api/chat/message → { response, session_id, ... }     │   │
│  │  POST /api/chat/stream  → SSE stream                        │   │
│  │  GET  /agent-card       → A2A Agent Card                    │   │
│  │                                                              │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

## File Structure

```
frontend/src/lib/
├── adapters/
│   ├── index.ts              # Unified exports, factory, React hooks
│   ├── adapter-interfaces.ts # Type definitions and contracts
│   ├── view-models.ts        # View-specific transformations
│   ├── mock-adapter.ts       # Development/testing implementation
│   └── live-adapter.ts       # Production implementation
│
├── integration/
│   ├── index.ts              # Integration exports
│   └── kingdom-renderer-integration.ts  # Connects adapters to PixiJS
│
├── kingdom-visual-helpers.ts # PixiJS rendering functions
├── visual-theme.ts           # Unified visual constants
└── kingdom-tilemap-renderer.ts # Tilemap rendering
```

## Backend Contracts (PRESERVED)

### Existing Endpoints

| Endpoint              | Method | Request                     | Response                                          |
| --------------------- | ------ | --------------------------- | ------------------------------------------------- |
| `/health`             | GET    | –                           | `{ status: "healthy", service: "..." }`           |
| `/api/chat/message`   | POST   | `{ message, session_id? }`  | `{ response, session_id, is_complete, ... }`      |
| `/api/chat/stream`    | POST   | `{ message, session_id? }`  | SSE: `data: { content, session_id, ... }`         |
| `/agent-card`         | GET    | –                           | A2A Agent Card JSON                               |
| `/a2a/*`              | *      | A2A Protocol                | A2A Protocol responses                            |

### Reusable for New Features

| Endpoint              | Current Use        | Potential View Use          |
| --------------------- | ------------------ | --------------------------- |
| `/health`             | Health check       | Connection status, weather  |
| `/api/chat/message`   | Chat messages      | Council interactions        |
| `/agent-card`         | A2A discovery      | Agent metadata display      |

### Future Optional Endpoints

When backend support is added, these endpoints can enhance the views:

| Endpoint              | Purpose                     | Benefit                     |
| --------------------- | --------------------------- | --------------------------- |
| `/api/agents`         | List agent states           | Live agent positions        |
| `/api/tasks`          | Task queue/status           | Real task tracking          |
| `/api/metrics`        | System metrics              | Live health/weather         |
| `/api/logs`           | Log stream (WebSocket?)     | Real-time workbench logs    |
| `/api/routes`         | Agent connections           | Live route visualization    |

## Usage Guide

### Basic Usage (React Hooks)

```typescript
import { useSystemState, useKingdomViewModel } from '@/lib/adapters';

// Get raw system state
function MyComponent() {
  const { state, isConnected, error } = useSystemState();
  
  if (!isConnected) return <Loading />;
  if (error) return <Error message={error} />;
  
  return <pre>{JSON.stringify(state, null, 2)}</pre>;
}

// Get view-specific model
function KingdomPage() {
  const { viewModel } = useKingdomViewModel();
  
  if (!viewModel) return <Loading />;
  
  return <KingdomCanvas viewModel={viewModel} />;
}
```

### Switching Modes

```typescript
import { useSystemState } from '@/lib/adapters';

// Auto mode (development=mock, production=live)
const { state } = useSystemState({ mode: 'auto' });

// Force mock mode
const { state } = useSystemState({ mode: 'mock' });

// Force live mode
const { state } = useSystemState({ mode: 'live' });

// Configure API URL
const { state } = useSystemState({
  mode: 'live',
  config: { baseUrl: 'https://api.example.com' }
});
```

### Direct Adapter Usage

```typescript
import { getSystemAdapter, createSystemAdapter } from '@/lib/adapters';

// Singleton (shared instance)
const adapter = getSystemAdapter({ mode: 'mock' });

// New instance
const adapter = createSystemAdapter({ mode: 'live' });

// Connect and subscribe
await adapter.connect();
const sub = adapter.subscribe((state) => {
  console.log('New state:', state);
});

// Cleanup
sub.unsubscribe();
await adapter.disconnect();
```

### Chat Integration

```typescript
import { useChat } from '@/lib/adapters';

function ChatComponent() {
  const { session, sendMessage, streamMessage, createSession } = useChat();
  
  useEffect(() => {
    createSession();
  }, []);
  
  const handleSend = async (text: string) => {
    await sendMessage(text);
  };
  
  return (
    <div>
      {session?.messages.map(m => (
        <div key={m.id}>{m.role}: {m.content}</div>
      ))}
    </div>
  );
}
```

### PixiJS Integration

```typescript
import { renderKingdomFromViewModel } from '@/lib/integration';
import { useKingdomViewModel } from '@/lib/adapters';

function useKingdomRenderer(app: Application) {
  const { viewModel } = useKingdomViewModel();
  
  useEffect(() => {
    if (!viewModel) return;
    
    const layers = renderKingdomFromViewModel(viewModel, 800, 600, {
      tileSize: 32,
      showWeather: true,
      showAgents: true,
      showRoads: true,
    });
    
    app.stage.addChild(layers.weatherLayer);
    app.stage.addChild(layers.districtsLayer);
    app.stage.addChild(layers.roadsLayer);
    app.stage.addChild(layers.agentLayer);
    
    return () => {
      // Cleanup
    };
  }, [viewModel, app]);
}
```

## Mock Adapter Behavior

The mock adapter simulates realistic system behavior:

- **Agents**: Cycle through idle/active/busy states
- **Tasks**: Progress from pending → running → completed
- **Routes**: Traffic levels fluctuate
- **Logs**: New entries generated periodically
- **Threats**: Occasionally appear and resolve
- **Health**: Latency variations

Configure simulation:

```typescript
const adapter = createSystemAdapter({
  mode: 'mock',
  config: {
    pollIntervalMs: 2000,      // Update frequency
    enableSubscriptions: true,  // Enable auto-updates
  }
});
```

## Live Adapter Status

| Sub-Adapter | Implementation Status | Backend Required |
| ----------- | -------------------- | ---------------- |
| Health      | ✅ Complete          | `/health` (exists) |
| Chat        | ✅ Complete          | `/api/chat/*` (exists) |
| Agents      | 🔶 Stub (uses mock)  | `/api/agents` (not yet) |
| Tasks       | 🔶 Stub (uses mock)  | `/api/tasks` (not yet) |
| Routes      | 🔶 Stub (uses mock)  | `/api/routes` (not yet) |
| Logs        | 🔶 Stub (uses mock)  | `/api/logs` (not yet) |
| Threats     | 🔶 Stub (uses mock)  | `/api/threats` (not yet) |

## Adding New Endpoints

When adding `/api/agents`:

1. Update `adapter-interfaces.ts`:
   ```typescript
   export interface AgentListResponse {
     agents: Array<{
       id: string;
       name: string;
       status: string;
       // ...
     }>;
   }
   ```

2. Implement in `live-adapter.ts`:
   ```typescript
   async getAgents(): Promise<AgentState[]> {
     const response = await fetch(`${this.baseUrl}/api/agents`);
     const data: AgentListResponse = await response.json();
     return data.agents.map(transformToAgentState);
   }
   ```

3. Update view-models if needed

## Environment Variables

```bash
# Force adapter mode (overrides auto)
NEXT_PUBLIC_ADAPTER_MODE=mock|live

# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:8001
```

## Testing

```typescript
// In tests, always use mock mode
import { createSystemAdapter } from '@/lib/adapters';

describe('Kingdom View', () => {
  let adapter;
  
  beforeEach(async () => {
    adapter = createSystemAdapter({ mode: 'mock' });
    await adapter.connect();
  });
  
  afterEach(async () => {
    await adapter.disconnect();
  });
  
  it('renders agents', () => {
    const state = adapter.getSnapshot();
    expect(state.agents.length).toBeGreaterThan(0);
  });
});
```

## Next Safe Steps

### Immediate (No Backend Changes)

1. Wire `useKingdomViewModel` into KingdomTilemap component
2. Wire `useCouncilViewModel` into CouncilView component
3. Wire `useWorkbenchViewModel` into WorkbenchView component
4. Add mode toggle to development UI

### Near-Term (Minimal Backend Changes)

1. Use `/health` response to derive connection status weather overlay
2. Use `/agent-card` to populate initial agent metadata
3. Add A2A message flow to route visualization

### Future (New Backend Endpoints)

1. Implement `/api/agents` for live agent state
2. Implement `/api/tasks` for real task tracking
3. Add WebSocket for real-time log streaming

## Summary

The adapter architecture creates a safe boundary between frontend views and backend data:

- **Current state**: Fully functional with mock data
- **Preserved contracts**: All existing endpoints unchanged
- **Clear migration path**: Stub adapters ready for live implementation
- **Type safety**: Full TypeScript coverage throughout
