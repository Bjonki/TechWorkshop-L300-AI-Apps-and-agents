---
Title: Repository Map  
Version: 1.1.0  
Status: Active  
Owner: Platform Team  
Last Updated: 2026-03-08  
Source of Truth: This document  
Supersedes: NAMING-INVENTORY.md  
---

# Repository Map

```mermaid
flowchart TD
    ROOT["📁 src/"] --> A2A["📁 a2a/<br/>A2A Protocol App"]
    ROOT --> APP["📁 app/<br/>Agent Components"]
    ROOT --> DATA["📁 data/<br/>Product Catalog"]
    ROOT --> PROMPTS["📁 prompts/<br/>Agent Prompts"]
    ROOT --> SERVICES["📁 services/<br/>Business Logic"]
    ROOT --> UTILS["📁 utils/<br/>Utilities"]
    ROOT --> INFRA["📁 infra/<br/>Azure Bicep"]

    A2A --> MAIN["main.py"]
    A2A --> AGENT_DIR["📁 agent/"]
    A2A --> API_DIR["📁 api/"]
    A2A --> STATIC["📁 static/"]
    A2A --> TEMPLATES["📁 templates/"]

    AGENT_DIR --> ORCHESTRATOR["orchestrator.py"]
    AGENT_DIR --> A2A_SERVER["a2a_server.py"]
    API_DIR --> CHAT_API["chat.py"]
    STATIC --> CSS_DIR["📁 css/"]
    STATIC --> JS_DIR["📁 js/"]
    TEMPLATES --> INDEX["index.html"]
```

```
.
├── src/
│   ├── a2a/                          # A2A Protocol Application
│   │   ├── main.py                   # FastAPI server entrypoint
│   │   ├── gunicorn.conf.py          # Production server config
│   │   ├── agent/                    # Agent implementations
│   │   │   ├── a2a_server.py         # A2A protocol server wrapper
│   │   │   ├── agent_executor.py     # Agent execution logic
│   │   │   ├── orchestration.py      # Pipeline orchestration logic
│   │   │   └── orchestrator.py       # Main orchestrator (WorkbenchOrchestrator)
│   │   ├── api/                      # API routes
│   │   │   └── chat.py               # Chat endpoint handlers
│   │   ├── static/                   # Static assets
│   │   │   ├── css/style.css         # UI styling + themes
│   │   │   └── js/
│   │   │       ├── chat.js           # Chat UI logic (WorkbenchChat)
│   │   │       └── theme-switcher.js # Theme switching
│   │   └── templates/
│   │       └── index.html            # Main HTML template
│   │
│   ├── app/                          # Application components
│   │   └── agents/                   # Agent initializers
│   │       ├── agent_initializer.py
│   │       ├── agent_processor.py    # Agent processing utilities
│   │       ├── orchestrator_initializer.py
│   │       ├── knowledge_agent_initializer.py
│   │       ├── provisioning_agent_initializer.py
│   │       ├── governance_agent_initializer.py
│   │       ├── planning_agent_initializer.py
│   │       └── handoff_agent_initializer.py
│   │
│   ├── data/                         # Data files
│   │   └── product_catalog.json      # Product data
│   │
│   ├── prompts/                      # Agent prompt templates
│   │   ├── orchestrator_prompt.txt
│   │   ├── knowledge_agent_prompt.txt
│   │   ├── provisioning_agent_prompt.txt
│   │   ├── governance_agent_prompt.txt
│   │   ├── planning_agent_prompt.txt
│   │   ├── handoff_agent_prompt.txt
│   │   ├── ai_search_tool_prompt.txt
│   │   └── discount_logic_prompt.txt
│   │
│   ├── services/                     # Business logic services
│   │   ├── agent_service.py
│   │   ├── handoff_service.py
│   │   └── fallback_service.py
│   │
│   ├── utils/                        # Utility modules
│   │   ├── env_utils.py
│   │   ├── log_utils.py
│   │   └── message_utils.py
│   │
│   ├── infra/                        # Infrastructure as Code
│   │   └── DeployAzureResources.bicep
│   │
│   ├── requirements.txt              # Python dependencies
│   └── Dockerfile                    # Container definition
│
├── docs/                             # Workshop documentation
│   ├── 01_deploy_configure_resources/
│   ├── 02_implement_multimodal_ai_shopping_assistant/
│   ├── 03_extend_shopping_assistant_with_a2a/
│   └── ...other modules
│
└── README.md                         # Project overview
```

## Directory Responsibilities

| Directory | Purpose |
|-----------|---------|
| `src/a2a/` | Main A2A application — server, agents, API, UI |
| `src/app/` | Reusable agent components and initializers |
| `src/data/` | Product catalog and test data |
| `src/prompts/` | System prompts for different agents |
| `src/services/` | Business logic and orchestration |
| `src/utils/` | Shared utility functions |
| `src/infra/` | Azure deployment templates |
| `docs/` | Workshop step-by-step guides |
