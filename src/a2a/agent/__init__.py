"""Agentic Engineering Workbench agent package.

This package contains the A2A Protocol runtime components:
- WorkbenchOrchestrator: Main orchestrator using Microsoft Agent Framework
- A2AServer: A2A protocol wrapper for agent discovery
- WorkbenchExecutor: A2A task execution bridge

Runtime entry point: src/a2a/main.py
"""

__version__ = "1.0.0"

from .orchestrator import WorkbenchOrchestrator
from .orchestration import OrchestrationPipeline, OrchestrationConfig, OrchestrationPlan
from .a2a_server import A2AServer
from .agent_executor import WorkbenchExecutor

__all__ = [
    "WorkbenchOrchestrator",
    "OrchestrationPipeline",
    "OrchestrationConfig",
    "OrchestrationPlan",
    "A2AServer",
    "WorkbenchExecutor",
]