---
Title: Documentation Inventory  
Version: 1.0  
Status: **DEPRECATED**  
Owner: Platform Team  
Last Updated: 2026-03-07  
Source of Truth: DOCS-SOURCE-OF-TRUTH.md  
Supersedes: None  
---

> ⚠️ **DEPRECATED**: This document has been superseded by `DOCS-SOURCE-OF-TRUTH.md`.
> Use DOCS-SOURCE-OF-TRUTH.md as the canonical documentation index.

# Documentation Inventory

**Generated:** March 7, 2026  
**Repository:** TechWorkshop-L300-AI-Apps-and-agents  
**Total Documents:** 52 markdown files

---

## Executive Summary

This repository contains 52 markdown documentation files distributed across three main locations:
- **Root directory:** 18 files (project management, standards, migration tracking)
- **docs/:** 22 files (workshop/tutorial content)
- **src/docs/:** 8 files (technical architecture documentation)

The documentation is in a **hybrid state** following a naming migration. Several documents overlap in content, particularly around architecture and project overview topics.

---

## Document Categories

### Legend

| Category | Description |
|----------|-------------|
| **CORE ARCHITECTURE** | Authoritative system design documents |
| **ENGINEERING REFERENCE** | Implementation details or developer guides |
| **AI COLLABORATION** | Documents intended to help AI assistants understand the repo |
| **PROJECT CONTEXT** | High-level overview or workshop material |
| **LEGACY / EXPERIMENTAL** | Outdated, superseded, or migration tracking documents |

---

## Complete Inventory

### Root Directory (/)

| File Path | Category | Summary | Overlaps With | Recommendation |
|-----------|----------|---------|---------------|----------------|
| [README.md](README.md) | PROJECT CONTEXT | Project introduction, links to GitHub Pages workshop | [index.md](index.md), [src/docs/project-overview.md](src/docs/project-overview.md) | **KEEP** - Canonical project entry point |
| [index.md](index.md) | PROJECT CONTEXT | Jekyll front page for GitHub Pages, workshop overview | [README.md](README.md) | **KEEP** - Required for GitHub Pages |
| [SYSTEM-BLUEPRINT.md](SYSTEM-BLUEPRINT.md) | CORE ARCHITECTURE | Comprehensive system overview with diagrams, troubleshooting, component summary | [src/docs/project-overview.md](src/docs/project-overview.md), [src/docs/backend-architecture.md](src/docs/backend-architecture.md) | **KEEP** - Primary quick-reference architecture document |
| [PLATFORM-NAMING-STANDARD.md](PLATFORM-NAMING-STANDARD.md) | ENGINEERING REFERENCE | Authoritative naming conventions for platform, agents, Azure resources | [AGENT-NAMING-SOURCE-OF-TRUTH.md](AGENT-NAMING-SOURCE-OF-TRUTH.md) | **KEEP** - Canonical naming standard |
| [AGENT-NAMING-SOURCE-OF-TRUTH.md](AGENT-NAMING-SOURCE-OF-TRUTH.md) | ENGINEERING REFERENCE | Agent registry, domain routing, migration mapping | [PLATFORM-NAMING-STANDARD.md](PLATFORM-NAMING-STANDARD.md) | **MERGE** - Consolidate into PLATFORM-NAMING-STANDARD.md |
| [RENAME-PLAN.md](RENAME-PLAN.md) | LEGACY / EXPERIMENTAL | Detailed plan for renaming product-helper to AEW | [NAMING-MIGRATION-TABLE.md](NAMING-MIGRATION-TABLE.md), [NAMING-INVENTORY.md](NAMING-INVENTORY.md) | **ARCHIVE** - Migration planning (historical) |
| [NAMING-MIGRATION-TABLE.md](NAMING-MIGRATION-TABLE.md) | LEGACY / EXPERIMENTAL | Complete old-to-new naming mapping table | [RENAME-PLAN.md](RENAME-PLAN.md), [NAMING-INVENTORY.md](NAMING-INVENTORY.md) | **ARCHIVE** - Migration reference (historical) |
| [NAMING-INVENTORY.md](NAMING-INVENTORY.md) | LEGACY / EXPERIMENTAL | Detailed inventory of all names requiring migration | [RENAME-PLAN.md](RENAME-PLAN.md), [NAMING-MIGRATION-TABLE.md](NAMING-MIGRATION-TABLE.md) | **ARCHIVE** - Migration inventory (historical) |
| [AGENT-NAMING-IMPACT-ANALYSIS.md](AGENT-NAMING-IMPACT-ANALYSIS.md) | LEGACY / EXPERIMENTAL | Impact analysis of naming standardization | [AGENT-NAMING-EXECUTION-RESULTS.md](AGENT-NAMING-EXECUTION-RESULTS.md) | **ARCHIVE** - Migration analysis (historical) |
| [AGENT-NAMING-VALIDATION.md](AGENT-NAMING-VALIDATION.md) | LEGACY / EXPERIMENTAL | Validation report for naming migration | [AGENT-NAMING-EXECUTION-RESULTS.md](AGENT-NAMING-EXECUTION-RESULTS.md) | **ARCHIVE** - Migration validation (historical) |
| [AGENT-NAMING-EXECUTION-RESULTS.md](AGENT-NAMING-EXECUTION-RESULTS.md) | LEGACY / EXPERIMENTAL | Results of naming migration execution | [AGENT-NAMING-VALIDATION.md](AGENT-NAMING-VALIDATION.md) | **ARCHIVE** - Migration results (historical) |
| [AGENT-NAMING-COMPATIBILITY-EXCEPTIONS.md](AGENT-NAMING-COMPATIBILITY-EXCEPTIONS.md) | ENGINEERING REFERENCE | Intentional naming exceptions and backwards compatibility | None | **KEEP** - Documents intentional exceptions |
| [AZURE-MIGRATION-PLAN.md](AZURE-MIGRATION-PLAN.md) | ENGINEERING REFERENCE | Azure resource migration plan with scripts | [MIGRATION-VERIFICATION-REPORT.md](MIGRATION-VERIFICATION-REPORT.md) | **KEEP** - Operational Azure migration guide |
| [MIGRATION-VERIFICATION-REPORT.md](MIGRATION-VERIFICATION-REPORT.md) | LEGACY / EXPERIMENTAL | Status report of Azure migration progress | [AZURE-MIGRATION-PLAN.md](AZURE-MIGRATION-PLAN.md) | **ARCHIVE** - Migration status snapshot |
| [BASELINE-VALIDATION.md](BASELINE-VALIDATION.md) | ENGINEERING REFERENCE | Quick validation checklist for application startup | [src/docs/troubleshooting.md](src/docs/troubleshooting.md) | **MERGE** - Consolidate into troubleshooting.md |
| [REPO-HEALTH-CHECK.md](REPO-HEALTH-CHECK.md) | LEGACY / EXPERIMENTAL | Repository health assessment with rename status | Multiple migration docs | **ARCHIVE** - Migration health check (historical) |
| [SECURITY.md](SECURITY.md) | PROJECT CONTEXT | Microsoft security policy boilerplate | None | **KEEP** - Required standard file |
| [SUPPORT.md](SUPPORT.md) | PROJECT CONTEXT | Support and issue reporting guidance | None | **KEEP** - Required standard file |

### Workshop Documentation (docs/)

| File Path | Category | Summary | Overlaps With | Recommendation |
|-----------|----------|---------|---------------|----------------|
| [docs/01_deploy_configure_resources/01_deploy_configure_resources.md](docs/01_deploy_configure_resources/01_deploy_configure_resources.md) | PROJECT CONTEXT | Exercise 01 overview: Deploy and configure Azure resources | None | **KEEP** - Workshop module |
| [docs/01_deploy_configure_resources/01_01.md](docs/01_deploy_configure_resources/01_01.md) | PROJECT CONTEXT | Task 1 of Exercise 01 | None | **KEEP** - Workshop task |
| [docs/01_deploy_configure_resources/01_02.md](docs/01_deploy_configure_resources/01_02.md) | PROJECT CONTEXT | Task 2 of Exercise 01 | None | **KEEP** - Workshop task |
| [docs/01_deploy_configure_resources/01_03.md](docs/01_deploy_configure_resources/01_03.md) | PROJECT CONTEXT | Task 3 of Exercise 01 | None | **KEEP** - Workshop task |
| [docs/02_implement_multimodal_ai_shopping_assistant/02_implement_multimodal_ai_shopping_assistant.md](docs/02_implement_multimodal_ai_shopping_assistant/02_implement_multimodal_ai_shopping_assistant.md) | PROJECT CONTEXT | Exercise 02 overview: Build multimodal AI shopping assistant | None | **KEEP** - Workshop module |
| [docs/02_implement_multimodal_ai_shopping_assistant/02_01.md](docs/02_implement_multimodal_ai_shopping_assistant/02_01.md) | PROJECT CONTEXT | Task 1 of Exercise 02 | None | **KEEP** - Workshop task |
| [docs/02_implement_multimodal_ai_shopping_assistant/02_02.md](docs/02_implement_multimodal_ai_shopping_assistant/02_02.md) | PROJECT CONTEXT | Task 2 of Exercise 02 | None | **KEEP** - Workshop task |
| [docs/02_implement_multimodal_ai_shopping_assistant/02_03.md](docs/02_implement_multimodal_ai_shopping_assistant/02_03.md) | PROJECT CONTEXT | Task 3 of Exercise 02 | None | **KEEP** - Workshop task |
| [docs/03_extend_shopping_assistant_with_a2a/03_extend_shopping_assistant_with_a2a.md](docs/03_extend_shopping_assistant_with_a2a/03_extend_shopping_assistant_with_a2a.md) | PROJECT CONTEXT | Exercise 03 overview: A2A Protocol integration | None | **KEEP** - Workshop module |
| [docs/03_extend_shopping_assistant_with_a2a/03_01.md](docs/03_extend_shopping_assistant_with_a2a/03_01.md) | PROJECT CONTEXT | Task 1 of Exercise 03 | None | **KEEP** - Workshop task |
| [docs/03_extend_shopping_assistant_with_a2a/03_02.md](docs/03_extend_shopping_assistant_with_a2a/03_02.md) | PROJECT CONTEXT | Task 2 of Exercise 03 | None | **KEEP** - Workshop task |
| [docs/04_observability_ai_foundry/04_observability_ai_foundry.md](docs/04_observability_ai_foundry/04_observability_ai_foundry.md) | PROJECT CONTEXT | Exercise 04 overview: Observability in Microsoft Foundry | None | **KEEP** - Workshop module |
| [docs/04_observability_ai_foundry/04_01.md](docs/04_observability_ai_foundry/04_01.md) | PROJECT CONTEXT | Task 1 of Exercise 04 | None | **KEEP** - Workshop task |
| [docs/04_observability_ai_foundry/04_02.md](docs/04_observability_ai_foundry/04_02.md) | PROJECT CONTEXT | Task 2 of Exercise 04 | None | **KEEP** - Workshop task |
| [docs/04_observability_ai_foundry/04_03.md](docs/04_observability_ai_foundry/04_03.md) | PROJECT CONTEXT | Task 3 of Exercise 04 | None | **KEEP** - Workshop task |
| [docs/05_agentic_devops/05_agentic_devops.md](docs/05_agentic_devops/05_agentic_devops.md) | PROJECT CONTEXT | Exercise 05 overview: Agentic DevOps with GitHub Actions | None | **KEEP** - Workshop module |
| [docs/05_agentic_devops/05_01.md](docs/05_agentic_devops/05_01.md) | PROJECT CONTEXT | Task 1 of Exercise 05 | None | **KEEP** - Workshop task |
| [docs/05_agentic_devops/05_02.md](docs/05_agentic_devops/05_02.md) | PROJECT CONTEXT | Task 2 of Exercise 05 | None | **KEEP** - Workshop task |
| [docs/06_red_teaming_troubleshooting/06_red_teaming_troubleshooting.md](docs/06_red_teaming_troubleshooting/06_red_teaming_troubleshooting.md) | PROJECT CONTEXT | Exercise 06 overview: AI Red Teaming | None | **KEEP** - Workshop module |
| [docs/06_red_teaming_troubleshooting/06_01.md](docs/06_red_teaming_troubleshooting/06_01.md) | PROJECT CONTEXT | Task 1 of Exercise 06 | None | **KEEP** - Workshop task |
| [docs/06_red_teaming_troubleshooting/06_02.md](docs/06_red_teaming_troubleshooting/06_02.md) | PROJECT CONTEXT | Task 2 of Exercise 06 | None | **KEEP** - Workshop task |
| [docs/06_red_teaming_troubleshooting/06_03.md](docs/06_red_teaming_troubleshooting/06_03.md) | PROJECT CONTEXT | Task 3 of Exercise 06 | None | **KEEP** - Workshop task |
| [docs/07_resource_cleanup/07_resource_cleanup.md](docs/07_resource_cleanup/07_resource_cleanup.md) | PROJECT CONTEXT | Exercise 07 overview: Resource cleanup | None | **KEEP** - Workshop module |
| [docs/07_resource_cleanup/07_01.md](docs/07_resource_cleanup/07_01.md) | PROJECT CONTEXT | Task 1 of Exercise 07 | None | **KEEP** - Workshop task |
| [docs/workbench-shell-implementation.md](docs/workbench-shell-implementation.md) | LEGACY / EXPERIMENTAL | UI restructuring plan for workbench shell layout | None | **ARCHIVE** - Implementation plan (not executed) |

### Technical Documentation (src/docs/)

| File Path | Category | Summary | Overlaps With | Recommendation |
|-----------|----------|---------|---------------|----------------|
| [src/docs/project-overview.md](src/docs/project-overview.md) | CORE ARCHITECTURE | Comprehensive project overview with architecture diagrams | [SYSTEM-BLUEPRINT.md](SYSTEM-BLUEPRINT.md), [README.md](README.md) | **KEEP** - Detailed project documentation |
| [src/docs/backend-architecture.md](src/docs/backend-architecture.md) | CORE ARCHITECTURE | FastAPI backend architecture, endpoints, routing | [SYSTEM-BLUEPRINT.md](SYSTEM-BLUEPRINT.md) | **KEEP** - Canonical backend architecture |
| [src/docs/frontend-architecture.md](src/docs/frontend-architecture.md) | CORE ARCHITECTURE | Frontend HTML/CSS/JS architecture, DOM contracts | None | **KEEP** - Canonical frontend architecture |
| [src/docs/agent-architecture.md](src/docs/agent-architecture.md) | CORE ARCHITECTURE | Agent layer architecture, A2A protocol, request flow | [SYSTEM-BLUEPRINT.md](SYSTEM-BLUEPRINT.md) | **KEEP** - Canonical agent architecture |
| [src/docs/runtime-flow.md](src/docs/runtime-flow.md) | CORE ARCHITECTURE | Detailed runtime sequences: startup, page load, chat message lifecycle | [SYSTEM-BLUEPRINT.md](SYSTEM-BLUEPRINT.md) | **KEEP** - Canonical runtime flow documentation |
| [src/docs/repo-map.md](src/docs/repo-map.md) | ENGINEERING REFERENCE | Repository directory structure and file responsibilities | None | **KEEP** - Canonical repository map |
| [src/docs/troubleshooting.md](src/docs/troubleshooting.md) | ENGINEERING REFERENCE | Troubleshooting guide with common issues and solutions | [BASELINE-VALIDATION.md](BASELINE-VALIDATION.md), [SYSTEM-BLUEPRINT.md](SYSTEM-BLUEPRINT.md) | **KEEP** - Canonical troubleshooting guide |
| [src/docs/ui-theming.md](src/docs/ui-theming.md) | ENGINEERING REFERENCE | CSS theming system documentation | None | **KEEP** - Theming reference |
| [src/docs/ai-collaboration-briefing.md](src/docs/ai-collaboration-briefing.md) | AI COLLABORATION | AI assistant onboarding document: safe zones, contracts, modification guidelines | [SYSTEM-BLUEPRINT.md](SYSTEM-BLUEPRINT.md) | **KEEP** - Canonical AI collaboration briefing |

---

## Canonical Sources

Based on the analysis, the following documents should serve as **canonical sources** for key topics:

| Topic | Canonical Document | Rationale |
|-------|-------------------|-----------|
| **Project Overview** | [src/docs/project-overview.md](src/docs/project-overview.md) | Most comprehensive project description with diagrams |
| **Repository Map** | [src/docs/repo-map.md](src/docs/repo-map.md) | Dedicated file structure documentation |
| **Backend Architecture** | [src/docs/backend-architecture.md](src/docs/backend-architecture.md) | Detailed FastAPI/endpoint documentation |
| **Frontend Architecture** | [src/docs/frontend-architecture.md](src/docs/frontend-architecture.md) | Only dedicated frontend architecture document |
| **Agent Architecture** | [src/docs/agent-architecture.md](src/docs/agent-architecture.md) | Focused agent layer documentation |
| **Runtime Flow** | [src/docs/runtime-flow.md](src/docs/runtime-flow.md) | Detailed sequence diagrams and lifecycle docs |
| **Troubleshooting** | [src/docs/troubleshooting.md](src/docs/troubleshooting.md) | Comprehensive troubleshooting with solutions |
| **AI Collaboration Briefing** | [src/docs/ai-collaboration-briefing.md](src/docs/ai-collaboration-briefing.md) | Purpose-built for AI assistants |
| **Quick Reference** | [SYSTEM-BLUEPRINT.md](SYSTEM-BLUEPRINT.md) | Consolidated quick-reference with links to detailed docs |
| **Naming Standard** | [PLATFORM-NAMING-STANDARD.md](PLATFORM-NAMING-STANDARD.md) | Authoritative naming conventions |

---

## Overlap Analysis

### High Overlap Clusters

#### Cluster 1: Project Overview
| Documents | Overlap Type |
|-----------|-------------|
| [README.md](README.md) | Brief intro, links to workshop |
| [index.md](index.md) | Jekyll front page (similar to README) |
| [src/docs/project-overview.md](src/docs/project-overview.md) | Detailed technical overview |
| [SYSTEM-BLUEPRINT.md](SYSTEM-BLUEPRINT.md) | Quick reference with architecture |

**Resolution:** Each serves a distinct purpose—keep all.

#### Cluster 2: Migration/Naming Documents
| Documents | Overlap Type |
|-----------|-------------|
| [RENAME-PLAN.md](RENAME-PLAN.md) | Planning document |
| [NAMING-INVENTORY.md](NAMING-INVENTORY.md) | Item inventory |
| [NAMING-MIGRATION-TABLE.md](NAMING-MIGRATION-TABLE.md) | Mapping table |
| [AGENT-NAMING-IMPACT-ANALYSIS.md](AGENT-NAMING-IMPACT-ANALYSIS.md) | Impact analysis |
| [AGENT-NAMING-VALIDATION.md](AGENT-NAMING-VALIDATION.md) | Validation results |
| [AGENT-NAMING-EXECUTION-RESULTS.md](AGENT-NAMING-EXECUTION-RESULTS.md) | Execution results |
| [AGENT-NAMING-SOURCE-OF-TRUTH.md](AGENT-NAMING-SOURCE-OF-TRUTH.md) | Source of truth |
| [REPO-HEALTH-CHECK.md](REPO-HEALTH-CHECK.md) | Health assessment |
| [MIGRATION-VERIFICATION-REPORT.md](MIGRATION-VERIFICATION-REPORT.md) | Verification |

**Resolution:** Archive most migration docs; keep PLATFORM-NAMING-STANDARD.md and AGENT-NAMING-COMPATIBILITY-EXCEPTIONS.md as active references.

#### Cluster 3: Troubleshooting/Validation
| Documents | Overlap Type |
|-----------|-------------|
| [src/docs/troubleshooting.md](src/docs/troubleshooting.md) | Full troubleshooting guide |
| [BASELINE-VALIDATION.md](BASELINE-VALIDATION.md) | Quick validation checklist |
| [SYSTEM-BLUEPRINT.md](SYSTEM-BLUEPRINT.md) | Brief troubleshooting section |

**Resolution:** Merge BASELINE-VALIDATION.md into troubleshooting.md.

---

## Action Summary

### KEEP (38 documents)
- All workshop docs (docs/01-07)
- All src/docs/ technical documentation
- README.md, index.md, SYSTEM-BLUEPRINT.md
- PLATFORM-NAMING-STANDARD.md, AGENT-NAMING-COMPATIBILITY-EXCEPTIONS.md
- AZURE-MIGRATION-PLAN.md
- SECURITY.md, SUPPORT.md

### MERGE (2 documents)
| Source | Target |
|--------|--------|
| [AGENT-NAMING-SOURCE-OF-TRUTH.md](AGENT-NAMING-SOURCE-OF-TRUTH.md) | [PLATFORM-NAMING-STANDARD.md](PLATFORM-NAMING-STANDARD.md) |
| [BASELINE-VALIDATION.md](BASELINE-VALIDATION.md) | [src/docs/troubleshooting.md](src/docs/troubleshooting.md) |

### ARCHIVE (11 documents)
Move to `docs/archive/migration/` or similar:
- [RENAME-PLAN.md](RENAME-PLAN.md)
- [NAMING-MIGRATION-TABLE.md](NAMING-MIGRATION-TABLE.md)
- [NAMING-INVENTORY.md](NAMING-INVENTORY.md)
- [AGENT-NAMING-IMPACT-ANALYSIS.md](AGENT-NAMING-IMPACT-ANALYSIS.md)
- [AGENT-NAMING-VALIDATION.md](AGENT-NAMING-VALIDATION.md)
- [AGENT-NAMING-EXECUTION-RESULTS.md](AGENT-NAMING-EXECUTION-RESULTS.md)
- [REPO-HEALTH-CHECK.md](REPO-HEALTH-CHECK.md)
- [MIGRATION-VERIFICATION-REPORT.md](MIGRATION-VERIFICATION-REPORT.md)
- [docs/workbench-shell-implementation.md](docs/workbench-shell-implementation.md)

### MOVE (1 document)
| Document | Current Location | Suggested Location |
|----------|-----------------|-------------------|
| None identified | — | — |

---

## Category Distribution

```
CORE ARCHITECTURE:      6 documents (12%)
  └── src/docs/: project-overview, backend-architecture, frontend-architecture,
      agent-architecture, runtime-flow
  └── Root: SYSTEM-BLUEPRINT.md

ENGINEERING REFERENCE:  7 documents (13%)
  └── src/docs/: repo-map, troubleshooting, ui-theming
  └── Root: PLATFORM-NAMING-STANDARD.md, AGENT-NAMING-COMPATIBILITY-EXCEPTIONS.md,
      AZURE-MIGRATION-PLAN.md, BASELINE-VALIDATION.md

AI COLLABORATION:       1 document (2%)
  └── src/docs/ai-collaboration-briefing.md

PROJECT CONTEXT:       27 documents (52%)
  └── Root: README.md, index.md, SECURITY.md, SUPPORT.md
  └── docs/: All 22 workshop exercise documents

LEGACY / EXPERIMENTAL: 11 documents (21%)
  └── Root: All migration tracking documents
  └── docs/: workbench-shell-implementation.md
```

---

## Recommended Documentation Structure

After cleanup, the documentation would follow this hierarchy:

```
/
├── README.md                           # Project entry point
├── index.md                            # GitHub Pages front page
├── SYSTEM-BLUEPRINT.md                 # Quick reference architecture
├── PLATFORM-NAMING-STANDARD.md         # Naming conventions (merged)
├── AGENT-NAMING-COMPATIBILITY-EXCEPTIONS.md  # Intentional exceptions
├── AZURE-MIGRATION-PLAN.md             # Azure migration guide
├── SECURITY.md                         # Security policy
├── SUPPORT.md                          # Support info
│
├── docs/                               # Workshop material
│   ├── 01_deploy_configure_resources/
│   ├── 02_implement_multimodal_ai_shopping_assistant/
│   ├── 03_extend_shopping_assistant_with_a2a/
│   ├── 04_observability_ai_foundry/
│   ├── 05_agentic_devops/
│   ├── 06_red_teaming_troubleshooting/
│   ├── 07_resource_cleanup/
│   └── archive/                        # Historical migration docs
│       └── migration/
│
└── src/docs/                           # Technical documentation
    ├── project-overview.md             # Canonical: Project Overview
    ├── repo-map.md                     # Canonical: Repository Map
    ├── backend-architecture.md         # Canonical: Backend Architecture
    ├── frontend-architecture.md        # Canonical: Frontend Architecture
    ├── agent-architecture.md           # Canonical: Agent Architecture
    ├── runtime-flow.md                 # Canonical: Runtime Flow
    ├── troubleshooting.md              # Canonical: Troubleshooting (merged)
    ├── ui-theming.md                   # Theming reference
    └── ai-collaboration-briefing.md    # Canonical: AI Collaboration
```

---

## Next Steps

1. **No immediate action required** — This is an analysis-only report
2. **Future cleanup phase:**
   - Archive migration documents to `docs/archive/migration/`
   - Merge AGENT-NAMING-SOURCE-OF-TRUTH.md into PLATFORM-NAMING-STANDARD.md
   - Merge BASELINE-VALIDATION.md into src/docs/troubleshooting.md
3. **Maintain canonical sources** — Update SYSTEM-BLUEPRINT.md to link to canonical documents

