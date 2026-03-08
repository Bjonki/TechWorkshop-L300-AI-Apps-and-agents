# Agent Naming Impact Analysis

> **Analysis Date:** 2025-01-XX  
> **Scope:** Full repository standardization

---

## Executive Summary

This document analyzes the impact of standardizing agent naming across the Agentic Engineering Workbench (AEW) repository. The migration aligns all naming with PLATFORM-NAMING-STANDARD.md, replacing the legacy "Zava" branding with "Workbench" and standardizing agent identifiers.

---

## Scope of Changes

### Naming Transformations

| Category | Old Pattern | New Pattern | Impact |
|----------|-------------|-------------|--------|
| Platform Name | Zava | Workbench | Branding, UI text, documentation |
| Main Agent | cora | orchestrator/workbench-orchestrator | Routing, env vars, agent registration |
| Interior Agent | interior_designer | interior_agent | Domain routing, env vars |
| Loyalty Agent | customer_loyalty | loyalty_agent | Domain routing, env vars |
| Cart Agent | cart_manager | cart_agent | Domain routing, env vars |
| Sub-Agents | Marketing/Ranker/Product | Reviewer/Planner/Builder | A2A delegation |

---

## Impact by Component

### 1. Handoff Service (HIGH IMPACT)

**File:** `src/services/handoff_service.py`

| Change | Impact |
|--------|--------|
| AGENT_DOMAINS dictionary | All domain-based routing affected |
| IntentClassification schema | LLM output parsing |
| default_domain | First-message routing |

**Risk:** If LLM returns old domain names, routing will fail.  
**Mitigation:** Prompt updated to use new domain names.

### 2. Chat Application (HIGH IMPACT)

**File:** `src/chat_app.py`

| Change | Impact |
|--------|--------|
| Agent name conditionals | All if/elif branches |
| Env var lookups | Agent ID retrieval |
| Context preparation | Agent-specific message formatting |
| Comments/documentation | Code readability |

**Risk:** Runtime errors if env vars not updated.  
**Mitigation:** Updated env_utils.py with new keys.

### 3. Agent Processor (MEDIUM IMPACT)

**File:** `src/app/agents/agent_processor.py`

| Change | Impact |
|--------|--------|
| Function tool mappings | Agent-specific tool assignment |
| Agent type conditionals | Tool selection logic |

**Risk:** Wrong tools assigned to agents.  
**Mitigation:** All conditionals updated to new names.

### 4. Agent Initializers (MEDIUM IMPACT)

| File | Impact |
|------|--------|
| shopperAgent_initializer.py | Agent ID, prompt path |
| interiorDesignAgent_initializer.py | Agent ID, prompt path |
| customerLoyaltyAgent_initializer.py | Agent ID |
| cartManagerAgent_initializer.py | Agent ID |
| inventoryAgent_initializer.py | Description text |
| handoffAgent_initializer.py | Agent ID, description |

**Risk:** Agent registration with wrong IDs.  
**Mitigation:** All name= parameters updated.

### 5. A2A Product Management Agent (MEDIUM IMPACT)

**File:** `src/a2a/agent/product_management_agent.py`

| Change | Impact |
|--------|--------|
| Class renames | Code references, inheritance |
| _sub_agents dictionary | Internal delegation |
| Docstrings | Code documentation |

**Risk:** A2A protocol message handling.  
**Mitigation:** Internal structure unchanged, only names.

### 6. Prompt Files (LOW IMPACT)

| Change | Impact |
|--------|--------|
| File renames | Import paths |
| Content updates | Agent personality/behavior |

**Risk:** Broken file paths.  
**Mitigation:** All references updated.

### 7. Environment Configuration (LOW-MEDIUM IMPACT)

**File:** `src/env_sample.txt`

| Change | Impact |
|--------|--------|
| Variable naming | .env file format |
| Storage container | Azure Storage reference |
| Database name | Cosmos DB reference |

**Risk:** Configuration mismatch.  
**Mitigation:** Sample updated, migration docs provided.

### 8. Documentation (LOW IMPACT)

| Location | Impact |
|----------|--------|
| docs/ workshop files | Training content |
| src/docs/ technical docs | Architecture documentation |

**Risk:** None - documentation only.

---

## Breaking Changes

### Environment Variables (BREAKING)

Old → New mapping required:

```
# Old .env
cora=<agent_id>
interior_designer=<agent_id>
customer_loyalty=<agent_id>
cart_manager=<agent_id>
storage_container_name=zava
DATABASE_NAME=zava

# New .env
orchestrator=<agent_id>
interior_agent=<agent_id>
loyalty_agent=<agent_id>
cart_agent=<agent_id>
storage_container_name=workbench-data
DATABASE_NAME=workbench
```

### Microsoft Foundry Agents (BREAKING)

All agents must be re-registered with new names:
- `cora` → `workbench-orchestrator`
- Other agents retain their initializer-defined names

### Azure Resources (BREAKING)

| Resource | Old | New | Migration |
|----------|-----|-----|-----------|
| Cosmos DB Database | zava | workbench | Use migrate_cosmos.py |
| Storage Container | zava | workbench-data | Create new or rename |

---

## Backward Compatibility

### Maintained

- WebSocket message format
- Agent response JSON structure
- A2A protocol compliance
- HTML/CSS/JS frontend (no changes needed)

### Not Maintained

- Environment variable names
- Agent IDs in Foundry
- Azure resource names

---

## Rollback Plan

If critical issues arise:

1. **Git revert:** `git revert <commit>` to undo code changes
2. **Env restore:** Replace .env with backup
3. **Foundry:** Keep old agent registrations until verification complete
4. **Documentation:** Workshop content can be used with either naming

---

## Testing Requirements

### Unit Testing

- [ ] Handoff service classifies to new domains
- [ ] Agent processor assigns correct tools
- [ ] Env utils returns expected values

### Integration Testing

- [ ] End-to-end message flow
- [ ] Domain switching works
- [ ] Cart operations persist correctly
- [ ] Image generation routes properly

### Regression Testing

- [ ] All existing functionality works
- [ ] No 404/500 errors
- [ ] Response quality maintained

---

## Timeline Estimate

| Phase | Duration |
|-------|----------|
| Code changes | ✅ Complete |
| Documentation | ✅ Complete |
| Environment setup | 1 hour |
| Agent re-registration | 1-2 hours |
| Testing | 2-4 hours |
| **Total** | **4-7 hours** |
