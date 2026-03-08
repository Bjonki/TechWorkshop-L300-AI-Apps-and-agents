# System Blueprint

**What:** AI-powered engineering assistant demonstrating multi-agent orchestration with A2A (Agent-to-Agent) protocol.  
**Stack:** Next.js frontend (port 3000) + FastAPI backend (port 8001), Microsoft Agent Framework.  
**Run:** See Quick Start below.

---

## At a Glance

- **Primary Frontend:** Next.js App Router (`frontend/`) — Agent Kingdom Workbench at `http://localhost:3000`
- **Backend API:** FastAPI + Uvicorn (`src/a2a/`) at `http://localhost:8001`
- **Agent Orchestrator:** `WorkbenchOrchestrator` with sub-agents (Builder, Planner, Reviewer)
- **LLM:** Azure OpenAI (requires env vars)
- **Legacy UI:** Deprecated; available at `http://localhost:8001/legacy`

### Quick Start

```bash
# 1. Start Backend (port 8001)
cd src && python a2a/main.py

# 2. Start Frontend (port 3000)
cd frontend && npm run dev

# 3. Open http://localhost:3000
```

---

## Architecture

```mermaid
flowchart TD
    USER["👤 User Browser"]
    
    subgraph Frontend["Agent Kingdom Frontend :3000"]
        NEXTJS["Next.js App Router"]
        AGENTS["Agent Cards & Zones"]
        CHAT["Chat Panel"]
        ACTIVITY["Activity Stream"]
    end
    
    subgraph Backend["FastAPI :8001"]
        ROOT["GET / → redirect to :3000"]
        HEALTH["GET /health"]
        AGENTCARD["GET /agent-card"]
        CHATAPI["POST /api/chat/message"]
        STREAM["POST /api/chat/stream"]
        A2A["/* /a2a/*"]
        LEGACY["GET /legacy (deprecated)"]
    end
    
    subgraph AgentLayer["Orchestration Layer"]
        ORCH["WorkbenchOrchestrator"]
        BUILDER["BuilderAgent"]
        PLANNER["PlannerAgent"]
        REVIEWER["ReviewerAgent"]
    end
    
    LLM["☁️ Azure OpenAI"]
    
    USER --> NEXTJS
    NEXTJS --> AGENTS
    NEXTJS --> CHAT
    NEXTJS --> ACTIVITY
    CHAT -->|"fetch"| CHATAPI
    CHAT -->|"fetch"| STREAM
    ROOT -->|"302"| NEXTJS
    CHATAPI --> ORCH
    STREAM --> ORCH
    A2A --> ORCH
    ORCH --> BUILDER
    ORCH --> PLANNER
    ORCH --> REVIEWER
    ORCH --> LLM
    BUILDER --> LLM
    AGENTCARD -->|"A2A discovery"| ORCH
```

---

## Frontend Architecture

The primary frontend is the **Agent Kingdom Workbench** (`frontend/`), a Next.js application:

| Component | Purpose |
|-----------|---------|
| **KingdomMap** | Zone-based agent visualization |
| **AgentCard** | Individual agent display with engage action |
| **ChatPanel** | Real-time conversation with orchestrator |
| **ActivityStream** | Live agent event feed |
| **QuestLog** | Task tracking |

### Frontend Paths
| Path | Description |
|------|-------------|
| `http://localhost:3000` | **PRIMARY** — Agent Kingdom UI |
| `http://localhost:8001/legacy` | Legacy workbench (deprecated) |
| `http://localhost:8001` | Redirects to :3000 |

---

## Runtime Sequence

```mermaid
sequenceDiagram
    participant User
    participant AgentKingdom as Agent Kingdom :3000
    participant Backend as FastAPI :8001
    participant Orchestrator as WorkbenchOrchestrator
    participant LLM as Azure OpenAI

    User->>AgentKingdom: Open localhost:3000
    AgentKingdom-->>User: Render Agent Kingdom UI
    
    User->>AgentKingdom: Click agent "Start Conversation"
    AgentKingdom->>AgentKingdom: engageAgent(context)
    
    User->>AgentKingdom: Type message + Send
    AgentKingdom->>Backend: POST /api/chat/message
    Backend->>Orchestrator: invoke(message, session_id)
    Orchestrator->>LLM: Generate + delegate
    LLM-->>Orchestrator: Response
    Orchestrator-->>Backend: ChatResponse
    Backend-->>AgentKingdom: JSON {response, session_id}
    AgentKingdom-->>User: Render with agent attribution
```

---

## API Contracts

| Endpoint | Method | Request | Response |
|----------|--------|---------|----------|
| `/api/chat/message` | POST | `{message, session_id?}` | `{response, session_id, is_complete, requires_input}` |
| `/api/chat/stream` | POST | `{message, session_id?}` | SSE stream |
| `/health` | GET | — | `{status: "healthy"}` |
| `/agent-card` | GET | — | A2A Agent Card JSON |

---

## Environment Configuration

### Frontend (`frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:8001
```

### Backend (`src/.env`)
```env
gpt_endpoint=https://your-aoai.openai.azure.com/
gpt_deployment=gpt-4o
gpt_api_version=2024-02-15-preview
gpt_api_key=your-key
```

---

## Legacy Assets (Deprecated)

The following legacy assets are retained for reference but are **not primary**:

| Asset | Location | Status |
|-------|----------|--------|
| Legacy workbench UI | `src/a2a/templates/legacy/index.html` | Deprecated |
| Legacy chat UI | `src/chat.html` | Deprecated |
| Legacy static files | `src/a2a/static/` | Deprecated |

> ⚠️ Legacy UIs display deprecation banners directing users to Agent Kingdom.

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| **Port 3000 in use** | `netstat -ano \| findstr :3000` → `taskkill /PID <pid> /F` |
| **Port 8001 in use** | `netstat -ano \| findstr :8001` → `taskkill /PID <pid> /F` |
| **Frontend can't reach backend** | Check `NEXT_PUBLIC_API_URL` in `frontend/.env.local` |
| **Backend env vars missing** | Copy `src/env_sample.txt` to `src/.env` and configure |

---

## Documentation Index

- [Frontend Architecture](frontend/AGENT_KINGDOM_UI_ARCHITECTURE.md)
- [Agent Registry](AGENT_REGISTRY.md)
- [Agent Orchestration Flow](AGENT_ORCHESTRATION_FLOW.md)
- [Agent Capability Map](AGENT_CAPABILITY_MAP.md)
- [AI Governance Index](AI_GOVERNANCE_INDEX.md)
