---
Title: Project Overview  
Version: 1.1.0  
Status: Active  
Owner: Platform Team  
Last Updated: 2026-03-08  
Source of Truth: This document  
Supersedes: None  
---

# Project Overview

```mermaid
flowchart TB
    subgraph Client["Client Layer"]
        USER["👤 User"] --> BROWSER["🌐 Browser"]
    end

    subgraph Frontend["Frontend Layer"]
        BROWSER --> HTML["index.html"]
        HTML --> CHATJS["chat.js"]
        HTML --> THEMEJS["theme-switcher.js"]
        HTML --> STYLECSS["style.css"]
    end

    subgraph Backend["Backend Layer"]
        CHATJS -->|HTTP| FASTAPI["FastAPI :8001"]
        FASTAPI --> CHATAPI["/api/chat"]
        FASTAPI --> A2AENDPOINT["/a2a"]
        FASTAPI --> STATICSERVE["/static"]
    end

    subgraph AgentLayer["Agent Layer"]
        CHATAPI --> AGENT["WorkbenchOrchestrator"]
        A2AENDPOINT --> A2ASERVER["A2AServer"]
        A2ASERVER --> AGENT
        AGENT --> SUBAGENTS["Sub-Agents<br/>Knowledge, Provisioning, Governance..."]
    end

    subgraph External["External Services"]
        AGENT -->|API| OPENAI["☁️ Azure OpenAI"]
        AGENT -.->|Optional| COSMOS["☁️ Cosmos DB"]
    end
```

## Purpose

This project is a **Microsoft Foundry AI Workshop** demonstrating how to build AI-powered applications and agents. It showcases:

- Multi-agent orchestration with Microsoft Agent Framework
- Agent-to-Agent (A2A) protocol implementation
- Production-ready FastAPI backend
- Modern responsive chat interface

## What It Demonstrates

1. **AI Agent Architecture** — Building conversational agents with the Microsoft Agent Framework
2. **A2A Protocol** — Enabling agent interoperability via standardized protocol
3. **Product Management** — AI assistant for product catalog queries and recommendations
4. **Observability** — Monitoring and tracing agent execution
5. **Red Teaming** — Security testing AI agents

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                      User Browser                           │
│                          │                                  │
│                          ▼                                  │
│              ┌───────────────────────┐                      │
│              │   Frontend (HTML+JS)  │                      │
│              │   - index.html        │                      │
│              │   - chat.js           │                      │
│              │   - theme-switcher.js │                      │
│              └───────────┬───────────┘                      │
│                          │                                  │
│                          ▼                                  │
│              ┌───────────────────────┐                      │
│              │   FastAPI + Uvicorn   │                      │
│              │   Port 8001           │                      │
│              └───────────┬───────────┘                      │
│                          │                                  │
│           ┌──────────────┼──────────────┐                   │
│           ▼              ▼              ▼                   │
│    ┌──────────┐   ┌──────────┐   ┌──────────┐              │
│    │ /api/    │   │ /static  │   │ /a2a     │              │
│    │ chat     │   │ assets   │   │ protocol │              │
│    └────┬─────┘   └──────────┘   └────┬─────┘              │
│         │                             │                     │
│         └──────────────┬──────────────┘                     │
│                        ▼                                    │
│         ┌─────────────────────────────┐                     │
│         │  WorkbenchOrchestrator      │                     │
│         │  (Microsoft Agent Framework)│                     │
│         └──────────────┬──────────────┘                     │
│                        │                                    │
│                        ▼                                    │
│         ┌─────────────────────────────┐                     │
│         │     Azure OpenAI / LLM      │                     │
│         └─────────────────────────────┘                     │
└─────────────────────────────────────────────────────────────┘
```

## Core Technologies

| Technology | Purpose |
|------------|---------|
| **Python 3.11+** | Runtime |
| **FastAPI** | Web framework |
| **Uvicorn** | ASGI server |
| **Microsoft Agent Framework** | Agent orchestration |
| **A2A SDK** | Agent-to-Agent protocol |
| **Azure OpenAI** | LLM backend |
| **Jinja2** | HTML templating |
| **Vanilla JavaScript** | Frontend interactivity |

## Core Components

### 1. Frontend
- Static HTML served by FastAPI
- Vanilla JavaScript chat interface
- CSS-based theming system (workbench, blueprint, neon)

### 2. Backend
- FastAPI application on port 8001
- RESTful API for chat messages
- A2A protocol endpoints mounted at `/a2a`

### 3. Agent Layer
- `WorkbenchOrchestrator` — Main conversational orchestrator
- `A2AServer` — Exposes agent via A2A protocol
- Supports streaming responses

### 4. External Services
- Azure OpenAI for language model inference
- Azure Cosmos DB for data persistence (optional)
