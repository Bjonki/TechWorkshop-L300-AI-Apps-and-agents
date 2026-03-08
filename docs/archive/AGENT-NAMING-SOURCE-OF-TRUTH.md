---
Title: Agent Naming Source of Truth  
Version: 1.0  
Status: **DEPRECATED**  
Owner: Platform Team  
Last Updated: 2026-03-07  
Source of Truth: DOCS-SOURCE-OF-TRUTH.md  
Supersedes: None  
---

> ⚠️ **DEPRECATED**: This document has been superseded by `DOCS-SOURCE-OF-TRUTH.md`. 
> Refer to that document for current naming conventions and documentation structure.

# Agent Naming Source of Truth

> **Document Version:** 1.0  
> **Last Updated:** 2025-01-XX  
> **Status:** ~~Authoritative~~ DEPRECATED

This document defines the canonical agent naming convention for the Agentic Engineering Workbench (AEW).

---

## Platform Identity

| Property | Value |
|----------|-------|
| **Full Name** | Agentic Engineering Workbench |
| **Short Name** | Workbench |
| **Abbreviation** | AEW |
| **Legacy Name** | Zava (DEPRECATED) |

---

## Agent Registry

### Primary Agents

| Agent ID | Display Name | Role | Description |
|----------|--------------|------|-------------|
| `workbench-orchestrator` | Workbench Orchestrator | Orchestrator | Main entry point, routes requests, coordinates sub-agents |
| `interior-agent` | Interior Design Specialist | Builder | Room design, decorating, color schemes, furniture recommendations |
| `inventory-agent` | Inventory Agent | Planner | Product availability, stock checks, inventory queries |
| `loyalty-agent` | Loyalty Agent | Reviewer | Discounts, promotions, loyalty programs, customer benefits |
| `cart-agent` | Cart Agent | Builder | Shopping cart operations (add/remove, view, checkout) |
| `handoff-agent` | Handoff Service | Orchestrator | Intent classification and domain routing |

### Sub-Agents (Internal)

| Agent Class | Display Name | Role | Parent |
|-------------|--------------|------|--------|
| `ReviewerAgent` | Reviewer Agent | Reviewer | WorkbenchOrchestrator |
| `PlannerAgent` | Planner Agent | Planner | WorkbenchOrchestrator |
| `BuilderAgent` | Builder Agent | Builder | WorkbenchOrchestrator |

---

## Domain Routing

| Domain ID | Target Agent | Description |
|-----------|--------------|-------------|
| `orchestrator` | workbench-orchestrator | Engineering tasks, architecture, planning, debugging |
| `interior_agent` | interior-agent | Room design, decorating, image creation |
| `inventory_agent` | inventory-agent | Product availability, stock checks |
| `loyalty_agent` | loyalty-agent | Discounts, promotions, loyalty programs |
| `cart_agent` | cart-agent | Shopping cart operations |

---

## Environment Variables

```env
# Agent IDs (from Microsoft Foundry)
AEW_orchestrator=workbench-orchestrator
AEW_interior_agent=interior-agent
AEW_inventory_agent=inventory-agent
AEW_loyalty_agent=loyalty-agent
AEW_cart_agent=cart-agent
AEW_handoff_agent=handoff-agent

# Storage Configuration
storage_container_name="workbench-data"
DATABASE_NAME="workbench"
```

---

## Prompt Files

| Agent | Prompt File |
|-------|-------------|
| Orchestrator | `OrchestratorPrompt.txt` |
| Interior Agent | `InteriorAgentPrompt.txt` |
| Inventory Agent | `InventoryAgentPrompt.txt` |
| Loyalty Agent | `LoyaltyAgentPrompt.txt` |
| Cart Agent | `CartAgentPrompt.txt` |
| Handoff Agent | `HandoffAgentPrompt.txt` |

---

## Migration Mapping (Legacy → Current)

| Legacy Name | Current Name |
|-------------|--------------|
| `cora` | `orchestrator` / `workbench-orchestrator` |
| `Zava` | `Workbench` |
| `customer_loyalty` | `loyalty_agent` / `loyalty-agent` |
| `interior_designer` | `interior_agent` / `interior-agent` |
| `cart_manager` | `cart_agent` / `cart-agent` |
| `MarketingAgent` | `ReviewerAgent` |
| `RankerAgent` | `PlannerAgent` |
| `ProductAgent` | `BuilderAgent` |
| `ProductManagerAgent` | `WorkbenchOrchestrator` |

---

## Naming Rules

1. **Agent IDs** use kebab-case: `workbench-orchestrator`
2. **Domain names** use snake_case: `interior_agent`
3. **Class names** use PascalCase: `WorkbenchOrchestrator`
4. **Display names** use Title Case: "Workbench Orchestrator"
5. **Environment variables** use UPPER_SNAKE_CASE with `AEW_` prefix: `AEW_orchestrator`
