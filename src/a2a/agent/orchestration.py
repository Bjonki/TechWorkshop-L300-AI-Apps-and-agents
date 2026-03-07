"""
Internal orchestration pipeline for the Agentic Engineering Workbench.

This module provides lightweight orchestration stages that run INSIDE the main agent
without changing the external API contract.

Stages:
1. Planner - Analyze intent and complexity (no LLM call, pattern-based)
2. Router - Select which sub-agents to involve
3. Reviewer - Optional quality check for complex responses
4. Assembler - Format final response

Design principles:
- Zero external contract changes
- Minimal latency overhead
- Configurable review threshold
- Observable via logging
"""

import logging
import re
from dataclasses import dataclass, field
from enum import Enum
from typing import TYPE_CHECKING, Any, Optional

if TYPE_CHECKING:
    from agent_framework import Agent, AgentSession

logger = logging.getLogger(__name__)


# region Configuration

@dataclass
class OrchestrationConfig:
    """Configuration for orchestration behavior"""
    enable_planner: bool = True
    enable_router: bool = True
    enable_reviewer: bool = False  # Start disabled, enable incrementally
    review_complexity_threshold: int = 2  # Complexity level to trigger review
    log_orchestration_steps: bool = True


# Default configuration - can be overridden via environment
DEFAULT_CONFIG = OrchestrationConfig()

# endregion


# region Data Models

class IntentType(str, Enum):
    """Classified intent types for routing"""
    PRODUCT_QUERY = "product_query"
    MARKETING = "marketing"
    RANKING = "ranking"
    GENERAL = "general"
    MULTI_STEP = "multi_step"


@dataclass
class OrchestrationPlan:
    """Output of the planner stage"""
    primary_intent: IntentType
    secondary_intents: list[IntentType] = field(default_factory=list)
    complexity: int = 1  # 1=simple, 2=medium, 3=complex
    suggested_agents: list[str] = field(default_factory=list)
    requires_review: bool = False
    reasoning: str = ""


@dataclass
class OrchestrationResult:
    """Result wrapper for orchestration pipeline"""
    content: str
    plan: OrchestrationPlan
    agents_used: list[str]
    was_reviewed: bool = False
    review_notes: Optional[str] = None

# endregion


# region Planner Stage

class PlannerStage:
    """
    Lightweight intent analysis using pattern matching.
    
    This does NOT make an LLM call - it uses keyword patterns to quickly
    classify the user's intent and estimate complexity.
    """
    
    # Pattern definitions for intent classification
    INTENT_PATTERNS = {
        IntentType.PRODUCT_QUERY: [
            r'\b(product|item|catalog|stock|inventory|price|cost)\b',
            r'\b(what|which|show|list|find|get|available)\b.*\b(product|item)\b',
            r'\b(do you have|in stock|availability)\b',
        ],
        IntentType.MARKETING: [
            r'\b(marketing|advertis|promot|campaign|target audience)\b',
            r'\b(sell|pitch|description|tagline|slogan)\b',
            r'\b(customer segment|market|brand)\b',
        ],
        IntentType.RANKING: [
            r'\b(rank|sort|best|top|recommend|compare)\b',
            r'\b(highest|lowest|most|least)\b.*\b(rated|popular|expensive)\b',
            r'\b(order by|sort by|prioritize)\b',
        ],
        IntentType.MULTI_STEP: [
            r'\b(and then|after that|also|additionally|next)\b',
            r'\b(first|then|finally|step)\b',
            r'\bcomprehensive|detailed|full analysis\b',
        ],
    }
    
    # Complexity indicators
    COMPLEXITY_MARKERS = {
        'high': [
            r'\b(comprehensive|detailed|thorough|complete|all)\b',
            r'\b(analyze|compare|evaluate|assess)\b',
            r'(\band\b.*){2,}',  # Multiple "and" conjunctions
        ],
        'medium': [
            r'\b(why|how|explain)\b',
            r'\b(specific|particular|certain)\b',
        ],
    }
    
    def __init__(self, config: OrchestrationConfig = DEFAULT_CONFIG):
        self.config = config
    
    def analyze(self, user_input: str) -> OrchestrationPlan:
        """
        Analyze user input and create an orchestration plan.
        
        Args:
            user_input: The user's message
            
        Returns:
            OrchestrationPlan with intent classification and routing hints
        """
        if not self.config.enable_planner:
            return OrchestrationPlan(primary_intent=IntentType.GENERAL)
        
        input_lower = user_input.lower()
        
        # Detect intents
        detected_intents = self._detect_intents(input_lower)
        
        # Estimate complexity
        complexity = self._estimate_complexity(input_lower)
        
        # Determine primary intent
        primary = detected_intents[0] if detected_intents else IntentType.GENERAL
        secondary = detected_intents[1:] if len(detected_intents) > 1 else []
        
        # Map intents to suggested agents
        suggested_agents = self._map_intents_to_agents(primary, secondary)
        
        # Determine if review is needed
        requires_review = (
            self.config.enable_reviewer and 
            complexity >= self.config.review_complexity_threshold
        )
        
        plan = OrchestrationPlan(
            primary_intent=primary,
            secondary_intents=secondary,
            complexity=complexity,
            suggested_agents=suggested_agents,
            requires_review=requires_review,
            reasoning=f"Detected {len(detected_intents)} intents, complexity={complexity}"
        )
        
        if self.config.log_orchestration_steps:
            logger.info(f"[ORCHESTRATION:PLANNER] Plan created: primary={primary.value}, "
                       f"complexity={complexity}, agents={suggested_agents}")
        
        return plan
    
    def _detect_intents(self, input_lower: str) -> list[IntentType]:
        """Detect all matching intents ordered by confidence"""
        matches = []
        for intent, patterns in self.INTENT_PATTERNS.items():
            match_count = sum(1 for p in patterns if re.search(p, input_lower))
            if match_count > 0:
                matches.append((intent, match_count))
        
        # Sort by match count descending
        matches.sort(key=lambda x: x[1], reverse=True)
        return [m[0] for m in matches]
    
    def _estimate_complexity(self, input_lower: str) -> int:
        """Estimate query complexity (1-3)"""
        for marker in self.COMPLEXITY_MARKERS['high']:
            if re.search(marker, input_lower):
                return 3
        
        for marker in self.COMPLEXITY_MARKERS['medium']:
            if re.search(marker, input_lower):
                return 2
        
        return 1
    
    def _map_intents_to_agents(
        self, 
        primary: IntentType, 
        secondary: list[IntentType]
    ) -> list[str]:
        """Map intents to suggested agents"""
        INTENT_TO_AGENT = {
            IntentType.PRODUCT_QUERY: "ProductAgent",
            IntentType.MARKETING: "MarketingAgent",
            IntentType.RANKING: "RankerAgent",
            IntentType.GENERAL: "ProductAgent",  # Default fallback
            IntentType.MULTI_STEP: None,  # Handled by combining others
        }
        
        agents = []
        
        # Add primary agent
        primary_agent = INTENT_TO_AGENT.get(primary)
        if primary_agent:
            agents.append(primary_agent)
        
        # Add secondary agents
        for intent in secondary:
            agent = INTENT_TO_AGENT.get(intent)
            if agent and agent not in agents:
                agents.append(agent)
        
        # If multi-step detected, ensure we have multiple agents
        if IntentType.MULTI_STEP in [primary] + secondary and len(agents) < 2:
            for agent in ["ProductAgent", "RankerAgent"]:
                if agent not in agents:
                    agents.append(agent)
        
        return agents if agents else ["ProductAgent"]

# endregion


# region Router Stage

class RouterStage:
    """
    Maps orchestration plan to agent selection.
    
    The router respects the plan's suggestions but can override
    based on additional heuristics.
    """
    
    def __init__(self, available_agents: dict[str, Any], config: OrchestrationConfig = DEFAULT_CONFIG):
        self.available_agents = available_agents
        self.config = config
    
    def select_agents(self, plan: OrchestrationPlan) -> list[str]:
        """
        Select which agents to invoke based on the plan.
        
        Args:
            plan: The orchestration plan from planner stage
            
        Returns:
            List of agent names to invoke
        """
        if not self.config.enable_router:
            # Bypass routing, let main agent decide
            return []
        
        # Start with suggested agents from plan
        selected = plan.suggested_agents.copy()
        
        # Validate agents exist
        selected = [a for a in selected if a in self.available_agents]
        
        if self.config.log_orchestration_steps:
            logger.info(f"[ORCHESTRATION:ROUTER] Selected agents: {selected}")
        
        return selected

# endregion


# region Reviewer Stage

class ReviewerStage:
    """
    Optional quality check for responses.
    
    This stage is disabled by default and should be enabled incrementally
    for high-stakes or complex queries only.
    """
    
    # Simple quality checks (no LLM call)
    MIN_RESPONSE_LENGTH = 20
    MAX_RESPONSE_LENGTH = 10000
    
    def __init__(self, config: OrchestrationConfig = DEFAULT_CONFIG):
        self.config = config
    
    async def review(
        self, 
        original_input: str, 
        response: str,
        plan: OrchestrationPlan
    ) -> tuple[str, Optional[str]]:
        """
        Review response quality.
        
        Args:
            original_input: The original user query
            response: The generated response
            plan: The orchestration plan
            
        Returns:
            Tuple of (final_response, review_notes)
        """
        if not self.config.enable_reviewer or not plan.requires_review:
            return response, None
        
        issues = []
        
        # Length check
        if len(response) < self.MIN_RESPONSE_LENGTH:
            issues.append("Response too short")
        elif len(response) > self.MAX_RESPONSE_LENGTH:
            issues.append("Response too long")
        
        # Completeness check - basic keyword matching
        if plan.primary_intent == IntentType.PRODUCT_QUERY:
            if not re.search(r'\b(product|item|price|\$)\b', response.lower()):
                issues.append("Missing product details")
        
        review_notes = "; ".join(issues) if issues else "Passed quality checks"
        
        if self.config.log_orchestration_steps:
            status = "ISSUES" if issues else "PASSED"
            logger.info(f"[ORCHESTRATION:REVIEWER] {status}: {review_notes}")
        
        # For now, always return original response (review is informational)
        return response, review_notes

# endregion


# region Assembler Stage

class AssemblerStage:
    """
    Final response assembly.
    
    Ensures the response format matches the expected contract.
    """
    
    def __init__(self, config: OrchestrationConfig = DEFAULT_CONFIG):
        self.config = config
    
    def assemble(
        self, 
        content: str, 
        plan: OrchestrationPlan,
        agents_used: list[str],
        review_notes: Optional[str] = None
    ) -> OrchestrationResult:
        """
        Assemble final orchestration result.
        
        Args:
            content: The response content
            plan: The orchestration plan
            agents_used: List of agents that were invoked
            review_notes: Optional notes from reviewer
            
        Returns:
            OrchestrationResult wrapping the response
        """
        result = OrchestrationResult(
            content=content,
            plan=plan,
            agents_used=agents_used,
            was_reviewed=review_notes is not None,
            review_notes=review_notes
        )
        
        if self.config.log_orchestration_steps:
            logger.info(f"[ORCHESTRATION:ASSEMBLER] Result assembled: "
                       f"agents={agents_used}, reviewed={result.was_reviewed}")
        
        return result

# endregion


# region Pipeline

class OrchestrationPipeline:
    """
    Main orchestration pipeline that coordinates all stages.
    
    This runs INSIDE the existing invoke() method without changing
    the external contract.
    
    Usage:
        pipeline = OrchestrationPipeline(sub_agents, config)
        plan = pipeline.planner.analyze(user_input)
        # ... existing agent.run() call ...
        result = await pipeline.finalize(raw_response, plan, agents_used)
    """
    
    def __init__(
        self, 
        sub_agents: dict[str, Any],
        config: Optional[OrchestrationConfig] = None
    ):
        self.config = config or DEFAULT_CONFIG
        self.planner = PlannerStage(self.config)
        self.router = RouterStage(sub_agents, self.config)
        self.reviewer = ReviewerStage(self.config)
        self.assembler = AssemblerStage(self.config)
        
        logger.info(f"[ORCHESTRATION] Pipeline initialized: "
                   f"planner={self.config.enable_planner}, "
                   f"router={self.config.enable_router}, "
                   f"reviewer={self.config.enable_reviewer}")
    
    def plan(self, user_input: str) -> OrchestrationPlan:
        """Stage 1: Create orchestration plan"""
        return self.planner.analyze(user_input)
    
    def route(self, plan: OrchestrationPlan) -> list[str]:
        """Stage 2: Select agents to invoke"""
        return self.router.select_agents(plan)
    
    async def finalize(
        self,
        user_input: str,
        raw_response: str,
        plan: OrchestrationPlan,
        agents_used: list[str]
    ) -> OrchestrationResult:
        """Stages 3-4: Review and assemble final result"""
        # Stage 3: Review (if enabled and needed)
        reviewed_response, review_notes = await self.reviewer.review(
            user_input, raw_response, plan
        )
        
        # Stage 4: Assemble result
        return self.assembler.assemble(
            reviewed_response, plan, agents_used, review_notes
        )

# endregion
