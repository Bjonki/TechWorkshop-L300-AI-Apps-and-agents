# Foundry Agent Provisioning Scripts

**Purpose:** Azure AI Foundry agent initialization and registration

This directory contains scripts that provision agents to **Azure AI Foundry** (Microsoft Foundry). These are **NOT runtime agent implementations** - they create agent definitions in the Foundry platform.

## File Structure

| File | Foundry Agent Name | Purpose | Prompt File |
|------|-------------------|---------|-------------|
| `orchestrator_initializer.py` | `workbench-orchestrator` | Main orchestrator agent | `orchestrator_prompt.txt` |
| `planning_agent_initializer.py` | `planning-agent` | Interior design specialist | `planning_agent_prompt.txt` |
| `governance_agent_initializer.py` | `governance-agent` | Customer loyalty/discounts | `governance_agent_prompt.txt` |
| `knowledge_agent_initializer.py` | `knowledge-agent` | Inventory management | `knowledge_agent_prompt.txt` |
| `provisioning_agent_initializer.py` | `provisioning-agent` | Shopping cart operations | `provisioning_agent_prompt.txt` |
| `handoff_agent_initializer.py` | `handoff-agent` | Intent classification/routing | `handoff_agent_prompt.txt` |

## Supporting Files

| File | Purpose |
|------|---------|
| `agent_initializer.py` | Shared initialization helper |
| `agent_processor.py` | Foundry conversation processor with MCP tool integration |

## Usage

These scripts are run independently to register agents with Foundry:

```bash
cd src
python app/agents/orchestrator_initializer.py
python app/agents/planning_agent_initializer.py
# ... etc
```

## Naming Mapping

The agent names use generic role-based naming while the actual domain functionality differs:

| Role Name | Domain Functionality |
|-----------|---------------------|
| Planning Agent | Interior Design |
| Governance Agent | Customer Loyalty |
| Knowledge Agent | Inventory |
| Provisioning Agent | Cart Management |

This abstraction allows the architecture to be reused for different domains.

## Relationship to Runtime

- **Runtime Agent** (A2A server): `src/a2a/agent/orchestrator.py` - uses Microsoft Agent Framework
- **Foundry Agents** (this directory): Called via AIProjectClient from `src/chat_app.py`

Two separate runtime paths exist:
1. `src/a2a/main.py` → A2A Protocol server (port 8001)
2. `src/chat_app.py` → Foundry WebSocket server (port 8000)
