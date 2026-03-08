# Platform Naming Standard

**Platform Identity:** Agentic Engineering Workbench  
**Short Name:** Workbench  
**Abbreviation:** AEW  
**Version:** 1.0  
**Last Updated:** March 6, 2026

---

## 1. Naming Philosophy

All names in this platform follow these principles:

1. **Consistency** — Use the same term for the same concept everywhere
2. **Clarity** — Names should be self-documenting
3. **Hierarchy** — Prefix with scope when ambiguity is possible
4. **Brevity** — Short names for frequently used identifiers

---

## 2. Platform Identity

| Context | Name | Usage |
|---------|------|-------|
| Full Name | Agentic Engineering Workbench | Documentation titles, UI headers |
| Short Name | Workbench | Code comments, casual references |
| Abbreviation | AEW | Resource prefixes, tags |
| URL Slug | `agentic-engineering-workbench` | Repository, endpoints |
| Package Name | `workbench` | Python packages, npm |

---

## 3. Agent Role Names

The platform uses six specialized agent roles. Each has a standard identity:

| Role | Agent Name | Agent ID | Log Tag | Description |
|------|------------|----------|---------|-------------|
| **Architect** | `ArchitectAgent` | `architect-agent` | `[ARCHITECT]` | System design, component selection, integration patterns |
| **Planner** | `PlannerAgent` | `planner-agent` | `[PLANNER]` | Task breakdown, sequencing, dependencies |
| **Builder** | `BuilderAgent` | `builder-agent` | `[BUILDER]` | Implementation, code generation, configuration |
| **Reviewer** | `ReviewerAgent` | `reviewer-agent` | `[REVIEWER]` | Code review, best practices, quality assessment |
| **Debugger** | `DebuggerAgent` | `debugger-agent` | `[DEBUGGER]` | Troubleshooting, error analysis, root cause |
| **Documentation** | `DocumentationAgent` | `documentation-agent` | `[DOCS]` | Explaining, documenting, references |

### Orchestrator

| Role | Agent Name | Agent ID | Log Tag |
|------|------------|----------|---------|
| **Orchestrator** | `WorkbenchOrchestrator` | `workbench-orchestrator` | `[ORCHESTRATOR]` |

---

## 4. Azure Resource Naming

### 4.1 Resource Group Convention

```
rg-aew-{environment}-{region}
```

| Environment | Example |
|-------------|---------|
| Development | `rg-aew-dev-eastus` |
| Staging | `rg-aew-stg-eastus` |
| Production | `rg-aew-prod-eastus` |

### 4.2 Resource Naming Convention

```
{resource-type}-aew-{environment}-{unique-suffix}
```

| Resource Type | Prefix | Example |
|---------------|--------|---------|
| AI Foundry | `aif-` | `aif-aew-dev-abc123` |
| AI Project | `proj-` | `proj-aew-dev-abc123` |
| Cosmos DB | `cosmos-` | `cosmos-aew-dev-abc123` |
| Storage Account | `st` | `staewdevabc123` (no hyphens) |
| App Service | `app-` | `app-aew-dev-abc123` |
| App Service Plan | `asp-` | `asp-aew-dev-abc123` |
| Container Registry | `cr` | `craewdevabc123` (no hyphens) |
| Key Vault | `kv-` | `kv-aew-dev-abc123` |
| Log Analytics | `log-` | `log-aew-dev-abc123` |
| Application Insights | `appi-` | `appi-aew-dev-abc123` |

### 4.3 Azure OpenAI Deployments

Model deployments use the model name as identifier (not branded):

| Model | Deployment Name | Purpose |
|-------|-----------------|---------|
| GPT-4o | `gpt-4o` | Primary reasoning |
| GPT-4o-mini | `gpt-4o-mini` | Fast responses |
| text-embedding-3-large | `text-embedding-3-large` | Embeddings |
| Phi-4 | `phi-4` | Local/edge inference |

### 4.4 Azure Tags

All resources must include these tags:

```json
{
  "Platform": "Agentic Engineering Workbench",
  "Environment": "dev|stg|prod",
  "Owner": "{deployer-upn}",
  "CostCenter": "{cost-center-code}",
  "ManagedBy": "Bicep"
}
```

---

## 5. Environment Variables

### 5.1 Naming Convention

```
AEW_{CATEGORY}_{NAME}
```

### 5.2 Standard Variables

| Category | Variable | Description |
|----------|----------|-------------|
| **Core** | `AEW_ENVIRONMENT` | `dev`, `stg`, `prod` |
| **Core** | `AEW_LOG_LEVEL` | `DEBUG`, `INFO`, `WARNING`, `ERROR` |
| **Azure OpenAI** | `AEW_AOAI_ENDPOINT` | Azure OpenAI endpoint URL |
| **Azure OpenAI** | `AEW_AOAI_API_KEY` | Azure OpenAI API key (if not using MI) |
| **Azure OpenAI** | `AEW_AOAI_API_VERSION` | API version (e.g., `2025-01-01-preview`) |
| **Azure OpenAI** | `AEW_AOAI_DEPLOYMENT_GPT` | GPT model deployment name |
| **Azure OpenAI** | `AEW_AOAI_DEPLOYMENT_EMBEDDING` | Embedding model deployment |
| **Foundry** | `AEW_FOUNDRY_ENDPOINT` | Microsoft Foundry endpoint |
| **Foundry** | `AEW_FOUNDRY_API_VERSION` | Foundry API version |
| **Cosmos DB** | `AEW_COSMOS_ENDPOINT` | Cosmos DB endpoint |
| **Cosmos DB** | `AEW_COSMOS_DATABASE` | Database name (`workbench`) |
| **Cosmos DB** | `AEW_COSMOS_CONTAINER` | Container name |
| **Storage** | `AEW_STORAGE_CONNECTION_STRING` | Storage connection string |
| **Storage** | `AEW_STORAGE_CONTAINER` | Blob container name |
| **Telemetry** | `AEW_APPINSIGHTS_CONNECTION_STRING` | Application Insights |
| **Agents** | `AEW_AGENT_ARCHITECT` | Architect agent ID |
| **Agents** | `AEW_AGENT_PLANNER` | Planner agent ID |
| **Agents** | `AEW_AGENT_BUILDER` | Builder agent ID |
| **Agents** | `AEW_AGENT_REVIEWER` | Reviewer agent ID |
| **Agents** | `AEW_AGENT_DEBUGGER` | Debugger agent ID |
| **Agents** | `AEW_AGENT_DOCUMENTATION` | Documentation agent ID |
| **Agents** | `AEW_AGENT_ORCHESTRATOR` | Orchestrator agent ID |

---

## 6. Code Identifiers

### 6.1 Python

| Type | Convention | Example |
|------|------------|---------|
| Module | `snake_case` | `workbench_agent.py` |
| Class | `PascalCase` | `WorkbenchOrchestrator` |
| Function | `snake_case` | `create_agent_session()` |
| Constant | `UPPER_SNAKE_CASE` | `DEFAULT_TIMEOUT` |
| Private | `_leading_underscore` | `_internal_state` |

### 6.2 JavaScript/TypeScript

| Type | Convention | Example |
|------|------------|---------|
| File | `camelCase.js` | `workbenchChat.js` |
| Class | `PascalCase` | `WorkbenchChat` |
| Function | `camelCase` | `sendMessage()` |
| Constant | `UPPER_SNAKE_CASE` | `MAX_RETRIES` |
| DOM ID | `kebab-case` | `message-input` |
| CSS Class | `wb-kebab-case` | `wb-agent-list` |

---

## 7. Logging & Telemetry

### 7.1 Log Tags

All log messages should use consistent prefixes:

| Component | Tag | Example |
|-----------|-----|---------|
| Orchestration | `[ORCHESTRATOR]` | `[ORCHESTRATOR] Routing to ArchitectAgent` |
| Planning | `[PLANNER]` | `[PLANNER] Breaking down task into 5 steps` |
| Architecture | `[ARCHITECT]` | `[ARCHITECT] Designing microservices pattern` |
| Building | `[BUILDER]` | `[BUILDER] Generating implementation code` |
| Review | `[REVIEWER]` | `[REVIEWER] Found 3 best practice violations` |
| Debugging | `[DEBUGGER]` | `[DEBUGGER] Root cause: null reference` |
| Documentation | `[DOCS]` | `[DOCS] Generating API documentation` |
| A2A Protocol | `[A2A]` | `[A2A] Task received: task_abc123` |
| API | `[API]` | `[API] POST /api/chat/message` |
| System | `[SYSTEM]` | `[SYSTEM] Server starting on port 8001` |

### 7.2 Telemetry Dimensions

| Dimension | Values | Description |
|-----------|--------|-------------|
| `platform` | `aew` | Platform identifier |
| `environment` | `dev`, `stg`, `prod` | Deployment environment |
| `agent_role` | `architect`, `planner`, `builder`, `reviewer`, `debugger`, `documentation` | Active agent |
| `operation` | `invoke`, `stream`, `handoff` | Operation type |
| `session_id` | UUID | User session |
| `task_id` | UUID | A2A task ID |

---

## 8. API & Service Names

### 8.1 Service Identifiers

| Service | Internal Name | Health Check Response |
|---------|---------------|----------------------|
| Main API | `workbench-api` | `{"service": "workbench-api"}` |
| A2A Server | `workbench-a2a` | `{"service": "workbench-a2a"}` |
| MCP Server | `workbench-mcp` | `{"service": "workbench-mcp"}` |

### 8.2 API Routes (Fixed Contracts)

These routes are **immutable** and must not be renamed:

| Route | Purpose |
|-------|---------|
| `/` | UI entry point |
| `/health` | Health check |
| `/agent-card` | A2A discovery |
| `/api/chat/message` | Synchronous chat |
| `/api/chat/stream` | Streaming chat |
| `/a2a/*` | A2A protocol |

---

## 9. Documentation

### 9.1 Document Titles

| Type | Format | Example |
|------|--------|---------|
| Main Title | `Agentic Engineering Workbench — {Topic}` | `Agentic Engineering Workbench — Architecture Guide` |
| Section | `{Topic}` | `Agent Orchestration` |
| API Docs | `API: {Endpoint}` | `API: /api/chat/stream` |

### 9.2 File Names

| Type | Convention | Example |
|------|------------|---------|
| Guides | `UPPER-KEBAB.md` | `GETTING-STARTED.md` |
| Technical | `kebab-case.md` | `agent-architecture.md` |
| Standards | `UPPER-KEBAB.md` | `PLATFORM-NAMING-STANDARD.md` |

---

## 10. UI Labels

### 10.1 Header & Branding

| Element | Text |
|---------|------|
| Main Title | `Agentic Engineering Workbench` |
| Tagline | `Multi-role AI engineering assistant` |
| Short Status | `Workbench Online` |

### 10.2 Agent Display Names

| Agent | UI Display Name | Role Label |
|-------|-----------------|------------|
| Orchestrator | `Workbench Orchestrator` | `Coordinator` |
| Architect | `Architect Agent` | `Design` |
| Planner | `Planner Agent` | `Planning` |
| Builder | `Builder Agent` | `Implementation` |
| Reviewer | `Reviewer Agent` | `Quality` |
| Debugger | `Debugger Agent` | `Troubleshooting` |
| Documentation | `Documentation Agent` | `Docs` |

---

## 11. Migration Mapping

When migrating from legacy names, use this mapping:

| Legacy Name | New Name |
|-------------|----------|
| `cora` | `workbench-orchestrator` |
| `ProductManagerAgent` | `WorkbenchOrchestrator` |
| `ProductAgent` | `BuilderAgent` |
| `MarketingAgent` | `ReviewerAgent` |
| `RankerAgent` | `PlannerAgent` |
| `Zava` | `Workbench` |
| `product_management_agent.py` | `workbench_orchestrator.py` |
| `gpt_endpoint` | `AEW_AOAI_ENDPOINT` |
| `FOUNDRY_ENDPOINT` | `AEW_FOUNDRY_ENDPOINT` |

---

## 12. Quick Reference Card

```
┌─────────────────────────────────────────────────────────────┐
│  AGENTIC ENGINEERING WORKBENCH — NAMING QUICK REFERENCE    │
├─────────────────────────────────────────────────────────────┤
│  Platform:        Agentic Engineering Workbench            │
│  Short:           Workbench                                │
│  Prefix:          AEW / aew-                                │
│                                                             │
│  AGENTS                                                     │
│  ───────                                                    │
│  Orchestrator:    workbench-orchestrator                   │
│  Architect:       architect-agent                          │
│  Planner:         planner-agent                            │
│  Builder:         builder-agent                            │
│  Reviewer:        reviewer-agent                           │
│  Debugger:        debugger-agent                           │
│  Documentation:   documentation-agent                      │
│                                                             │
│  RESOURCE GROUP                                             │
│  ──────────────                                             │
│  Pattern:         rg-aew-{env}-{region}                    │
│  Example:         rg-aew-dev-eastus                        │
│                                                             │
│  ENV VARS                                                   │
│  ────────                                                   │
│  Pattern:         AEW_{CATEGORY}_{NAME}                    │
│  Example:         AEW_AOAI_ENDPOINT                        │
│                                                             │
│  LOG TAGS                                                   │
│  ────────                                                   │
│  [ORCHESTRATOR] [ARCHITECT] [PLANNER] [BUILDER]           │
│  [REVIEWER] [DEBUGGER] [DOCS] [A2A] [API] [SYSTEM]        │
└─────────────────────────────────────────────────────────────┘
```

---

## Appendix: Reserved Names

The following names are reserved for future use:

- `aew-gateway` — API Gateway service
- `aew-scheduler` — Task scheduler
- `aew-evaluator` — Agent evaluation service
- `monitor-agent` — System monitoring agent
- `security-agent` — Security review agent

---

*This document is the authoritative source for platform naming conventions.*
