---
Title: Backend Architecture  
Version: 1.1.0  
Status: Active  
Owner: Platform Team  
Last Updated: 2026-03-07  
Source of Truth: This document  
Supersedes: None  
---

# Backend Architecture

```mermaid
flowchart TD
    subgraph Server["FastAPI Server :8001"]
        ROOT["/"] -->|GET| HTML[index.html]
        HEALTH["/health"] -->|GET| STATUS["{'status': 'healthy'}"]
        AGENT["/agent-card"] -->|GET| CARD[A2A Agent Card]
        
        subgraph ChatAPI["/api/chat"]
            MSG["/message"] -->|POST| INVOKE[Agent Invoke]
            STREAM["/stream"] -->|POST| SSE[SSE Stream]
        end
        
        STATIC["/static"] --> CSS[CSS Files]
        STATIC --> JS[JS Files]
        
        A2APATH["/a2a"] --> A2AAPP[Starlette A2A App]
    end
    
    INVOKE --> AGENT_LAYER[WorkbenchOrchestrator]
    SSE --> AGENT_LAYER
    A2AAPP --> AGENT_LAYER
    AGENT_LAYER --> LLM[Azure OpenAI]
```

## Framework

- **Web Framework**: FastAPI
- **ASGI Server**: Uvicorn
- **Production Server**: Gunicorn with Uvicorn workers

## Server Entrypoint

**File**: `src/a2a/main.py`

```python
if __name__ == "__main__":
    import uvicorn
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", 8001))
    uvicorn.run(app, host=host, port=port, reload=debug)
```

## Port Configuration

| Source | Default | Environment Variable |
|--------|---------|---------------------|
| `main.py` | 8001 | `PORT` |
| `gunicorn.conf.py` | 8001 | `PORT` |

## Application Lifecycle

```python
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    httpx_client = httpx.AsyncClient(timeout=30)
    a2a_server = A2AServer(httpx_client, host=host, port=port)
    app.mount("/a2a", a2a_server.get_starlette_app())
    
    yield  # Application runs
    
    # Shutdown
    await httpx_client.aclose()
```

## API Endpoints

### Root & Health

| Endpoint | Method | Response | Purpose |
|----------|--------|----------|---------|
| `/` | GET | HTML | Main chat interface |
| `/health` | GET | `{"status": "healthy"}` | Health check |
| `/agent-card` | GET | JSON | A2A agent discovery |

### Chat API

| Endpoint | Method | Body | Response |
|----------|--------|------|----------|
| `/api/chat/message` | POST | `{message, session_id}` | `{response, session_id, is_complete}` |
| `/api/chat/stream` | POST | `{message, session_id}` | SSE stream |

### Static Assets

| Path | Serves |
|------|--------|
| `/static/css/` | CSS stylesheets |
| `/static/js/` | JavaScript files |

### A2A Protocol

| Path | Purpose |
|------|---------|
| `/a2a/` | A2A protocol endpoints (mounted Starlette app) |

## Routing Structure

```
FastAPI App
├── GET  /                  → index.html template
├── GET  /health            → JSON health status
├── GET  /agent-card        → A2A agent card
├── /api/chat (router)
│   ├── POST /message       → Chat response
│   └── POST /stream        → SSE streaming
├── /static                 → StaticFiles mount
└── /a2a                    → A2A Starlette app mount
```

## Static File Serving

```python
static_path = Path(__file__).parent / "static"
app.mount("/static", StaticFiles(directory=static_path), name="static")
```

Files served from `src/a2a/static/`.

## Template Rendering

```python
templates_path = Path(__file__).parent / "templates"
templates = Jinja2Templates(directory=templates_path)

@app.get("/", response_class=HTMLResponse)
async def read_root(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})
```

## Production Configuration

**File**: `src/a2a/gunicorn.conf.py`

```python
bind = f"0.0.0.0:{os.environ.get('PORT', '8001')}"
workers = 1
worker_class = "uvicorn.workers.UvicornWorker"
timeout = 300
preload_app = True
```

## Key Dependencies

```
fastapi==0.128.0
uvicorn[standard]==0.40.0
starlette==0.50.0
a2a-sdk[sqlite]==0.3.22
agent-framework==1.0.0rc2
```
