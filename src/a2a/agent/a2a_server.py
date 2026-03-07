import logging
import httpx

from a2a.server.apps import A2AStarletteApplication
from a2a.server.request_handlers import DefaultRequestHandler
from a2a.server.tasks import BasePushNotificationSender, InMemoryPushNotificationConfigStore, InMemoryTaskStore
from a2a.types import AgentCapabilities, AgentCard, AgentSkill

from .agent_executor import WorkbenchExecutor

logger = logging.getLogger(__name__)
class A2AServer:
    """A2A Server wrapper for the Agentic Engineering Workbench"""
    
    def __init__(self, httpx_client: httpx.AsyncClient, host: str = "localhost", port: int = 8001):
        self.httpx_client = httpx_client
        self.host = host
        self.port = port
        self._setup_server()
    
    def _setup_server(self):
        """Setup the A2A server with the engineering workbench agent"""
        # Setup A2A components
        config_store = InMemoryPushNotificationConfigStore()
        push_sender = BasePushNotificationSender(self.httpx_client, config_store)
        
        request_handler = DefaultRequestHandler(
            agent_executor=WorkbenchExecutor(),
            task_store=InMemoryTaskStore(),
            push_config_store=config_store,
            push_sender=push_sender,
        )

        # Create A2A Starlette application
        self.a2a_app = A2AStarletteApplication(
            agent_card=self._get_agent_card(),
            http_handler=request_handler
        )
        
        logger.info(f"A2A server configured for {self.host}:{self.port}")
    
    def _get_agent_card(self) -> AgentCard:
        """Returns the Agent Card for the Agentic Engineering Workbench."""
        capabilities = AgentCapabilities(streaming=True)
        
        skill_workbench = AgentSkill(
            id='engineering_workbench_sk',
            name='Engineering Workbench',
            description=(
                'Multi-role engineering assistant for architecture, planning, code review, debugging, and documentation tasks.'
            ),
            tags=['engineering', 'architecture', 'code-review', 'agent-framework'],
            examples=[
                'Help me design a scalable architecture for this system.',
                'Review this code for best practices violations.',
                'Generate a technical design document for this feature.',
                'Debug this error trace and suggest fixes.',
            ],
        )

        agent_card = AgentCard(
            name='Agentic Engineering Workbench',
            description=(
                'A multi-role engineering assistant for architecture, planning, building, review, debugging, and documentation.'
            ),
            url=f'http://{self.host}:{self.port}/',
            version='1.0.0',
            defaultInputModes=['text'],
            defaultOutputModes=['text'],
            capabilities=capabilities,
            skills=[skill_workbench],
        )

        return agent_card
    
    def get_starlette_app(self):
        """Get the Starlette app for mounting in FastAPI"""
        return self.a2a_app.build()
