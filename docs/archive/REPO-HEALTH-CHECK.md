# Repository Health Check Report

**Generated:** March 7, 2026  
**Repository:** TechWorkshop-L300-AI-Apps-and-agents  
**Target Platform:** Agentic Engineering Workbench (AEW)

---

## Executive Summary

The repository is in a **hybrid migration state**. Core backend code (`a2a/`) has been modernized to use AEW naming. However, significant legacy references remain in documentation, infrastructure files, prompts, and configuration.

| Category | Count |
|----------|-------|
| ✅ Confirmed Healthy | 18 items |
| 🔄 Needs Rename/Update | 32 items |
| ⚠️ Suspicious / Verify Manually | 8 items |
| 🛑 High-Risk — Do Not Auto-Change | 12 items |

---

## 1. Confirmed Healthy ✅

These components use correct naming and are functional:

### 1.1 Backend Core (a2a/)

| File | Status | Notes |
|------|--------|-------|
| [src/a2a/main.py](src/a2a/main.py) | ✅ | Uses `Agentic Engineering Workbench` title |
| [src/a2a/agent/a2a_server.py](src/a2a/agent/a2a_server.py) | ✅ | Agent card uses `Agentic Engineering Workbench` |
| [src/a2a/agent/agent_executor.py](src/a2a/agent/agent_executor.py) | ✅ | Uses `WorkbenchExecutor` class |
| [src/a2a/api/chat.py](src/a2a/api/chat.py) | ✅ | Uses `WorkbenchAgent` |
| [src/a2a/static/js/chat.js](src/a2a/static/js/chat.js) | ✅ | Uses `WorkbenchChat` class |

### 1.2 Prompts (Modernized)

| File | Status | Notes |
|------|--------|-------|
| [src/prompts/ShopperAgentPrompt.txt](src/prompts/ShopperAgentPrompt.txt) | ✅ | Uses "Engineering Workbench Orchestrator" |

### 1.3 Documentation (Architecture)

| File | Status | Notes |
|------|--------|-------|
| [src/docs/agent-architecture.md](src/docs/agent-architecture.md) | ✅ | Generic architecture docs |
| [src/docs/backend-architecture.md](src/docs/backend-architecture.md) | ✅ | Generic backend docs |
| [src/docs/frontend-architecture.md](src/docs/frontend-architecture.md) | ✅ | Generic frontend docs |

### 1.4 Planning Documents

| File | Status | Notes |
|------|--------|-------|
| [PLATFORM-NAMING-STANDARD.md](PLATFORM-NAMING-STANDARD.md) | ✅ | Defines target naming convention |
| [NAMING-MIGRATION-TABLE.md](NAMING-MIGRATION-TABLE.md) | ✅ | Migration mapping (reference only) |
| [AZURE-MIGRATION-PLAN.md](AZURE-MIGRATION-PLAN.md) | ✅ | Azure migration steps (reference only) |
| [MIGRATION-VERIFICATION-REPORT.md](MIGRATION-VERIFICATION-REPORT.md) | ✅ | Status tracking document |
| [SYSTEM-BLUEPRINT.md](SYSTEM-BLUEPRINT.md) | ✅ | Uses generic descriptions |

---

## 2. Needs Rename/Update 🔄

### 2.1 Infrastructure Files

| File | Line | Old String | New String | Risk |
|------|------|------------|------------|------|
| [src/infra/DeployAzureResources.bicep](src/infra/DeployAzureResources.bicep#L11) | 11 | `var cosmosDbDatabaseName = 'zava'` | `var cosmosDbDatabaseName = 'workbench'` | Medium |
| [src/infra/DeployAzureResources.bicep](src/infra/DeployAzureResources.bicep#L15) | 15 | `'${uniqueString(resourceGroup().id)}-cosu-asp'` | `'asp-aew-${uniqueString(resourceGroup().id)}'` | Low |
| [src/infra/DeployAzureResources.bicep](src/infra/DeployAzureResources.bicep#L16) | 16 | `'${uniqueString(resourceGroup().id)}-cosu-la'` | `'log-aew-${uniqueString(resourceGroup().id)}'` | Low |
| [src/infra/DeployAzureResources.bicep](src/infra/DeployAzureResources.bicep#L17) | 17 | `'${uniqueString(resourceGroup().id)}-cosu-ai'` | `'appi-aew-${uniqueString(resourceGroup().id)}'` | Low |
| [src/infra/DeployAzureResources.bicep](src/infra/DeployAzureResources.bicep#L19) | 19 | `'${uniqueString(resourceGroup().id)}cosureg'` | `'craew${uniqueString(resourceGroup().id)}'` | Low |
| [src/infra/DeployAzureResources.bicep](src/infra/DeployAzureResources.bicep#L23) | 23 | `Project: 'Tech Workshop L300 - AI Apps and Agents'` | `Project: 'Agentic Engineering Workbench'` | Low |
| [src/infra/DeployAzureResources.bicep](src/infra/DeployAzureResources.bicep#L202) | 202 | `techworkshopl300/zava` | `aew/workbench` | Medium |

### 2.2 Environment Configuration

| File | Line | Old String | New String | Risk |
|------|------|------------|------------|------|
| [src/env_sample.txt](src/env_sample.txt#L11) | 11 | `gpt_deployment="gpt-5-mini"` | `gpt_deployment="gpt-4o-mini"` | Low |
| [src/env_sample.txt](src/env_sample.txt#L28) | 28 | `storage_container_name="zava"` | `storage_container_name="workbench-data"` | Medium |
| [src/env_sample.txt](src/env_sample.txt#L32) | 32 | `DATABASE_NAME="zava"` | `DATABASE_NAME="workbench"` | Medium |
| [src/env_sample.txt](src/env_sample.txt#L45) | 45 | `cora="cora"` | `workbench_orchestrator="workbench-orchestrator"` | Medium |

### 2.3 Prompts (Still Referencing Old Names)

| File | Old String | New String | Risk |
|------|------------|------------|------|
| [src/prompts/HandoffAgentPrompt.txt](src/prompts/HandoffAgentPrompt.txt) | `Zava shopping assistant` | `Workbench routing service` | Low |
| [src/prompts/HandoffAgentPrompt.txt](src/prompts/HandoffAgentPrompt.txt) | `cora: General shopping` | `orchestrator: General tasks` | Low |
| [src/prompts/InteriorDesignAgentPrompt.txt](src/prompts/InteriorDesignAgentPrompt.txt) | `working for Zava` | `for the Workbench` | Low |
| [src/prompts/CartManagerPrompt.txt](src/prompts/CartManagerPrompt.txt) | `Cart Manager Assistant for Zava` | `Cart Manager for Workbench` | Low |

### 2.4 Agent Initializers

| File | Old String | New String | Risk |
|------|------------|------------|------|
| [src/app/agents/shopperAgent_initializer.py](src/app/agents/shopperAgent_initializer.py#L30) | `name="cora"` | `name="workbench-orchestrator"` | Medium |
| [src/app/agents/shopperAgent_initializer.py](src/app/agents/shopperAgent_initializer.py#L31) | `description="Cora - Zava Shopping Assistant"` | `description="Workbench Orchestrator"` | Medium |

### 2.5 Services

| File | Old String | New String | Risk |
|------|------------|------------|------|
| [src/services/fallback_service.py](src/services/fallback_service.py#L4) | `gpt_deployment = "gpt-5-mini"` | `gpt_deployment = "gpt-4o-mini"` | Low |
| [src/services/handoff_service.py](src/services/handoff_service.py#L45) | `"cora": {...}` | `"orchestrator": {...}` | Medium |
| [src/services/handoff_service.py](src/services/handoff_service.py#L46) | `"name": "Cora Shopping Assistant"` | `"name": "Workbench Orchestrator"` | Medium |

### 2.6 Jekyll / GitHub Pages

| File | Old String | New String | Risk |
|------|------------|------------|------|
| [_config.yml](config.yml#L8) | `"TechWorkshop L300: AI Apps and Agents"` | `"Agentic Engineering Workbench"` | Low |
| [_config.yml](_config.yml#L9) | `microsoft/TechWorkshop-L300-AI-Apps-and-agents` | (keep or update repo name) | Low |
| [index.md](index.md#L7) | `# TechWorkshop L300: AI Apps and Agents` | `# Agentic Engineering Workbench` | Low |

### 2.7 Documentation (Workshop Content)

| File | Old Reference | Notes |
|------|---------------|-------|
| [docs/02_implement_multimodal_ai_shopping_assistant/02_01.md](docs/02_implement_multimodal_ai_shopping_assistant/02_01.md) | Multiple `Zava` references | Workshop narrative |
| [docs/03_extend_shopping_assistant_with_a2a/03_01.md](docs/03_extend_shopping_assistant_with_a2a/03_01.md) | `Zava Product Helper` | Workshop narrative |
| [docs/04_observability_ai_foundry/04_01.md](docs/04_observability_ai_foundry/04_01.md) | `Zava`, `gpt-5-mini` | Workshop narrative |
| [docs/05_agentic_devops/05_02.md](docs/05_agentic_devops/05_02.md) | `TechWorkshopL300AzureAI` | Service principal name |
| [docs/06_red_teaming_troubleshooting/06_01.md](docs/06_red_teaming_troubleshooting/06_01.md) | `cora agent` | Workshop narrative |

---

## 3. Suspicious / Verify Manually ⚠️

These items require human judgment before changes:

| File | Concern | Action |
|------|---------|--------|
| `src/.env` (if exists) | May contain old resource endpoints (`fpc2vdcvekr2y`) | Verify endpoints match target resources |
| [src/data/product_catalog.json](src/data/product_catalog.json) | May contain "Zava" product branding | Review if this is intentional demo data |
| [scripts/migrate-azure-resources.ps1](scripts/migrate-azure-resources.ps1) | Contains OLD names for migration reference | Keep as-is (migration tooling) |
| [scripts/migrate-azure-resources.sh](scripts/migrate-azure-resources.sh) | Contains OLD names for migration reference | Keep as-is (migration tooling) |
| [scripts/discover-azure-resources.ps1](scripts/discover-azure-resources.ps1) | Search patterns include old names | Keep as-is (discovery tooling) |
| [scripts/discover-azure-resources.sh](scripts/discover-azure-resources.sh) | Search patterns include old names | Keep as-is (discovery tooling) |
| Azure Web App Settings | May have mixed OLD/NEW endpoints | See [MIGRATION-VERIFICATION-REPORT.md](MIGRATION-VERIFICATION-REPORT.md) |
| Foundry Agent Registry | Agent `cora` may exist in Foundry | Verify via Azure Portal/CLI |

---

## 4. High-Risk Areas — Do Not Auto-Change 🛑

These items must remain unchanged to preserve functionality:

### 4.1 DOM IDs (chat.js)

| File | ID/Selector | Purpose |
|------|-------------|---------|
| [src/a2a/static/js/chat.js](src/a2a/static/js/chat.js) | `#message-input` | Chat input field |
| [src/a2a/static/js/chat.js](src/a2a/static/js/chat.js) | `#send-button` | Send button |
| [src/a2a/static/js/chat.js](src/a2a/static/js/chat.js) | `#messages` | Message container |
| [src/a2a/static/js/chat.js](src/a2a/static/js/chat.js) | `#typing-indicator` | Typing indicator |
| [src/a2a/static/js/chat.js](src/a2a/static/js/chat.js) | `#welcome-message` | Welcome message |
| [src/a2a/static/js/chat.js](src/a2a/static/js/chat.js) | `#status-indicator` | Connection status |
| [src/a2a/static/js/chat.js](src/a2a/static/js/chat.js) | `#status-text` | Status text |
| [src/a2a/static/js/chat.js](src/a2a/static/js/chat.js) | `#char-count` | Character counter |
| [src/a2a/static/js/chat.js](src/a2a/static/js/chat.js) | `#new-conversation-btn` | New conversation button |

### 4.2 API Response Shape

| File | Endpoint | Schema |
|------|----------|--------|
| [src/a2a/api/chat.py](src/a2a/api/chat.py) | `POST /api/chat/message` | `{response, session_id, is_complete, requires_input}` |
| [src/a2a/api/chat.py](src/a2a/api/chat.py) | `POST /api/chat/stream` | SSE format with `{content, session_id, is_complete, requires_input}` |
| [src/a2a/main.py](src/a2a/main.py) | `GET /health` | `{status, service}` |
| [src/a2a/main.py](src/a2a/main.py) | `GET /agent-card` | A2A AgentCard schema |

### 4.3 A2A Protocol Structure

| Component | File | Do Not Change |
|-----------|------|---------------|
| AgentCard schema | [src/a2a/agent/a2a_server.py](src/a2a/agent/a2a_server.py) | A2A protocol fields |
| TaskStatus enum | [src/a2a/agent/agent_executor.py](src/a2a/agent/agent_executor.py) | `TaskState.working`, `.completed`, `.input_required` |
| Event types | [src/a2a/agent/agent_executor.py](src/a2a/agent/agent_executor.py) | `TaskStatusUpdateEvent`, `TaskArtifactUpdateEvent` |

### 4.4 Backend Routing & Session Logic

| File | Route | Notes |
|------|-------|-------|
| [src/a2a/main.py](src/a2a/main.py) | `/` | Root HTML endpoint |
| [src/a2a/main.py](src/a2a/main.py) | `/a2a/*` | A2A protocol mount |
| [src/a2a/main.py](src/a2a/main.py) | `/api/*` | Chat API prefix |
| [src/chat_app.py](src/chat_app.py) | `/ws` | WebSocket endpoint |
| [src/chat_app.py](src/chat_app.py) | `/mcp-inventory/` | MCP server mount |

---

## 5. Summary of Strings

### 5.1 Strings That Should Be Renamed

| Old Value | New Value | Affected Files Count |
|-----------|-----------|---------------------|
| `zava` | `workbench` | 15+ |
| `Zava` | `Workbench` | 20+ |
| `cora` | `workbench-orchestrator` | 10+ |
| `Cora` | `Workbench Orchestrator` | 5+ |
| `gpt-5-mini` | `gpt-4o-mini` | 8+ |
| `cosu` | `aew` | 6 |
| `techworkshopl300` | `aew` | 3 |
| `Tech Workshop L300` | `Agentic Engineering Workbench` | 5+ |
| `TechWorkshop L300` | `Agentic Engineering Workbench` | 5+ |

### 5.2 Strings That MUST Remain Unchanged

| String | Files | Reason |
|--------|-------|--------|
| `message-input` | chat.js, index.html | DOM ID contract |
| `send-button` | chat.js, index.html | DOM ID contract |
| `messages` | chat.js, index.html | DOM ID contract |
| `typing-indicator` | chat.js, index.html | DOM ID contract |
| `welcome-message` | chat.js, index.html | DOM ID contract |
| `WorkbenchChat` | chat.js | Already correct |
| `WorkbenchAgent` | product_management_agent.py | Already correct |
| `WorkbenchExecutor` | agent_executor.py | Already correct |
| `/api/chat/message` | chat.py, chat.js | API route |
| `/api/chat/stream` | chat.py, chat.js | API route |
| `/health` | main.py | Health check route |
| `/agent-card` | main.py, a2a_server.py | A2A protocol |
| `sendMessage` | chat.js, chat.html | Function name |
| `session_id` | API responses | API contract |
| `is_complete` | API responses | API contract |
| `requires_input` | API responses | API contract |

---

## 6. Safe Next Actions

### 6.1 Immediate (No Risk)

1. **Update Bicep tags** in [src/infra/DeployAzureResources.bicep](src/infra/DeployAzureResources.bicep):
   - Change `Project: 'Tech Workshop L300 - AI Apps and Agents'` → `Project: 'Agentic Engineering Workbench'`

2. **Update env_sample.txt**:
   - Change `gpt_deployment="gpt-5-mini"` → `gpt_deployment="gpt-4o-mini"`

3. **Update prompts with old branding**:
   - [src/prompts/HandoffAgentPrompt.txt](src/prompts/HandoffAgentPrompt.txt)
   - [src/prompts/InteriorDesignAgentPrompt.txt](src/prompts/InteriorDesignAgentPrompt.txt)
   - [src/prompts/CartManagerPrompt.txt](src/prompts/CartManagerPrompt.txt)

### 6.2 Requires Care (Test After)

1. **Update shopperAgent_initializer.py**:
   - Change agent name from `cora` to `workbench-orchestrator`
   - Verify Foundry agent registration still works

2. **Update handoff_service.py**:
   - Change domain key from `cora` to `orchestrator`
   - Test intent routing

3. **Update Bicep database name**:
   - Change `cosmosDbDatabaseName = 'zava'` → `'workbench'`
   - ⚠️ Requires Cosmos DB migration or fresh deployment

### 6.3 Defer (Coordinate with Azure)

1. **Cosmos DB database rename** (`zava` → `workbench`):
   - Requires data migration
   - Use [AZURE-MIGRATION-PLAN.md](AZURE-MIGRATION-PLAN.md) Phase 4

2. **Storage container rename** (`zava` → `workbench-data`):
   - Requires blob migration
   - Use [AZURE-MIGRATION-PLAN.md](AZURE-MIGRATION-PLAN.md) Phase 4

3. **Docker image path**:
   - Change `techworkshopl300/zava` → `aew/workbench`
   - Requires registry update

### 6.4 Documentation Updates

1. **Workshop docs** (docs/02_*, 03_*, 04_*, 05_*, 06_*):
   - These contain intentional workshop narrative with "Zava" branding
   - **Decision required**: Keep as workshop fiction OR rebrand entirely
   - If rebranding: comprehensive search-replace in all `.md` files

2. **Jekyll/GitHub Pages** (_config.yml, index.md):
   - Update when repository rename is planned

---

## 7. Validation Checklist

After making changes, verify:

- [ ] `python src/a2a/main.py` starts without errors
- [ ] `http://localhost:8001/health` returns `{"status": "healthy"}`
- [ ] `http://localhost:8001/agent-card` returns valid AgentCard
- [ ] Chat UI loads at `http://localhost:8001/`
- [ ] Sending a message returns a response
- [ ] New conversation button works
- [ ] Theme switcher functions
- [ ] No JavaScript console errors

---

*Report generated by repository health-check analysis.*
