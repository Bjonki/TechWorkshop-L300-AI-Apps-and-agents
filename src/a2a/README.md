# A2A Protocol Runtime

**Purpose:** Agent-to-Agent Protocol server implementation

This directory contains the A2A Protocol runtime components for the Agentic Engineering Workbench.

## Entry Point

```bash
cd src/a2a
python main.py
# Server runs on port 8001
# Open http://localhost:8001
```

## Structure

```
a2a/
├── main.py              # FastAPI application entry point
├── gunicorn.conf.py     # Production server configuration
├── agent/               # Agent implementations
│   ├── orchestrator.py  # WorkbenchOrchestrator (main agent)
│   ├── orchestration.py # Internal orchestration pipeline
│   ├── a2a_server.py    # A2A protocol wrapper
│   └── agent_executor.py # Task execution bridge
├── api/                 # API route handlers
│   └── chat.py          # Chat endpoints
├── static/              # Frontend assets
│   ├── css/
│   └── js/
└── templates/           # Jinja2 HTML templates
    └── index.html
```

## Components

### WorkbenchOrchestrator (`agent/orchestrator.py`)

Main agent using **Microsoft Agent Framework** with internal sub-agents:
- **BuilderAgent** - Product retrieval and data building
- **ReviewerAgent** - Quality assessment and review
- **PlannerAgent** - Ranking and planning

### OrchestrationPipeline (`agent/orchestration.py`)

Internal orchestration stages:
1. **Planner** - Intent analysis (pattern-based, no LLM call)
2. **Router** - Agent selection based on plan
3. **Reviewer** - Optional quality check (disabled by default)
4. **Assembler** - Response formatting

### A2AServer (`agent/a2a_server.py`)

Wraps the orchestrator for A2A protocol compatibility:
- Agent Card at `/agent-card`
- Task management at `/a2a/*`
- Streaming support

### Chat API (`api/chat.py`)

REST endpoints for the chat interface:
- `POST /api/chat/message` - Synchronous chat
- `POST /api/chat/stream` - Streaming chat

## API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/` | GET | Serve chat UI |
| `/health` | GET | Health check |
| `/agent-card` | GET | A2A agent discovery |
| `/api/chat/message` | POST | Send message |
| `/api/chat/stream` | POST | Stream response |
| `/a2a/*` | * | A2A protocol endpoints |

## Environment Variables

Required:
- `gpt_endpoint` - Azure OpenAI endpoint
- `gpt_deployment` - Model deployment name
- `gpt_api_version` - API version
- `gpt_api_key` - API key (optional if using managed identity)

Optional:
- `HOST` - Server host (default: 0.0.0.0)
- `PORT` - Server port (default: 8001)

## Relationship to Other Components

The `a2a/` runtime is **independent** of the Foundry-based runtime (`chat_app.py`):

| Component | A2A Runtime | Foundry Runtime |
|-----------|-------------|-----------------|
| Entry Point | `a2a/main.py` | `chat_app.py` |
| Port | 8001 | 8000 |
| Agent Framework | Microsoft Agent Framework | Azure AI Projects SDK |
| LLM Client | Direct Azure OpenAI | Via Foundry |
