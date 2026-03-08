'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Agent, AgentEvent, Quest, ChatMessage, ZoneDefinition } from '@/types';
import { 
  getMockAgents, 
  getMockQuests, 
  getMockEvents,
  getMockZones,
  getQuests,
} from '@/lib';
import { loadAgents, groupAgentsByZone, DEFAULT_ZONES } from '@/lib/agent-service';
import { generateId } from '@/lib/utils';

/**
 * Hook for managing agents - loads from API with persona merging
 * Fully data-driven: no hardcoded agent types
 */
export function useAgents() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [zones, setZones] = useState<ZoneDefinition[]>(DEFAULT_ZONES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchAgents = async () => {
      try {
        // Load agents with persona merging
        const data = await loadAgents();
        setAgents(data);
        
        // Try to load zones from API, fall back to defaults
        try {
          const zoneData = getMockZones(); // Replace with API call when available
          setZones(zoneData);
        } catch {
          setZones(DEFAULT_ZONES);
        }
      } catch (err) {
        // Use mock data in development
        console.log('Using mock agent data');
        const mockAgents = getMockAgents();
        // Merge mock agents with personas (they may not have all fields)
        setAgents(mockAgents.map(a => ({
          ...a,
          title: a.role || 'Agent',
          description: a.role ? `${a.role} agent` : 'Agent',
          avatar: '',
        })) as Agent[]);
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchAgents();
  }, []);

  // Group agents by zone for UI layout
  const agentsByZone = useMemo(() => {
    return groupAgentsByZone(agents);
  }, [agents]);

  return { 
    agents, 
    zones, 
    agentsByZone, 
    loading, 
    error, 
    setAgents 
  };
}

// Hook for managing quests
export function useQuests() {
  const [quests, setQuests] = useState<Quest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [selectedQuest, setSelectedQuest] = useState<Quest | null>(null);

  useEffect(() => {
    const fetchQuests = async () => {
      try {
        const data = await getQuests();
        setQuests(data);
      } catch (err) {
        console.log('Using mock quest data');
        setQuests(getMockQuests());
      } finally {
        setLoading(false);
      }
    };

    fetchQuests();
  }, []);

  return { quests, loading, error, selectedQuest, setSelectedQuest, setQuests };
}

/**
 * Hook for activity stream - receives real-time agent events
 */
export function useActivityStream() {
  const [events, setEvents] = useState<AgentEvent[]>([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // Initialize with mock data
    setEvents(getMockEvents());
    // WebSocket connection would be added here when backend is available
    // For now, just use mock data
    setConnected(false);
  }, []);

  const addEvent = useCallback((event: Omit<AgentEvent, 'id' | 'timestamp'>) => {
    const newEvent: AgentEvent = {
      ...event,
      id: generateId('evt'),
      timestamp: new Date().toISOString(),
    };
    setEvents(prev => [newEvent, ...prev]);
  }, []);

  return { events, connected, addEvent };
}

// Hook for chat functionality
export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [engagedAgent, setEngagedAgent] = useState<{
    id: string;
    name: string;
    role: string;
  } | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'error'>('disconnected');

  /**
   * Parse agent name from response content.
   * The orchestrator sometimes includes agent identifiers in responses.
   */
  const parseAgentFromResponse = useCallback((content: string): { 
    agentName?: string; 
    agentRole?: string;
    cleanContent: string;
  } => {
    // Check for [AgentName] prefix pattern
    const agentMatch = content.match(/^\[(\w+Agent)\]\s*/);
    if (agentMatch) {
      const agentName = agentMatch[1];
      return {
        agentName: agentName,
        agentRole: agentName.replace('Agent', '').toLowerCase(),
        cleanContent: content.replace(agentMatch[0], ''),
      };
    }
    
    // Check for common agent mentions in content
    const agentMentions = ['BuilderAgent', 'ReviewerAgent', 'PlannerAgent', 'WorkbenchOrchestrator'];
    for (const agent of agentMentions) {
      if (content.includes(agent)) {
        return {
          agentName: agent,
          agentRole: agent.replace('Agent', '').replace('Workbench', '').toLowerCase(),
          cleanContent: content,
        };
      }
    }
    
    return { cleanContent: content };
  }, []);

  /**
   * Send a message to the backend orchestrator.
   * If an agent is engaged, the message context includes that.
   */
  const sendMessage = useCallback(async (content: string) => {
    // Create user message with engagement context
    const userMessage: ChatMessage = {
      id: generateId('msg'),
      role: 'user',
      content,
      timestamp: new Date(),
      agentId: engagedAgent?.id,
      agentName: engagedAgent?.name,
    };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Prepare message - if engaging specific agent, prefix the request
      let messageContent = content;
      if (engagedAgent) {
        // Add context so orchestrator knows user wants specific agent
        messageContent = `[Addressing ${engagedAgent.name}] ${content}`;
      }

      // Call the real backend API
      const { sendMessageToOrchestrator } = await import('@/lib/api-client');
      const response = await sendMessageToOrchestrator({
        message: messageContent,
        session_id: sessionId || undefined,
      });

      // Store session ID for continuity
      if (response.session_id && !sessionId) {
        setSessionId(response.session_id);
      }

      // Parse response for agent attribution
      const { agentName, agentRole, cleanContent } = parseAgentFromResponse(response.response);

      // Create agent response message
      const agentMessage: ChatMessage = {
        id: generateId('msg'),
        role: 'agent',
        content: cleanContent,
        timestamp: new Date(),
        agentName: agentName || engagedAgent?.name || 'Orchestrator',
        agentRole: agentRole || engagedAgent?.role || 'orchestrator',
        orchestrationSource: engagedAgent ? 'direct' : 'orchestrator',
        metadata: {
          isComplete: response.is_complete,
          requiresInput: response.requires_input,
        },
      };
      setMessages(prev => [...prev, agentMessage]);
      setConnectionStatus('connected');
    } catch (error) {
      console.error('Error sending message:', error);
      setConnectionStatus('error');
      
      // Add error message to chat
      const errorMessage: ChatMessage = {
        id: generateId('msg'),
        role: 'system',
        content: `Connection error: ${error instanceof Error ? error.message : 'Unable to reach the backend. Please ensure the server is running.'}`,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [sessionId, engagedAgent, parseAgentFromResponse]);

  /**
   * Engage a specific agent - sets context for all subsequent messages.
   */
  const engageAgent = useCallback((agent: { id: string; name: string; role: string }) => {
    setEngagedAgent(agent);
    
    // Add system message about engagement
    const systemMessage: ChatMessage = {
      id: generateId('msg'),
      role: 'system',
      content: `Now speaking with ${agent.name}. Your messages will be directed to this agent.`,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, systemMessage]);
  }, []);

  /**
   * Disengage from specific agent - return to general orchestrator.
   */
  const disengageAgent = useCallback(() => {
    if (engagedAgent) {
      const systemMessage: ChatMessage = {
        id: generateId('msg'),
        role: 'system',
        content: `Returning to general council. The orchestrator will now route your requests.`,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, systemMessage]);
    }
    setEngagedAgent(null);
  }, [engagedAgent]);

  /**
   * Clear chat history and start fresh.
   */
  const clearChat = useCallback(() => {
    setMessages([]);
    setSessionId(null);
    setEngagedAgent(null);
  }, []);

  return { 
    messages, 
    isLoading, 
    sendMessage, 
    sessionId,
    engagedAgent,
    engageAgent,
    disengageAgent,
    clearChat,
    connectionStatus,
  };
}
