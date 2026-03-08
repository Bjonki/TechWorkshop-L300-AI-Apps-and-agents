# QA Repository Hygiene and Documentation Rationalization Audit — vNEXT

---
**Title:** Repository Hygiene and Documentation Rationalization Audit  
**Version:** vNEXT (Pre-Release)  
**Status:** Complete  
**Generated:** 2026-03-08  
**Mode:** Full Documentation Audit  
**Precedence:** Per DOCS-SOURCE-OF-TRUTH.md → SYSTEM-BLUEPRINT.md → MULTI-AGENT-REPOSITORY-STANDARD.md  
---

## Executive Summary

This audit maps the complete documentation hierarchy, identifies duplicates, overlaps, staleness, and naming inconsistencies across the Agentic Engineering Workbench repository. The repository has undergone significant documentation cleanup per CLEANUP-AND-RENAME-SUMMARY.md and FILE-RENAME-EXECUTION-REPORT.md, but residual technical debt remains.

### Overall Documentation Health Score

| Dimension | Score | Status |
|-----------|-------|--------|
| **Documentation Hierarchy Clarity** | 80/100 | ✅ Good |
| **Source of Truth Consistency** | 75/100 | ⚠️ Fair |
| **Staleness (Outdated References)** | 60/100 | ⚠️ Needs Work |
| **Naming Convention Compliance** | 70/100 | ⚠️ Fair |
| **Archive/Deletion Hygiene** | 90/100 | ✅ Good |
| **Overlap/Duplication** | 75/100 | ⚠️ Fair |

**Overall Documentation Health: 75/100 — FAIR (Cleanup Needed)**

### Key Findings

1. **Good archive hygiene** — 17 migration artifacts properly moved to `docs/archive/`
2. **Stale src/docs/ files** — Agent architecture diagrams still show old agent names
3. **QA-REPORT.md is stale** — References pre-rename file paths and agent names
4. **Naming inconsistencies persist** — Mix of KEBAB-CASE and SNAKE_CASE in root docs
5. **Overlap exists between docs/** — Multiple Agent Kingdom design documents
6. **Workshop docs have stale references** — Lab 02 references old prompt file names

---

## 1. Document Hierarchy Map

### 1.1 Authoritative Hierarchy

```
┌──────────────────────────────────────────────────────────────────────────────┐
│  TIER 1: GOVERNANCE (Root-Level System Documents)                            │
├──────────────────────────────────────────────────────────────────────────────┤
│  DOCS-SOURCE-OF-TRUTH.md            → Master documentation index             │
│  SYSTEM-BLUEPRINT.md                → High-level architecture + quick start  │
│  MULTI-AGENT-REPOSITORY-STANDARD.md → Canonical folder structure + naming    │
│  PLATFORM-NAMING-STANDARD.md        → Agent/resource naming conventions      │
│  AI_GOVERNANCE_INDEX.md             → AI system interaction rules            │
│  README.md                          → Project entry point                    │
├──────────────────────────────────────────────────────────────────────────────┤
│  TIER 2: ARCHITECTURE PLANNING (Root-Level Design Documents)                 │
├──────────────────────────────────────────────────────────────────────────────┤
│  AI_ENGINEERING_LOOP.md             → Human/AI collaboration workflow        │
│  AI_SYSTEM_SYNC_REPORT.md           → Cross-AI synchronization document      │
│  AGENT_REGISTRY.md                  → Authoritative agent catalog            │
│  AGENT_CAPABILITY_MAP.md            → Agent responsibilities + limitations   │
│  AGENT_ORCHESTRATION_FLOW.md        → Multi-agent collaboration patterns     │
│  GRAND_IDEA.md                      → Project vision                         │
├──────────────────────────────────────────────────────────────────────────────┤
│  TIER 3: QA AND EXECUTION REPORTS (Root-Level)                               │
├──────────────────────────────────────────────────────────────────────────────┤
│  ARCHITECTURE-CONVERGENCE-REPORT.md → Dual runtime documentation             │
│  FRONTEND_CONVERGENCE_REPORT.md     → Frontend consolidation report          │
│  AGENT_KINGDOM_VALIDATION_REPORT.md → Frontend validation checklist          │
│  QA-REPORT.md                       → ⚠️ STALE - Pre-rename audit            │
│  CLEANUP-AND-RENAME-SUMMARY.md      → Cleanup execution summary              │
│  FILE-RENAME-EXECUTION-REPORT.md    → Agent renaming execution               │
│  CLEAN_FRONTEND_PATHS_REPORT.md     → Frontend paths cleanup                 │
│  CHANGELOG.md                       → Version history                        │
├──────────────────────────────────────────────────────────────────────────────┤
│  TIER 4: COPILOT/AI TASK PROMPTS (Root-Level)                                │
├──────────────────────────────────────────────────────────────────────────────┤
│  COPILOT_REPOSITORY_ARCHITECT_PROMPT.txt → Copilot behavior rules            │
│  COPILOT_TASK_GENERATOR_PROMPT.md        → Task analysis prompt              │
│  ENGINEERING_TASK_TEMPLATE.md            → Task specification template       │
├──────────────────────────────────────────────────────────────────────────────┤
│  TIER 5: TECHNICAL DOCUMENTATION (src/docs/)                                 │
├──────────────────────────────────────────────────────────────────────────────┤
│  src/docs/agent-architecture.md     → ⚠️ STALE - Old agent names in diagram  │
│  src/docs/backend-architecture.md   → Backend technical docs                 │
│  src/docs/frontend-architecture.md  → Legacy frontend docs                   │
│  src/docs/runtime-flow.md           → Runtime execution flow                 │
│  src/docs/repo-map.md               → ⚠️ STALE - Old file references         │
│  src/docs/project-overview.md       → Project description                    │
│  src/docs/troubleshooting.md        → Troubleshooting guide                  │
│  src/docs/ai-collaboration-briefing.md → AI collaboration context            │
│  src/docs/ui-theming.md             → UI theme documentation                 │
├──────────────────────────────────────────────────────────────────────────────┤
│  TIER 6: AGENT KINGDOM / FRONTEND PLANNING (docs/)                           │
├──────────────────────────────────────────────────────────────────────────────┤
│  AGENT-KINGDOM-WORLD-ARCHITECTURE.md    → PixiJS world design spec           │
│  AGENT-KINGDOM-UI-BLUEPRINT.md          → UI layout specification            │
│  AGENT-KINGDOM-CITY-LAYOUT.md           → City/zone layout                   │
│  AGENT-KINGDOM-DESIGN-DOCTRINE.md       → Design philosophy                  │
│  AGENT-KINGDOM-VISIBLE-ENTITIES.md      → Visual entity listing              │
│  AGENT-KINGDOM-WORLD-COMPONENT-MAP.md   → Component structure                │
│  AGENT-KINGDOM-WORLD-IMPLEMENTATION-CHECKLIST.md → Implementation checklist  │
│  AGENT-KINGDOM-WORLD-SETUP.md           → Setup instructions                 │
│  FRONTEND-MODERNIZATION-PLAN.md         → Migration strategy                 │
│  FRONTEND-COMPONENT-MAP.md              → Component mapping                  │
│  FRONTEND-MIGRATION-CHECKLIST.md        → Migration checklist                │
│  FRONTEND-FUTURE-TECH.md                → Future technology plans            │
│  HEALTH-WEATHER-SYSTEM.md               → Agent health visualization         │
│  KINGDOM-WORLD-STATE-MODEL.md           → State management                   │
│  LIVING-AI-CITY-PREFLIGHT-REPORT.md     → Preflight validation               │
│  PIXI-WORLD-PREFLIGHT-REPORT.md         → PixiJS readiness                   │
│  PIXEL-ASSET-PIPELINE-PLAN.md           → Asset pipeline                     │
│  QUEST-MOVEMENT-SYSTEM.md               → Quest mechanics                    │
│  RIVE-INTEGRATION-PLAN.md               → Rive animation integration         │
├──────────────────────────────────────────────────────────────────────────────┤
│  TIER 7: FRONTEND-SPECIFIC DOCS (frontend/, frontend/docs/)                  │
├──────────────────────────────────────────────────────────────────────────────┤
│  frontend/README.md                     → Frontend project README            │
│  frontend/AGENT_KINGDOM_UI_ARCHITECTURE.md → Data-driven UI architecture     │
│  frontend/AGENT_UI_ALIGNMENT_REPORT.md  → Agent-to-UI mapping validation     │
│  frontend/LITTLE_COUNCIL_VALIDATION_REPORT.md → Validation report            │
│  frontend/docs/ADAPTER-ARCHITECTURE.md  → Adapter pattern design             │
│  frontend/docs/INCIDENT-SYSTEM.md       → Incident handling                  │
│  frontend/docs/PHASE_4.1_TILE_WORLD_COMPLETE.md → Phase completion           │
│  frontend/docs/SHARED-STATE-ARCHITECTURE.md → State architecture             │
│  frontend/docs/VISUAL-SYSTEM-ARCHITECTURE.md → Visual system design          │
├──────────────────────────────────────────────────────────────────────────────┤
│  TIER 8: WORKSHOP CONTENT (docs/01-07_*)                                     │
├──────────────────────────────────────────────────────────────────────────────┤
│  docs/01_deploy_configure_resources/    → Lab 1: Resource deployment         │
│  docs/02_implement_multimodal_ai_*/     → Lab 2: AI assistant (⚠️ STALE)    │
│  docs/03_extend_shopping_assistant_*/   → Lab 3: A2A extension               │
│  docs/04_observability_ai_foundry/      → Lab 4: Observability               │
│  docs/05_agentic_devops/                → Lab 5: DevOps                       │
│  docs/06_red_teaming_troubleshooting/   → Lab 6: Security                     │
│  docs/07_resource_cleanup/              → Lab 7: Cleanup                      │
├──────────────────────────────────────────────────────────────────────────────┤
│  TIER 9: DECISIONS (docs/DECISIONS/)                                         │
├──────────────────────────────────────────────────────────────────────────────┤
│  docs/DECISIONS/0001-architecture-baseline.md → Initial ADR                  │
├──────────────────────────────────────────────────────────────────────────────┤
│  TIER 10: QA REPORTS (docs/qa/)                                              │
├──────────────────────────────────────────────────────────────────────────────┤
│  docs/qa/QA-BACKEND-RUNTIME-INTEGRITY-vNEXT.md → Backend audit               │
│  docs/qa/QA-FRONTEND-PRIMARY-PATH-vNEXT.md → Frontend audit                  │
│  docs/qa/QA-SYSTEM-CONVERGENCE-AUDIT-vNEXT.md → System convergence           │
│  docs/qa/QA-REPO-HYGIENE-AND-DOCS-vNEXT.md → This document                   │
├──────────────────────────────────────────────────────────────────────────────┤
│  TIER 11: ARCHIVED (docs/archive/)                                           │
├──────────────────────────────────────────────────────────────────────────────┤
│  17 archived migration artifacts (superseded by CHANGELOG.md)                │
└──────────────────────────────────────────────────────────────────────────────┘
```

### 1.2 Document Count by Location

| Location | Count | Purpose |
|----------|-------|---------|
| **Root (/)** | 26 | Governance, architecture, reports |
| **docs/** | 19 | Agent Kingdom planning, future tech |
| **docs/archive/** | 17 | Archived migration artifacts |
| **docs/qa/** | 4 | QA audit reports |
| **docs/DECISIONS/** | 1 | Architecture Decision Records |
| **docs/01-07_*** | 7 folders | Workshop lab content |
| **src/docs/** | 9 | Technical architecture |
| **frontend/** | 4 | Frontend-specific docs |
| **frontend/docs/** | 5 | Frontend system architecture |
| **Total** | ~85+ | |

---

## 2. Canonical Documentation Set

### 2.1 Recommended Canonical Set (KEEP)

| Document | Location | Purpose | Status |
|----------|----------|---------|--------|
| `README.md` | Root | Project entry point | ✅ Canonical |
| `DOCS-SOURCE-OF-TRUTH.md` | Root | Documentation index | ✅ Canonical |
| `SYSTEM-BLUEPRINT.md` | Root | Architecture overview + quick start | ✅ Canonical |
| `MULTI-AGENT-REPOSITORY-STANDARD.md` | Root | Folder structure + naming | ✅ Canonical |
| `PLATFORM-NAMING-STANDARD.md` | Root | Naming conventions | ✅ Canonical |
| `AI_GOVERNANCE_INDEX.md` | Root | AI interaction governance | ✅ Canonical |
| `AI_ENGINEERING_LOOP.md` | Root | Development workflow | ✅ Canonical |
| `AI_SYSTEM_SYNC_REPORT.md` | Root | Cross-AI sync document | ✅ Canonical |
| `AGENT_REGISTRY.md` | Root | Agent catalog | ✅ Canonical |
| `AGENT_CAPABILITY_MAP.md` | Root | Agent responsibilities | ✅ Canonical |
| `AGENT_ORCHESTRATION_FLOW.md` | Root | Orchestration patterns | ✅ Canonical |
| `GRAND_IDEA.md` | Root | Project vision | ✅ Canonical |
| `CHANGELOG.md` | Root | Version history | ✅ Canonical |
| `SECURITY.md` | Root | Microsoft security policy | ✅ Canonical |
| `SUPPORT.md` | Root | Support information | ✅ Canonical |
| `LICENSE` | Root | License file | ✅ Canonical |

### 2.2 Reference Documents (KEEP as Reference)

| Document | Location | Purpose |
|----------|----------|---------|
| `COPILOT_REPOSITORY_ARCHITECT_PROMPT.txt` | Root | Copilot behavior |
| `COPILOT_TASK_GENERATOR_PROMPT.md` | Root | Task generation |
| `ENGINEERING_TASK_TEMPLATE.md` | Root | Task template |
| `ARCHITECTURE-CONVERGENCE-REPORT.md` | Root | Architecture docs |
| `FRONTEND_CONVERGENCE_REPORT.md` | Root | Frontend migration |
| `AGENT_KINGDOM_VALIDATION_REPORT.md` | Root | Frontend validation |
| `CLEANUP-AND-RENAME-SUMMARY.md` | Root | Cleanup history |
| `FILE-RENAME-EXECUTION-REPORT.md` | Root | Rename execution |

### 2.3 Technical Architecture (KEEP in src/docs/)

| Document | Status | Notes |
|----------|--------|-------|
| `agent-architecture.md` | ⚠️ UPDATE NEEDED | Stale agent names in diagram |
| `backend-architecture.md` | ✅ Keep | Technical reference |
| `frontend-architecture.md` | ✅ Keep | Legacy frontend reference |
| `runtime-flow.md` | ✅ Keep | Runtime documentation |
| `repo-map.md` | ⚠️ UPDATE NEEDED | Stale file references |
| `project-overview.md` | ✅ Keep | Overview |
| `troubleshooting.md` | ✅ Keep | Troubleshooting guide |
| `ai-collaboration-briefing.md` | ✅ Keep | AI context |
| `ui-theming.md` | ✅ Keep | Theme reference |

---

## 3. Duplicate/Overlapping Documents

### 3.1 Agent Architecture Documentation Overlap

**Issue:** Multiple documents describe agent architecture with varying levels of detail and currency.

| Document | Scope | Overlap With | Resolution |
|----------|-------|--------------|------------|
| `AGENT_REGISTRY.md` | Agent catalog | `AGENT_CAPABILITY_MAP.md` | **Keep both** - different focus |
| `AGENT_CAPABILITY_MAP.md` | Agent capabilities | `AGENT_REGISTRY.md` | **Keep both** - complementary |
| `AGENT_ORCHESTRATION_FLOW.md` | Orchestration | `AI_SYSTEM_SYNC_REPORT.md` | **Keep both** - different audiences |
| `src/docs/agent-architecture.md` | Technical impl | Root docs | **Update** - align with root |

### 3.2 Frontend Planning Documentation Overlap

**Issue:** Multiple Agent Kingdom planning documents with substantial overlap.

| Document | Overlap With | Assessment |
|----------|--------------|------------|
| `AGENT-KINGDOM-UI-BLUEPRINT.md` | `AGENT-KINGDOM-WORLD-ARCHITECTURE.md` | Complementary (UI vs World) |
| `AGENT-KINGDOM-CITY-LAYOUT.md` | `AGENT-KINGDOM-VISIBLE-ENTITIES.md` | High overlap - **Consider merge** |
| `AGENT-KINGDOM-WORLD-COMPONENT-MAP.md` | `AGENT-KINGDOM-WORLD-ARCHITECTURE.md` | Component detail - **Keep** |
| `FRONTEND-MODERNIZATION-PLAN.md` | `FRONTEND-MIGRATION-CHECKLIST.md` | Plan vs checklist - **Keep both** |

### 3.3 QA Report Overlap

**Issue:** Multiple QA reports with overlapping findings.

| Document | Coverage | Status |
|----------|----------|--------|
| `QA-REPORT.md` (root) | Full repo audit | ⚠️ STALE - Pre-rename |
| `QA-SYSTEM-CONVERGENCE-AUDIT-vNEXT.md` | System convergence | ✅ Current |
| `QA-BACKEND-RUNTIME-INTEGRITY-vNEXT.md` | Backend audit | ✅ Current |
| `QA-FRONTEND-PRIMARY-PATH-vNEXT.md` | Frontend audit | ✅ Current |

**Resolution:** Archive `QA-REPORT.md` once new QA reports are finalized.

---

## 4. Stale/Superseded Documents

### 4.1 Root-Level Stale Documents

| Document | Staleness Issue | Resolution |
|----------|-----------------|------------|
| `QA-REPORT.md` | References `cart_agent_initializer.py`, `loyalty_agent_initializer.py`, etc. (pre-rename names) | **Update or Archive** |
| `CLEAN_FRONTEND_PATHS_REPORT.md` | Completed migration - informational only | **Consider Archive** |

### 4.2 src/docs/ Stale Documents

| Document | Staleness Issue | Resolution |
|----------|-----------------|------------|
| `agent-architecture.md` | Mermaid diagram shows `InventoryAgent`, `CartAgent`, `LoyaltyAgent`, `InteriorAgent` | **UPDATE DIAGRAM** |
| `repo-map.md` | Shows `inventory_agent_initializer.py`, `cart_agent_initializer.py`, etc. | **UPDATE FILE LIST** |
| `frontend-architecture.md` | References legacy frontend patterns | **Review for currency** |

### 4.3 Workshop Content Staleness

| Document | Issue | Resolution |
|----------|-------|------------|
| `docs/02_implement_multimodal_ai_shopping_assistant/02_02.md` | References `CustomerLoyaltyAgentPrompt.txt`, `ShopperAgentPrompt.txt`, `CartManagerPrompt.txt` | **UPDATE or NOTE** |

### 4.4 Workflow File Staleness (Code, not Docs)

| File | Issue | Resolution |
|------|-------|------------|
| `src/workflows/0502_sample_agent_deployment.yml` | References `customerLoyaltyAgent_initializer.py`, `CustomerLoyaltyAgentPrompt.txt` | **UPDATE WORKFLOW** |

---

## 5. Archive Candidates

### 5.1 Already Archived (docs/archive/)

17 documents properly archived per CLEANUP-AND-RENAME-SUMMARY.md:

- AGENT-NAMING-COMPATIBILITY-EXCEPTIONS.md
- AGENT-NAMING-EXECUTION-RESULTS.md
- AGENT-NAMING-IMPACT-ANALYSIS.md
- AGENT-NAMING-SOURCE-OF-TRUTH.md
- AGENT-NAMING-VALIDATION.md
- AZURE-MIGRATION-PLAN.md
- BASELINE-RELEASE-CHECKPOINT.md
- BASELINE-VALIDATION.md
- DOCUMENTATION-INVENTORY.md
- MIGRATION-VERIFICATION-REPORT.md
- NAMING-INVENTORY.md
- NAMING-MIGRATION-TABLE.md
- POST-RENAME-VALIDATION.md
- RENAME-PLAN.md
- REPO-HEALTH-CHECK.md
- REPO-NAMING-CONVERGENCE.md
- workbench-shell-implementation.md

### 5.2 Recommended for Archive

| Document | Reason | Priority |
|----------|--------|----------|
| `QA-REPORT.md` | Superseded by new QA reports in `docs/qa/` | MEDIUM |
| `CLEAN_FRONTEND_PATHS_REPORT.md` | Migration complete; historical | LOW |
| `CLEANUP-AND-RENAME-SUMMARY.md` | Cleanup complete; historical | LOW |
| `FILE-RENAME-EXECUTION-REPORT.md` | Rename complete; historical | LOW |

### 5.3 Do NOT Archive

| Document | Reason |
|----------|--------|
| `ARCHITECTURE-CONVERGENCE-REPORT.md` | Documents dual-runtime design (still relevant) |
| `FRONTEND_CONVERGENCE_REPORT.md` | Documents frontend decision (still relevant) |
| `AGENT_KINGDOM_VALIDATION_REPORT.md` | Documents validation criteria (still relevant) |

---

## 6. Merge/Consolidation Plan

### 6.1 Agent Kingdom Design Consolidation

**Proposal:** Consolidate highly related Agent Kingdom documents into a design bundle.

| Current Documents | Proposed Action |
|-------------------|-----------------|
| `AGENT-KINGDOM-CITY-LAYOUT.md` + `AGENT-KINGDOM-VISIBLE-ENTITIES.md` | **Merge** into `AGENT-KINGDOM-WORLD-ENTITIES.md` |
| Keep separate: | `AGENT-KINGDOM-WORLD-ARCHITECTURE.md` (main spec) |
| Keep separate: | `AGENT-KINGDOM-UI-BLUEPRINT.md` (UI spec) |
| Keep separate: | `AGENT-KINGDOM-DESIGN-DOCTRINE.md` (philosophy) |

### 6.2 Frontend Docs Consolidation

**Proposal:** Create index document linking related frontend docs.

| Action | Documents |
|--------|-----------|
| Create `docs/FRONTEND-DOCUMENTATION-INDEX.md` | Links to all frontend planning docs |
| Keep all current docs | No deletion - just better navigation |

### 6.3 QA Report Consolidation

**Proposal:** Update `QA-REPORT.md` or replace with index.

| Option | Action |
|--------|--------|
| Option A | Archive `QA-REPORT.md`, reference `docs/qa/` for current reports |
| Option B | Update `QA-REPORT.md` to be an index pointing to detailed reports |

**Recommendation:** Option A (archive outdated, use detailed reports)

---

## 7. Naming Cleanup Plan

### 7.1 Root-Level Naming Inconsistencies

**Issue:** Mix of naming conventions at root level.

| Convention | Examples | 
|------------|----------|
| **UPPER_SNAKE_CASE** | `AGENT_REGISTRY.md`, `AI_ENGINEERING_LOOP.md`, `DOCS-SOURCE-OF-TRUTH.md` |
| **KEBAB-CASE** | `DOCS-SOURCE-OF-TRUTH.md`, `ARCHITECTURE-CONVERGENCE-REPORT.md` |
| **Mixed** | `FRONTEND_CONVERGENCE_REPORT.md` vs `CLEAN_FRONTEND_PATHS_REPORT.md` |

**Assessment:** This is **acceptable** - root documents use UPPER_CASE for visibility. No changes required.

### 7.2 docs/ Folder Naming

**Current:** `AGENT-KINGDOM-*.md` uses KEBAB-CASE (correct for docs/).

**Assessment:** ✅ Consistent within folder.

### 7.3 src/docs/ Naming

**Current:** `agent-architecture.md`, `backend-architecture.md` uses kebab-case (correct).

**Assessment:** ✅ Consistent.

### 7.4 frontend/docs/ Naming

**Current:** `ADAPTER-ARCHITECTURE.md`, `VISUAL-SYSTEM-ARCHITECTURE.md` uses KEBAB-CASE.

**Assessment:** ✅ Consistent, but differs from src/docs/ (UPPER vs lower). **Consider standardizing.**

### 7.5 File Extension Inconsistency

| File | Issue | Resolution |
|------|-------|------------|
| `COPILOT_REPOSITORY_ARCHITECT_PROMPT.txt` | Uses `.txt` while similar files use `.md` | **Consider rename to `.md`** |

---

## 8. Conflict Resolution

### 8.1 Documentation vs Implementation Conflicts

| Conflict | Document Says | Implementation Does | Recommendation |
|----------|---------------|---------------------|----------------|
| Agent names in `agent-architecture.md` | `InventoryAgent`, `CartAgent`, `LoyaltyAgent`, `InteriorAgent` | `knowledge-agent`, `provisioning-agent`, `governance-agent`, `planning-agent` | **Update documentation** |
| File paths in `repo-map.md` | `inventory_agent_initializer.py`, etc. | `knowledge_agent_initializer.py`, etc. | **Update documentation** |
| Prompt names in `QA-REPORT.md` | `CartAgentPrompt.txt`, etc. | `cart_agent_prompt.txt` (then renamed to `provisioning_agent_prompt.txt`) | **Archive or update QA-REPORT.md** |
| Workshop docs in `02_02.md` | Old prompt names | New prompt names in code | **Update workshop or add note** |

### 8.2 Rule: When Docs Conflict with Code

Per DOCS-SOURCE-OF-TRUTH.md:
> "When documentation conflicts with code, **code is authoritative**."

**Action:** Update documentation to match implementation.

---

## 9. Protected Contracts (Preserved)

The following must remain unchanged per strategic directions:

| Contract | Location | Status |
|----------|----------|--------|
| API Routes | `src/a2a/main.py` | ✅ Preserved |
| Response Schema | `src/a2a/api/chat.py` | ✅ Preserved |
| DOM IDs | `src/a2a/templates/legacy/index.html` | ✅ Preserved |
| A2A Protocol | `/a2a/*` endpoints | ✅ Preserved |
| Agent Card Schema | `/agent-card` | ✅ Preserved |
| Session Management | UUID-based | ✅ Preserved |
| Agent Kingdom as Primary | `frontend/` at :3000 | ✅ Preserved |
| Dual Runtime Architecture | A2A (:8001) + Foundry (:8000) | ✅ Preserved |

---

## 10. Recommended Actions

### 10.1 Immediate Actions (HIGH Priority)

| Action | File | Change |
|--------|------|--------|
| **Update** | `src/docs/agent-architecture.md` | Replace `InventoryAgent`, `CartAgent`, etc. with `knowledge-agent`, `provisioning-agent`, etc. in Mermaid diagram |
| **Update** | `src/docs/repo-map.md` | Update file listing to current names |
| **Update** | `src/workflows/0502_sample_agent_deployment.yml` | Fix file path references |

### 10.2 Short-Term Actions (MEDIUM Priority)

| Action | File | Change |
|--------|------|--------|
| **Archive** | `QA-REPORT.md` | Move to `docs/archive/` (superseded by `docs/qa/` reports) |
| **Update** | `DOCS-SOURCE-OF-TRUTH.md` | Add new QA reports to inventory |
| **Create** | `docs/FRONTEND-DOCUMENTATION-INDEX.md` | Navigation index for frontend docs |
| **Review** | `docs/02_implement_multimodal_ai_shopping_assistant/02_02.md` | Add note about renamed files or update |

### 10.3 Long-Term Actions (LOW Priority)

| Action | File | Change |
|--------|------|--------|
| **Consider Archive** | `CLEAN_FRONTEND_PATHS_REPORT.md` | Historical - migration complete |
| **Consider Archive** | `CLEANUP-AND-RENAME-SUMMARY.md` | Historical - cleanup complete |
| **Consider Archive** | `FILE-RENAME-EXECUTION-REPORT.md` | Historical - rename complete |
| **Consider Merge** | `AGENT-KINGDOM-CITY-LAYOUT.md` + `AGENT-KINGDOM-VISIBLE-ENTITIES.md` | Reduce overlap |
| **Standardize** | `frontend/docs/*.md` | Align case convention with `src/docs/` |
| **Consider Rename** | `COPILOT_REPOSITORY_ARCHITECT_PROMPT.txt` | Change to `.md` for consistency |

---

## 11. Audit Appendix

### 11.1 Files Inspected

**Root-Level Markdown Files (26 files):**
- AGENT_CAPABILITY_MAP.md ✅
- AGENT_KINGDOM_VALIDATION_REPORT.md ✅
- AGENT_ORCHESTRATION_FLOW.md ✅
- AGENT_REGISTRY.md ✅
- AI_ENGINEERING_LOOP.md ✅
- AI_GOVERNANCE_INDEX.md ✅
- AI_SYSTEM_SYNC_REPORT.md ✅
- ARCHITECTURE-CONVERGENCE-REPORT.md ✅
- CHANGELOG.md ✅
- CLEANUP-AND-RENAME-SUMMARY.md ✅
- CLEAN_FRONTEND_PATHS_REPORT.md ✅
- COPILOT_REPOSITORY_ARCHITECT_PROMPT.txt ✅
- COPILOT_TASK_GENERATOR_PROMPT.md ✅
- DOCS-SOURCE-OF-TRUTH.md ✅
- ENGINEERING_TASK_TEMPLATE.md ✅
- FILE-RENAME-EXECUTION-REPORT.md ✅
- FRONTEND_CONVERGENCE_REPORT.md ✅
- GRAND_IDEA.md ✅
- index.md ✅
- MULTI-AGENT-REPOSITORY-STANDARD.md ✅
- PLATFORM-NAMING-STANDARD.md ✅
- QA-REPORT.md ✅
- README.md ✅
- SECURITY.md ✅
- SUPPORT.md ✅
- SYSTEM-BLUEPRINT.md ✅

**docs/ Planning Documents (19 files):**
- AGENT-KINGDOM-CITY-LAYOUT.md ✅
- AGENT-KINGDOM-DESIGN-DOCTRINE.md ✅
- AGENT-KINGDOM-UI-BLUEPRINT.md ✅
- AGENT-KINGDOM-VISIBLE-ENTITIES.md ✅
- AGENT-KINGDOM-WORLD-ARCHITECTURE.md ✅
- AGENT-KINGDOM-WORLD-COMPONENT-MAP.md ✅
- AGENT-KINGDOM-WORLD-IMPLEMENTATION-CHECKLIST.md ✅
- AGENT-KINGDOM-WORLD-SETUP.md ✅
- FRONTEND-COMPONENT-MAP.md ✅
- FRONTEND-FUTURE-TECH.md ✅
- FRONTEND-MIGRATION-CHECKLIST.md ✅
- FRONTEND-MODERNIZATION-PLAN.md ✅
- HEALTH-WEATHER-SYSTEM.md ✅
- KINGDOM-WORLD-STATE-MODEL.md ✅
- LIVING-AI-CITY-PREFLIGHT-REPORT.md ✅
- PIXEL-ASSET-PIPELINE-PLAN.md ✅
- PIXI-WORLD-PREFLIGHT-REPORT.md ✅
- QUEST-MOVEMENT-SYSTEM.md ✅
- RIVE-INTEGRATION-PLAN.md ✅

**docs/archive/ (17 files):**
- All 17 archived files verified present ✅

**docs/qa/ (4 files):**
- QA-BACKEND-RUNTIME-INTEGRITY-vNEXT.md ✅
- QA-FRONTEND-PRIMARY-PATH-vNEXT.md ✅
- QA-SYSTEM-CONVERGENCE-AUDIT-vNEXT.md ✅
- QA-REPO-HYGIENE-AND-DOCS-vNEXT.md (this file) ✅

**docs/DECISIONS/ (1 file):**
- 0001-architecture-baseline.md ✅

**src/docs/ (9 files):**
- agent-architecture.md ✅
- ai-collaboration-briefing.md ✅
- backend-architecture.md ✅
- frontend-architecture.md ✅
- project-overview.md ✅
- repo-map.md ✅
- runtime-flow.md ✅
- troubleshooting.md ✅
- ui-theming.md ✅

**frontend/ (4 files):**
- AGENT_KINGDOM_UI_ARCHITECTURE.md ✅
- AGENT_UI_ALIGNMENT_REPORT.md ✅
- LITTLE_COUNCIL_VALIDATION_REPORT.md ✅
- README.md ✅

**frontend/docs/ (5 files):**
- ADAPTER-ARCHITECTURE.md ✅
- INCIDENT-SYSTEM.md ✅
- PHASE_4.1_TILE_WORLD_COMPLETE.md ✅
- SHARED-STATE-ARCHITECTURE.md ✅
- VISUAL-SYSTEM-ARCHITECTURE.md ✅

### 11.2 Files Modified

None. This is a read-only audit.

### 11.3 Files Recommended for Rename/Archive/Delete

| File | Action | Priority |
|------|--------|----------|
| `QA-REPORT.md` | Archive to `docs/archive/` | MEDIUM |
| `src/docs/agent-architecture.md` | Update (fix diagram) | HIGH |
| `src/docs/repo-map.md` | Update (fix file list) | HIGH |
| `src/workflows/0502_sample_agent_deployment.yml` | Update (fix paths) | HIGH |
| `CLEAN_FRONTEND_PATHS_REPORT.md` | Consider archive | LOW |
| `CLEANUP-AND-RENAME-SUMMARY.md` | Consider archive | LOW |
| `FILE-RENAME-EXECUTION-REPORT.md` | Consider archive | LOW |
| `COPILOT_REPOSITORY_ARCHITECT_PROMPT.txt` | Consider rename to `.md` | LOW |

### 11.4 Assumptions Made

1. **Code is authoritative** — Per DOCS-SOURCE-OF-TRUTH.md, when docs conflict with code, docs should be updated
2. **Archive folder is permanent** — Documents in `docs/archive/` are historical record
3. **Workshop docs are instructional** — May intentionally differ from current codebase for teaching purposes
4. **Agent Kingdom is future direction** — Per strategic directions, frontend planning docs are canonical
5. **Root-level naming is intentional** — UPPER_CASE documents are for visibility, not a convention violation
6. **QA reports in docs/qa/ supersede QA-REPORT.md** — Newer, more detailed reports

### 11.5 Preserved Contracts/Invariants

| Contract | Status | Evidence |
|----------|--------|----------|
| Documentation does not modify code | ✅ Preserved | Read-only audit |
| Agent Kingdom as primary frontend | ✅ Preserved | Strategic direction maintained |
| Incremental changes only | ✅ Preserved | No large refactors proposed |
| API shape unchanged | ✅ Preserved | No backend changes proposed |
| DOM contracts unchanged | ✅ Preserved | No frontend DOM changes |
| A2A behavior unchanged | ✅ Preserved | No protocol changes |
| Session behavior unchanged | ✅ Preserved | No session logic changes |

---

## 12. Conclusion

The repository documentation is **well-organized** after the cleanup pass documented in CLEANUP-AND-RENAME-SUMMARY.md. Key improvements needed:

1. **Fix stale documentation** — `src/docs/agent-architecture.md` and `repo-map.md` have outdated agent names
2. **Archive outdated QA report** — `QA-REPORT.md` superseded by detailed reports in `docs/qa/`
3. **Update workflow file** — `0502_sample_agent_deployment.yml` has stale paths
4. **Consider consolidation** — Some Agent Kingdom docs have overlap but are acceptable

**Overall Assessment:** Documentation is functional but needs incremental cleanup to fully align with post-rename codebase.

---

*Report generated by repository hygiene and documentation rationalization audit on 2026-03-08*
