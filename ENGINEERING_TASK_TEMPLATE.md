# ENGINEERING_TASK_TEMPLATE.md

**Agentic Engineering Workbench — Standard Task Specification**

Version: 1.0
Purpose: Standard format for engineering tasks executed by GitHub Copilot Agent.

---

# 1. Purpose

This document defines the standard structure used when issuing engineering tasks to **GitHub Copilot Agent**.

Tasks generated using this template ensure:

* architectural clarity
* minimal ambiguity
* safe repository modifications
* consistent implementation workflow

All engineering tasks should follow this structure.

---

# 2. Task Metadata

## Task ID

Unique identifier for this engineering task.

Example:

```
AEW-TASK-001
```

---

## Task Title

Short description of the task.

Example:

```
Refactor Agent Prompt Loading System
```

---

## Task Type

Specify the type of task.

Possible values:

```
architecture
refactor
feature
bugfix
documentation
infrastructure
analysis
```

---

## Priority

Specify task priority.

```
low
medium
high
critical
```

---

# 3. Objective

Describe the goal of the task.

Explain **what should be achieved**, not how to implement it.

Example:

> Improve the agent prompt loading system so that prompts are dynamically loaded from the `src/prompts/` directory rather than being embedded in agent classes.

---

# 4. Architectural Context

Explain how this task fits into the system architecture.

Example:

The Agentic Engineering Workbench uses a modular agent architecture where agent behavior is defined through prompt files stored in:

```
src/prompts/
```

Currently some prompts are embedded in code. This task moves prompt logic into dedicated files to improve maintainability.

---

# 5. Scope of Work

Define exactly what areas of the repository should be modified.

Example:

```
src/a2a/agent/
src/prompts/
src/services/
```

If specific files are involved list them explicitly.

Example:

```
src/a2a/agent/orchestrator.py
src/prompts/orchestrator_prompt.txt
```

---

# 6. Implementation Instructions

Provide step-by-step implementation instructions.

These instructions guide Copilot Agent.

Example:

Step 1
Locate all prompt definitions embedded inside agent classes.

Step 2
Extract prompt text into corresponding files under:

```
src/prompts/
```

Step 3
Implement a prompt loader utility inside:

```
src/utils/
```

Step 4
Modify agent initialization so that prompts are loaded dynamically.

Step 5
Ensure prompt loading supports environment-specific overrides if required.

---

# 7. Files Likely Affected

List files expected to change.

Example:

```
src/a2a/agent/orchestrator.py
src/utils/prompt_loader.py
src/prompts/orchestrator_prompt.txt
```

This section helps Copilot focus on the correct areas.

---

# 8. Validation Criteria

Define how success is verified.

Example:

* application starts successfully
* agents load prompts correctly
* no runtime errors occur
* existing API responses remain unchanged
* prompt files are successfully loaded at runtime

---

# 9. Safety Constraints

List rules Copilot must respect.

Examples:

```
Do not modify API response schemas
Do not break A2A protocol endpoints
Do not remove required environment variables
Do not change runtime entry points
```

---

# 10. Risks

Identify possible risks introduced by this task.

Example:

* prompt loading failures
* incorrect file paths
* encoding issues when reading prompt files

Copilot should validate these risks.

---

# 11. Expected Outcome

Describe the final result.

Example:

```
Agent prompts are now stored in dedicated files and loaded dynamically.
The agent system becomes easier to maintain and extend.
```

---

# 12. Execution Instructions for Copilot

When executing this task:

1. Analyze the repository structure.
2. Identify all relevant files.
3. Implement the task incrementally.
4. Verify that the system still runs.
5. Avoid introducing architectural drift.

---

# 13. Required Output

After completing the task, Copilot must generate:

```
COPILOT_EXECUTION_REPORT.md
```

This report must include:

### Files Modified

List of files changed.

---

### Architecture Impact

Explanation of any architectural changes.

---

### Validation Results

Confirmation that the system still runs correctly.

---

### Risks Detected

Potential issues discovered during implementation.

---

# 14. Example Task (Reference)

Example:

```
Task ID: AEW-TASK-007
Task Title: Add Agent Health Check Endpoint
Task Type: feature
Priority: medium
```

Objective:

Add a new endpoint `/agent-health` that returns status information for all registered agents.

Validation:

* endpoint returns JSON
* all agents report status
* existing endpoints remain unchanged

---

# 15. Final Notes

This template ensures that engineering tasks are:

* reproducible
* clear for AI systems
* aligned with repository architecture

All tasks issued to GitHub Copilot Agent should follow this structure.
