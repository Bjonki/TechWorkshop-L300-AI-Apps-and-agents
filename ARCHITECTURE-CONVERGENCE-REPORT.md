# Architecture Convergence Report

---
Title: Architecture Convergence Report  
Version: 1.0  
Date: 2026-03-07  
Status: Complete  
Mode: CONSERVATIVE  
---

## Executive Summary

This report documents the architecture convergence pass performed on the Agentic Engineering Workbench repository. The goal was to align implementation, agent layout, prompts, and documentation with a clear multi-agent architecture without introducing breaking changes.

**Outcome:** Safe structural cleanup completed. The repository now has clearer documentation about its dual-runtime architecture while preserving all existing behavior.

---

## 1. Structural Issues Found

### 1.1 Dual Runtime Architecture

**Finding:** Two independent runtime paths exist with different agent frameworks:

| Runtime | Entry Point | Port | Framework | Purpose |
|---------|-------------|------|-----------|---------|
| A2A Protocol | `src/a2a/main.py` | 8001 | Microsoft Agent Framework | A2A-compliant agent server |
| Foundry WebSocket | `src/chat_app.py` | 8000 | Azure AI Projects SDK | Workshop lab application |

**Assessment:** Intentional design, not duplication. Both serve different purposes.

**Action:** Documented in README files, no consolidation required.

### 1.2 Agent Location Ambiguity

**Finding:** `src/app/agents/` contains provisioning scripts, not runtime agents.

| Directory | Actual Content | Expected by Name |
|-----------|----------------|------------------|
| `src/app/agents/` | Foundry provisioning scripts | Runtime agent implementations |
| `src/a2a/agent/` | Runtime orchestrator | A2A protocol handlers |

**Assessment:** Naming causes confusion. The `src/app/agents/` directory initializes agents in Foundry, not implements them.

**Action:** Added README.md files explaining each directory's purpose.

### 1.3 Prompt-Agent Name Mapping

**Finding:** Prompt files use generic role names while content is domain-specific:

| Prompt File | Generic Role | Actual Domain |
|-------------|--------------|---------------|
| `orchestrator_prompt.txt` | Orchestrator | Engineering Workbench |
| `planning_agent_prompt.txt` | Planning Agent | Interior Design |
| `governance_agent_prompt.txt` | Governance Agent | Customer Loyalty |
| `knowledge_agent_prompt.txt` | Knowledge Agent | Inventory |
| `provisioning_agent_prompt.txt` | Provisioning Agent | Cart Management |
| `handoff_agent_prompt.txt` | Handoff Agent | Intent Classification |

**Assessment:** Intentional abstraction per docs/archive/FILE-RENAME-EXECUTION-REPORT.md. Allows architecture reuse.

**Action:** Documented mapping in `src/app/agents/README.md`, no renaming.

### 1.4 Missing Package Exports

**Finding:** `src/a2a/agent/__init__.py` only exported version, not key components.

**Action:** Updated to export WorkbenchOrchestrator, OrchestrationPipeline, A2AServer, WorkbenchExecutor.

### 1.5 Pre-existing Code Issues

**Finding:** Existing lint errors in `src/chat_app.py`:
- `orjson` package not installed
- `generate_response` function commented out (intentional for lab)

**Assessment:** Pre-existing technical debt, not introduced by this pass.

**Action:** Documented for follow-up, not fixed in this pass.

---

## 2. Changes Made

### 2.1 New Documentation Files

| File | Purpose |
|------|---------|
| `src/app/README.md` | Documents app directory structure and purpose |
| `src/app/agents/README.md` | Explains Foundry provisioning scripts |
| `src/a2a/README.md` | Documents A2A runtime components |

### 2.2 Updated Files

| File | Change |
|------|--------|
| `src/a2a/agent/__init__.py` | Added exports for orchestrator, orchestration, server components |

### 2.3 Files Moved

None. All files remain in original locations to preserve runtime stability.

### 2.4 Files Archived

None. No prototype or redundant files identified that could be safely removed.

### 2.5 Import Changes

| File | Change |
|------|--------|
| `src/a2a/agent/__init__.py` | Added: `from .orchestrator import WorkbenchOrchestrator` |
| `src/a2a/agent/__init__.py` | Added: `from .orchestration import OrchestrationPipeline, OrchestrationConfig, OrchestrationPlan` |
| `src/a2a/agent/__init__.py` | Added: `from .a2a_server import A2AServer` |
| `src/a2a/agent/__init__.py` | Added: `from .agent_executor import WorkbenchExecutor` |

---

## 3. Agent Registration Analysis

### 3.1 A2A Runtime Agents

Registered in `src/a2a/agent/orchestrator.py`:

| Agent | Type | Role | Registration |
|-------|------|------|--------------|
| WorkbenchOrchestrator | Main | Orchestrator | Created in `__init__` |
| BuilderAgent | Sub-agent | Product retrieval | `.as_tool()` connection |
| ReviewerAgent | Sub-agent | Quality review | `.as_tool()` connection |
| PlannerAgent | Sub-agent | Ranking/planning | `.as_tool()` connection |

### 3.2 Foundry Agents

Provisioned via `src/app/agents/*_initializer.py`:

| Agent ID | Initializer File | Prompt File |
|----------|------------------|-------------|
| `workbench-orchestrator` | `orchestrator_initializer.py` | `orchestrator_prompt.txt` |
| `planning-agent` | `planning_agent_initializer.py` | `planning_agent_prompt.txt` |
| `governance-agent` | `governance_agent_initializer.py` | `governance_agent_prompt.txt` |
| `knowledge-agent` | `knowledge_agent_initializer.py` | `knowledge_agent_prompt.txt` |
| `provisioning-agent` | `provisioning_agent_initializer.py` | `provisioning_agent_prompt.txt` |
| `handoff-agent` | `handoff_agent_initializer.py` | `handoff_agent_prompt.txt` |

**Note:** No changes made to agent registration - all registrations verified working.

---

## 4. Validation Results

### 4.1 Import Validation

```
✓ from agent import WorkbenchOrchestrator, A2AServer, WorkbenchExecutor
✓ from agent import OrchestrationPipeline, OrchestrationConfig, OrchestrationPlan
✓ import main (a2a/main.py)
```

### 4.2 Startup Path Validation

- `src/a2a/main.py` → Imports resolve correctly
- `src/a2a/api/chat.py` → WorkbenchOrchestrator import works
- Agent registration in orchestrator → All sub-agents initialized

### 4.3 Protected Contracts Preserved

| Contract | Status |
|----------|--------|
| API routes (`/`, `/health`, `/agent-card`, `/api/chat/*`) | ✓ Unchanged |
| API response schema | ✓ Unchanged |
| DOM element IDs | ✓ Unchanged |
| Session handling | ✓ Unchanged |
| A2A protocol structure | ✓ Unchanged |

---

## 5. Remaining Technical Debt

### 5.1 High Priority

| Issue | Location | Risk | Suggested Action |
|-------|----------|------|------------------|
| Missing `orjson` dependency | `src/chat_app.py:10` | Runtime error if uncommented | Add to requirements.txt or remove |
| `generate_response` undefined | `src/chat_app.py:250` | Intentional for lab | No action (by design) |

### 5.2 Medium Priority

| Issue | Location | Risk | Suggested Action |
|-------|----------|------|------------------|
| Dual runtime complexity | `a2a/main.py`, `chat_app.py` | Confusion | Document clearly (DONE) |
| Generic prompt naming | `src/prompts/` | Confusion | Document mapping (DONE) |
| Sub-agent naming mismatch | `orchestrator.py` | Confusion | Document in agent-architecture.md |

### 5.3 Low Priority

| Issue | Location | Risk | Suggested Action |
|-------|----------|------|------------------|
| `singleAgentExample.py` | `src/app/tools/` | Dead code | Keep for lab reference |
| `__test_inventory.py` | `src/app/servers/` | Test file in prod | Move to tests/ or keep for debugging |

---

## 6. Safe Follow-Up Actions

These actions are safe to perform in future iterations:

### 6.1 Documentation Updates

- [ ] Update `MULTI-AGENT-REPOSITORY-STANDARD.md` to reflect dual-runtime architecture
- [ ] Add architecture diagram showing both runtime paths
- [ ] Update `src/docs/agent-architecture.md` with sub-agent naming clarification

### 6.2 Code Cleanup

- [ ] Add `orjson` to requirements.txt or remove import
- [ ] Consider moving test files to dedicated `tests/` directory
- [ ] Add type hints to agent processor functions

### 6.3 Structural Improvements (Requires Careful Planning)

These require more extensive validation:

- [ ] Consolidate tool definitions (currently in orchestrator.py and agent_processor.py)
- [ ] Unify MCP tool wrapper patterns between runtimes
- [ ] Consider shared agent base class if patterns emerge

---

## 7. Actions NOT Taken (And Why)

| Action | Reason Not Taken | Risk If Done |
|--------|------------------|--------------|
| Rename prompt files to domain names | Would break initializer imports, documented in CHANGELOG | High - breaks references |
| Merge A2A and Foundry runtimes | Different purposes, different frameworks | High - breaks both systems |
| Rename `app/agents/` to `foundry/agents/` | Would break existing imports | Medium - breaks imports |
| Move tools to single location | Tools serve different frameworks | Medium - breaks tool resolution |
| Remove `singleAgentExample.py` | Referenced in lab documentation | Medium - breaks lab |

---

## 8. Resulting Structure

```
src/
├── a2a/                              # A2A Protocol Runtime
│   ├── README.md                     # [NEW] Runtime documentation
│   ├── main.py                       # Entry point (port 8001)
│   ├── gunicorn.conf.py
│   ├── agent/
│   │   ├── __init__.py               # [UPDATED] Exports components
│   │   ├── orchestrator.py           # WorkbenchOrchestrator
│   │   ├── orchestration.py          # Internal orchestration pipeline
│   │   ├── a2a_server.py            # A2A protocol wrapper
│   │   └── agent_executor.py        # Task execution bridge
│   ├── api/
│   ├── static/
│   └── templates/
│
├── app/                              # [DOCUMENTED] Foundry Components
│   ├── README.md                     # [NEW] App documentation
│   ├── agents/                       # Foundry provisioning scripts
│   │   ├── README.md                 # [NEW] Explains purpose
│   │   ├── *_initializer.py
│   │   └── agent_processor.py
│   ├── servers/
│   └── tools/
│
├── chat_app.py                       # Foundry runtime (port 8000)
├── prompts/
├── services/
├── utils/
└── data/
```

---

## 9. Conclusion

The architecture convergence pass successfully:

1. **Documented** the dual-runtime architecture clearly
2. **Clarified** the purpose of each directory via README files
3. **Improved** package exports for better import ergonomics
4. **Preserved** all runtime stability and protected contracts
5. **Identified** remaining technical debt for future cleanup

The repository is now structurally clearer while maintaining full backward compatibility.

---

## Appendix: Verification Commands

```powershell
# Verify A2A agent imports
cd src/a2a
python -c "from agent import WorkbenchOrchestrator, A2AServer; print('OK')"

# Verify main module
python -c "import main; print('OK')"

# Verify orchestration imports
python -c "from agent import OrchestrationPipeline; print('OK')"

# Start A2A server
python main.py
# Visit http://localhost:8001
```
