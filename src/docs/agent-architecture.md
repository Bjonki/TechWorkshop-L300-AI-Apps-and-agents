---
Title: Agent Architecture  
Version: 1.1.0  
Status: Active  
Owner: Platform Team  
Last Updated: 2026-03-08  
Source of Truth: This document  
Supersedes: None  
---

# Agent Architecture

## Overview

The system uses the **Microsoft Agent Framework** with **A2A Protocol** support for agent interoperability.

```mermaid
flowchart TD
    subgraph Frontend
        A[User Browser] --> B[chat.js]
    end

    subgraph Backend
        B -->|POST /api/chat/message| C[FastAPI Router]
        C --> D[WorkbenchOrchestrator]
    end

    subgraph Agents
        D --> E[KnowledgeAgent]
        D --> F[ProvisioningAgent]
        D --> G[GovernanceAgent]
        D --> H[PlanningAgent]
        D --> I[HandoffAgent]
    end

    subgraph External
        D -->|LLM Request| K[Azure OpenAI]
        K -->|Response| D
    end

    subgraph A2A Protocol
        L[External Agent] -->|/a2a/| M[A2AServer]
        M --> D
    end
```

## Core Components

### WorkbenchOrchestrator

**File**: `src/a2a/agent/orchestrator.py`

Primary conversational orchestrator that:
- Handles product queries
- Provides recommendations
- Delegates to sub-agents when needed

Built with:
```python
from agent_framework import AgentSession, ChatContext, Agent, tool
from agent_framework.azure import AzureOpenAIChatClient
```

### A2AServer

**File**: `src/a2a/agent/a2a_server.py`

Wraps the agent for A2A protocol compatibility:
- Exposes agent via standardized A2A endpoints
- Provides Agent Card for discovery
- Handles task management

### AgentFrameworkOrchestratorExecutor

**File**: `src/a2a/agent/agent_executor.py`

Bridges A2A requests to agent invocation.

## Agent Card

Exposed at `/agent-card`:

```json
{
    "name": "Workbench Product Helper",
    "description": "Product information and recommendations",
    "url": "http://localhost:8001/",
    "version": "1.0.0",
    "capabilities": { "streaming": true },
    "skills": [{
        "id": "product_helper_sk",
        "name": "Workbench Product Helper",
        "tags": ["product", "catalog", "customer-support"]
    }]
}
```

## Request Flow

```
┌─────────────────┐
│  User Prompt    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Frontend Chat   │
│ (chat.js)       │
└────────┬────────┘
         │ POST /api/chat/message
         ▼
┌─────────────────┐
│ FastAPI Router  │
│ (api/chat.py)   │
└────────┬────────┘
         │ await agent.invoke()
         ▼
┌─────────────────────────────┐
│ WorkbenchOrchestrator       │
│ (Microsoft Agent Framework) │
└────────┬────────────────────┘
         │
         ▼
┌─────────────────┐
│ Azure OpenAI    │
│ (LLM Backend)   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Agent Response  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ JSON Response   │
│ to Frontend     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Message Render  │
│ in Chat UI      │
└─────────────────┘
```

## Session Management

Sessions are tracked in-memory:

```python
# api/chat.py
active_sessions: Dict[str, str] = {}

session_id = chat_message.session_id or str(uuid.uuid4())
active_sessions[session_id] = session_id
```

## Response Structure

```python
class ChatResponse(BaseModel):
    response: str       # Agent's text response
    session_id: str     # Session identifier
    is_complete: bool   # Task completion flag
    requires_input: bool  # Needs more user input
```

## Flow Tracing

The agent includes visual execution tracing:

```
╔══════════════════════════════════════════════════════════════╗
║  [Step 1] 📥 NEW REQUEST                                     ║
╠══════════════════════════════════════════════════════════════╣
║  Session: abc123...                                          ║
║  Input: "Which paint roller is best?"                        ║
╚══════════════════════════════════════════════════════════════╝
│
▼
┌─[Step 2]──────────────────────────────────────────────┐
│  🤖 Agent: WorkbenchOrchestrator                      │
│  Status: Analyzing request...                         │
└───────────────────────────────────────────────────────┘
```

## Sub-Agents

Available agent initializers in `src/app/agents/`:

| Agent | Purpose |
|-------|--------|
| `orchestrator_initializer.py` | Main orchestrator |
| `knowledge_agent_initializer.py` | Knowledge queries |
| `provisioning_agent_initializer.py` | Provisioning operations |
| `governance_agent_initializer.py` | Governance program |
| `planning_agent_initializer.py` | Planning recommendations |
| `handoff_agent_initializer.py` | Agent handoff orchestration |

## A2A Protocol Integration

The A2A server mounts as a sub-application:

```python
app.mount("/a2a", a2a_server.get_starlette_app(), name="a2a")
```

This enables:
- Agent discovery via Agent Card
- Standardized task execution
- Push notifications
- Streaming responses
