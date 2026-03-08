# Naming Inventory: Old vs New Conventions

**Generated:** Auto-scan of repository  
**Repository:** TechWorkshop-L300-AI-Apps-and-agents  
**Target Platform:** Agentic Engineering Workbench (AEW)

---

## Risk Classification

| Level | Description |
|-------|-------------|
| **safe** | Docs, comments, UI labels, non-functional strings — no runtime impact |
| **risky** | Infrastructure references, env vars, endpoints, hostnames — requires careful migration |
| **high-risk** | A2A protocol names, agent-card shape, API routes, session identifiers — breaking changes |

---

## 1. Azure Infrastructure (Bicep)

| Current Value | Proposed New Value | File Path | Risk Level | Notes |
|---------------|-------------------|-----------|------------|-------|
| `cosmosDbDatabaseName = 'zava'` | `cosmosDbDatabaseName = 'workbench'` | [src/infra/DeployAzureResources.bicep](src/infra/DeployAzureResources.bicep#L10) | risky | Database name change requires data migration |
| `appServicePlanName = '${uniqueString(resourceGroup().id)}-cosu-asp'` | `appServicePlanName = '${uniqueString(resourceGroup().id)}-aew-asp'` | [src/infra/DeployAzureResources.bicep](src/infra/DeployAzureResources.bicep#L15) | risky | Affects deployment scripts |
| `logAnalyticsName = '${uniqueString(resourceGroup().id)}-cosu-la'` | `logAnalyticsName = '${uniqueString(resourceGroup().id)}-aew-la'` | [src/infra/DeployAzureResources.bicep](src/infra/DeployAzureResources.bicep#L16) | risky | Monitoring references |
| `appInsightsName = '${uniqueString(resourceGroup().id)}-cosu-ai'` | `appInsightsName = '${uniqueString(resourceGroup().id)}-aew-ai'` | [src/infra/DeployAzureResources.bicep](src/infra/DeployAzureResources.bicep#L17) | risky | Telemetry configuration |
| `registryName = '${uniqueString(resourceGroup().id)}cosureg'` | `registryName = '${uniqueString(resourceGroup().id)}aewreg'` | [src/infra/DeployAzureResources.bicep](src/infra/DeployAzureResources.bicep#L19) | risky | Container registry reference |
| `Project: 'Tech Workshop L300 - AI Apps and Agents'` | `Project: 'Agentic Engineering Workbench'` | [src/infra/DeployAzureResources.bicep](src/infra/DeployAzureResources.bicep#L23) | safe | Resource tag only |
| `linuxFxVersion: 'DOCKER\|.../techworkshopl300/zava'` | `linuxFxVersion: 'DOCKER\|.../aew/workbench'` | [src/infra/DeployAzureResources.bicep](src/infra/DeployAzureResources.bicep#L202) | risky | Container image path |

---

## 2. Environment Variables (src/env_sample.txt)

### 2.1 Model Deployments

| Current Value | Proposed New Value | File Path | Risk Level | Notes |
|---------------|-------------------|-----------|------------|-------|
| `gpt_deployment="gpt-5-mini"` | `gpt_deployment="gpt-4o-mini"` | [src/env_sample.txt](src/env_sample.txt#L11) | risky | Model deployment name |
| `gpt_endpoint=""` | `AEW_AOAI_ENDPOINT=""` | [src/env_sample.txt](src/env_sample.txt#L10) | risky | Env var rename |
| `gpt_api_key=""` | `AEW_AOAI_API_KEY=""` | [src/env_sample.txt](src/env_sample.txt#L12) | risky | Env var rename |
| `gpt_api_version="2025-01-01-preview"` | (keep) | [src/env_sample.txt](src/env_sample.txt#L13) | safe | Value is standard |
| `phi_4_deployment="Phi-4"` | `phi_4_deployment="phi-4"` | [src/env_sample.txt](src/env_sample.txt#L23) | risky | Lowercase consistency |
| `embedding_endpoint=""` | `AEW_EMBEDDING_ENDPOINT=""` | [src/env_sample.txt](src/env_sample.txt#L16) | risky | Env var rename |
| `embedding_deployment="text-embedding-3-large"` | (keep) | [src/env_sample.txt](src/env_sample.txt#L17) | safe | Already correct |

### 2.2 Storage & Cosmos DB

| Current Value | Proposed New Value | File Path | Risk Level | Notes |
|---------------|-------------------|-----------|------------|-------|
| `storage_container_name="zava"` | `storage_container_name="workbench-data"` | [src/env_sample.txt](src/env_sample.txt#L30) | risky | Contains demo data |
| `DATABASE_NAME="zava"` | `DATABASE_NAME="workbench"` | [src/env_sample.txt](src/env_sample.txt#L35) | risky | Cosmos DB database |
| `CONTAINER_NAME="product_catalog"` | `CONTAINER_NAME="catalog"` | [src/env_sample.txt](src/env_sample.txt#L36) | risky | Cosmos DB container |

### 2.3 Agent IDs

| Current Value | Proposed New Value | File Path | Risk Level | Notes |
|---------------|-------------------|-----------|------------|-------|
| `cora="cora"` | Remove or rename | [src/env_sample.txt](src/env_sample.txt#L48) | high-risk | Agent identifier in A2A routing |
| `customer_loyalty="customer-loyalty"` | (keep) | [src/env_sample.txt](src/env_sample.txt#L45) | safe | Generic name OK |
| `inventory_agent="inventory-agent"` | (keep) | [src/env_sample.txt](src/env_sample.txt#L46) | safe | Generic name OK |
| `interior_designer="interior-designer"` | (keep) | [src/env_sample.txt](src/env_sample.txt#L47) | safe | Generic name OK |
| `cart_manager="cart-manager"` | (keep) | [src/env_sample.txt](src/env_sample.txt#L49) | safe | Generic name OK |
| `handoff_service="handoff-service"` | (keep) | [src/env_sample.txt](src/env_sample.txt#L50) | safe | Generic name OK |

---

## 3. Agent Initializers (src/app/agents/)

| Current Value | Proposed New Value | File Path | Risk Level | Notes |
|---------------|-------------------|-----------|------------|-------|
| `name="cora"` | `name="orchestrator"` or keep | [src/app/agents/shopperAgent_initializer.py](src/app/agents/shopperAgent_initializer.py#L27) | high-risk | Agent name in Foundry |
| `description="Cora - Zava Shopping Assistant"` | `description="AEW Shopping Orchestrator"` | [src/app/agents/shopperAgent_initializer.py](src/app/agents/shopperAgent_initializer.py#L28) | risky | Display description |
| `CORA_PROMPT_TARGET` | `SHOPPER_PROMPT_TARGET` | [src/app/agents/shopperAgent_initializer.py](src/app/agents/shopperAgent_initializer.py#L12) | safe | Local variable |
| `CORA_PROMPT` | `SHOPPER_PROMPT` | [src/app/agents/shopperAgent_initializer.py](src/app/agents/shopperAgent_initializer.py#L14) | safe | Local variable |

---

## 4. Handoff Service Domain Routing

| Current Value | Proposed New Value | File Path | Risk Level | Notes |
|---------------|-------------------|-----------|------------|-------|
| `"cora": { "name": "Cora Shopping Assistant" }` | `"orchestrator": {...}` or keep | [src/services/handoff_service.py](src/services/handoff_service.py#L45-L48) | high-risk | Domain routing key |
| `"description": "General shopping assistance"` | (keep) | [src/services/handoff_service.py](src/services/handoff_service.py#L47) | safe | Internal description |
| IntentClassification `domain: "cora"` | Must match AGENT_DOMAINS keys | [src/services/handoff_service.py](src/services/handoff_service.py#L27) | high-risk | Structured output schema |

---

## 5. Fallback Service

| Current Value | Proposed New Value | File Path | Risk Level | Notes |
|---------------|-------------------|-----------|------------|-------|
| `gpt_deployment = "gpt-5-mini"` | `gpt_deployment = "gpt-4o-mini"` | [src/services/fallback_service.py](src/services/fallback_service.py#L4) | risky | Default model name |
| `def cora_fallback(...)` | `def orchestrator_fallback(...)` | [src/services/fallback_service.py](src/services/fallback_service.py#L30) | risky | Function name |
| `gpt_deployment = "Phi-4"` | `gpt_deployment = "phi-4"` | [src/services/fallback_service.py](src/services/fallback_service.py#L30) | risky | Model name casing |

---

## 6. chat_app.py Routing Logic

| Current Value | Proposed New Value | File Path | Risk Level | Notes |
|---------------|-------------------|-----------|------------|-------|
| `agent_name in ["interior_designer", "interior_designer_create_image", "cora"]` | Replace `"cora"` | [src/chat_app.py](src/chat_app.py#L359) | high-risk | Routing logic |
| `agent_name == "cart_manager"` | (keep) | [src/chat_app.py](src/chat_app.py#L463) | safe | Generic name |
| `customer_loyalty_id = validated_env_vars.get('customer_loyalty')` | (keep) | [src/chat_app.py](src/chat_app.py#L187) | safe | Generic agent reference |
| `from services.handoff_service import HandoffService` | (keep) | [src/chat_app.py](src/chat_app.py#L49) | safe | Module import |

---

## 7. Prompts (src/prompts/)

| Current Value | Proposed New Value | File Path | Risk Level | Notes |
|---------------|-------------------|-----------|------------|-------|
| `"You are an intent classifier for Zava shopping assistant"` | Replace "Zava" with "Workbench" | [src/prompts/HandoffAgentPrompt.txt](src/prompts/HandoffAgentPrompt.txt#L1) | safe | Prompt text |
| `"Cart Manager Assistant for Zava"` | `"Cart Manager Assistant"` | [src/prompts/CartManagerPrompt.txt](src/prompts/CartManagerPrompt.txt) | safe | Prompt text |
| `"working for Zava"` | Remove or replace | [src/prompts/InteriorDesignAgentPrompt.txt](src/prompts/InteriorDesignAgentPrompt.txt) | safe | Prompt text |
| Agent domain list: `cora, interior_designer, inventory_agent...` | Update if `cora` renamed | [src/prompts/HandoffAgentPrompt.txt](src/prompts/HandoffAgentPrompt.txt#L3-L8) | risky | Must match routing |

---

## 8. Storage Utilities

| Current Value | Proposed New Value | File Path | Risk Level | Notes |
|---------------|-------------------|-----------|------------|-------|
| `os.getenv("storage_container_name", "zava")` | Default to `"workbench-data"` | [src/utils/storage_utils.py](src/utils/storage_utils.py#L33) | risky | Hardcoded fallback |

---

## 9. Data Migration Script

| Current Value | Proposed New Value | File Path | Risk Level | Notes |
|---------------|-------------------|-----------|------------|-------|
| `OLD_DATABASE = "zava"` | `OLD_DATABASE = "zava"` (keep for migration) | [src/migrate_cosmos.py](src/migrate_cosmos.py#L9) | safe | Migration script |
| `OLD_CONTAINER = "product_catalog"` | (keep) | [src/migrate_cosmos.py](src/migrate_cosmos.py#L10) | safe | Migration source |

---

## 10. Pipeline Configuration

| Current Value | Proposed New Value | File Path | Risk Level | Notes |
|---------------|-------------------|-----------|------------|-------|
| `JSON_FILE = "data/product_catalog.json"` | (keep) | [src/pipelines/ingest_to_cosmos.py](src/pipelines/ingest_to_cosmos.py#L19) | safe | Data file name |
| `EMBEDDING_ENDPOINT = os.environ.get("embedding_endpoint")` | Update env var name | [src/pipelines/ingest_to_cosmos.py](src/pipelines/ingest_to_cosmos.py#L20) | risky | Env var reference |

---

## 11. Migration & Discovery Scripts

| Current Value | Proposed New Value | File Path | Risk Level | Notes |
|---------------|-------------------|-----------|------------|-------|
| `GptDeployment = "gpt-5-mini"` | `GptDeployment = "gpt-4o-mini"` | [scripts/migrate-azure-resources.ps1](scripts/migrate-azure-resources.ps1#L94) | risky | Migration mapping |
| `CosmosDatabase = "zava"` | `CosmosDatabase = "workbench"` | [scripts/migrate-azure-resources.ps1](scripts/migrate-azure-resources.ps1#L96) | risky | Migration mapping |
| `CosmosContainer = "product_catalog"` | `CosmosContainer = "catalog"` | [scripts/migrate-azure-resources.ps1](scripts/migrate-azure-resources.ps1#L97) | risky | Migration mapping |
| Pattern: `*zava*`, `*cosu*`, `*techworkshop*` | Update discovery patterns | [scripts/discover-azure-resources.ps1](scripts/discover-azure-resources.ps1#L362) | safe | Search patterns |

---

## 12. Documentation (docs/)

### 12.1 Workshop Narrative

| Current Value | Proposed New Value | File Path | Risk Level | Notes |
|---------------|-------------------|-----------|------------|-------|
| "Zava" company references | "Workbench" or fictional name | All docs in `docs/` | safe | Workshop narrative |
| `gpt-5-mini` model references | `gpt-4o-mini` | [docs/01_deploy_configure_resources/01_02.md](docs/01_deploy_configure_resources/01_02.md#L54) | safe | Documentation |
| `techworkshop-l300-ai-agents` resource group | Update example | [docs/01_deploy_configure_resources/01_01.md](docs/01_deploy_configure_resources/01_01.md#L90) | safe | Example command |
| `TechWorkshopL300AzureAI` service principal | Rename example | [docs/05_agentic_devops/05_02.md](docs/05_agentic_devops/05_02.md#L60) | safe | Example SP name |
| `database ID is 'zava'` | `database ID is 'workbench'` | [docs/01_deploy_configure_resources/01_03.md](docs/01_deploy_configure_resources/01_03.md#L40) | safe | Instructions |

### 12.2 GitHub Pages Config

| Current Value | Proposed New Value | File Path | Risk Level | Notes |
|---------------|-------------------|-----------|------------|-------|
| `"TechWorkshop L300: AI Apps and Agents"` | `"Agentic Engineering Workbench"` | [_config.yml](_config.yml#L8) | safe | Site title |
| `microsoft/TechWorkshop-L300-AI-Apps-and-agents` | (keep until repo renamed) | [_config.yml](_config.yml#L9) | safe | Repo URL |
| `# TechWorkshop L300: AI Apps and Agents` | `# Agentic Engineering Workbench` | [index.md](index.md#L7) | safe | Page heading |

---

## 13. A2A Protocol (DO NOT CHANGE)

These items are already using the new naming and should **not** be modified:

| Current Value (Correct) | File Path | Risk Level | Notes |
|-------------------------|-----------|------------|-------|
| `"Agentic Engineering Workbench"` agent name | [src/a2a/agent/a2a_server.py](src/a2a/agent/a2a_server.py) | high-risk | ✅ Already migrated |
| `"engineering_workbench_sk"` skill ID | [src/a2a/agent/a2a_server.py](src/a2a/agent/a2a_server.py) | high-risk | ✅ Already migrated |
| `GET /agent-card` route | [src/a2a/main.py](src/a2a/main.py#L92) | high-risk | ✅ Do not change |
| `/api/chat/message` route | [src/a2a/main.py](src/a2a/main.py) | high-risk | ✅ API contract |
| `/api/chat/stream` route | [src/a2a/main.py](src/a2a/main.py) | high-risk | ✅ API contract |
| `/a2a/*` routes | [src/a2a/main.py](src/a2a/main.py) | high-risk | ✅ A2A protocol |

---

## 14. UI Labels (src/chat.html)

| Current Value | Proposed New Value | File Path | Risk Level | Notes |
|---------------|-------------------|-----------|------------|-------|
| `<title>Chatbot</title>` | `<title>AEW Assistant</title>` or keep | [src/chat.html](src/chat.html#L4) | safe | Browser tab title |

---

## 15. Test Configuration

| Current Value | Proposed New Value | File Path | Risk Level | Notes |
|---------------|-------------------|-----------|------------|-------|
| `gpt_endpoint = os.getenv("gpt_endpoint")` | Update if env var renamed | [src/test_config.py](src/test_config.py#L11) | risky | Test file |
| `cosmos_endpoint = os.getenv("COSMOS_ENDPOINT")` | Update if env var renamed | [src/test_config.py](src/test_config.py#L44) | risky | Test file |

---

## 16. Image Creation Tool

| Current Value | Proposed New Value | File Path | Risk Level | Notes |
|---------------|-------------------|-----------|------------|-------|
| `os.getenv("gpt-image-1-endpoint")` | (keep) | [src/app/tools/imageCreationTool.py](src/app/tools/imageCreationTool.py#L19) | safe | Model-specific |
| `os.getenv("gpt-image-1-deployment")` | (keep) | [src/app/tools/imageCreationTool.py](src/app/tools/imageCreationTool.py#L20) | safe | Model-specific |

---

## Summary Statistics

| Category | Total Items | Safe | Risky | High-Risk |
|----------|-------------|------|-------|-----------|
| Azure Infrastructure | 7 | 1 | 6 | 0 |
| Environment Variables | 15 | 6 | 8 | 1 |
| Agent Initializers | 4 | 2 | 1 | 1 |
| Handoff Service | 3 | 1 | 0 | 2 |
| Fallback Service | 3 | 0 | 3 | 0 |
| chat_app.py | 4 | 3 | 0 | 1 |
| Prompts | 4 | 3 | 1 | 0 |
| Storage Utils | 1 | 0 | 1 | 0 |
| Migration Scripts | 5 | 1 | 4 | 0 |
| Documentation | 8 | 8 | 0 | 0 |
| A2A Protocol | 6 | 0 | 0 | 6 (keep) |
| UI Labels | 1 | 1 | 0 | 0 |
| Test Files | 2 | 0 | 2 | 0 |
| **TOTAL** | **63** | **26** | **26** | **11** |

---

## Migration Priority

### Phase 1: Safe Changes (No Downtime)
- [ ] Update all prompts (remove "Zava" branding)
- [ ] Update documentation
- [ ] Update UI labels
- [ ] Update local variable names (CORA_PROMPT → SHOPPER_PROMPT)

### Phase 2: Risky Changes (Coordinated Deployment)
- [ ] Update env_sample.txt with new defaults
- [ ] Update Bicep infrastructure names
- [ ] Update storage defaults in code
- [ ] Deploy new infrastructure with new names
- [ ] Migrate data to new containers

### Phase 3: High-Risk Changes (Breaking Changes)
- [ ] Evaluate if `cora` domain key should be renamed
- [ ] If renaming: update HandoffService AGENT_DOMAINS
- [ ] If renaming: update IntentClassification schema
- [ ] If renaming: update all routing logic in chat_app.py
- [ ] Update agent registration in Microsoft Foundry

### Do Not Change
- A2A protocol routes (`/agent-card`, `/a2a/*`, `/api/chat/*`)
- AgentCard schema structure
- Session identifier format
- API response contracts

---

## Files Most Affected

| File | Changes Needed | Priority |
|------|----------------|----------|
| `src/env_sample.txt` | 8+ items | High |
| `src/infra/DeployAzureResources.bicep` | 7 items | High |
| `src/services/handoff_service.py` | 3 items (2 high-risk) | Critical |
| `src/app/agents/shopperAgent_initializer.py` | 4 items | High |
| `src/chat_app.py` | 4 items (1 high-risk) | Critical |
| `scripts/migrate-azure-resources.ps1` | 5 items | Medium |
| `docs/01_deploy_configure_resources/*` | Multiple safe changes | Low |
