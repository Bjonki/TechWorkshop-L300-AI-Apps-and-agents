# AGENT_REGISTRY.md

**Agentic Engineering Workbench — Agent Registry**

Version: 1.0
Date: 2026-03-07

---

# 1. Purpose

The **Agent Registry** is the authoritative catalog of all agents in the **Agentic Engineering Workbench (AEW)**.

It provides a single reference for:

* agent identity
* agent location in the repository
* associated prompts
* supported capabilities
* runtime environment

The registry enables:

* agent discovery
* architecture transparency
* easier debugging
* structured multi-agent orchestration

---

# 2. Agent Categories

Agents in the platform belong to one of the following categories.

| Category           | Description                                          |
| ------------------ | ---------------------------------------------------- |
| System Agents      | Core platform orchestration                          |
| Engineering Agents | Support AI-assisted development                      |
| Domain Agents      | Demonstration agents used in workshop scenarios      |
| External Agents    | AI systems outside the repository (ChatGPT, Copilot) |

---

# 3. System Agents

## WorkbenchOrchestrator

Role
Primary system orchestrator.

Responsibilities

* receives requests
* classifies intent
* coordinates workflows
* aggregates responses

Repository Location

```
src/a2a/agent/orchestrator.py
```

Runtime

```
A2A Runtime
```

Associated Prompt

```
src/prompts/orchestrator_prompt.txt
```

Capabilities

* task routing
* agent coordination
* workflow orchestration

---

# 4. Engineering Workflow Agents

These agents support **AI-assisted development workflows**.

---

## PlannerAgent

Role
Engineering planning and task structuring.

Location

```
src/a2a/agent/orchestrator.py
```

Runtime

```
A2A Runtime
```

Capabilities

* break complex objectives into tasks
* create engineering plans
* prioritize work
* structure development workflows

Prompt

```
src/prompts/planning_agent_prompt.txt
```

---

## BuilderAgent

Role
Implementation reasoning.

Location

```
src/a2a/agent/orchestrator.py
```

Runtime

```
A2A Runtime
```

Capabilities

* design code structures
* propose module architecture
* assist implementation

Prompt

```
src/prompts/orchestrator_prompt.txt
```

---

## ReviewerAgent

Role
Architecture and code review.

Location

```
src/a2a/agent/orchestrator.py
```

Runtime

```
A2A Runtime
```

Capabilities

* validate architecture decisions
* identify technical debt
* review implementation quality

Prompt

```
src/prompts/orchestrator_prompt.txt
```

---

# 5. Domain Agents (Workshop Demonstration)

These agents demonstrate domain specialization in the workshop environment.

---

## Planning Agent

Domain

```
Interior design
DIY home improvement
product recommendations
```

Location

```
src/app/agents/planning_agent_initializer.py
```

Prompt

```
src/prompts/planning_agent_prompt.txt
```

Runtime

```
Foundry Runtime
```

Capabilities

* suggest interior improvements
* recommend products
* generate design plans

---

## Governance Agent

Domain

```
Customer loyalty
discount rules
pricing logic
```

Location

```
src/app/agents/governance_agent_initializer.py
```

Prompt

```
src/prompts/governance_agent_prompt.txt
```

Runtime

```
Foundry Runtime
```

Capabilities

* calculate discounts
* enforce pricing policies

---

## Knowledge Agent

Domain

```
Inventory queries
product availability
stock validation
```

Location

```
src/app/agents/knowledge_agent_initializer.py
```

Prompt

```
src/prompts/knowledge_agent_prompt.txt
```

Runtime

```
Foundry Runtime
```

Capabilities

* retrieve inventory data
* validate stock levels

---

## Provisioning Agent

Domain

```
shopping cart
purchase flows
cart management
```

Location

```
src/app/agents/provisioning_agent_initializer.py
```

Prompt

```
src/prompts/provisioning_agent_prompt.txt
```

Runtime

```
Foundry Runtime
```

Capabilities

* add/remove items
* manage cart state

---

## Handoff Agent

Role
Intent classification and domain routing.

Location

```
src/app/agents/handoff_agent_initializer.py
```

Prompt

```
src/prompts/handoff_agent_prompt.txt
```

Runtime

```
Foundry Runtime
```

Capabilities

* classify user requests
* route tasks to domain agents

---

# 6. External Agents

These agents exist outside the repository but participate in the engineering workflow.

---

## Architecture Agent (ChatGPT)

Role

Architecture reasoning and engineering planning.

Capabilities

* system architecture design
* engineering task creation
* debugging analysis

Limitations

* cannot directly modify repository

---

## Implementation Agent (Copilot)

Role

Repository modification and implementation.

Capabilities

* modify code
* refactor architecture
* update documentation
* generate execution reports

Limitations

* must follow repository architecture rules

---

## Project Manager Agent (Copilot Task Generator)

Role

Repository analysis and task generation.

Activated via

```
COPILOT_TASK_GENERATOR_PROMPT.md
```

Capabilities

* detect improvement opportunities
* generate engineering tasks
* prioritize work

---

# 7. Agent Runtime Environments

| Runtime         | Agents                                                                               |
| --------------- | ------------------------------------------------------------------------------------ |
| A2A Runtime     | WorkbenchOrchestrator, PlannerAgent, BuilderAgent, ReviewerAgent                     |
| Foundry Runtime | Planning Agent, Governance Agent, Knowledge Agent, Provisioning Agent, Handoff Agent |
| External        | ChatGPT, Copilot                                                                     |

---

# 8. Agent Discovery

Agents can be discovered through:

* this registry
* the A2A agent card endpoint
* Foundry agent configuration

This registry serves as the **primary human-readable index**.

---

# 9. Adding New Agents

When introducing a new agent:

1. define agent purpose
2. document capabilities
3. define prompt location
4. update AGENT_CAPABILITY_MAP.md
5. update AGENT_ORCHESTRATION_FLOW.md
6. add the agent to this registry

---

# 10. Long-Term Vision

The Agent Registry supports the future evolution of the Agentic Engineering Workbench into a platform capable of:

* autonomous agent discovery
* self-organizing agent ecosystems
* multi-agent development workflows
* AI-driven engineering orchestration

The registry acts as the **foundation for agent discovery and coordination**.

---

# End of Document
