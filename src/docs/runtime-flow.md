---
Title: Runtime Flow  
Version: 1.1.0  
Status: Active  
Owner: Platform Team  
Last Updated: 2026-03-07  
Source of Truth: This document  
Supersedes: None  
---

# Runtime Flow

```mermaid
sequenceDiagram
    participant User
    participant Browser
    participant FastAPI
    participant Agent as WorkbenchOrchestrator
    participant LLM as Azure OpenAI

    Note over FastAPI: Server starts on :8001
    
    User->>Browser: Open localhost:8001
    Browser->>FastAPI: GET /
    FastAPI-->>Browser: index.html
    Browser->>FastAPI: GET /static/css/style.css
    Browser->>FastAPI: GET /static/js/chat.js
    Browser->>FastAPI: GET /health
    FastAPI-->>Browser: {"status": "healthy"}
    
    Note over Browser: UI Ready
    
    User->>Browser: Type message
    Browser->>FastAPI: POST /api/chat/message
    FastAPI->>Agent: invoke(message)
    Agent->>LLM: Generate response
    LLM-->>Agent: Response text
    Agent-->>FastAPI: ChatResponse
    FastAPI-->>Browser: JSON response
    Browser-->>User: Display message
```

## Server Startup Sequence

```
1. Python executes main.py
         │
         ▼
2. Load environment variables (.env)
         │
         ▼
3. Configure logging
         │
         ▼
4. FastAPI app created with lifespan manager
         │
         ▼
5. Lifespan startup:
   ├── Create httpx.AsyncClient
   ├── Initialize A2AServer
   └── Mount A2A endpoints at /a2a
         │
         ▼
6. Mount static files at /static
         │
         ▼
7. Configure Jinja2 templates
         │
         ▼
8. Register API routers (/api/chat)
         │
         ▼
9. Uvicorn binds to 0.0.0.0:8001
         │
         ▼
10. Server ready for requests
```

## Page Load Sequence

```
1. Browser requests GET /
         │
         ▼
2. FastAPI returns index.html (Jinja2 template)
         │
         ▼
3. Browser parses HTML
         │
         ▼
4. Browser requests static assets:
   ├── GET /static/css/style.css
   ├── GET /static/js/chat.js
   └── GET /static/js/theme-switcher.js (deferred)
         │
         ▼
5. chat.js executes:
   ├── DOMContentLoaded fires
   ├── WorkbenchChat instantiated
   ├── DOM elements referenced
   ├── Event listeners attached
   └── Health check: GET /health
         │
         ▼
6. theme-switcher.js executes:
   ├── Restore saved theme from localStorage
   └── Attach click handlers to theme buttons
         │
         ▼
7. UI ready for interaction
```

## Chat Message Lifecycle

```
1. User types in textarea
   ├── Input event: update character counter
   ├── Input event: auto-resize textarea
   └── Input event: enable/disable send button
         │
         ▼
2. User submits (button click or Enter)
         │
         ▼
3. Frontend processing:
   ├── Get message text
   ├── Validate non-empty
   ├── Hide welcome message (first message)
   ├── Add user message to DOM
   ├── Clear input field
   ├── Show typing indicator
   └── Disable send button
         │
         ▼
4. API request: POST /api/chat/message
   {
     "message": "user text",
     "session_id": "session_xxx"
   }
         │
         ▼
5. Backend processing (chat.py):
   ├── Generate session_id if not provided
   ├── Store session
   └── Invoke WorkbenchOrchestrator
         │
         ▼
6. Agent execution:
   ├── FlowTracer logs execution steps
   ├── Agent analyzes request
   ├── LLM generates response
   └── Return response content
         │
         ▼
7. API response:
   {
     "response": "agent reply",
     "session_id": "session_xxx",
     "is_complete": false,
     "requires_input": true
   }
         │
         ▼
8. Frontend processing:
   ├── Hide typing indicator
   ├── Add assistant message to DOM
   ├── Enable send button
   └── Scroll to bottom
```

## Session Lifecycle

```
1. New page load
   └── Generate new session_id (client-side)
         │
         ▼
2. First message
   └── Session stored in active_sessions (server-side)
         │
         ▼
3. Subsequent messages
   └── Same session_id used
         │
         ▼
4. New Conversation button clicked
   ├── Generate new session_id
   ├── Clear message history
   ├── Clear DOM messages
   └── Show welcome message
```

## Shutdown Sequence

```
1. Server receives termination signal
         │
         ▼
2. Lifespan shutdown:
   └── Close httpx.AsyncClient
         │
         ▼
3. Uvicorn graceful shutdown
         │
         ▼
4. Port released
```
