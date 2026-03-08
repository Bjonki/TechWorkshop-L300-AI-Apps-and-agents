# Application Components

**Purpose:** Foundry agents, tools, and MCP servers

This directory contains components used by the Foundry-based runtime path (`chat_app.py`).

## Structure

```
app/
├── agents/        # Foundry agent provisioning scripts
├── servers/       # MCP (Model Context Protocol) servers
└── tools/         # Tool implementations
```

## Subdirectories

### agents/
Foundry agent initialization scripts. See [agents/README.md](agents/README.md).

### servers/
MCP server implementations for tool capabilities:
- `mcp_inventory_server.py` - Product catalog and inventory tools
- `mcp_inventory_client.py` - Client for calling MCP tools

### tools/
Tool function implementations callable by agents:
- `aiSearchTools.py` - Product search via Cosmos DB
- `discountLogic.py` - Customer discount calculations
- `imageCreationTool.py` - AI image generation
- `imageUnderstandingTool.py` - Image analysis
- `inventoryCheck.py` - Inventory status checks
- `singleAgentExample.py` - Reference implementation (lab exercise)

## Relationship to Other Directories

| Directory | Purpose | Used By |
|-----------|---------|---------|
| `src/app/` | Foundry components | `chat_app.py` (port 8000) |
| `src/a2a/` | A2A protocol components | `a2a/main.py` (port 8001) |
| `src/services/` | Shared business logic | Both |
| `src/utils/` | Shared utilities | Both |
| `src/prompts/` | Agent prompt files | Both |
