import os
import logging
from contextlib import asynccontextmanager
from pathlib import Path

import httpx
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.responses import HTMLResponse, RedirectResponse
from dotenv import load_dotenv

from api.chat import router as chat_router
from agent.a2a_server import A2AServer

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Global variables for cleanup
httpx_client: httpx.AsyncClient = None
a2a_server: A2AServer = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage application lifespan"""
    global httpx_client, a2a_server
    
    # Startup
    logger.info("Starting Agentic Engineering Workbench with A2A integration...")
    httpx_client = httpx.AsyncClient(timeout=30)
    
    # Initialize A2A server
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", 8001))
    a2a_server = A2AServer(httpx_client, host=host, port=port)
    
    # Mount A2A endpoints to the main app
    app.mount("/a2a", a2a_server.get_starlette_app(), name="a2a")
    
    logger.info(
        f"A2A server mounted at / - Agent Card available at "
        f"http://{host}:{port}/agent-card/"
    )
    
    yield
    
    # Shutdown
    logger.info("Shutting down Agentic Engineering Workbench...")
    if httpx_client:
        await httpx_client.aclose()


# Create FastAPI app
app = FastAPI(
    title="Agentic Engineering Workbench",
    description=(
        "A mission-control multi-role engineering assistant"
    ),
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS for frontend development
# Allows localhost:3000 (Next.js frontend) to communicate with the backend
cors_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Mount static files
static_path = Path(__file__).parent / "static"
app.mount("/static", StaticFiles(directory=static_path), name="static")

# Setup templates (legacy templates moved to legacy/ subfolder)
templates_path = Path(__file__).parent / "templates" / "legacy"
templates = Jinja2Templates(directory=templates_path)

# Frontend URL for redirects
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:3000")

# Include API routes
app.include_router(chat_router, prefix="/api")


@app.get("/")
async def read_root():
    """Redirect to the primary Agent Kingdom frontend"""
    return RedirectResponse(url=FRONTEND_URL, status_code=302)


@app.get("/legacy", response_class=HTMLResponse)
async def read_legacy(request: Request):
    """Serve the legacy workbench interface (deprecated)"""
    return templates.TemplateResponse("index.html", {"request": request})


@app.get("/health")
async def health_check():
    """Health check endpoint for Azure App Service"""
    return {"status": "healthy", "service": "agentic-engineering-workbench"}


@app.get("/agent-card")
async def get_agent_card():
    """Expose the A2A Agent Card for discovery"""
    if a2a_server:
        return a2a_server._get_agent_card()
    return {"error": "A2A server not initialized"}


if __name__ == "__main__":
    import uvicorn
    
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", 8001))
    debug = os.getenv("DEBUG", "false").lower() == "true"
    
    uvicorn.run(app, host=host, port=port, reload=debug)
