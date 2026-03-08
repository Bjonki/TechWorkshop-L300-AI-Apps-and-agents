# AI System Synchronization Report

**Repository:** TechWorkshop-L300-AI-Apps-and-agents  
**Platform Identity:** Agentic Engineering Workbench (AEW)  
**Generated:** March 7, 2026  
**Purpose:** Cross-AI collaboration synchronization document

---

## 1. Repository Overview

### What This System Is

The **Agentic Engineering Workbench** is an AI-powered product management and engineering assistant demonstrating multi-agent orchestration. It teaches how to design and build AI applications and agents using Microsoft Foundry.

### Problem It Solves

- Provides a multi-role AI assistant for architecture, planning, code review, debugging, and documentation tasks
- Demonstrates agent-to-agent (A2A) protocol implementation
- Offers a shopping/product assistant with inventory, cart management, and loyalty discount features
- Serves as a learning platform for building AI agents on Azure

---

## 2. Current Architecture

### Dual Runtime Architecture

This repository has **two independent runtime paths**:

| Runtime | Entry Point | Port | Framework | Purpose |
|---------|-------------|------|-----------|---------|
| **A2A Protocol** | `src/a2a/main.py` | 8001 | Microsoft Agent Framework | A2A-compliant agent server |
| **Foundry WebSocket** | `src/chat_app.py` | 8000 | Azure AI Projects SDK | Workshop lab application |

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           USER BROWSER                                       │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┴───────────────┐
                    │                               │
                    ▼                               ▼
┌───────────────────────────────┐   ┌───────────────────────────────┐
│     A2A Runtime (:8001)       │   │   Foundry Runtime (:8000)     │
│  ┌─────────────────────────┐  │   │  ┌─────────────────────────┐  │
│  │      FastAPI/Uvicorn    │  │   │  │   FastAPI/WebSocket     │  │
│  └─────────────────────────┘  │   │  └─────────────────────────┘  │
│              │                │   │              │                │
│              ▼                │   │              ▼                │
│  ┌─────────────────────────┐  │   │  ┌─────────────────────────┐  │
│  │ WorkbenchOrchestrator   │  │   │  │   HandoffService        │  │
│  │  (Agent Framework)      │  │   │  │   (Intent Routing)      │  │
│  └─────────────────────────┘  │   │  └─────────────────────────┘  │
│        │         │            │   │              │                │
│        ▼         ▼            │   │              ▼                │
│  ┌──────────┬─────────┐       │   │  ┌─────────────────────────┐  │
│  │ Builder  │Reviewer │       │   │  │   Foundry Agents        │  │
│  │ Agent    │ Agent   │       │   │  │   (via AIProjectClient) │  │
│  └──────────┴─────────┘       │   │  └─────────────────────────┘  │
│        │         │            │   │              │                │
│        │    ┌────┘            │   │              │                │
│        ▼    ▼                 │   │              ▼                │
│  ┌─────────────────────────┐  │   │  ┌─────────────────────────┐  │
│  │     PlannerAgent        │  │   │  │   MCP Inventory Server  │  │
│  └─────────────────────────┘  │   │  └─────────────────────────┘  │
└───────────────────────────────┘   └───────────────────────────────┘
                    │                               │
                    └───────────────┬───────────────┘
                                    ▼
                    ┌───────────────────────────────┐
                    │       Azure OpenAI            │
                    │    (GPT-4o/GPT-5-mini)        │
                    └───────────────────────────────┘
                                    │
                    ┌───────────────┴───────────────┐
                    ▼                               ▼
        ┌───────────────────┐           ┌───────────────────┐
        │    Cosmos DB      │           │  Microsoft Foundry │
        │  (Product Data)   │           │   (AI Services)   │
        └───────────────────┘           └───────────────────┘
```

### Component Details

| Layer | Technology | Description |
|-------|------------|-------------|
| **Frontend** | Vanilla JS, Jinja2, CSS | Browser-based chat interface |
| **Backend** | FastAPI + Uvicorn | REST/WebSocket API server |
| **Agent Layer** | Microsoft Agent Framework / Azure AI Projects SDK | Multi-agent orchestration |
| **LLM** | Azure OpenAI (GPT-4o, GPT-5-mini, Phi-4) | Language model inference |
| **Data** | Cosmos DB NoSQL | Product catalog storage |
| **Observability** | Application Insights + Log Analytics | Monitoring and tracing |

---

## 3. Repository Structure

```
TechWorkshop-L300-AI-Apps-and-agents/
├── docs/                           # Lab documentation (Jekyll site)
│   ├── 01_deploy_configure_resources/
│   ├── 02_implement_multimodal_ai_shopping_assistant/
│   ├── 03_extend_shopping_assistant_with_a2a/
│   ├── 04_observability_ai_foundry/
│   ├── 05_agentic_devops/
│   ├── 06_red_teaming_troubleshooting/
│   └── 07_resource_cleanup/
│
├── src/                            # Source code root
│   ├── a2a/                        # ★ A2A Protocol Runtime
│   │   ├── main.py                 # Entry point (port 8001)
│   │   ├── agent/                  # Agent implementations
│   │   │   ├── orchestrator.py     # WorkbenchOrchestrator
│   │   │   ├── orchestration.py    # Internal pipeline
│   │   │   ├── a2a_server.py       # A2A protocol wrapper
│   │   │   └── agent_executor.py   # Task execution bridge
│   │   ├── api/chat.py             # Chat endpoints
│   │   ├── static/                 # CSS/JS assets
│   │   └── templates/              # HTML templates
│   │
│   ├── app/                        # Application Components
│   │   ├── agents/                 # ★ Foundry provisioning scripts
│   │   │   ├── orchestrator_initializer.py
│   │   │   ├── planning_agent_initializer.py
│   │   │   ├── governance_agent_initializer.py
│   │   │   ├── knowledge_agent_initializer.py
│   │   │   ├── provisioning_agent_initializer.py
│   │   │   └── handoff_agent_initializer.py
│   │   ├── servers/                # MCP servers
│   │   │   └── mcp_inventory_server.py
│   │   └── tools/                  # Tool implementations
│   │       ├── aiSearchTools.py
│   │       ├── discountLogic.py
│   │       ├── imageCreationTool.py
│   │       └── inventoryCheck.py
│   │
│   ├── prompts/                    # ★ Agent prompt files
│   │   ├── orchestrator_prompt.txt
│   │   ├── planning_agent_prompt.txt
│   │   ├── governance_agent_prompt.txt
│   │   ├── knowledge_agent_prompt.txt
│   │   ├── provisioning_agent_prompt.txt
│   │   └── handoff_agent_prompt.txt
│   │
│   ├── services/                   # Business logic services
│   │   ├── handoff_service.py      # Intent classification/routing
│   │   ├── agent_service.py        # Agent lifecycle
│   │   └── fallback_service.py     # Fallback handling
│   │
│   ├── utils/                      # Utilities
│   ├── infra/                      # Infrastructure (Bicep)
│   ├── chat_app.py                 # ★ Foundry runtime entry (port 8000)
│   ├── chat.html                   # Foundry runtime UI
│   ├── requirements.txt            # Python dependencies
│   └── Dockerfile                  # Container definition
│
├── SYSTEM-BLUEPRINT.md             # ★ System documentation
├── ARCHITECTURE-CONVERGENCE-REPORT.md
├── PLATFORM-NAMING-STANDARD.md      # Naming conventions
├── MULTI-AGENT-REPOSITORY-STANDARD.md
└── README.md
```

**Key:** ★ = Critical files for understanding the system

---

## 4. Agent Architecture

### A2A Runtime Agents (Microsoft Agent Framework)

| Agent | Class Name | Purpose | File |
|-------|------------|---------|------|
| **Orchestrator** | `WorkbenchOrchestrator` | Main entry point, delegates to sub-agents | [orchestrator.py](src/a2a/agent/orchestrator.py) |
| **Builder** | `BuilderAgent` | Product retrieval, data building | [orchestrator.py](src/a2a/agent/orchestrator.py) (inline) |
| **Reviewer** | `ReviewerAgent` | Quality assessment, best practices | [orchestrator.py](src/a2a/agent/orchestrator.py) (inline) |
| **Planner** | `PlannerAgent` | Ranking, planning, prioritization | [orchestrator.py](src/a2a/agent/orchestrator.py) (inline) |

### Foundry Agents (Azure AI Projects SDK)

| Agent ID | Role | Domain | Initializer File |
|----------|------|--------|------------------|
| `workbench-orchestrator` | Orchestrator | General engineering | [orchestrator_initializer.py](src/app/agents/orchestrator_initializer.py) |
| `planning-agent` | Planning Agent | Interior design | [planning_agent_initializer.py](src/app/agents/planning_agent_initializer.py) |
| `governance-agent` | Governance Agent | Customer loyalty/discounts | [governance_agent_initializer.py](src/app/agents/governance_agent_initializer.py) |
| `knowledge-agent` | Knowledge Agent | Inventory management | [knowledge_agent_initializer.py](src/app/agents/knowledge_agent_initializer.py) |
| `provisioning-agent` | Provisioning Agent | Shopping cart | [provisioning_agent_initializer.py](src/app/agents/provisioning_agent_initializer.py) |
| `handoff-agent` | Handoff Agent | Intent classification | [handoff_agent_initializer.py](src/app/agents/handoff_agent_initializer.py) |

### Agent Interaction Flow

```
User Request
     │
     ▼
┌─────────────────┐
│  Orchestrator   │
│  (Classification)│
└────────┬────────┘
         │
    ┌────┴────┬─────────────┬─────────────┐
    ▼         ▼             ▼             ▼
┌────────┐ ┌────────┐ ┌──────────┐ ┌───────────┐
│Planning│ │Knowledge│ │Governance│ │Provisioning│
│ Agent  │ │ Agent   │ │  Agent   │ │   Agent   │
└────────┘ └────────┘ └──────────┘ └───────────┘
    │         │             │             │
    └─────────┴─────────────┴─────────────┘
                     │
                     ▼
              Response Assembly
```

---

## 5. Prompt System

### Prompt Files

| Prompt File | Agent Target | Domain Content |
|-------------|--------------|----------------|
| [orchestrator_prompt.txt](src/prompts/orchestrator_prompt.txt) | WorkbenchOrchestrator | Engineering workbench with role modes (ARCHITECT, PLANNER, BUILDER, REVIEWER, DEBUGGER, DOCUMENTATION) |
| [planning_agent_prompt.txt](src/prompts/planning_agent_prompt.txt) | Planning Agent | Interior design, DIY projects, product recommendations, image creation |
| [governance_agent_prompt.txt](src/prompts/governance_agent_prompt.txt) | Governance Agent | Customer loyalty discounts, tier-based calculations |
| [knowledge_agent_prompt.txt](src/prompts/knowledge_agent_prompt.txt) | Knowledge Agent | Inventory status checks, stock levels |
| [provisioning_agent_prompt.txt](src/prompts/provisioning_agent_prompt.txt) | Provisioning Agent | Shopping cart operations (add/remove/view) |
| [handoff_agent_prompt.txt](src/prompts/handoff_agent_prompt.txt) | Handoff Agent | Intent classification, domain routing |

### Additional Prompts

| File | Purpose |
|------|---------|
| [ai_search_tool_prompt.txt](src/prompts/ai_search_tool_prompt.txt) | AI Search tool instructions |
| [discount_logic_prompt.txt](src/prompts/discount_logic_prompt.txt) | Discount calculation logic |

---

## 6. Runtime Flow

### A2A Runtime Flow (Port 8001)

```
User → Browser
       │
       │ HTTP GET /
       ▼
    FastAPI → Serves index.html
       │
       │ POST /api/chat/message
       ▼
    chat.py → WorkbenchOrchestrator.invoke()
       │
       │ Creates AgentSession
       ▼
    orchestrator.py → Analyzes intent
       │
       │ Delegates to sub-agents
       ▼
    BuilderAgent/ReviewerAgent/PlannerAgent
       │
       │ Tool calls (get_products)
       ▼
    Azure OpenAI → LLM completion
       │
       ▼
    Response → JSON {response, session_id, is_complete}
       │
       ▼
    Browser → Renders message
```

### Foundry Runtime Flow (Port 8000)

```
User → Browser
       │
       │ WebSocket /ws
       ▼
    chat_app.py → WebSocket accept
       │
       │ HandoffService.classify_intent()
       ▼
    Intent Classification → Select agent domain
       │
       │ AIProjectClient → Get agent processor
       ▼
    Foundry Agent → Process conversation
       │
       │ MCP tools (inventory, discount)
       ▼
    Azure OpenAI → LLM completion
       │
       ▼
    WebSocket → Stream response
       │
       ▼
    Browser → Render message
```

---

## 7. Naming Convention Status

### Current Status: **PARTIALLY ALIGNED**

### Alignment Matrix

| Component | Convention | Current State | Status |
|-----------|------------|---------------|--------|
| **Orchestrator Class** | `WorkbenchOrchestrator` | ✅ `WorkbenchOrchestrator` | ✅ Aligned |
| **Sub-agent Classes** | `{Function}Agent` | ✅ `BuilderAgent`, `ReviewerAgent`, `PlannerAgent` | ✅ Aligned |
| **Agent IDs** | `{role}-agent` | ✅ `planning-agent`, `governance-agent`, etc. | ✅ Aligned |
| **Prompt Files** | Standard uses PascalCase | ⚠️ Using snake_case (`orchestrator_prompt.txt`) | ⚠️ Deviation |
| **Documentation** | References role names | ✅ Consistent | ✅ Aligned |

### Known Inconsistencies

1. **Prompt File Naming**
   - Standard: `PlanningAgentPrompt.txt` (PascalCase)
   - Actual: `planning_agent_prompt.txt` (snake_case)
   - **Impact:** Cosmetic only, no runtime impact
   - **Decision:** Intentionally kept as snake_case per docs/archive/FILE-RENAME-EXECUTION-REPORT.md

2. **Role vs Domain Mismatch**
   - Generic role names are used while domain content differs:
   
   | Role Name | Actual Domain |
   |-----------|---------------|
   | Planning Agent | Interior Design |
   | Governance Agent | Customer Loyalty |
   | Knowledge Agent | Inventory |
   | Provisioning Agent | Cart Management |
   
   - **Decision:** Intentional abstraction for architecture reuse

3. **Environment Variable Prefix**
   - Standard: `AEW_` prefix
   - Actual: Mixed (`gpt_endpoint`, `FOUNDRY_ENDPOINT`, `AEW_AGENT_*`)
   - **Impact:** Working but inconsistent

---

## 8. Azure Dependencies

### Required Azure Services

| Service | Purpose | Env Variable |
|---------|---------|--------------|
| **Azure OpenAI** | LLM inference (GPT-4o, GPT-5-mini) | `gpt_endpoint`, `gpt_api_key` |
| **Microsoft Foundry (AI Services)** | Agent hosting, model management | `FOUNDRY_ENDPOINT`, `FOUNDRY_KEY` |
| **Cosmos DB NoSQL** | Product catalog, vector search | `COSMOS_ENDPOINT`, `COSMOS_KEY` |
| **Storage Account** | Blob storage for data | `blob_connection_string` |
| **Application Insights** | Telemetry, distributed tracing | `APPLICATIONINSIGHTS_CONNECTION_STRING` |
| **App Service** | Web application hosting | Deployed via Bicep |
| **Container Registry** | Docker image storage | Deployed via Bicep |
| **Log Analytics** | Log aggregation | Deployed via Bicep |

### Model Deployments

| Model | Deployment Name | Purpose |
|-------|-----------------|---------|
| GPT-5-mini | `gpt-5-mini` | Primary reasoning |
| GPT-4o | `gpt-4o` | Alternative model |
| text-embedding-3-large | `text-embedding-3-large` | Embeddings |
| Phi-4 | `Phi-4` | Edge/local inference |

### Infrastructure as Code

- **Location:** [src/infra/DeployAzureResources.bicep](src/infra/DeployAzureResources.bicep)
- **Deploys:** Cosmos DB, AI Services (Foundry), App Service, Container Registry, Application Insights, Storage Account

---

## 9. Development Environment

### Running the A2A Runtime (Primary)

```bash
cd src/a2a
python main.py
# Server: http://localhost:8001
```

### Running the Foundry Runtime

```bash
cd src
python chat_app.py
# Server: http://localhost:8000
```

### Required Environment Variables

Create `src/.env` with:

```env
# Azure OpenAI
gpt_endpoint="https://<your-resource>.openai.azure.com/"
gpt_deployment="gpt-5-mini"
gpt_api_key="<your-key>"
gpt_api_version="2025-01-01-preview"

# Microsoft Foundry
FOUNDRY_ENDPOINT="https://<your-foundry>.cognitiveservices.azure.com/"
FOUNDRY_KEY="<your-key>"
FOUNDRY_API_VERSION="2025-01-01-preview"

# Cosmos DB
COSMOS_ENDPOINT="https://<your-cosmos>.documents.azure.com:443/"
COSMOS_KEY="<your-key>"
DATABASE_NAME="zava"
CONTAINER_NAME="product_catalog"

# Optional
APPLICATIONINSIGHTS_CONNECTION_STRING="<connection-string>"
```

### Python Dependencies

```bash
pip install -r src/requirements.txt
```

Key packages:
- `fastapi`, `uvicorn` - Web server
- `agent-framework`, `agent-framework-azure-ai` - Microsoft Agent Framework
- `azure-ai-projects`, `azure-identity` - Azure SDK
- `openai` - OpenAI client
- `python-dotenv` - Environment management

---

## 10. Known Risks and Fragile Areas

### ⛔ DO NOT MODIFY

| Area | Reason | File(s) |
|------|--------|---------|
| **API Response Schema** | Frontend depends on exact shape | `{response, session_id, is_complete, requires_input}` |
| **DOM Element IDs** | chat.js binds to specific IDs | `message-input`, `send-button`, `messages`, etc. |
| **A2A Protocol/Agent Card** | External systems depend on schema | [a2a_server.py](src/a2a/agent/a2a_server.py) |
| **Session Management** | Complex state handling | [chat_app.py](src/chat_app.py) lines 160-185 |
| **Orchestration Pipeline** | Internal contract | [orchestration.py](src/a2a/agent/orchestration.py) |

### ⚠️ MODIFY WITH CAUTION

| Area | Risk | Mitigation |
|------|------|------------|
| **Prompt Files** | Agent behavior changes | Test thoroughly after changes |
| **Agent Registration** | Sub-agent connectivity | Verify all agents initialize |
| **CSS Themes** | UI layout breaks | Only modify CSS variables |
| **Environment Variables** | Runtime failures | Update env_sample.txt |

### Pre-existing Technical Debt

| Issue | Location | Risk |
|-------|----------|------|
| Missing `orjson` dependency | `chat_app.py:10` | Import error if uncommented |
| `generate_response` undefined | `chat_app.py:250` | Intentional for lab |
| Dual runtime complexity | `a2a/main.py`, `chat_app.py` | Documentation addresses this |

---

## 11. Current System Maturity

### Maturity Level: **DEMO / LAB PLATFORM**

| Aspect | Assessment |
|--------|------------|
| **Code Quality** | Good - Well-structured, documented |
| **Error Handling** | Moderate - Some fallback logic present |
| **Security** | Basic - Uses managed identity, but keys in .env |
| **Scalability** | Limited - In-memory session storage |
| **Testing** | Minimal - Test files exist but limited coverage |
| **Production Readiness** | No - Missing rate limiting, connection pooling, error recovery |

### Classification

```
[x] Prototype
[x] Demo / Lab Platform  ← CURRENT
[ ] Staging Environment
[ ] Production Ready
```

### Recommendations for Production

1. Implement persistent session storage (Redis/Cosmos)
2. Add comprehensive error handling and retry logic
3. Implement rate limiting and authentication
4. Add integration and unit tests
5. Set up CI/CD pipeline
6. Remove hardcoded credentials, use Key Vault
7. Add health checks for all dependencies

---

## Summary

The **Agentic Engineering Workbench** is a well-documented lab environment demonstrating:

- Multi-agent orchestration patterns
- A2A Protocol implementation
- Microsoft Agent Framework usage
- Azure AI integration (OpenAI, Foundry, Cosmos DB)

**Two runtimes exist:**
1. **A2A Runtime** (port 8001) - Primary demo using Agent Framework
2. **Foundry Runtime** (port 8000) - Lab exercises using Azure AI Projects SDK

**Key entry points:**
- `src/a2a/main.py` - A2A server
- `src/chat_app.py` - Foundry WebSocket server

**Core agent:** `WorkbenchOrchestrator` with `BuilderAgent`, `ReviewerAgent`, `PlannerAgent` sub-agents

---

*This document enables cross-AI collaboration. When working on this codebase, reference this document for system context.*
