# Baseline Release Checkpoint

---
Title: Baseline Release Checkpoint  
Version: 1.0.0  
Status: Active  
Owner: Platform Team  
Last Updated: 2026-03-07  
Source of Truth: This document  
Supersedes: None  
---

## Executive Summary

The Agentic Engineering Workbench (AEW) has completed its first architecture stabilization pass. This document captures the current state for release checkpoint `v0.1-architecture-baseline`.

| Metric | Status |
|--------|--------|
| Naming Standardization | ✅ Complete |
| QA Validation | ✅ Complete |
| Documentation Cleanup | ✅ Complete |
| Protected Contracts | ✅ Verified |
| Multi-Agent Architecture | ✅ Intact |

---

## 1. What Was Standardized

### 1.1 Naming Convergence

| Category | Before | After |
|----------|--------|-------|
| Main Orchestrator Class | `ProductManagementAgent` | `WorkbenchOrchestrator` |
| Main Orchestrator File | `product_management_agent.py` | `orchestrator.py` |
| Orchestrator Initializer | `shopperAgent_initializer.py` | `orchestrator_initializer.py` |
| Orchestrator Prompt | `ShopperAgentPrompt.txt` | `OrchestratorPrompt.txt` |
| Cart Agent Prompt | `CartManagerPrompt.txt` | `CartAgentPrompt.txt` |
| JS Chat Class | `ProductManagementAgentChat` | `WorkbenchChat` |

### 1.2 Agent Initializer Files

All agent initializers now follow `snake_case` convention:

| Agent ID | Initializer File |
|----------|-----------------|
| `workbench-orchestrator` | `orchestrator_initializer.py` |
| `cart-agent` | `cart_agent_initializer.py` |
| `loyalty-agent` | `loyalty_agent_initializer.py` |
| `interior-agent` | `interior_agent_initializer.py` |
| `inventory-agent` | `inventory_agent_initializer.py` |
| `handoff-agent` | `handoff_agent_initializer.py` |

### 1.3 Prompt Files

All prompt files now follow consistent naming:

```
src/prompts/
├── OrchestratorPrompt.txt
├── CartAgentPrompt.txt
├── LoyaltyAgentPrompt.txt
├── InteriorAgentPrompt.txt
├── InventoryAgentPrompt.txt
├── HandoffAgentPrompt.txt
├── aiSearchToolPrompt.txt
└── DiscountLogicPrompt.txt
```

### 1.4 Infrastructure Naming

| Resource | Standard Name |
|----------|--------------|
| Cosmos DB Database | `workbench` |
| Blob Container | `workbench-data` |
| Environment Prefix | `AEW_AGENT_*` |

---

## 2. What Was Validated

### 2.1 Protected Contracts

All protected contracts verified stable:

#### API Routes
| Route | Method | Status |
|-------|--------|--------|
| `/` | GET | ✅ Stable |
| `/health` | GET | ✅ Stable |
| `/agent-card` | GET | ✅ Stable |
| `/api/chat/message` | POST | ✅ Stable |
| `/api/chat/stream` | POST | ✅ Stable |
| `/static/*` | MOUNT | ✅ Stable |
| `/a2a/*` | MOUNT | ✅ Stable |

#### Response Schema
```python
class ChatResponse(BaseModel):
    response: str
    session_id: str
    is_complete: bool = True
    requires_input: bool = False
```
**Status:** ✅ Unchanged

#### DOM IDs
All 14 protected DOM IDs verified present in `index.html`:
- `message-input`, `send-button`, `messages`, `typing-indicator`
- `welcome-message`, `status-indicator`, `status-text`, `char-count`
- `new-conversation-btn`, `wb-session-info`, `wb-session-id`
- `wb-message-count`, `wb-agent-list`, `wb-tools-list`, `wb-activity-log`

**Status:** ✅ All stable

#### A2A Protocol
- Agent Card endpoint at `/agent-card` ✅
- A2A SDK Starlette mount at `/a2a` ✅
- AgentFrameworkOrchestratorExecutor ✅

### 2.2 Source Code Quality

| Check | Result |
|-------|--------|
| No legacy naming in Python files | ✅ Pass |
| No legacy naming in JS files | ✅ Pass |
| No broken imports | ✅ Pass |
| Agent-to-prompt mapping correct | ✅ Pass |

---

## 3. Current Multi-Agent Architecture

### 3.1 Orchestrator Pattern

```
WorkbenchOrchestrator
    ├── cart-agent         (Cart operations)
    ├── loyalty-agent      (Loyalty program)
    ├── interior-agent     (Design recommendations)
    ├── inventory-agent    (Inventory queries)
    └── handoff-agent      (Agent handoff orchestration)
```

### 3.2 Layer Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  Frontend Layer                                              │
│  ├── index.html (Jinja2 template)                           │
│  ├── chat.js (WorkbenchChat class)                          │
│  └── theme-switcher.js (IIFE, isolated)                     │
├─────────────────────────────────────────────────────────────┤
│  API Layer                                                   │
│  ├── FastAPI + Uvicorn (port 8001)                          │
│  ├── /api/chat/* routes                                     │
│  └── /a2a/* protocol endpoints                              │
├─────────────────────────────────────────────────────────────┤
│  Agent Layer                                                 │
│  ├── WorkbenchOrchestrator (orchestrator.py)                │
│  ├── Specialist agents (src/app/agents/*_initializer.py)   │
│  └── AgentFrameworkOrchestratorExecutor (agent_executor.py) │
├─────────────────────────────────────────────────────────────┤
│  Services Layer                                              │
│  ├── agent_service.py                                       │
│  ├── handoff_service.py                                     │
│  └── fallback_service.py                                    │
├─────────────────────────────────────────────────────────────┤
│  External Services                                           │
│  ├── Azure OpenAI (LLM)                                     │
│  └── Azure Cosmos DB (persistence)                          │
└─────────────────────────────────────────────────────────────┘
```

### 3.3 File Organization

```
src/
├── a2a/                    # Main application
│   ├── main.py             # Server entrypoint
│   ├── agent/              # Agent implementations
│   │   ├── orchestrator.py # WorkbenchOrchestrator
│   │   ├── a2a_server.py   # A2A protocol wrapper
│   │   └── agent_executor.py
│   ├── api/chat.py         # Chat routes
│   ├── templates/          # HTML templates
│   └── static/             # CSS, JS assets
├── app/agents/             # Agent initializers (6 agents)
├── prompts/                # Agent prompts (8 files)
├── services/               # Business logic
└── utils/                  # Shared utilities
```

---

## 4. Protected Contracts

The following contracts are protected by ADR-0001 and must not change without a new ADR:

| Contract | Location | Protection Level |
|----------|----------|-----------------|
| API Routes | `src/a2a/main.py`, `src/a2a/api/chat.py` | 🔴 Protected |
| Response Schema | `src/a2a/api/chat.py` (`ChatResponse`) | 🔴 Protected |
| DOM IDs | `src/a2a/templates/index.html` | 🔴 Protected |
| A2A Protocol | `src/a2a/agent/a2a_server.py` | 🔴 Protected |
| Agent Independence | All agent initializers | 🔴 Protected |

**Reference:** [docs/DECISIONS/0001-architecture-baseline.md](docs/DECISIONS/0001-architecture-baseline.md)

---

## 5. Remaining Known Issues

### 5.1 Minor Issues (Low Priority)

| Issue | Location | Severity | Notes |
|-------|----------|----------|-------|
| UI shows "Shopper Agent" | `index.html` line 77 | Low | Display name only, not functional |
| Migration artifacts at root | Root directory | Low | Can be archived |

### 5.2 Technical Debt

| Item | Description | Priority |
|------|-------------|----------|
| `chat_app.py` + `chat.html` | Standalone chat app, purpose unclear | Medium |
| `singleAgentExample.py` | Example file, commented out | Low |
| Test coverage | Limited test files exist | Medium |

### 5.3 Documentation Debt

| Item | Status |
|------|--------|
| Workshop docs (docs/) | Not audited in this pass |
| README.md | May need refresh |
| Root migration artifacts | Marked deprecated, can archive |

---

## 6. Recommended Next Engineering Priorities

### Priority 1: Immediate (Before Next Feature Work)

1. **Fix UI Display Name**
   - Update `index.html` line 77 from "Shopper Agent" to correct name
   - Risk: None (display text only)

2. **Archive Migration Artifacts**
   - Move deprecated root-level docs to `archive/` folder
   - Documents: AGENT-NAMING-*.md, BASELINE-VALIDATION.md, etc.

### Priority 2: Short-Term (Next Sprint)

3. **Clarify Standalone Chat App**
   - Determine purpose of `chat_app.py` + `chat.html`
   - Either document as alternative mode or move to `examples/`

4. **Refresh README.md**
   - Update with current naming
   - Add quick start guide
   - Link to DOCS-SOURCE-OF-TRUTH.md

5. **Workshop Docs Audit**
   - Review `docs/` workshop content
   - Ensure naming matches current implementation

### Priority 3: Medium-Term

6. **Test Coverage**
   - Add unit tests for agent initializers
   - Add integration tests for API routes
   - Add contract tests for response schema

7. **CI/CD Integration**
   - Add linting checks
   - Add import validation
   - Add contract verification

---

## 7. Recommended Git Commit Message

```
chore: baseline architecture stabilization v0.1

## Summary
Complete naming standardization, QA validation, and documentation
cleanup for the Agentic Engineering Workbench multi-agent platform.

## Changes
- Rename ProductManagementAgent → WorkbenchOrchestrator
- Rename product_management_agent.py → orchestrator.py
- Standardize all agent initializers to snake_case
- Update all prompts to consistent naming
- Add document headers to all src/docs/*.md
- Create DOCS-SOURCE-OF-TRUTH.md as canonical doc index
- Create CHANGELOG.md
- Create ADR-0001: Architecture Baseline
- Verify all protected contracts (routes, DOM IDs, schemas)
- Mark migration artifacts as deprecated

## Protected Contracts Verified
- 7 API routes: unchanged
- 14 DOM IDs: unchanged
- ChatResponse schema: unchanged
- A2A protocol: unchanged

## Multi-Agent Architecture
- WorkbenchOrchestrator coordinates 5 specialist agents
- All agents maintain independence
- No architecture changes

Closes #[issue-number]
```

---

## 8. Recommended Git Tag

### Tag Name
```
v0.1-architecture-baseline
```

### Tag Message
```
v0.1-architecture-baseline

Agentic Engineering Workbench - Architecture Baseline Release

This release establishes the stable architecture foundation:
- Multi-agent architecture with WorkbenchOrchestrator
- 5 specialist agents (cart, loyalty, interior, inventory, handoff)
- Protected contracts for API, DOM, and schemas
- Standardized naming conventions
- Comprehensive documentation structure

Reference: BASELINE-RELEASE-CHECKPOINT.md
ADR: docs/DECISIONS/0001-architecture-baseline.md
```

### Git Commands
```bash
# Create annotated tag
git tag -a v0.1-architecture-baseline -m "v0.1-architecture-baseline

Agentic Engineering Workbench - Architecture Baseline Release

This release establishes the stable architecture foundation:
- Multi-agent architecture with WorkbenchOrchestrator
- 5 specialist agents (cart, loyalty, interior, inventory, handoff)
- Protected contracts for API, DOM, and schemas
- Standardized naming conventions
- Comprehensive documentation structure

Reference: BASELINE-RELEASE-CHECKPOINT.md
ADR: docs/DECISIONS/0001-architecture-baseline.md"

# Push tag
git push origin v0.1-architecture-baseline
```

---

## Appendix: Files Modified in This Release

### Source Code
- `src/a2a/agent/orchestrator.py` (renamed from product_management_agent.py)
- `src/a2a/static/js/chat.js` (class renamed)
- `src/app/agents/orchestrator_initializer.py` (renamed)
- `src/prompts/OrchestratorPrompt.txt` (renamed)
- `src/prompts/CartAgentPrompt.txt` (renamed)

### Documentation Created
- `DOCS-SOURCE-OF-TRUTH.md`
- `CHANGELOG.md`
- `QA-REPORT.md`
- `BASELINE-RELEASE-CHECKPOINT.md` (this file)
- `docs/DECISIONS/0001-architecture-baseline.md`

### Documentation Updated
- `src/docs/project-overview.md`
- `src/docs/repo-map.md`
- `src/docs/agent-architecture.md`
- `src/docs/backend-architecture.md`
- `src/docs/frontend-architecture.md`
- `src/docs/runtime-flow.md`
- `src/docs/ai-collaboration-briefing.md`
- `src/docs/troubleshooting.md`
- `src/docs/ui-theming.md`

### Documentation Deprecated
- `AGENT-NAMING-SOURCE-OF-TRUTH.md`
- `DOCUMENTATION-INVENTORY.md`
- (See DOCS-SOURCE-OF-TRUTH.md for full list)

---

**Checkpoint Created:** 2026-03-07  
**Ready for Tag:** Yes  
**Ready for Release:** Yes (baseline only)
