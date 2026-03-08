# AGENT_CAPABILITY_MAP.md

**Agentic Engineering Workbench — Agent Capability Registry**

Version: 1.0
Date: 2026-03-07

---

# 1. Purpose

This document defines the **capabilities and responsibilities of agents** in the Agentic Engineering Workbench (AEW).

The capability map enables:

* clear agent responsibilities
* task routing to the correct agent
* multi-agent orchestration
* future autonomous engineering workflows

Each agent has defined capabilities, limitations, and task types it can handle.

---

# 2. Agentic Engineering Philosophy

The Agentic Engineering Workbench follows a **role-based agent architecture**.

Agents specialize in distinct responsibilities rather than attempting to perform all tasks.

Benefits:

* modular reasoning
* improved reliability
* clearer orchestration
* easier scaling

Agents collaborate through an orchestrator.

---

# 3. System Orchestrator

## WorkbenchOrchestrator

Role: **Primary coordination agent**

Location:

```
src/a2a/agent/orchestrator.py
```

Responsibilities:

* receive user requests
* analyze task intent
* select appropriate agent
* coordinate multi-agent workflows
* assemble final responses

Capabilities:

```
intent classification
task routing
agent coordination
workflow orchestration
response aggregation
```

Limitations:

* does not perform specialized reasoning itself
* delegates to domain agents

---

# 4. Core Engineering Agents

These agents support **engineering workflows** within the platform.

---

## PlannerAgent

Role: **Planning and task structuring**

Capabilities:

```
break complex objectives into tasks
generate engineering plans
prioritize work
structure multi-step workflows
suggest architecture improvements
```

Typical Tasks:

* creating engineering plans
* structuring development roadmaps
* decomposing large tasks

---

## BuilderAgent

Role: **Implementation reasoning**

Capabilities:

```
generate implementation strategies
design code structures
suggest module architecture
assist in code construction
```

Typical Tasks:

* implementing features
* designing modules
* constructing service logic

---

## ReviewerAgent

Role: **Quality assurance and architecture review**

Capabilities:

```
review architecture decisions
detect design flaws
validate implementation quality
identify technical debt
```

Typical Tasks:

* architecture review
* design validation
* identifying improvements

---

# 5. Domain Agents (Workshop Demonstration)

These agents demonstrate domain specialization.

---

## Planning Agent (Interior Design)

Domain:

```
home improvement
DIY projects
interior design
product recommendations
```

Capabilities:

* suggest design improvements
* recommend products
* generate visualizations
* propose project plans

---

## Governance Agent (Loyalty & Discounts)

Domain:

```
pricing rules
customer loyalty programs
discount calculations
```

Capabilities:

* calculate loyalty discounts
* enforce pricing policies
* validate discount eligibility

---

## Knowledge Agent (Inventory)

Domain:

```
inventory management
product availability
stock queries
```

Capabilities:

* retrieve inventory information
* validate stock availability
* support product search

---

## Provisioning Agent (Shopping Cart)

Domain:

```
cart operations
purchase flows
product selection
```

Capabilities:

* add/remove items
* track cart state
* manage purchase lists

---

## Handoff Agent

Role: **Intent classification**

Capabilities:

```
classify user intent
determine correct domain agent
route requests
```

This agent supports routing within the Foundry runtime.

---

# 6. Engineering Workflow Agents

These agents support **the AI development process itself**.

---

## Architecture Agent (ChatGPT)

External AI role.

Capabilities:

```
architecture reasoning
system design
debugging analysis
engineering planning
Copilot prompt generation
```

Limitations:

* cannot directly modify repository
* operates through task definitions

---

## Implementation Agent (Copilot)

External AI role.

Capabilities:

```
modify repository code
refactor architecture
update documentation
resolve dependencies
generate execution reports
```

Limitations:

* operates within repository constraints
* follows architectural instructions

---

## Project Manager Agent (Copilot Task Generator)

Capabilities:

```
analyze repository health
detect improvement opportunities
generate engineering tasks
prioritize work
```

This agent is activated through:

```
COPILOT_TASK_GENERATOR_PROMPT.md
```

---

# 7. Capability Routing Matrix

This matrix helps determine which agent should handle each type of task.

| Task Type               | Responsible Agent     |
| ----------------------- | --------------------- |
| Architecture design     | Architecture Agent    |
| Engineering planning    | PlannerAgent          |
| Code implementation     | Implementation Agent  |
| Architecture review     | ReviewerAgent         |
| Repository analysis     | Project Manager Agent |
| Inventory queries       | Knowledge Agent       |
| Discount logic          | Governance Agent      |
| Product recommendations | Planning Agent        |
| Cart operations         | Provisioning Agent    |

---

# 8. Multi-Agent Engineering Workflow

Future engineering workflows may follow this structure:

```
User Request
     │
     ▼
WorkbenchOrchestrator
     │
     ▼
PlannerAgent
     │
     ▼
Architecture Agent
     │
     ▼
Implementation Agent
     │
     ▼
ReviewerAgent
     │
     ▼
Execution Report
```

This pattern enables **multi-agent collaboration for engineering tasks**.

---

# 9. Capability Expansion

As the platform evolves, new agents may be introduced.

Potential future agents:

```
TestingAgent
SecurityAgent
DevOpsAgent
ObservabilityAgent
RefactoringAgent
DocumentationAgent
```

Each new agent must be added to this capability map.

---

# 10. Governance Rules

When introducing new agents:

1. define the agent's purpose
2. specify capabilities
3. specify limitations
4. update the routing matrix
5. document the agent location in the repository

---

# 11. Long-Term Vision

The Agentic Engineering Workbench aims to evolve into a system capable of:

* autonomous architecture analysis
* automated engineering task generation
* multi-agent code implementation
* automated testing and validation
* AI-assisted DevOps pipelines

The **Agent Capability Map** is the foundation for enabling these future capabilities.

---

# End of Document
