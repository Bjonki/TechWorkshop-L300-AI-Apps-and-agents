import asyncio
import json
import logging
import os
from collections.abc import AsyncIterable
from enum import Enum
from typing import TYPE_CHECKING, Annotated, Any, Literal
import httpx
import openai
from azure.identity import DefaultAzureCredential, get_bearer_token_provider
from dotenv import load_dotenv
from pydantic import BaseModel, ValidationError
from agent_framework import (
    AgentSession,
    ChatContext,
    Agent,
    BaseChatClient,
    tool,
)
from agent_framework.openai import OpenAIChatClient
from agent_framework.azure import AzureOpenAIChatClient

from .orchestration import (
    OrchestrationPipeline,
    OrchestrationConfig,
    OrchestrationPlan,
)

logger = logging.getLogger(__name__)
load_dotenv()


# region Flow Tracer

class FlowTracer:
    """Visual flow tracer for agent execution with clear step indicators."""
    
    def __init__(self, logger: logging.Logger):
        self.logger = logger
        self.step = 0
        self.indent_level = 0
    
    def _indent(self) -> str:
        return "│   " * self.indent_level
    
    def start_request(self, session_id: str, user_input: str):
        self.step = 1
        self.indent_level = 0
        preview = user_input[:80] + "..." if len(user_input) > 80 else user_input
        self.logger.info("")
        self.logger.info("╔══════════════════════════════════════════════════════════════╗")
        self.logger.info(f"║  [Step {self.step}] 📥 NEW REQUEST                                     ║")
        self.logger.info("╠══════════════════════════════════════════════════════════════╣")
        self.logger.info(f"║  Session: {session_id[:30]}...                      ║" if len(session_id) > 30 else f"║  Session: {session_id:<50} ║")
        self.logger.info(f"║  Input: \"{preview}\"")
        self.logger.info("╚══════════════════════════════════════════════════════════════╝")
    
    def agent_thinking(self, agent_name: str):
        self.step += 1
        self.logger.info(f"{self._indent()}│")
        self.logger.info(f"{self._indent()}▼")
        self.logger.info(f"{self._indent()}┌─[Step {self.step}]─────────────────────────────────────────────┐")
        self.logger.info(f"{self._indent()}│  🤖 Agent: {agent_name:<44} │")
        self.logger.info(f"{self._indent()}│  Status: Analyzing request...                       │")
        self.logger.info(f"{self._indent()}└──────────────────────────────────────────────────────┘")
    
    def delegate_to_agent(self, from_agent: str, to_agent: str, reasoning: str = None):
        self.step += 1
        self.logger.info(f"{self._indent()}│")
        self.logger.info(f"{self._indent()}├──► DELEGATE ──► [{to_agent}]")
        if reasoning:
            reason_preview = reasoning[:80] + '...' if len(reasoning) > 80 else reasoning
            self.logger.info(f"{self._indent()}│   💭 Reason: {reason_preview}")
        self.indent_level += 1
        self.logger.info(f"{self._indent()}│")
        self.logger.info(f"{self._indent()}┌─[Step {self.step}]─────────────────────────────────────────────┐")
        self.logger.info(f"{self._indent()}│  🔄 Sub-Agent: {to_agent:<40} │")
        self.logger.info(f"{self._indent()}│  Delegated by: {from_agent:<40} │")
        self.logger.info(f"{self._indent()}└──────────────────────────────────────────────────────┘")
    
    def call_tool(self, tool_name: str, arguments: str = None):
        self.step += 1
        self.logger.info(f"{self._indent()}│")
        self.logger.info(f"{self._indent()}├──► TOOL CALL ──► [{tool_name}]")
        self.logger.info(f"{self._indent()}│   ┌─[Step {self.step}]───────────────────────────────────────┐")
        self.logger.info(f"{self._indent()}│   │  🔧 Tool: {tool_name:<40} │")
        if arguments:
            # Parse and display reasoning if present
            try:
                args = json.loads(arguments)
                if 'request' in args:
                    request_preview = args['request'][:60] + '...' if len(args['request']) > 60 else args['request']
                    self.logger.info(f"{self._indent()}│   │  📝 Request: {request_preview}")
            except:
                pass
        self.logger.info(f"{self._indent()}│   │  Status: Executing...                          │")
        self.logger.info(f"{self._indent()}│   └─────────────────────────────────────────────────┘")
    
    def tool_result(self, tool_name: str, success: bool = True):
        status = "✅ Success" if success else "❌ Failed"
        self.logger.info(f"{self._indent()}│   │")
        self.logger.info(f"{self._indent()}│   └──► RESULT: {status}")
        self.logger.info(f"{self._indent()}│")
    
    def agent_complete(self, agent_name: str):
        self.logger.info(f"{self._indent()}│")
        self.logger.info(f"{self._indent()}└──► [{agent_name}] ✅ Complete")
        if self.indent_level > 0:
            self.indent_level -= 1
    
    def end_request(self, success: bool = True):
        self.step += 1
        status = "✅ SUCCESS" if success else "❌ FAILED"
        self.logger.info("│")
        self.logger.info("▼")
        self.logger.info("╔══════════════════════════════════════════════════════════════╗")
        self.logger.info(f"║  [Step {self.step}] 📤 RESPONSE {status}                              ║")
        self.logger.info("╚══════════════════════════════════════════════════════════════╝")
        self.logger.info("")


# Create global flow tracer
flow_tracer = FlowTracer(logger)


class AgentFrameworkLogHandler(logging.Handler):
    """Custom handler to intercept agent_framework logs and format them nicely."""
    
    def __init__(self, tracer: FlowTracer):
        super().__init__()
        self.tracer = tracer
        self.sub_agents = {'BuilderAgent', 'ReviewerAgent', 'PlannerAgent'}
        self.tools = {'get_products'}
        self.pending_function = None
        self.pending_arguments = None
    
    def emit(self, record: logging.LogRecord):
        msg = record.getMessage()
        
        # Intercept function name logs
        if "Function name:" in msg:
            func_name = msg.split("Function name:")[-1].strip()
            self.pending_function = func_name
        
        # Intercept function arguments logs
        elif "Function arguments:" in msg:
            self.pending_arguments = msg.split("Function arguments:")[-1].strip()
            
            # Now we have both name and arguments, emit the trace
            if self.pending_function:
                if self.pending_function in self.sub_agents:
                    # Extract reasoning from arguments if present
                    reasoning = None
                    try:
                        args = json.loads(self.pending_arguments)
                        reasoning = args.get('request', None)
                    except:
                        pass
                    self.tracer.delegate_to_agent("WorkbenchOrchestrator", self.pending_function, reasoning)
                elif self.pending_function in self.tools:
                    self.tracer.call_tool(self.pending_function, self.pending_arguments)
                self.pending_function = None
                self.pending_arguments = None
        
        # Intercept function success logs
        elif "succeeded" in msg.lower():
            if "Function" in msg:
                # Extract function name: "Function X succeeded."
                parts = msg.split()
                if len(parts) >= 2:
                    func_name = parts[1]
                    if func_name in self.sub_agents:
                        self.tracer.agent_complete(func_name)
                    elif func_name in self.tools:
                        self.tracer.tool_result(func_name, success=True)
        
        # Intercept function failure logs
        elif "failed" in msg.lower():
            if "Function" in msg:
                parts = msg.split()
                if len(parts) >= 2:
                    func_name = parts[1]
                    if func_name in self.tools:
                        self.tracer.tool_result(func_name, success=False)


# Install custom handler for agent_framework logger
_af_logger = logging.getLogger('agent_framework')
_af_handler = AgentFrameworkLogHandler(flow_tracer)
_af_handler.setLevel(logging.INFO)
_af_logger.addHandler(_af_handler)

# endregion


# region Chat Service Configuration

class ChatServices(str, Enum):
    """Enum for supported chat completion services."""

    AZURE_OPENAI = 'azure_openai'
    OPENAI = 'openai'


service_id = 'default'


def get_chat_completion_service(
    service_name: ChatServices,
) -> 'BaseChatClient':
    """Return an appropriate chat completion service based on the service name.

    Args:
        service_name (ChatServices): Service name.

    Returns:
        BaseChatClient: Configured chat completion service.

    Raises:
        ValueError: If the service name is not supported or required environment variables are missing.
    """
    if service_name == ChatServices.AZURE_OPENAI:
        return _get_azure_openai_chat_completion_service()
    if service_name == ChatServices.OPENAI:
        return _get_openai_chat_completion_service()
    raise ValueError(f'Unsupported service name: {service_name}')


def _get_azure_openai_chat_completion_service() -> AzureOpenAIChatClient:
    """Return Azure OpenAI chat completion service with managed identity.

    Returns:
        AzureOpenAIChatClient: The configured Azure OpenAI service.
    """
    endpoint = os.getenv('gpt_endpoint')
    deployment_name = os.getenv('gpt_deployment')
    api_version = os.getenv('gpt_api_version')
    api_key = os.getenv('gpt_api_key')

    if not endpoint:
        raise ValueError("gpt_endpoint is required")
    if not deployment_name:
        raise ValueError("gpt_deployment is required")
    if not api_version:
        raise ValueError("gpt_api_version is required")

    # Use managed identity if no API key is provided
    if not api_key:
        # Create Azure credential for managed identity
        credential = DefaultAzureCredential()
        token_provider = get_bearer_token_provider(
            credential, "https://cognitiveservices.azure.com/.default"
        )
        
        # Create OpenAI client with managed identity
        async_client = openai.AsyncAzureOpenAI(
            azure_endpoint=endpoint,
            azure_ad_token_provider=token_provider,
            api_version=api_version,
        )
        
        return AzureOpenAIChatClient(
            service_id=service_id,
            deployment_name=deployment_name,
            async_client=async_client,
        )
    else:
        # Fallback to API key authentication for local development
        return AzureOpenAIChatClient(
            service_id=service_id,
            deployment_name=deployment_name,
            endpoint=endpoint,
            api_key=api_key,
            api_version=api_version,
        )

def _get_openai_chat_completion_service() -> OpenAIChatClient:
    """Return OpenAI chat completion service.

    Returns:
        OpenAIChatClient: Configured OpenAI service.
    """
    return OpenAIChatClient(
        service_id=service_id,
        model_id=os.getenv('OPENAI_MODEL_ID'),
        api_key=os.getenv('OPENAI_API_KEY'),
    )


# endregion

# region Get Products

@tool(
    name='get_products',
    description='Retrieves a set of products based on a natural language user query.'
)
def get_products(
    question: Annotated[
        str, 'Natural language query to retrieve products, e.g. "What kinds of paint rollers do you have in stock?"'
    ],
) -> list[dict[str, Any]]:
    try:
        # Simulate product retrieval based on the question
        # In a real implementation, this would query a database or external service
        product_dict = [
            {
                "id": "1",
                "name": "Eco-Friendly Paint Roller",
                "type": "Paint Roller",
                "description": "A high-quality, eco-friendly paint roller for smooth finishes.",
                "punchLine": "Roll with the best, paint with the rest!",
                "price": 15.99
            },
            {
                "id": "2",
                "name": "Premium Paint Brush Set",
                "type": "Paint Brush",
                "description": "A set of premium paint brushes for detailed work and fine finishes.",
                "punchLine": "Brush up your skills with our premium set!",
                "price": 25.49
            },
            {
                "id": "3",
                "name": "All-Purpose Paint Tray",
                "type": "Paint Tray",
                "description": "A durable paint tray suitable for all types of rollers and brushes.",
                "punchLine": "Tray it, paint it, love it!",
                "price": 9.99
            }
        ]
        return product_dict
    except Exception as e:
        return f'Product recommendation failed: {e!s}'


# endregion

# region Response Format


class ResponseFormat(BaseModel):
    """A Response Format model to direct how the model should respond."""

    status: Literal['input_required', 'completed', 'error'] = 'input_required'
    message: str


# endregion
# region Agent Framework Agent


class WorkbenchOrchestrator:
    """Main orchestrator for the Agentic Engineering Workbench using Microsoft Agent Framework."""

    agent: Agent
    session: AgentSession = None
    SUPPORTED_CONTENT_TYPES = ['text', 'text/plain']

    def __init__(self):
        # Configure the chat completion service explicitly
        chat_service = get_chat_completion_service(ChatServices.AZURE_OPENAI)
    
        # Define a ReviewerAgent to handle review and quality tasks
        marketing_agent = Agent(
            client=chat_service,
            name='ReviewerAgent',
            instructions=(
                'You specialize in reviewing and assessing quality of artifacts. '
                'This includes identifying best practices, evaluating code quality, and suggesting improvements. '
                'Your goal is to help ensure high quality outputs and adherence to standards.'
            ),
        )
        logger.info(f"Initialized sub-agent: {marketing_agent.name}")

        # Define a PlannerAgent to sort and recommend results
        ranker_agent = Agent(
            client=chat_service,
            name='PlannerAgent',
            instructions=(
                'You specialize in planning, ranking, and prioritizing tasks and recommendations. '
                'This includes analyzing requirements, breaking down tasks, and providing structured plans. '
                'Your goal is to help users organize their work and find optimal solutions.'
            ),
        )
        logger.info(f"Initialized sub-agent: {ranker_agent.name}")

        # Define a BuilderAgent to retrieve and build outputs
        product_agent = Agent(
            client=chat_service,
            name='BuilderAgent',
            instructions=("""
                You specialize in handling product-related requests from customers and employees.
                This includes providing a list of products, identifying available quantities,
                providing product prices, and giving product descriptions as they exist in the product catalog.
                Your goal is to assist customers promptly and accurately with all product-related inquiries.
                You are a helpful assistant that MUST use the get_products tool to answer all the questions from user.
                You MUST NEVER answer from your own knowledge UNDER ANY CIRCUMSTANCES.
                You MUST only use products from the get_products tool to answer product-related questions.
                Do not ask the user for more information about the products; instead use the get_products tool to find the
                relevant products and provide the information based on that.
                Do not make up any product information. Use only the product information from the get_products tool.
                """
            ),
            tools=get_products,
        )
        logger.info(f"Initialized sub-agent: {product_agent.name}")

        # Define the main WorkbenchOrchestrator to delegate tasks to the appropriate agents
        self.agent = Agent(
            client=chat_service,
            name='WorkbenchOrchestrator',
            instructions=(
                "Your role is to carefully analyze the user's request and respond as best as you can. "
                'Your primary goal is precise and efficient delegation to ensure users receive accurate and specialized assistance promptly. '
                'Whenever a user query is related to retrieving data or building outputs, you MUST delegate the task to the BuilderAgent. '
                'Use the ReviewerAgent for quality assessment and review tasks, and the PlannerAgent for planning and ranking tasks. '
                'You may use these agents in conjunction with each other to provide comprehensive responses to user queries. '
                'You may call an agent multiple times if you determine it would improve the quality or completeness of the response. '
                'For example, you might call BuilderAgent to get data, then PlannerAgent to rank them, then ReviewerAgent to assess quality.'
            ),
            tools=[product_agent.as_tool(), marketing_agent.as_tool(), ranker_agent.as_tool()],
        )
        logger.info(f"Initialized main agent: {self.agent.name} with sub-agents: {product_agent.name}, {marketing_agent.name}, {ranker_agent.name}")
        
        # Initialize internal orchestration pipeline
        # This provides planner, router, and reviewer stages without changing external contract
        self._sub_agents = {
            'BuilderAgent': product_agent,
            'ReviewerAgent': marketing_agent,
            'PlannerAgent': ranker_agent,
        }
        self._orchestration_config = OrchestrationConfig(
            enable_planner=True,
            enable_router=True,
            enable_reviewer=False,  # Start conservative, enable after validation
            log_orchestration_steps=True,
        )
        self._orchestration = OrchestrationPipeline(
            sub_agents=self._sub_agents,
            config=self._orchestration_config,
        )
        logger.info("[ORCHESTRATION] Internal orchestration pipeline initialized")

    async def invoke(self, user_input: str, session_id: str) -> dict[str, Any]:
        """Handle synchronous tasks (like tasks/send).

        Args:
            user_input (str): User input message.
            session_id (str): Unique identifier for the session.

        Returns:
            dict: A dictionary containing the content, task completion status,
            and user input requirement.
        """
        await self._ensure_session_exists(session_id)
        
        # Start flow trace
        flow_tracer.start_request(session_id, user_input)
        flow_tracer.agent_thinking(self.agent.name)
        
        # ═══════════════════════════════════════════════════════════════════
        # ORCHESTRATION STAGE 1: PLANNER
        # Analyze intent and complexity without LLM call (pattern-based)
        # ═══════════════════════════════════════════════════════════════════
        plan = self._orchestration.plan(user_input)
        logger.info(f"[ORCHESTRATION] Plan: intent={plan.primary_intent.value}, "
                   f"complexity={plan.complexity}, agents={plan.suggested_agents}")
        
        # ═══════════════════════════════════════════════════════════════════
        # ORCHESTRATION STAGE 2: ROUTER
        # Select agents based on plan (routing hints for logging/metrics)
        # Note: Main agent still makes final delegation decisions
        # ═══════════════════════════════════════════════════════════════════
        routed_agents = self._orchestration.route(plan)
        logger.info(f"[ORCHESTRATION] Routed to: {routed_agents}")

        # ═══════════════════════════════════════════════════════════════════
        # CORE EXECUTION: Use Agent Framework's run (unchanged)
        # ═══════════════════════════════════════════════════════════════════
        response = await self.agent.run(
            messages=user_input,
            session=self.session,
            response_format=ResponseFormat,
        )
        raw_response = response.text
        
        # ═══════════════════════════════════════════════════════════════════
        # ORCHESTRATION STAGES 3-4: REVIEWER + ASSEMBLER
        # Optional review pass and final assembly
        # ═══════════════════════════════════════════════════════════════════
        orchestration_result = await self._orchestration.finalize(
            user_input=user_input,
            raw_response=raw_response,
            plan=plan,
            agents_used=routed_agents,
        )
        
        if orchestration_result.was_reviewed:
            logger.info(f"[ORCHESTRATION] Review notes: {orchestration_result.review_notes}")
        
        flow_tracer.end_request(success=True)
        
        # Return unchanged contract format
        return self._get_agent_response(orchestration_result.content)

    async def stream(
        self,
        user_input: str,
        session_id: str,
    ) -> AsyncIterable[dict[str, Any]]:
        """For streaming tasks we yield the Agent Framework agent's run_stream progress.

        Args:
            user_input (str): User input message.
            session_id (str): Unique identifier for the session.

        Yields:
            dict: A dictionary containing the content, task completion status,
            and user input requirement.
        """
        await self._ensure_session_exists(session_id)
        
        # Start flow trace
        flow_tracer.start_request(session_id, user_input)
        flow_tracer.agent_thinking(self.agent.name)
        
        # ═══════════════════════════════════════════════════════════════════
        # ORCHESTRATION STAGE 1: PLANNER (same as invoke)
        # ═══════════════════════════════════════════════════════════════════
        plan = self._orchestration.plan(user_input)
        logger.info(f"[ORCHESTRATION:STREAM] Plan: intent={plan.primary_intent.value}, "
                   f"complexity={plan.complexity}")
        
        # ═══════════════════════════════════════════════════════════════════
        # ORCHESTRATION STAGE 2: ROUTER
        # ═══════════════════════════════════════════════════════════════════
        routed_agents = self._orchestration.route(plan)

        chunks: list[ChatContext] = []

        # ═══════════════════════════════════════════════════════════════════
        # CORE EXECUTION: Streaming (unchanged)
        # ═══════════════════════════════════════════════════════════════════
        async for chunk in self.agent.run_stream(
            messages=user_input,
            session=self.session,
        ):
            if chunk.text:
                chunks.append(chunk.text)

        flow_tracer.end_request(success=bool(chunks))

        if chunks:
            raw_response = sum(chunks[1:], chunks[0])
            
            # ═══════════════════════════════════════════════════════════════
            # ORCHESTRATION STAGES 3-4: REVIEWER + ASSEMBLER
            # ═══════════════════════════════════════════════════════════════
            orchestration_result = await self._orchestration.finalize(
                user_input=user_input,
                raw_response=raw_response,
                plan=plan,
                agents_used=routed_agents,
            )
            
            yield self._get_agent_response(orchestration_result.content)

    def _get_agent_response(
        self, message: ChatContext
    ) -> dict[str, Any]:
        """Extracts the structured response from the agent's message content.

        Args:
            message (ChatContext): The message content from the agent.

        Returns:
            dict: A dictionary containing the content, task completion status, and user input requirement.
        """
        structured_response = None
        try:
            structured_response = ResponseFormat.model_validate_json(
                message
            )
        except ValidationError as e:
            logger.info('Message did not come in JSON format.')
            default_response = {
                'is_task_complete': True,
                'require_user_input': False,
                'content': message
            }
        except:
            logger.error('An unexpected error occurred while processing the message.')
            default_response = {
                'is_task_complete': False,
                'require_user_input': True,
                'content': 'We are unable to process your request at the moment. Please try again.',
            }

        if structured_response and isinstance(structured_response, ResponseFormat):
            response_map = {
                'input_required': {
                    'is_task_complete': False,
                    'require_user_input': True,
                },
                'error': {
                    'is_task_complete': False,
                    'require_user_input': True,
                },
                'completed': {
                    'is_task_complete': True,
                    'require_user_input': False,
                },
            }

            response = response_map.get(structured_response.status)
            if response:
                return {**response, 'content': structured_response.message}

        return default_response

    async def _ensure_session_exists(self, session_id: str) -> None:
        """Ensure the session exists for the given session ID.

        Args:
            session_id (str): Unique identifier for the session.
        """
        if self.session is None or self.session.service_session_id != session_id:
            self.session = self.agent.create_session(session_id=session_id)


# Backward-compatible aliases (DO NOT REMOVE - external imports depend on these)
AgentFrameworkProductManagementAgent = WorkbenchOrchestrator
WorkbenchAgent = WorkbenchOrchestrator  # Legacy alias

# endregion
