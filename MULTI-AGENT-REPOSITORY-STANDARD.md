# Multi-Agent Repository Standard

**Platform:** Agentic Engineering Workbench  
**Version:** 1.0  
**Status:** Active Engineering Standard  
**Last Updated:** March 7, 2026

---

## Purpose

This document defines the canonical structure, naming conventions, and protected contracts for this multi-agent repository. All contributors (human and AI) must follow these standards.

---

## 1. Canonical Folder Structure

```
src/
├── a2a/                              # A2A Protocol Application Layer
│   ├── main.py                       # Server entrypoint (FastAPI + Uvicorn)
│   ├── gunicorn.conf.py              # Production server configuration
│   ├── agent/                        # Agent implementations
│   │   ├── __init__.py
│   │   ├── orchestrator.py           # WorkbenchOrchestrator (primary)
│   │   ├── a2a_server.py             # A2A protocol wrapper
│   │   └── agent_executor.py         # Agent execution bridge
│   ├── api/                          # API route handlers
│   │   ├── __init__.py
│   │   └── chat.py                   # Chat endpoints
│   ├── static/                       # Frontend static assets
│   │   ├── css/
│   │   └── js/
│   └── templates/                    # Jinja2 HTML templates
│       └── index.html
│
├── app/                              # Application Components
│   ├── agents/                       # Specialist agent initializers
│   │   ├── __init__.py
│   │   ├── orchestrator_initializer.py
│   │   ├── planning_agent_initializer.py
│   │   ├── provisioning_agent_initializer.py
│   │   ├── validation_agent_initializer.py
│   │   ├── governance_agent_initializer.py
│   │   ├── knowledge_agent_initializer.py
│   │   └── interaction_agent_initializer.py
│   ├── servers/                      # MCP/external servers
│   └── tools/                        # Shared tool implementations
│
├── prompts/                          # Agent prompt files (one per agent)
│   ├── OrchestratorPrompt.txt
│   ├── PlanningAgentPrompt.txt
│   ├── ProvisioningAgentPrompt.txt
│   ├── ValidationAgentPrompt.txt
│   ├── GovernanceAgentPrompt.txt
│   ├── KnowledgeAgentPrompt.txt
│   └── InteractionAgentPrompt.txt
│
├── services/                         # Shared business logic
│   ├── __init__.py
│   ├── handoff_service.py            # Domain routing / intent classification
│   ├── fallback_service.py           # Fallback handling
│   └── agent_service.py              # Agent lifecycle management
│
├── utils/                            # Shared utilities
│   ├── __init__.py
│   ├── env_utils.py                  # Environment configuration
│   ├── log_utils.py                  # Logging utilities
│   └── message_utils.py              # Message formatting
│
├── data/                             # Static data files
│   └── product_catalog.json
│
├── infra/                            # Infrastructure as Code
│   └── DeployAzureResources.bicep
│
├── docs/                             # Technical documentation
│   ├── project-overview.md
│   ├── backend-architecture.md
│   ├── frontend-architecture.md
│   ├── agent-architecture.md
│   ├── runtime-flow.md
│   ├── repo-map.md
│   ├── troubleshooting.md
│   └── ai-collaboration-briefing.md
│
├── requirements.txt                  # Python dependencies
├── Dockerfile                        # Container definition
└── .env                              # Environment variables (not committed)
```

---

## 2. Naming Conventions

### 2.1 Agent Classes

| Convention | Format | Example |
|------------|--------|---------|
| Orchestrator class | `WorkbenchOrchestrator` | `class WorkbenchOrchestrator:` |
| Specialist agent class | `{Role}Agent` | `class PlanningAgent:` |
| Internal sub-agent class | `{Function}Agent` | `class ReviewerAgent:` |

**Rules:**
- Use PascalCase for class names
- Suffix all agents with `Agent` (except Orchestrator)
- Agent names must describe their responsibility

### 2.2 File Names

| Component | Format | Example |
|-----------|--------|---------|
| Agent implementation | `{role}_agent.py` or `{role}_initializer.py` | `planning_agent_initializer.py` |
| Service module | `{function}_service.py` | `handoff_service.py` |
| Tool module | `{function}_tool.py` or `{function}Logic.py` | `discountLogic.py` |
| Utility module | `{function}_utils.py` | `env_utils.py` |
| API router | `{domain}.py` | `chat.py` |

**Rules:**
- Use snake_case for Python file names
- Use descriptive names that match the class/function purpose
- No abbreviations unless universally understood (e.g., `a2a`, `mcp`)

### 2.3 Prompt Files

| Convention | Format | Example |
|------------|--------|---------|
| Agent prompt | `{AgentClassName}Prompt.txt` | `PlanningAgentPrompt.txt` |
| Orchestrator prompt | `OrchestratorPrompt.txt` | `OrchestratorPrompt.txt` |

**Rules:**
- One prompt file per agent (1:1 mapping)
- Use PascalCase matching the agent class name
- Store in `src/prompts/` directory
- Use `.txt` extension for plain text prompts

### 2.4 Agent IDs (Runtime/A2A)

| Convention | Format | Example |
|------------|--------|---------|
| Orchestrator ID | `workbench-orchestrator` | `AEW_ORCHESTRATOR=workbench-orchestrator` |
| Specialist agent ID | `{role}-agent` | `planning-agent`, `validation-agent` |

**Rules:**
- Use kebab-case for agent IDs
- Agent IDs are used in environment variables, A2A routing, and logging
- Must be unique across the system

### 2.5 Logging Namespaces

| Component | Namespace Format | Example |
|-----------|------------------|---------|
| Orchestrator | `[ORCHESTRATOR]` | `logger.info("[ORCHESTRATOR] Routing to planning agent")` |
| Specialist agent | `[{ROLE}]` | `[PLANNING]`, `[VALIDATION]` |
| Service | `[{SERVICE}]` | `[HANDOFF]`, `[FALLBACK]` |
| A2A layer | `[A2A]` | `[A2A] Received task request` |

---

## 3. One Agent = One Prompt = One Primary File

### Rule

Every agent in the system MUST have:
1. **One primary Python file** — Contains the agent's core logic
2. **One dedicated prompt file** — Contains the system prompt
3. **One registration** — With the orchestrator or A2A layer

### Mapping Table

| Agent | Primary File | Prompt File | Agent ID |
|-------|--------------|-------------|----------|
| Orchestrator | `a2a/agent/orchestrator.py` | `prompts/OrchestratorPrompt.txt` | `workbench-orchestrator` |
| Planning | `app/agents/planning_agent_initializer.py` | `prompts/PlanningAgentPrompt.txt` | `planning-agent` |
| Provisioning | `app/agents/provisioning_agent_initializer.py` | `prompts/ProvisioningAgentPrompt.txt` | `provisioning-agent` |
| Validation | `app/agents/validation_agent_initializer.py` | `prompts/ValidationAgentPrompt.txt` | `validation-agent` |
| Governance | `app/agents/governance_agent_initializer.py` | `prompts/GovernanceAgentPrompt.txt` | `governance-agent` |
| Knowledge | `app/agents/knowledge_agent_initializer.py` | `prompts/KnowledgeAgentPrompt.txt` | `knowledge-agent` |
| Interaction | `app/agents/interaction_agent_initializer.py` | `prompts/InteractionAgentPrompt.txt` | `interaction-agent` |

### Anti-Patterns (DO NOT)

- ❌ Multiple agents sharing a prompt file
- ❌ Agent logic split across multiple primary files
- ❌ Prompt content embedded in Python code
- ❌ Agent registered in multiple places

---

## 4. Separation of Concerns

### 4.1 Component Responsibilities

```
┌─────────────────────────────────────────────────────────────────────┐
│                         A2A / Protocol Layer                        │
│  • Exposes agents via A2A protocol                                  │
│  • Handles agent discovery (/agent-card)                            │
│  • Manages task lifecycle                                           │
│  • DOES NOT contain business logic                                  │
└─────────────────────────────────────────────────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────────┐
│                           Orchestrator                              │
│  • Entry point for user requests                                    │
│  • Classifies intent and routes to specialists                      │
│  • Coordinates multi-step workflows                                 │
│  • Aggregates responses from specialists                            │
│  • DOES NOT perform specialist tasks directly                       │
└─────────────────────────────────────────────────────────────────────┘
                                   │
                    ┌──────────────┼──────────────┐
                    ▼              ▼              ▼
┌───────────────────────┐ ┌───────────────────────┐ ┌───────────────────────┐
│   Specialist Agent    │ │   Specialist Agent    │ │   Specialist Agent    │
│  (Planning, etc.)     │ │  (Validation, etc.)   │ │  (Knowledge, etc.)    │
│                       │ │                       │ │                       │
│ • Owns one domain     │ │ • Owns one domain     │ │ • Owns one domain     │
│ • Uses tools/services │ │ • Uses tools/services │ │ • Uses tools/services │
│ • Returns structured  │ │ • Returns structured  │ │ • Returns structured  │
│   response            │ │   response            │ │   response            │
└───────────────────────┘ └───────────────────────┘ └───────────────────────┘
            │                       │                       │
            └───────────────────────┼───────────────────────┘
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      Services (shared logic)                        │
│  • handoff_service: Intent classification, domain routing           │
│  • fallback_service: Error handling, graceful degradation           │
│  • agent_service: Lifecycle, initialization, health checks          │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        Tools (capabilities)                         │
│  • Stateless functions callable by agents                           │
│  • Examples: discount calculation, inventory lookup, image gen      │
│  • MUST be reusable across agents                                   │
└─────────────────────────────────────────────────────────────────────┘
```

### 4.2 Placement Rules

| Logic Type | Location | Example |
|------------|----------|---------|
| User request handling | Orchestrator | Intent classification, workflow coordination |
| Domain-specific reasoning | Specialist Agent | Planning logic, validation rules |
| Reusable business logic | Services | Routing, fallback, lifecycle |
| Reusable capabilities | Tools | Discount calculation, API calls |
| Environment/config | Utils | Env loading, logging setup |
| Protocol handling | A2A layer | Agent card, task management |

### 4.3 Anti-Patterns (DO NOT)

- ❌ Orchestrator performing specialist agent tasks
- ❌ Specialist agent calling another specialist directly (use orchestrator)
- ❌ Tool containing agent-specific logic
- ❌ Service importing an agent (inverts dependency)
- ❌ A2A layer containing business logic

---

## 5. Protected Contracts

These contracts MUST NOT be changed without explicit migration planning.

### 5.1 API Routes

| Route | Method | Purpose | Contract Status |
|-------|--------|---------|-----------------|
| `/` | GET | Serve UI | 🔒 PROTECTED |
| `/health` | GET | Health check | 🔒 PROTECTED |
| `/agent-card` | GET | A2A discovery | 🔒 PROTECTED |
| `/api/chat/message` | POST | Chat message | 🔒 PROTECTED |
| `/api/chat/stream` | POST | Streaming chat | 🔒 PROTECTED |
| `/a2a/*` | * | A2A protocol | 🔒 PROTECTED |
| `/static/*` | GET | Static files | 🔒 PROTECTED |

### 5.2 API Response Schema

```json
{
  "response": "string",      // Required: Agent response text
  "session_id": "string",    // Required: Session identifier (UUID)
  "is_complete": "boolean",  // Required: Workflow completion flag
  "requires_input": "boolean" // Required: User input needed flag
}
```

**Rule:** Do not add, remove, or rename these fields without versioning the API.

### 5.3 DOM Element IDs

These IDs are referenced by `chat.js` and MUST NOT be renamed:

| ID | Element | Purpose |
|----|---------|---------|
| `message-input` | `<textarea>` | User text input |
| `send-button` | `<button>` | Submit message |
| `messages` | `<div>` | Chat container |
| `typing-indicator` | `<div>` | Typing animation |
| `welcome-message` | `<div>` | Initial welcome |
| `status-indicator` | `<span>` | Status dot |
| `status-text` | `<span>` | Status label |
| `char-count` | `<span>` | Character counter |
| `new-conversation-btn` | `<button>` | Reset chat |

### 5.4 A2A Protocol Schema

The `/agent-card` endpoint returns:

```json
{
  "name": "string",           // Agent display name
  "description": "string",    // Agent capability description
  "url": "string",            // Base URL
  "version": "string",        // Semantic version
  "capabilities": {
    "streaming": "boolean"
  },
  "skills": [                 // Array of capabilities
    {
      "id": "string",
      "name": "string",
      "tags": ["string"]
    }
  ]
}
```

**Rule:** Follow A2A protocol specification. Do not invent custom fields.

### 5.5 Session Handling Behavior

| Behavior | Implementation | Contract |
|----------|----------------|----------|
| Session creation | Generate UUID on first message if null | 🔒 PROTECTED |
| Session scope | In-memory, per-conversation | 🔒 PROTECTED |
| Session ID header | Returned in response JSON | 🔒 PROTECTED |
| Session isolation | Each session independent | 🔒 PROTECTED |

---

## 6. Change Risk Categories

### ✅ SAFE Changes (Low Risk)

| Area | Examples |
|------|----------|
| CSS variables | Colors, fonts, spacing, animations |
| Theme variants | New themes, theme colors |
| Documentation | README, guides, comments |
| Log messages | Logging text (not structure) |
| Prompt text | Agent prompt content |
| Internal variables | Local variable names (non-exported) |
| Tests | Adding/modifying unit tests |

### ⚠️ CAUTION Changes (Medium Risk)

| Area | Risk | Mitigation |
|------|------|------------|
| Agent prompt structure | May change agent behavior | Test with representative inputs |
| Service function signatures | Breaks callers | Update all call sites |
| Environment variable names | Runtime failures | Update .env, docs, Azure config |
| HTML structure (preserving IDs) | CSS breakage | Test all themes |
| Dependency versions | Compatibility issues | Test in isolated environment |

### 🚫 HIGH-RISK Changes (Require Review)

| Area | Impact | Required Process |
|------|--------|------------------|
| API routes | Breaks all clients | Version API, deprecation period |
| API response schema | Breaks frontend | Version API, update clients |
| DOM IDs | Breaks chat.js | Update JS, test all flows |
| A2A protocol | Breaks agent interop | Follow A2A spec |
| Session handling | Breaks conversations | Migration plan required |
| Agent file structure | Breaks imports | Update all references |
| Agent merging | Violates architecture | PROHIBITED |

---

## 7. Adding a New Agent

### Checklist

1. **Create primary file**
   ```
   src/app/agents/{role}_agent_initializer.py
   ```

2. **Create prompt file**
   ```
   src/prompts/{RoleName}AgentPrompt.txt
   ```

3. **Define agent ID**
   ```
   {role}-agent (kebab-case)
   ```

4. **Add environment variable**
   ```
   AEW_{ROLE}_AGENT={role}-agent
   ```

5. **Register with orchestrator**
   - Add to orchestrator's agent registry
   - Define routing rules in handoff_service

6. **Update documentation**
   - Add to agent-architecture.md
   - Add to this standard document

### Template: Agent Initializer

```python
"""
{RoleName} Agent Initializer

Responsibility: {One-sentence description}
Agent ID: {role}-agent
Prompt: {RoleName}AgentPrompt.txt
"""

import os
from pathlib import Path

# Prompt file path
{ROLE}_PROMPT_FILE = Path(__file__).parent.parent.parent / "prompts" / "{RoleName}AgentPrompt.txt"

def load_{role}_prompt() -> str:
    """Load the {RoleName} agent system prompt."""
    with open({ROLE}_PROMPT_FILE, "r", encoding="utf-8") as f:
        return f.read()

def initialize_{role}_agent(client, model_deployment: str):
    """
    Initialize the {RoleName} agent.
    
    Args:
        client: Azure OpenAI client
        model_deployment: Model deployment name
        
    Returns:
        Configured agent instance
    """
    system_prompt = load_{role}_prompt()
    # Agent initialization logic here
    pass
```

### Template: Prompt File

```text
You are the {RoleName} Agent for the Agentic Engineering Workbench.

## Role
{One paragraph describing the agent's purpose}

## Capabilities
- {Capability 1}
- {Capability 2}
- {Capability 3}

## Constraints
- {Constraint 1}
- {Constraint 2}

## Response Format
{Describe expected output structure}
```

---

## 8. Documentation and Versioning Discipline

### 8.1 Documentation Hierarchy

| Document | Purpose | Authority |
|----------|---------|-----------|
| Code | Implementation | **Source of truth** |
| This standard | Architecture rules | Authoritative for structure |
| src/docs/*.md | Technical reference | Authoritative for component details |
| Root *.md | Project/migration context | Informational |
| docs/*.md | Workshop tutorials | Educational |

**Rule:** If documentation conflicts with code, treat code as source of truth and update documentation.

### 8.2 Documentation Update Triggers

| Change Type | Documentation to Update |
|-------------|-------------------------|
| New agent | This standard, agent-architecture.md |
| New API endpoint | backend-architecture.md, ai-collaboration-briefing.md |
| New environment variable | env_sample.txt, troubleshooting.md |
| Schema change | ai-collaboration-briefing.md |
| Breaking change | CHANGELOG (create if needed) |

### 8.3 Version Discipline

| Component | Versioning Strategy |
|-----------|---------------------|
| Agent Card | Semantic versioning in `/agent-card` response |
| API | Version in URL path if breaking changes (e.g., `/api/v2/`) |
| Prompt files | Comment header with date/version |
| This standard | Version field in header |

### 8.4 Commit Message Convention

```
<type>(<scope>): <description>

Types:
  feat     - New feature
  fix      - Bug fix
  refactor - Code restructuring (no behavior change)
  docs     - Documentation only
  style    - Formatting (no code change)
  test     - Adding tests
  chore    - Maintenance tasks

Scopes:
  orchestrator, planning, validation, governance, knowledge, interaction
  a2a, api, frontend, services, tools, infra, docs

Examples:
  feat(planning): add task decomposition capability
  fix(orchestrator): correct routing for knowledge queries
  docs(standard): add new agent checklist
  refactor(services): extract common handoff logic
```

---

## 9. Quick Reference

### File Location Lookup

| I need to... | Look in... |
|--------------|------------|
| Add an agent | `src/app/agents/` + `src/prompts/` |
| Add an API endpoint | `src/a2a/api/` |
| Add a shared tool | `src/app/tools/` |
| Add a service | `src/services/` |
| Modify the UI | `src/a2a/templates/` + `src/a2a/static/` |
| Add infrastructure | `src/infra/` |
| Update architecture docs | `src/docs/` |

### Protected Asset Summary

```
🔒 API Routes:        /, /health, /agent-card, /api/chat/*, /a2a/*, /static/*
🔒 DOM IDs:           message-input, send-button, messages, typing-indicator,
                      welcome-message, status-indicator, status-text,
                      char-count, new-conversation-btn
🔒 Response Fields:   response, session_id, is_complete, requires_input
🔒 A2A Schema:        name, description, url, version, capabilities, skills
🔒 Architecture:      Multi-agent structure (do not collapse)
```

---

## Changelog

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-03-07 | Initial standard document |

