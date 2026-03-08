# Changelog

All notable changes to the Agentic Engineering Workbench (AEW) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.2.0] - 2026-03-07

### Changed

#### Documentation Consolidation
- Archived 17 transitional/migration planning documents to `docs/archive/`
- Updated `DOCS-SOURCE-OF-TRUTH.md` to reflect archived documents
- Reduced root-folder markdown clutter from 26 files to 10 essential documents

#### Prompt File Naming Standardization
- Renamed all prompt files from PascalCase to snake_case per PLATFORM-NAMING-STANDARD.md:
  - `OrchestratorPrompt.txt` → `orchestrator_prompt.txt`
  - `CartAgentPrompt.txt` → `cart_agent_prompt.txt`
  - `LoyaltyAgentPrompt.txt` → `loyalty_agent_prompt.txt`
  - `InteriorAgentPrompt.txt` → `interior_agent_prompt.txt`
  - `InventoryAgentPrompt.txt` → `inventory_agent_prompt.txt`
  - `HandoffAgentPrompt.txt` → `handoff_agent_prompt.txt`
  - `aiSearchToolPrompt.txt` → `ai_search_tool_prompt.txt`
  - `DiscountLogicPrompt.txt` → `discount_logic_prompt.txt`
- Updated all Python code references to use new prompt file names
- Updated `src/docs/repo-map.md` with new prompt file structure

### Archived
Moved to `docs/archive/`:
- `AGENT-NAMING-COMPATIBILITY-EXCEPTIONS.md`
- `AGENT-NAMING-EXECUTION-RESULTS.md`
- `AGENT-NAMING-IMPACT-ANALYSIS.md`
- `AGENT-NAMING-SOURCE-OF-TRUTH.md`
- `AGENT-NAMING-VALIDATION.md`
- `AZURE-MIGRATION-PLAN.md`
- `BASELINE-RELEASE-CHECKPOINT.md`
- `BASELINE-VALIDATION.md`
- `DOCUMENTATION-INVENTORY.md`
- `MIGRATION-VERIFICATION-REPORT.md`
- `NAMING-INVENTORY.md`
- `NAMING-MIGRATION-TABLE.md`
- `POST-RENAME-VALIDATION.md`
- `RENAME-PLAN.md`
- `REPO-HEALTH-CHECK.md`
- `REPO-NAMING-CONVERGENCE.md`
- `workbench-shell-implementation.md`

---

## [1.1.0] - 2026-03-07

### Changed

#### Naming Standardization
- Renamed `ProductManagementAgent` class to `WorkbenchOrchestrator`
- Renamed `product_management_agent.py` to `orchestrator.py`
- Renamed `shopperAgent_initializer.py` to `orchestrator_initializer.py`
- Renamed `ShopperAgentPrompt.txt` to `OrchestratorPrompt.txt`
- Renamed `CartManagerPrompt.txt` to `CartAgentPrompt.txt`
- Renamed `ProductManagementAgentChat` JS class to `WorkbenchChat`
- Standardized all agent initializers to `snake_case` naming

#### Documentation
- Created `DOCS-SOURCE-OF-TRUTH.md` as canonical documentation index
- Created `docs/DECISIONS/0001-architecture-baseline.md` architecture decision record
- Updated all `src/docs/*.md` files with standard headers and corrected naming
- Marked migration artifacts as Deprecated

### Added
- Document header standard with Version, Status, Owner, Last Updated fields
- `CHANGELOG.md` (this file)
- `QA-REPORT.md` documenting audit findings

### Deprecated
- `AGENT-NAMING-*.md` migration planning documents (superseded by CHANGELOG)
- `BASELINE-VALIDATION.md` (superseded by CHANGELOG)
- `MIGRATION-VERIFICATION-REPORT.md` (superseded by CHANGELOG)
- `NAMING-INVENTORY.md` (superseded by repo-map.md)
- `NAMING-MIGRATION-TABLE.md` (superseded by CHANGELOG)
- `POST-RENAME-VALIDATION.md` (superseded by CHANGELOG)
- `RENAME-PLAN.md` (superseded by CHANGELOG)
- `REPO-HEALTH-CHECK.md` (superseded by QA-REPORT.md)
- `REPO-NAMING-CONVERGENCE.md` (superseded by CHANGELOG)
- `DOCUMENTATION-INVENTORY.md` (superseded by DOCS-SOURCE-OF-TRUTH.md)

---

## [1.0.0] - 2026-03-01

### Added

#### Core Platform
- Multi-agent architecture using Microsoft Agent Framework
- A2A (Agent-to-Agent) protocol implementation
- FastAPI backend on port 8001
- Jinja2 HTML templating
- Vanilla JavaScript frontend

#### Agents
- `workbench-orchestrator` — Main conversational orchestrator
- `cart-agent` — Cart operations
- `loyalty-agent` — Customer loyalty program
- `interior-agent` — Interior design recommendations
- `inventory-agent` — Inventory queries
- `handoff-agent` — Agent handoff orchestration

#### Frontend
- Chat interface with `WorkbenchChat` class
- Theme system (workbench, blueprint, neon)
- Session management
- Typing indicators

#### API Endpoints
- `GET /` — Main HTML page
- `GET /health` — Health check
- `GET /agent-card` — A2A agent discovery
- `POST /api/chat/message` — Chat endpoint
- `POST /api/chat/stream` — Streaming endpoint

#### Infrastructure
- Docker support
- Azure Bicep deployment templates
- Environment configuration via `.env`

---

## Legend

- **Added** — New features
- **Changed** — Changes to existing functionality
- **Deprecated** — Features to be removed in future versions
- **Removed** — Features removed in this version
- **Fixed** — Bug fixes
- **Security** — Vulnerability fixes
