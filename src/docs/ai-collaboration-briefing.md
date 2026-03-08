---
Title: AI Collaboration Briefing  
Version: 1.1.0  
Status: Active  
Owner: Platform Team  
Last Updated: 2026-03-08  
Source of Truth: This document  
Supersedes: None  
Note: This briefing focuses on the A2A runtime (port 8001). The primary frontend is the Next.js Agent Kingdom at `frontend/` (port 3000).
---

# AI Collaboration Briefing

> **Purpose:** Enable AI assistants to quickly understand this repository and provide safe, effective help.

```mermaid
flowchart LR
    subgraph Safe["✅ Safe to Modify"]
        CSS[CSS Styling]
        THEME[UI Themes]
        DOCS[Documentation]
        PROMPTS[Agent Prompts]
        LOGS[Logging]
    end

    subgraph Caution["⚠️ Caution Required"]
        DOM[DOM IDs]
        RESP[API Response Shape]
        SCRIPT[Script Load Order]
        ENV[Environment Vars]
    end

    subgraph HighRisk["🚫 High Risk"]
        A2A[A2A Protocol Logic]
        MSG[Agent Message Structure]
        ROUTE[Backend Routing]
        SESSION[Session Management]
        FRAMEWORK[Agent Framework Integration]
    end

    style Safe fill:#d4edda,stroke:#28a745
    style Caution fill:#fff3cd,stroke:#ffc107
    style HighRisk fill:#f8d7da,stroke:#dc3545
```

---

## PROJECT SUMMARY

This is a **Microsoft Foundry AI Workshop** demonstrating AI agent development with:
- Multi-agent architecture using Microsoft Agent Framework
- A2A (Agent-to-Agent) protocol for interoperability
- FastAPI web application with chat interface
- Azure OpenAI backend for LLM inference

**Primary Use Case:** Product management assistant (Workbench Product Helper) that answers product queries and provides recommendations.

---

## SYSTEM COMPONENTS

| Component | Technology | Location |
|-----------|------------|----------|
| **Primary Frontend** | Next.js 14 (App Router) | `frontend/` (port 3000) |
| **Legacy Frontend** | HTML + Vanilla JS + CSS | `src/a2a/templates/`, `src/a2a/static/` (deprecated, at `/legacy`) |
| **Backend** | FastAPI + Uvicorn | `src/a2a/main.py`, `src/a2a/api/` |
| **Agent** | Microsoft Agent Framework | `src/a2a/agent/` |
| **A2A Protocol** | A2A SDK | `src/a2a/agent/a2a_server.py` |
| **LLM** | Azure OpenAI | External service |

---

## KEY FILES

| File | Responsibility |
|------|----------------|
| `src/a2a/main.py` | Server entrypoint, routing, lifecycle |
| `src/a2a/api/chat.py` | Chat API endpoints |
| `src/a2a/agent/orchestrator.py` | Main agent logic (WorkbenchOrchestrator) |
| `src/a2a/agent/a2a_server.py` | A2A protocol wrapper |
| `src/a2a/templates/index.html` | Main HTML page |
| `src/a2a/static/js/chat.js` | Chat UI functionality |
| `src/a2a/static/js/theme-switcher.js` | Theme switching (isolated) |
| `src/a2a/static/css/style.css` | All styling + themes |
| `src/requirements.txt` | Python dependencies |

---

## FRONTEND CONTRACT

JavaScript (`chat.js`) depends on these DOM element IDs:

```
message-input        # User text input
send-button          # Send message button
messages             # Chat message container
typing-indicator     # Typing animation
welcome-message      # Initial welcome screen
status-indicator     # Connection status dot
status-text          # Connection status text
char-count           # Character counter
new-conversation-btn # Reset conversation button
```

**⚠️ Do NOT rename or remove these IDs without updating chat.js**

---

## BACKEND CONTRACT

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/` | GET | Serve index.html |
| `/health` | GET | Health check → `{"status": "healthy"}` |
| `/agent-card` | GET | A2A agent discovery |
| `/api/chat/message` | POST | Send message, receive response |
| `/api/chat/stream` | POST | Streaming response (SSE) |
| `/static/*` | GET | Static file serving |
| `/a2a/*` | * | A2A protocol endpoints |

---

## AGENT FLOW

```
User Input → Frontend → /api/chat/message → WorkbenchOrchestrator → LLM → Response → Frontend
```

1. User types message in chat input
2. `chat.js` sends POST to `/api/chat/message`
3. `api/chat.py` invokes `WorkbenchOrchestrator`
4. Agent processes via Microsoft Agent Framework
5. LLM generates response
6. JSON response returned to frontend
7. `chat.js` renders message in DOM

---

## SAFE MODIFICATION GUIDELINES

### ✅ SAFE Changes

| Area | Examples |
|------|----------|
| **CSS Styling** | Colors, spacing, fonts, animations |
| **UI Themes** | New theme variants, theme colors |
| **Documentation** | README, guides, comments |
| **Frontend Layout** | HTML structure (preserve IDs) |
| **Logging** | Add/modify log statements |
| **Prompts** | Agent prompt text in `src/prompts/` |

### ⚠️ CAUTION Required

| Area | Risk |
|------|------|
| **DOM IDs** | Breaking `chat.js` functionality |
| **API Response Shape** | Breaking frontend parsing |
| **Script Loading Order** | Undefined behavior |
| **Environment Variables** | Server startup failures |

### 🚫 HIGH-RISK Changes

| Area | Impact |
|------|--------|
| **A2A Protocol Logic** | Breaking agent interoperability |
| **Agent Message Structure** | Breaking agent communication |
| **Backend Routing** | Breaking API endpoints |
| **Session Management** | Losing conversation state |
| **Microsoft Agent Framework Integration** | Core functionality |

---

## DEVELOPMENT ENVIRONMENT

### Start Server
```powershell
cd src/a2a
python main.py
```

### Server Address
```
http://localhost:8001
```

### Port Configuration
- Default: `8001`
- Override: `$env:PORT = "8002"`

### Kill Stuck Port
```powershell
netstat -ano | findstr :8001
taskkill /PID <pid> /F
```

### Required Environment Variables
```
AZURE_OPENAI_ENDPOINT=https://xxx.openai.azure.com/
AZURE_OPENAI_API_KEY=xxx
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4
```

---

## QUICK REFERENCE

| Question | Answer |
|----------|--------|
| What framework? | FastAPI + Uvicorn |
| What port? | 8001 |
| Where's the UI? | `src/a2a/templates/index.html` |
| Where's the chat logic? | `src/a2a/static/js/chat.js` |
| Where's the agent? | `src/a2a/agent/orchestrator.py` (WorkbenchOrchestrator) |
| Where are styles? | `src/a2a/static/css/style.css` |
| How to add a theme? | Add CSS in style.css + button in HTML |
| Is theme-switcher safe? | Yes, isolated IIFE |
