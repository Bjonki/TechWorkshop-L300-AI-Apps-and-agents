# ADR-0001: Architecture Baseline

---
Title: Architecture Baseline  
Version: 1.0.0  
Status: Active  
Owner: Platform Team  
Last Updated: 2026-03-07  
Source of Truth: This document  
Supersedes: None  
---

## Status

**Accepted** — 2026-03-07

## Context

The Agentic Engineering Workbench (AEW) is a multi-agent system built for the Microsoft Foundry AI Workshop. This ADR establishes the baseline architecture that all future changes must respect.

## Decision

We adopt a multi-agent architecture with the following structure:

### Orchestrator Pattern

```
WorkbenchOrchestrator
    ├── cart-agent
    ├── loyalty-agent
    ├── interior-agent
    ├── inventory-agent
    └── handoff-agent
```

The `WorkbenchOrchestrator` coordinates all specialist agents. Agents communicate through the Microsoft Agent Framework and may expose capabilities via A2A protocol.

### Layer Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  Frontend Layer                                              │
│  ├── index.html (Jinja2 template)                           │
│  ├── chat.js (WorkbenchChat class)                          │
│  └── theme-switcher.js (IIFE, isolated)                     │
├─────────────────────────────────────────────────────────────┤
│  API Layer                                                   │
│  ├── FastAPI + Uvicorn (port 8001)                          │
│  ├── /api/chat/* routes                                     │
│  └── /a2a/* protocol endpoints                              │
├─────────────────────────────────────────────────────────────┤
│  Agent Layer                                                 │
│  ├── WorkbenchOrchestrator (main agent)                     │
│  ├── Specialist agents (initializers in src/app/agents/)   │
│  └── AgentFrameworkOrchestratorExecutor (A2A bridge)        │
├─────────────────────────────────────────────────────────────┤
│  Services Layer                                              │
│  ├── agent_service.py                                       │
│  ├── handoff_service.py                                     │
│  └── fallback_service.py                                    │
├─────────────────────────────────────────────────────────────┤
│  External Services                                           │
│  ├── Azure OpenAI (LLM)                                     │
│  └── Azure Cosmos DB (persistence)                          │
└─────────────────────────────────────────────────────────────┘
```

### Protected Contracts

The following are protected and must not be changed without a new ADR:

#### API Routes
- `GET /` — Main HTML page
- `GET /health` — Health check
- `GET /agent-card` — A2A agent discovery
- `POST /api/chat/message` — Chat endpoint
- `POST /api/chat/stream` — Streaming endpoint
- `MOUNT /static` — Static assets
- `MOUNT /a2a` — A2A protocol

#### Response Schema
```python
class ChatResponse(BaseModel):
    response: str
    session_id: str
    is_complete: bool = True
    requires_input: bool = False
```

#### DOM IDs
```
message-input, send-button, messages, typing-indicator,
welcome-message, status-indicator, status-text, char-count,
new-conversation-btn, wb-session-info, wb-session-id,
wb-message-count, wb-agent-list, wb-tools-list, wb-activity-log
```

#### A2A Protocol
- Agent Card endpoint at `/agent-card`
- A2A SDK integration via Starlette mount
- AgentFrameworkOrchestratorExecutor executor

### File Organization

```
src/
├── a2a/                    # Main application
│   ├── main.py             # Server entrypoint
│   ├── agent/              # Agent implementations
│   │   ├── orchestrator.py # WorkbenchOrchestrator
│   │   ├── a2a_server.py   # A2A wrapper
│   │   └── agent_executor.py
│   ├── api/chat.py         # Chat routes
│   ├── templates/          # HTML templates
│   └── static/             # CSS, JS assets
├── app/agents/             # Agent initializers
├── prompts/                # Agent prompts
├── services/               # Business logic
└── utils/                  # Shared utilities
```

### Agent Independence

Each agent:
1. Has one primary Python file (initializer)
2. Has one dedicated prompt file
3. Is registered with the orchestrator
4. Remains an independent component

Shared logic belongs in `services/` or `utils/`.

## Consequences

### Positive
- Clear separation of concerns
- Agents can be developed independently
- Protected contracts enable safe frontend/backend evolution
- A2A protocol enables external agent interoperability

### Negative
- Multi-file coordination required for new agents
- Protected contracts require ADR to change
- Must maintain initializer/prompt/registration consistency

### Neutral
- Documentation must track code changes
- Code is always source of truth over documentation

## Compliance

All changes must:
1. Respect protected contracts
2. Maintain agent independence
3. Follow established file organization
4. Update documentation after code changes

## Related

- DOCS-SOURCE-OF-TRUTH.md — Documentation inventory
- PLATFORM-NAMING-STANDARD.md — Naming conventions
- CHANGELOG.md — Change history
