# Agent Naming Compatibility Exceptions

> **Document Version:** 1.0  
> **Status:** Active

This document lists intentional exceptions to the naming standardization that preserve backward compatibility or are required for specific technical reasons.

---

## Intentional Exceptions

### 1. Database Table Names

| Item | Value | Reason |
|------|-------|--------|
| Table: `customer_loyalty_profile` | NOT RENAMED | Database schema - would require data migration |
| Location | [src/app/tools/discountLogic.py](src/app/tools/discountLogic.py#L82) | Cosmos DB container |

### 2. Migration Script Source References

| Item | Value | Reason |
|------|-------|--------|
| `OLD_DATABASE = "zava"` | PRESERVED | Migration script needs old name as source |
| Location | [src/migrate_cosmos.py](src/migrate_cosmos.py#L9) | Used as migration source |

### 3. Initializer Variable Names

| Item | Value | Reason |
|------|-------|--------|
| `CART_MANAGER_PROMPT` | NOT RENAMED | Internal variable, doesn't affect runtime |
| Location | [src/app/agents/cartManagerAgent_initializer.py](src/app/agents/cartManagerAgent_initializer.py#L14) | Code readability |

### 4. Product Catalog Data

| Item | Value | Reason |
|------|-------|--------|
| Product branding in JSON | PRESERVED | Demo/sample data - may contain "Zava" product names |
| Location | [src/data/product_catalog.json](src/data/product_catalog.json) | Intentional product data |

### 5. Image Creation Domain

| Item | Value | Reason |
|------|-------|--------|
| `interior_designer_create_image` | PRESERVED | Special domain for gpt-image-1 routing |
| Location | [src/chat_app.py](src/chat_app.py) | Distinct functionality from interior_agent |

---

## Legacy Planning Documents

The following files contain references to both old and new names as they document the migration itself:

- [RENAME-PLAN.md](RENAME-PLAN.md)
- [REPO-HEALTH-CHECK.md](REPO-HEALTH-CHECK.md)
- [NAMING-MIGRATION-TABLE.md](NAMING-MIGRATION-TABLE.md)
- [AZURE-MIGRATION-PLAN.md](AZURE-MIGRATION-PLAN.md)

These are **not errors** - they intentionally show the mapping between old and new names.

---

## File Naming

Initializer files retain their original names for traceability:

| File | Agent ID |
|------|----------|
| `shopperAgent_initializer.py` | workbench-orchestrator |
| `customerLoyaltyAgent_initializer.py` | loyalty-agent |
| `cartManagerAgent_initializer.py` | cart-agent |
| `interiorDesignAgent_initializer.py` | interior-agent |

These could be renamed in a future cleanup but are not breaking.

---

## API Shape Preservation

The following API endpoints/shapes were preserved to maintain client compatibility:

| Endpoint | Shape | Notes |
|----------|-------|-------|
| `/agent-card` | JSON structure | A2A protocol standard |
| WebSocket `/ws` | Message format | Frontend integration |
| `/health` | Health check format | Monitoring |

---

## Notes

1. **Color codes in tools**: Paint color data like "Coral" is product data, not agent naming
2. **Decorator patterns**: `@ai_function` decorators unchanged as they're framework standard
3. **A2A Protocol**: AgentCard structure follows A2A specification, not custom naming
