# Documentation Source of Truth

---
Title: Documentation Source of Truth  
Version: 1.0.2  
Status: Active  
Owner: Platform Team  
Last Updated: 2026-03-08  
Source of Truth: This document  
Supersedes: DOCUMENTATION-INVENTORY.md  
---

## Purpose

This document establishes canonical sources of truth for all documentation areas in the Agentic Engineering Workbench (AEW) repository. When documentation conflicts with code, **code is authoritative**.

---

## Quick Navigation

| Category | Index |
|----------|-------|
| **Governance** | [Governance Documents](#governance-documents) |
| **Architecture** | [Architecture Documents](#architecture-documents) |
| **Technical** | [Technical Documentation](#technical-documentation-srcdocs) |
| **Frontend/Kingdom** | [FRONTEND-DOCUMENTATION-INDEX.md](docs/FRONTEND-DOCUMENTATION-INDEX.md) |
| **QA Reports** | [QA Reports](#qa-reports-docsqa) |
| **Workshop Labs** | [Workshop Content](#workshop-content) |
| **Archived** | [Archived Documents](#archived-documents) |

---

## Governance Documents

Root-level documents that define project standards and conventions.

| Document | Location | Purpose | Status |
|----------|----------|---------|--------|
| README.md | Root | Project entry point | Active |
| SYSTEM-BLUEPRINT.md | Root | High-level architecture + quick start | Active |
| MULTI-AGENT-REPOSITORY-STANDARD.md | Root | Canonical folder structure + naming | Active |
| PLATFORM-NAMING-STANDARD.md | Root | Agent/resource naming conventions | Active |
| AI_GOVERNANCE_INDEX.md | Root | AI system interaction rules | Active |
| DOCS-SOURCE-OF-TRUTH.md | Root | This document — master index | Active |
| CHANGELOG.md | Root | Version history | Active |
| LICENSE | Root | License file | Active |
| SECURITY.md | Root | Security policy | Active |
| SUPPORT.md | Root | Support information | Active |

---

## Architecture Documents

Root-level documents that define system architecture and agent design.

| Document | Location | Purpose | Status |
|----------|----------|---------|--------|
| AGENT_REGISTRY.md | Root | Authoritative agent catalog | Active |
| AGENT_CAPABILITY_MAP.md | Root | Agent responsibilities + limitations | Active |
| AGENT_ORCHESTRATION_FLOW.md | Root | Multi-agent collaboration patterns | Active |
| AI_ENGINEERING_LOOP.md | Root | Human/AI collaboration workflow | Active |
| AI_SYSTEM_SYNC_REPORT.md | Root | Cross-AI synchronization document | Active |
| ARCHITECTURE-CONVERGENCE-REPORT.md | Root | Dual runtime documentation | Active |
| FRONTEND_CONVERGENCE_REPORT.md | Root | Frontend consolidation report | Active |
| AGENT_KINGDOM_VALIDATION_REPORT.md | Root | Frontend validation checklist | Active |
| GRAND_IDEA.md | Root | Project vision | Active |

---

## Technical Documentation (src/docs/)

Source-level technical documentation for implementation details.

### Active Documents (Authoritative)

| Area | Canonical Document | Location | Status |
|------|-------------------|----------|--------|
| **Project Overview** | project-overview.md | `src/docs/` | Active |
| **Repository Map** | repo-map.md | `src/docs/` | Active |
| **Backend Architecture** | backend-architecture.md | `src/docs/` | Active |
| **Frontend Architecture** | frontend-architecture.md | `src/docs/` | Active |
| **Runtime Flow** | runtime-flow.md | `src/docs/` | Active |
| **Agent Architecture** | agent-architecture.md | `src/docs/` | Active |
| **Troubleshooting** | troubleshooting.md | `src/docs/` | Active |
| **AI Collaboration Briefing** | ai-collaboration-briefing.md | `src/docs/` | Active |
| **UI Theming** | ui-theming.md | `src/docs/` | Active |
| **Architecture Decisions** | 0001-architecture-baseline.md | `docs/DECISIONS/` | Active |
| **Changelog** | CHANGELOG.md | Root | Active |
| **Documentation Index** | DOCS-SOURCE-OF-TRUTH.md | Root | Active |

---

## Copilot/AI Task Prompts

| Document | Location | Purpose | Status |
|----------|----------|---------|--------|
| COPILOT_REPOSITORY_ARCHITECT_PROMPT.md | Root | Copilot behavior rules | Active |
| COPILOT_TASK_GENERATOR_PROMPT.md | Root | Task analysis prompt | Active |
| ENGINEERING_TASK_TEMPLATE.md | Root | Task specification template | Active |

---

## QA Reports (docs/qa/)

QA audit reports for system convergence and implementation validation.

| Report | Purpose | Status |
|--------|---------|--------|
| QA-SYSTEM-CONVERGENCE-AUDIT-vNEXT.md | Full system convergence audit | Active |
| QA-REPO-HYGIENE-AND-DOCS-vNEXT.md | Documentation rationalization audit | Active |
| QA-FRONTEND-PRIMARY-PATH-vNEXT.md | Frontend convergence analysis | Active |
| QA-BACKEND-RUNTIME-INTEGRITY-vNEXT.md | Backend runtime audit | Active |
| QA-SAFE-IMPLEMENTATION-01-doc-sync.md | Pass 1: Documentation sync | Complete |
| QA-SAFE-IMPLEMENTATION-02-workflow-sync.md | Pass 2: Workflow sync | Complete |
| QA-SAFE-IMPLEMENTATION-03-archive-hygiene.md | Pass 3: Archive hygiene | Complete |
| QA-SAFE-IMPLEMENTATION-04-doc-index-refresh.md | Pass 4: Documentation index | Complete |

---

## Workshop Content (docs/01-07_*)

Lab exercises for the L300 workshop.

| Lab | Folder | Topic |
|-----|--------|-------|
| Lab 1 | `docs/01_deploy_configure_resources/` | Resource deployment |
| Lab 2 | `docs/02_implement_multimodal_ai_shopping_assistant/` | AI assistant implementation |
| Lab 3 | `docs/03_extend_shopping_assistant_with_a2a/` | A2A extension |
| Lab 4 | `docs/04_observability_ai_foundry/` | Observability |
| Lab 5 | `docs/05_agentic_devops/` | DevOps |
| Lab 6 | `docs/06_red_teaming_troubleshooting/` | Security/troubleshooting |
| Lab 7 | `docs/07_resource_cleanup/` | Cleanup |

--- Archived Documents

The following transitional/migration documents have been moved to `docs/archive/`:

| Document | Superseded By | Status |
|----------|--------------|--------|
| AGENT-NAMING-COMPATIBILITY-EXCEPTIONS.md | CHANGELOG.md | Archived |
| AGENT-NAMING-EXECUTION-RESULTS.md | CHANGELOG.md | Archived |
| AGENT-NAMING-IMPACT-ANALYSIS.md | CHANGELOG.md | Archived |
| AGENT-NAMING-SOURCE-OF-TRUTH.md | DOCS-SOURCE-OF-TRUTH.md | Archived |
| AGENT-NAMING-VALIDATION.md | CHANGELOG.md | Archived |
| AZURE-MIGRATION-PLAN.md | CHANGELOG.md | Archived |
| BASELINE-RELEASE-CHECKPOINT.md | CHANGELOG.md | Archived |
| BASELINE-VALIDATION.md | CHANGELOG.md | Archived |
| CLEAN_FRONTEND_PATHS_REPORT.md | FRONTEND_CONVERGENCE_REPORT.md | Archived |
| CLEANUP-AND-RENAME-SUMMARY.md | CHANGELOG.md | Archived |
| DOCUMENTATION-INVENTORY.md | DOCS-SOURCE-OF-TRUTH.md | Archived |
| FILE-RENAME-EXECUTION-REPORT.md | CHANGELOG.md | Archived |
| MIGRATION-VERIFICATION-REPORT.md | CHANGELOG.md | Archived |
| NAMING-INVENTORY.md | repo-map.md | Archived |
| NAMING-MIGRATION-TABLE.md | CHANGELOG.md | Archived |
| POST-RENAME-VALIDATION.md | CHANGELOG.md | Archived |
| QA-REPORT.md | docs/qa/ reports | Archived |
| RENAME-PLAN.md | CHANGELOG.md | Archived |
| REPO-HEALTH-CHECK.md | docs/qa/ reports | Archived |
| REPO-NAMING-CONVERGENCE.md | CHANGELOG.md | Archived |
| workbench-shell-implementation.md | N/A | Archived |

## Source of Truth Hierarchy

```
┌─────────────────────────────────────────────────────────────┐
│  1. CODE (Always authoritative)                             │
│     src/**/*.py, src/**/*.js, src/**/*.html                │
├─────────────────────────────────────────────────────────────┤
│  2. ACTIVE DOCUMENTATION                                    │
│     src/docs/*.md, docs/DECISIONS/*.md                     │
├─────────────────────────────────────────────────────────────┤
│  3. REFERENCE DOCUMENTATION                                 │
│     Standards documents, historical context                 │
├─────────────────────────────────────────────────────────────┤
│  4. DEPRECATED DOCUMENTATION                                │
│     Migration artifacts, superseded docs                    │
└─────────────────────────────────────────────────────────────┘
```

## Topic Ownership

| Topic | Canonical Source | Code Location |
|-------|-----------------|---------------|
| API Routes | backend-architecture.md | `src/a2a/main.py`, `src/a2a/api/chat.py` |
| DOM Contract | frontend-architecture.md | `src/a2a/templates/index.html`, `src/a2a/static/js/chat.js` |
| Agent IDs | agent-architecture.md | `src/app/agents/*_initializer.py` |
| Prompt Files | repo-map.md | `src/prompts/*.txt` |
| Response Schema | backend-architecture.md | `src/a2a/api/chat.py` |
| A2A Protocol | agent-architecture.md | `src/a2a/agent/a2a_server.py`, `src/a2a/agent/agent_executor.py` |
| Themes | ui-theming.md | `src/a2a/static/css/style.css` |
| Environment Config | troubleshooting.md | `src/env_sample.txt` |

## Naming Conventions (Current)

### Agent Components

| Component | Current Name | File Location |
|-----------|-------------|---------------|
| Main Orchestrator | `WorkbenchOrchestrator` | `src/a2a/agent/orchestrator.py` |
| Orchestrator Initializer | `orchestrator_initializer.py` | `src/app/agents/` |
| Orchestrator Prompt | `orchestrator_prompt.txt` | `src/prompts/` |
| Provisioning Agent | `provisioning-agent` | `src/app/agents/provisioning_agent_initializer.py` |
| Governance Agent | `governance-agent` | `src/app/agents/governance_agent_initializer.py` |
| Planning Agent | `planning-agent` | `src/app/agents/planning_agent_initializer.py` |
| Knowledge Agent | `knowledge-agent` | `src/app/agents/knowledge_agent_initializer.py` |
| Handoff Agent | `handoff-agent` | `src/app/agents/handoff_agent_initializer.py` |

### Frontend Components

| Component | Current Name | File Location |
|-----------|-------------|---------------|
| Chat Class | `WorkbenchChat` | `src/a2a/static/js/chat.js` |
| Theme Switcher | `theme-switcher.js` (IIFE) | `src/a2a/static/js/` |

### Infrastructure

| Resource | Naming Pattern |
|----------|---------------|
| Cosmos DB Database | `workbench` |
| Blob Container | `workbench-data` |
| Environment Prefix | `AEW_AGENT_*` |

## Document Update Protocol

1. **Before updating documentation:**
   - Check this file for canonical source
   - Verify content against code
   - Update version and Last Updated fields

2. **After code changes affecting documentation:**
   - Update relevant canonical documents
   - Update CHANGELOG.md
   - Mark superseded documents as Deprecated

3. **Creating new documents:**
   - Add to this inventory
   - Assign Status (Active/Reference/Deprecated)
   - Include standard header

## Standard Document Header

All Active documents should include:

```markdown
---
Title: [Document Title]
Version: [SemVer]
Status: Active | Reference | Deprecated
Owner: [Team/Individual]
Last Updated: [YYYY-MM-DD]
Source of Truth: [Self | Other Document]
Supersedes: [Document name or "None"]
---
```

## Revision History

| Date | Version | Change |
|------|---------|--------|
| 2026-03-08 | 1.0.2 | Added QA Reports, Governance, Architecture, Workshop sections; created FRONTEND-DOCUMENTATION-INDEX.md |
| 2026-03-08 | 1.0.1 | Added archived documents from Pass 3 hygiene |
| 2026-03-07 | 1.0.0 | Initial documentation source of truth established |
