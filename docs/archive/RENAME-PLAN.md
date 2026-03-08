# Safe Rename Plan: Product-Helper → Agentic Engineering Workbench

**Prepared:** March 6, 2026  
**Status:** Planning Phase  
**Risk Level:** Moderate (multi-file, multi-layer changes)

---

## Executive Summary

This plan evolves the codebase naming from **product-helper/product-management** semantics to **Agentic Engineering Workbench** semantics. The plan prioritizes safety through:
- Aliasing before removal
- Staged waves with validation checkpoints
- Explicit do-not-rename lists to protect contracts

---

## Current State Inventory

### File Names (Python Modules)
| Current Name | Location | Risk Level |
|-------------|----------|------------|
| `product_management_agent.py` | `src/a2a/agent/` | 🔴 HIGH (import target) |
| `agent_executor.py` | `src/a2a/agent/` | 🟡 MEDIUM |
| `orchestration.py` | `src/a2a/agent/` | 🟢 LOW (internal) |
| `a2a_server.py` | `src/a2a/agent/` | 🟡 MEDIUM |

### Class Names
| Current Class | File | Risk Level | Notes |
|--------------|------|------------|-------|
| `AgentFrameworkProductManagementAgent` | `product_management_agent.py` | 🔴 HIGH | Instantiated in `chat.py` |
| `AgentFrameworkProductManagementExecutor` | `agent_executor.py` | 🔴 HIGH | Used in `a2a_server.py` |
| `ProductManagementAgentChat` | `static/js/chat.js` | 🟡 MEDIUM | JS class, no Python import |
| `FlowTracer` | `product_management_agent.py` | 🟢 LOW | Internal only |
| `AgentFrameworkLogHandler` | `product_management_agent.py` | 🟢 LOW | Internal only |
| `ChatServices` | `product_management_agent.py` | 🟢 LOW | Enum, generic name |
| `ResponseFormat` | `product_management_agent.py` | 🟢 LOW | Generic name |
| `A2AServer` | `a2a_server.py` | 🟢 LOW | Generic name OK |
| `OrchestrationPipeline` | `orchestration.py` | 🟢 LOW | Generic name OK |
| `HandoffService` | `services/handoff_service.py` | 🟢 LOW | Generic name OK |

### Agent Names (Runtime LLM Identities)
| Current Name | Location | Risk Level | Notes |
|-------------|----------|------------|-------|
| `ProductManagerAgent` | `product_management_agent.py:412` | 🔴 HIGH | A2A agent identity |
| `ProductAgent` | `product_management_agent.py:391` | 🔴 HIGH | Sub-agent tool |
| `MarketingAgent` | `product_management_agent.py:367` | 🟢 LOW | Domain-specific OK |
| `RankerAgent` | `product_management_agent.py:379` | 🟢 LOW | Domain-specific OK |

### A2A Contract Elements (DO NOT RENAME)
| Element | Location | Risk Level | Notes |
|---------|----------|------------|-------|
| `engineering_workbench_sk` | `a2a_server.py:45` | ✅ Already renamed | Skill ID |
| `Engineering Workbench` | `a2a_server.py:46` | ✅ Already renamed | Skill name |
| `Agentic Engineering Workbench` | `a2a_server.py:61` | ✅ Already renamed | Agent name |

### Response Contract Fields (DO NOT RENAME)
| Field | Location | Notes |
|-------|----------|-------|
| `content` | `product_management_agent.py` | Response key |
| `is_task_complete` | `product_management_agent.py` | Response key |
| `require_user_input` | `product_management_agent.py` | Response key |
| `status` | `ResponseFormat` | A2A status field |
| `message` | `ResponseFormat` | A2A message field |

### Routes/Endpoints (DO NOT RENAME)
| Route | Location | Notes |
|-------|----------|-------|
| `/` | `main.py` | UI route |
| `/health` | `main.py` | Health check |
| `/agent-card` | `main.py` | A2A discovery |
| `/api/chat/message` | `api/chat.py` | Chat API |
| `/api/chat/stream` | `api/chat.py` | Streaming API |
| `/a2a/*` | `main.py` | A2A protocol mount |

### Import Paths to Track
| Import Statement | File | Impact |
|-----------------|------|--------|
| `from agent.product_management_agent import AgentFrameworkProductManagementAgent` | `api/chat.py` | HIGH |
| `from .product_management_agent import AgentFrameworkProductManagementAgent` | `agent_executor.py` | HIGH |
| `from .agent_executor import AgentFrameworkProductManagementExecutor` | `a2a_server.py` | HIGH |
| `from api.chat import router as chat_router` | `main.py` | LOW |
| `from agent.a2a_server import A2AServer` | `main.py` | LOW |

---

## Rename Matrix with Waves

### 🟢 WAVE 1: Safe Cosmetic Renames (No Contract Impact)
**Timeline:** Immediate  
**Risk:** Minimal  
**Validation:** Static analysis only

| Item | Current | New | Type | Files Affected |
|------|---------|-----|------|----------------|
| 1.1 | Comments: "Zava product management" | "Engineering workbench" | Docstrings | `product_management_agent.py` |
| 1.2 | Comments: "product helper" | "engineering workbench" | Docstrings | `a2a_server.py` |
| 1.3 | Comments: "Zava catalog" | "engineering workspace" | Comments | `product_management_agent.py` |
| 1.4 | `__init__.py` docstring | Update package description | Docstring | `agent/__init__.py` |
| 1.5 | Log messages containing "product" | Update to "workbench" | Strings | Multiple |
| 1.6 | Variable: `product_management_agent` (in chat.py) | `workbench_agent` | Variable | `api/chat.py` |
| 1.7 | Variable: `skill_product_helper` | `skill_engineering_workbench` | Variable | `a2a_server.py` (already done) |

#### Wave 1 Validation Checklist
- [ ] `python -m py_compile src/a2a/main.py`
- [ ] `python -m py_compile src/a2a/api/chat.py`
- [ ] `python -m py_compile src/a2a/agent/product_management_agent.py`
- [ ] Start server: `cd src/a2a && python main.py`
- [ ] Verify `/health` returns `{"status": "healthy", "service": "agentic-engineering-workbench"}`
- [ ] Verify `/agent-card` returns valid JSON
- [ ] Send test message via `/api/chat/message`

---

### 🟡 WAVE 2: Medium-Risk Class Renames (With Aliasing)
**Timeline:** After Wave 1 validated  
**Risk:** Moderate  
**Strategy:** Create aliases, update internal uses, deprecate old names

| Item | Current | New | Alias Strategy |
|------|---------|-----|----------------|
| 2.1 | `AgentFrameworkProductManagementAgent` | `WorkbenchAgent` | `AgentFrameworkProductManagementAgent = WorkbenchAgent` |
| 2.2 | `AgentFrameworkProductManagementExecutor` | `WorkbenchExecutor` | `AgentFrameworkProductManagementExecutor = WorkbenchExecutor` |
| 2.3 | `ProductManagementAgentChat` (JS) | `WorkbenchChat` | `window.ProductManagementAgentChat = WorkbenchChat` |

#### Phase 2A: Add New Classes with Aliases
```python
# In product_management_agent.py - ADD at end of file:
class WorkbenchAgent(AgentFrameworkProductManagementAgent):
    """Alias for AgentFrameworkProductManagementAgent (new preferred name)."""
    pass

# Keep old name as alias for backwards compatibility
AgentFrameworkProductManagementAgent = WorkbenchAgent  # Will swap after validation
```

```python
# In agent_executor.py - ADD at end of file:
class WorkbenchExecutor(AgentFrameworkProductManagementExecutor):
    """Alias for AgentFrameworkProductManagementExecutor (new preferred name)."""
    pass
```

```javascript
// In chat.js - Step 1: Create alias for class
class WorkbenchChat extends ProductManagementAgentChat {}

// Step 2: Update initialization (around line 260)
// Change:
//   window.productChat = new ProductManagementAgentChat();
// To:
//   window.workbenchChat = new WorkbenchChat();
//   window.productChat = window.workbenchChat;  // Legacy alias

// Step 3: Update all internal references to use workbenchChat
// Note: 6 references to window.productChat exist in chat.js
```

#### JavaScript Globals Requiring Updates
| Current Global | New Global | Files Using |
|---------------|------------|-------------|
| `window.productChat` | `window.workbenchChat` | `chat.js` (6 refs) |
| `ProductManagementAgentChat` | `WorkbenchChat` | `chat.js` (class def) |

#### Phase 2B: Update Internal References
After aliases are validated, update internal usages to prefer new names while keeping aliases.

#### Wave 2 Validation Checklist
- [ ] All `py_compile` checks pass
- [ ] Server starts successfully
- [ ] `/health` endpoint works
- [ ] `/agent-card` endpoint works
- [ ] Chat functionality works in browser
- [ ] A2A protocol test: send task via `/a2a/*`
- [ ] Streaming endpoint works: `/api/chat/stream`

---

### 🔴 WAVE 3: High-Risk Module Renames (Staged with Symlinks)
**Timeline:** After 2+ days of Wave 2 stability  
**Risk:** High (breaks imports if not careful)  
**Strategy:** Module aliasing via `__init__.py` re-exports

| Item | Current File | New File | Alias Strategy |
|------|-------------|----------|----------------|
| 3.1 | `product_management_agent.py` | `workbench_agent.py` | Import proxy in `__init__.py` |
| 3.2 | `agent_executor.py` | `workbench_executor.py` | Import proxy in `__init__.py` |

#### Phase 3A: Create New Module with Full Content
```python
# Create: src/a2a/agent/workbench_agent.py
# Copy entire content from product_management_agent.py
```

#### Phase 3B: Update `__init__.py` as Proxy
```python
# src/a2a/agent/__init__.py
"""Agentic Engineering Workbench Agent Package."""

__version__ = "1.0.0"

# New preferred imports
from .workbench_agent import WorkbenchAgent

# Legacy aliases for backwards compatibility
from .workbench_agent import (
    AgentFrameworkProductManagementAgent,  # Deprecated alias
    WorkbenchAgent as WorkbenchAgent,
)

# Re-export with old module path for any direct imports
import sys
from . import workbench_agent
sys.modules['agent.product_management_agent'] = workbench_agent
```

#### Phase 3C: Update Import Statements (After Validation)
```python
# api/chat.py - BEFORE:
from agent.product_management_agent import AgentFrameworkProductManagementAgent

# api/chat.py - AFTER:
from agent import WorkbenchAgent
# or: from agent.workbench_agent import WorkbenchAgent
```

#### Wave 3 Validation Checklist
- [ ] All import paths resolve
- [ ] No `ModuleNotFoundError` on startup
- [ ] Legacy imports still work via proxy
- [ ] All API endpoints functional
- [ ] A2A protocol functional
- [ ] Run full integration test suite
- [ ] Check no 500 errors in logs

---

### ⛔ POSTPONE: Do Not Rename Yet

These items have high contract sensitivity and should NOT be renamed until after all other waves are validated:

| Item | Current | Why Postpone |
|------|---------|--------------|
| Sub-agent names: `ProductAgent`, `ProductManagerAgent` | `product_management_agent.py` | LLM prompt identity, affects reasoning |
| Response keys: `content`, `is_task_complete`, `require_user_input` | Multiple | A2A protocol response contract |
| Task state: `input_required`, `completed`, `error` | `ResponseFormat` | A2A status enum |
| Routes: `/api/chat/*`, `/agent-card`, `/a2a/*` | `main.py`, `chat.py` | External API contract |
| A2A mount path: `/a2a` | `main.py` | A2A protocol standard |
| Orchestration intent types | `orchestration.py` | Internal routing logic |
| Tool function: `get_products` | `product_management_agent.py` | LLM tool binding |

---

## Implementation Sequence

```mermaid
gantt
    title Rename Implementation Timeline
    dateFormat  YYYY-MM-DD
    section Wave 1
    Docstrings & Comments    :w1a, 2026-03-06, 1d
    Log Messages             :w1b, after w1a, 1d
    Variable Names           :w1c, after w1b, 1d
    Wave 1 Validation        :w1v, after w1c, 1d
    section Wave 2
    Add Alias Classes        :w2a, after w1v, 2d
    Update Internal Refs     :w2b, after w2a, 2d
    Wave 2 Validation        :w2v, after w2b, 2d
    section Wave 3
    Create New Modules       :w3a, after w2v, 3d
    Setup Import Proxies     :w3b, after w3a, 2d
    Update Import Statements :w3c, after w3b, 2d
    Wave 3 Validation        :w3v, after w3c, 3d
    section Cleanup
    Remove Legacy Aliases    :cleanup, after w3v, 5d
```

---

## Rollback Procedures

### Wave 1 Rollback
```powershell
git checkout HEAD -- src/a2a/
```

### Wave 2 Rollback
1. Remove alias classes
2. Restore original class instantiations
3. `git diff HEAD~1` to verify changes

### Wave 3 Rollback
1. Remove new module files
2. Restore `__init__.py`
3. Restore original imports
4. `git stash pop` if changes were stashed

---

## Files to Monitor

These files are critical and should have extra review attention:

| File | Why Critical |
|------|--------------|
| `src/a2a/main.py` | Application entry point |
| `src/a2a/api/chat.py` | API contracts, imports agent |
| `src/a2a/agent/product_management_agent.py` | Core agent implementation |
| `src/a2a/agent/agent_executor.py` | A2A protocol executor |
| `src/a2a/agent/a2a_server.py` | A2A agent card |
| `src/a2a/agent/__init__.py` | Import proxy |
| `src/a2a/static/js/chat.js` | Frontend class |

---

## Success Criteria

- [ ] All Python files compile without errors
- [ ] Server starts on port 8001
- [ ] `/health` returns 200 OK
- [ ] `/agent-card` returns valid A2A Agent Card JSON
- [ ] `/api/chat/message` accepts and processes messages
- [ ] `/api/chat/stream` streams responses
- [ ] A2A protocol tasks execute successfully
- [ ] No regression in agent response quality
- [ ] All imports use new names (end state)
- [ ] Legacy aliases remain functional (transition period)
- [ ] Documentation is updated

---

## Notes

1. **Agent Framework Consideration**: The Microsoft Agent Framework creates agent instances with `name=` parameter. These names appear in logs and traces. Changing them is cosmetic but should be done carefully to maintain log readability.

2. **LLM Prompt Impact**: Agent names like `ProductAgent`, `ProductManagerAgent` are part of the LLM prompt context. Renaming them may subtly affect agent behavior due to semantic associations. Test thoroughly.

3. **A2A Protocol**: The agent card (`/agent-card`) is already updated to "Agentic Engineering Workbench". The skill ID and name are correct. Do not change the response contract fields.

4. **Frontend**: The JS class `ProductManagementAgentChat` is self-contained. It can be renamed independently but should maintain the `window.productChat` global for any inline scripts.
