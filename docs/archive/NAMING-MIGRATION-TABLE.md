# Naming Migration Table

**Platform:** Agentic Engineering Workbench  
**Generated:** March 6, 2026

This table provides the complete mapping from current names to the new standardized naming system.

---

## Legend

| Symbol | Meaning |
|--------|---------|
| ✅ | Already using correct name |
| 🔄 | Requires Azure synchronization |
| ⚡ | Safe to rename immediately |
| ⏸️ | Postpone (contract dependency) |

---

## 1. Repository & Platform Identity

| Component Type | Current Name | New Standardized Name | Example Usage | Azure Sync |
|----------------|--------------|----------------------|---------------|------------|
| Repository Name | `TechWorkshop-L300-AI-Apps-and-agents` | `agentic-engineering-workbench` | `git clone .../agentic-engineering-workbench.git` | No ⚡ |
| Platform Title | `Agentic Engineering Workbench` ✅ | `Agentic Engineering Workbench` | UI header, docs | No ⚡ |
| Short Name | (none) | `Workbench` | Code comments | No ⚡ |
| Abbreviation | (none) | `AEW` | Resource prefixes | No ⚡ |
| Package Name | `a2a` | `workbench` | `from workbench import ...` | No ⚡ |

---

## 2. Agent Roles

| Component Type | Current Name | New Standardized Name | Example Usage | Azure Sync |
|----------------|--------------|----------------------|---------------|------------|
| Orchestrator Class | `WorkbenchAgent` ✅ | `WorkbenchOrchestrator` | `orchestrator = WorkbenchOrchestrator()` | No ⚡ |
| Orchestrator ID | `cora` | `workbench-orchestrator` | `AEW_AGENT_ORCHESTRATOR=workbench-orchestrator` | Yes 🔄 |
| Architect Class | (new) | `ArchitectAgent` | `architect = ArchitectAgent()` | No ⚡ |
| Architect ID | (new) | `architect-agent` | `AEW_AGENT_ARCHITECT=architect-agent` | Yes 🔄 |
| Planner Class | `RankerAgent` | `PlannerAgent` | `planner = PlannerAgent()` | No ⚡ |
| Planner ID | (new) | `planner-agent` | `AEW_AGENT_PLANNER=planner-agent` | Yes 🔄 |
| Builder Class | `ProductAgent` | `BuilderAgent` | `builder = BuilderAgent()` | No ⚡ |
| Builder ID | (new) | `builder-agent` | `AEW_AGENT_BUILDER=builder-agent` | Yes 🔄 |
| Reviewer Class | `MarketingAgent` | `ReviewerAgent` | `reviewer = ReviewerAgent()` | No ⚡ |
| Reviewer ID | (new) | `reviewer-agent` | `AEW_AGENT_REVIEWER=reviewer-agent` | Yes 🔄 |
| Debugger Class | (new) | `DebuggerAgent` | `debugger = DebuggerAgent()` | No ⚡ |
| Debugger ID | (new) | `debugger-agent` | `AEW_AGENT_DEBUGGER=debugger-agent` | Yes 🔄 |
| Documentation Class | (new) | `DocumentationAgent` | `docs = DocumentationAgent()` | No ⚡ |
| Documentation ID | (new) | `documentation-agent` | `AEW_AGENT_DOCUMENTATION=documentation-agent` | Yes 🔄 |

---

## 3. Azure Resources

| Component Type | Current Name | New Standardized Name | Example Usage | Azure Sync |
|----------------|--------------|----------------------|---------------|------------|
| Resource Group | (varies) | `rg-aew-{env}-{region}` | `rg-aew-dev-eastus` | Yes 🔄 |
| AI Foundry | `aif-{uniqueString}` | `aif-aew-{env}-{suffix}` | `aif-aew-dev-abc123` | Yes 🔄 |
| AI Project | `proj-{uniqueString}` | `proj-aew-{env}-{suffix}` | `proj-aew-dev-abc123` | Yes 🔄 |
| Cosmos DB Account | `{uniqueString}-cosmosdb` | `cosmos-aew-{env}-{suffix}` | `cosmos-aew-dev-abc123` | Yes 🔄 |
| Cosmos DB Database | `zava` | `workbench` | `DATABASE_NAME=workbench` | Yes 🔄 |
| Cosmos DB Container | `product_catalog` | `catalog` | `CONTAINER_NAME=catalog` | Yes 🔄 |
| Storage Account | `{uniqueString}sa` | `staew{env}{suffix}` | `staewdevabc123` | Yes 🔄 |
| Storage Container | `zava` | `workbench-data` | `AEW_STORAGE_CONTAINER=workbench-data` | Yes 🔄 |
| App Service | `{uniqueString}-app` | `app-aew-{env}-{suffix}` | `app-aew-dev-abc123` | Yes 🔄 |
| App Service Plan | `{uniqueString}-cosu-asp` | `asp-aew-{env}-{suffix}` | `asp-aew-dev-abc123` | Yes 🔄 |
| Container Registry | `{uniqueString}cosureg` | `craew{env}{suffix}` | `craewdevabc123` | Yes 🔄 |
| Log Analytics | `{uniqueString}-cosu-la` | `log-aew-{env}-{suffix}` | `log-aew-dev-abc123` | Yes 🔄 |
| Application Insights | `{uniqueString}-cosu-ai` | `appi-aew-{env}-{suffix}` | `appi-aew-dev-abc123` | Yes 🔄 |
| Container Image | `techworkshopl300/zava` | `aew/workbench` | `craew.azurecr.io/aew/workbench:latest` | Yes 🔄 |

---

## 4. Azure Resource Groups

| Component Type | Current Name | New Standardized Name | Example Usage | Azure Sync |
|----------------|--------------|----------------------|---------------|------------|
| Dev Resource Group | (varies) | `rg-aew-dev-eastus` | Azure Portal, Bicep | Yes 🔄 |
| Staging Resource Group | (varies) | `rg-aew-stg-eastus` | Azure Portal, Bicep | Yes 🔄 |
| Production Resource Group | (varies) | `rg-aew-prod-eastus` | Azure Portal, Bicep | Yes 🔄 |
| Resource Tag: Project | `Tech Workshop L300` | `Agentic Engineering Workbench` | Bicep tags | Yes 🔄 |
| Resource Tag: Platform | (none) | `AEW` | Cost tracking | Yes 🔄 |

---

## 5. OpenAI Deployments

| Component Type | Current Name | New Standardized Name | Example Usage | Azure Sync |
|----------------|--------------|----------------------|---------------|------------|
| GPT Model | `gpt-5-mini` | `gpt-4o-mini` | `AEW_AOAI_DEPLOYMENT_GPT=gpt-4o-mini` | Yes 🔄 |
| Embedding Model | `text-embedding-3-large` ✅ | `text-embedding-3-large` | `AEW_AOAI_DEPLOYMENT_EMBEDDING=text-embedding-3-large` | No |
| Phi-4 Model | `Phi-4` ✅ | `phi-4` | Lowercase for consistency | Yes 🔄 |

---

## 6. Environment Variables

| Component Type | Current Name | New Standardized Name | Example Usage | Azure Sync |
|----------------|--------------|----------------------|---------------|------------|
| GPT Endpoint | `gpt_endpoint` | `AEW_AOAI_ENDPOINT` | `.env`, App Service config | Yes 🔄 |
| GPT Deployment | `gpt_deployment` | `AEW_AOAI_DEPLOYMENT_GPT` | `.env` | Yes 🔄 |
| GPT API Key | `gpt_api_key` | `AEW_AOAI_API_KEY` | `.env`, Key Vault | Yes 🔄 |
| GPT API Version | `gpt_api_version` | `AEW_AOAI_API_VERSION` | `.env` | No ⚡ |
| Foundry Endpoint | `FOUNDRY_ENDPOINT` | `AEW_FOUNDRY_ENDPOINT` | `.env` | Yes 🔄 |
| Foundry Key | `FOUNDRY_KEY` | `AEW_FOUNDRY_KEY` | `.env`, Key Vault | Yes 🔄 |
| Foundry API Version | `FOUNDRY_API_VERSION` | `AEW_FOUNDRY_API_VERSION` | `.env` | No ⚡ |
| Cosmos Endpoint | `COSMOS_ENDPOINT` | `AEW_COSMOS_ENDPOINT` | `.env` | Yes 🔄 |
| Cosmos Key | `COSMOS_KEY` | `AEW_COSMOS_KEY` | `.env`, Key Vault | Yes 🔄 |
| Database Name | `DATABASE_NAME` | `AEW_COSMOS_DATABASE` | `.env` | Yes 🔄 |
| Container Name | `CONTAINER_NAME` | `AEW_COSMOS_CONTAINER` | `.env` | Yes 🔄 |
| Storage Connection | `blob_connection_string` | `AEW_STORAGE_CONNECTION_STRING` | `.env` | Yes 🔄 |
| Storage Account | `storage_account_name` | `AEW_STORAGE_ACCOUNT` | `.env` | Yes 🔄 |
| Storage Container | `storage_container_name` | `AEW_STORAGE_CONTAINER` | `.env` | Yes 🔄 |
| App Insights | `APPLICATIONINSIGHTS_CONNECTION_STRING` | `AEW_APPINSIGHTS_CONNECTION_STRING` | `.env` | Yes 🔄 |
| MCP Server URL | `MCP_SERVER_URL` | `AEW_MCP_SERVER_URL` | `.env` | No ⚡ |
| Phi-4 Endpoint | `phi_4_endpoint` | `AEW_PHI4_ENDPOINT` | `.env` | Yes 🔄 |
| Phi-4 Deployment | `phi_4_deployment` | `AEW_PHI4_DEPLOYMENT` | `.env` | Yes 🔄 |
| Embedding Endpoint | `embedding_endpoint` | `AEW_EMBEDDING_ENDPOINT` | `.env` | Yes 🔄 |
| Embedding Deployment | `embedding_deployment` | `AEW_EMBEDDING_DEPLOYMENT` | `.env` | Yes 🔄 |
| Agent: Cora | `cora` | `AEW_AGENT_ORCHESTRATOR` | `.env` | Yes 🔄 |
| Agent: Inventory | `inventory_agent` | `AEW_AGENT_INVENTORY` | `.env` | Yes 🔄 |
| Agent: Interior | `interior_designer` | `AEW_AGENT_INTERIOR` | `.env` | Yes 🔄 |
| Agent: Loyalty | `customer_loyalty` | `AEW_AGENT_LOYALTY` | `.env` | Yes 🔄 |
| Agent: Cart | `cart_manager` | `AEW_AGENT_CART` | `.env` | Yes 🔄 |
| Agent: Handoff | `handoff_service` | `AEW_AGENT_HANDOFF` | `.env` | Yes 🔄 |
| OTEL Content | `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT` ✅ | (keep) | OpenTelemetry standard | No |
| Azure Tracing | `AZURE_TRACING_GEN_AI_CONTENT_RECORDING_ENABLED` ✅ | (keep) | Azure standard | No |

---

## 7. Agent IDs (Foundry Registration)

| Component Type | Current Name | New Standardized Name | Example Usage | Azure Sync |
|----------------|--------------|----------------------|---------------|------------|
| Orchestrator | `cora` | `workbench-orchestrator` | Foundry agent registry | Yes 🔄 |
| Inventory Agent | `inventory-agent` ✅ | `inventory-agent` | Keep functional name | No |
| Interior Agent | `interior-designer` ✅ | `interior-agent` | Shorten for consistency | Yes 🔄 |
| Loyalty Agent | `customer-loyalty` | `loyalty-agent` | Shorten for consistency | Yes 🔄 |
| Cart Agent | `cart-manager` ✅ | `cart-agent` | Shorten for consistency | Yes 🔄 |
| Handoff Service | `handoff-service` ✅ | `handoff-agent` | Consistent `-agent` suffix | Yes 🔄 |

---

## 8. Service Names

| Component Type | Current Name | New Standardized Name | Example Usage | Azure Sync |
|----------------|--------------|----------------------|---------------|------------|
| Main API Service | `agentic-engineering-workbench` ✅ | `workbench-api` | Health check response | No ⚡ |
| A2A Service | (embedded) | `workbench-a2a` | Service identifier | No ⚡ |
| MCP Server | `mcp-inventory` | `workbench-mcp` | MCP service name | No ⚡ |
| FastAPI Title | `Agentic Engineering Workbench` ✅ | `Agentic Engineering Workbench` | OpenAPI spec | No |

---

## 9. Logging Tags

| Component Type | Current Name | New Standardized Name | Example Usage | Azure Sync |
|----------------|--------------|----------------------|---------------|------------|
| Orchestration | `[ORCHESTRATION]` | `[ORCHESTRATOR]` | `logger.info("[ORCHESTRATOR] Routing...")` | No ⚡ |
| A2A Protocol | (none) | `[A2A]` | `logger.info("[A2A] Task received")` | No ⚡ |
| API Layer | (none) | `[API]` | `logger.info("[API] Request received")` | No ⚡ |
| System Events | (none) | `[SYSTEM]` | `logger.info("[SYSTEM] Starting...")` | No ⚡ |
| Architect Agent | (none) | `[ARCHITECT]` | `logger.info("[ARCHITECT] Designing...")` | No ⚡ |
| Planner Agent | (none) | `[PLANNER]` | `logger.info("[PLANNER] Planning...")` | No ⚡ |
| Builder Agent | (none) | `[BUILDER]` | `logger.info("[BUILDER] Building...")` | No ⚡ |
| Reviewer Agent | (none) | `[REVIEWER]` | `logger.info("[REVIEWER] Reviewing...")` | No ⚡ |
| Debugger Agent | (none) | `[DEBUGGER]` | `logger.info("[DEBUGGER] Debugging...")` | No ⚡ |
| Documentation | (none) | `[DOCS]` | `logger.info("[DOCS] Documenting...")` | No ⚡ |

---

## 10. Telemetry Tags

| Component Type | Current Name | New Standardized Name | Example Usage | Azure Sync |
|----------------|--------------|----------------------|---------------|------------|
| Platform Dimension | (none) | `platform=aew` | App Insights custom dimension | No ⚡ |
| Environment Dimension | (none) | `environment=dev` | App Insights custom dimension | No ⚡ |
| Agent Role Dimension | (none) | `agent_role=architect` | App Insights custom dimension | No ⚡ |
| Operation Dimension | (none) | `operation=invoke` | App Insights custom dimension | No ⚡ |
| Session Dimension | (none) | `session_id={uuid}` | App Insights custom dimension | No ⚡ |
| Task Dimension | (none) | `task_id={uuid}` | A2A task tracking | No ⚡ |

---

## 11. Documentation Titles

| Component Type | Current Name | New Standardized Name | Example Usage | Azure Sync |
|----------------|--------------|----------------------|---------------|------------|
| Main README | `TechWorkshop-L300...` | `Agentic Engineering Workbench` | README.md title | No ⚡ |
| Architecture Doc | `agent-architecture.md` ✅ | `agent-architecture.md` | Keep | No |
| API Doc | `backend-architecture.md` | `api-architecture.md` | Rename file | No ⚡ |
| Naming Standard | (new) | `PLATFORM-NAMING-STANDARD.md` | This document | No ⚡ |
| Migration Table | (new) | `NAMING-MIGRATION-TABLE.md` | This file | No ⚡ |
| Workshop Guide | `index.md` ✅ | `index.md` | Keep | No |

---

## 12. UI Labels

| Component Type | Current Name | New Standardized Name | Example Usage | Azure Sync |
|----------------|--------------|----------------------|---------------|------------|
| Page Title | `Agentic Engineering Workbench` ✅ | `Agentic Engineering Workbench` | `<title>` tag | No |
| Header Title | `Agentic Engineering Workbench` ✅ | `Agentic Engineering Workbench` | `.wb-title` | No |
| Status Text | `Agent Online` ✅ | `Workbench Online` | `.wb-status-text` | No ⚡ |
| Welcome Title | `Welcome to Your Agentic Engineering Workbench!` ✅ | (keep) | Welcome message | No |
| Agent: Handoff | `Handoff Agent` | `Orchestrator` | Active agents panel | No ⚡ |
| Agent: Shopper | `Shopper Agent` | `Builder Agent` | Active agents panel | No ⚡ |
| Agent: Inventory | `Inventory Agent` ✅ | `Inventory Agent` | Keep functional | No |
| Agent: Interior | `Interior Design` ✅ | `Interior Agent` | Active agents panel | No ⚡ |
| Feature 1 | `Architecture & Planning` ✅ | `Architecture & Planning` | Feature list | No |
| Feature 2 | `Code Review & Debugging` ✅ | `Code Review & Debugging` | Feature list | No |
| Feature 3 | `Documentation & Briefings` ✅ | `Documentation & Briefings` | Feature list | No |
| Powered By | `Microsoft Agent Framework & A2A Protocol` ✅ | (keep) | Footer | No |

---

## 13. Module & File Names

| Component Type | Current Name | New Standardized Name | Example Usage | Azure Sync |
|----------------|--------------|----------------------|---------------|------------|
| Main Agent Module | `product_management_agent.py` | `workbench_orchestrator.py` | `from agent.workbench_orchestrator import ...` | No ⚡ |
| Executor Module | `agent_executor.py` | `workbench_executor.py` | `from agent.workbench_executor import ...` | No ⚡ |
| A2A Server Module | `a2a_server.py` | `workbench_a2a.py` | `from agent.workbench_a2a import ...` | No ⚡ |
| Shopper Initializer | `shopperAgent_initializer.py` | `orchestrator_initializer.py` | Standalone script | No ⚡ |
| Shopper Prompt | `ShopperAgentPrompt.txt` | `OrchestratorPrompt.txt` | Prompt file | No ⚡ |

---

## 14. A2A Protocol Identifiers

| Component Type | Current Name | New Standardized Name | Example Usage | Azure Sync |
|----------------|--------------|----------------------|---------------|------------|
| Agent Name | `Agentic Engineering Workbench` ✅ | `Agentic Engineering Workbench` | Agent card | No |
| Skill ID | `engineering_workbench_sk` ✅ | `engineering_workbench_sk` | Agent card skill | No |
| Skill Name | `Engineering Workbench` ✅ | `Engineering Workbench` | Agent card skill | No |
| Agent URL | `http://{host}:{port}/` ✅ | (keep) | A2A discovery | No |
| Agent Version | `1.0.0` ✅ | `1.0.0` | Semantic versioning | No |

---

## 15. Prompt Content

| Component Type | Current Name | New Standardized Name | Example Usage | Azure Sync |
|----------------|--------------|----------------------|---------------|------------|
| Brand Reference | `Zava` | `Workbench` | All prompt files | No ⚡ |
| Assistant Identity | `Zava shopping assistant` | `Workbench routing service` | HandoffAgentPrompt.txt | No ⚡ |
| Interior Description | `working for Zava` | `for the Workbench` | InteriorDesignAgentPrompt.txt | No ⚡ |
| Cart Description | `Cart Manager for Zava` | `Cart Manager for Workbench` | CartManagerPrompt.txt | No ⚡ |
| Retail Outlet | `Zava retail outlet` | `Workbench fulfillment center` | CartManagerPrompt.txt | No ⚡ |
| Agent Description | `Cora - Zava Shopping Assistant` | `Workbench Orchestrator` | shopperAgent_initializer.py | Yes 🔄 |

---

## Summary Statistics

| Category | Total Items | Safe (⚡) | Azure Sync (🔄) | Already Correct (✅) |
|----------|-------------|----------|-----------------|---------------------|
| Repository Identity | 5 | 5 | 0 | 1 |
| Agent Roles | 16 | 8 | 8 | 1 |
| Azure Resources | 15 | 0 | 15 | 0 |
| Resource Groups | 5 | 0 | 5 | 0 |
| OpenAI Deployments | 3 | 0 | 2 | 1 |
| Environment Variables | 32 | 4 | 26 | 2 |
| Agent IDs | 6 | 0 | 5 | 1 |
| Service Names | 4 | 3 | 0 | 1 |
| Logging Tags | 10 | 10 | 0 | 0 |
| Telemetry Tags | 6 | 6 | 0 | 0 |
| Documentation Titles | 6 | 3 | 0 | 3 |
| UI Labels | 16 | 4 | 0 | 12 |
| Module Names | 5 | 5 | 0 | 0 |
| A2A Identifiers | 5 | 0 | 0 | 5 |
| Prompt Content | 6 | 5 | 1 | 0 |
| **TOTAL** | **140** | **53** | **62** | **27** |

---

## Migration Phases

### Phase 1: Safe Renames (53 items)
- Logging tags
- Telemetry dimensions
- Documentation titles
- Module file names (with aliases)
- Prompt content (brand references)

### Phase 2: Azure Synchronized (62 items)
- Environment variables
- Resource names
- Agent IDs in Foundry
- Database and container names

### Phase 3: Already Correct (27 items)
- No action needed
- Validate in testing

---

*Use this table as the authoritative reference during migration.*
