/**
 * API Client for Agent Kingdom Backend
 * 
 * ARCHITECTURE: This client fetches data from the backend API.
 * Agents are loaded dynamically - no hardcoded agent types.
 * 
 * Endpoints:
 * - GET /api/agents      - List all agents (runtime data)
 * - GET /api/zones       - List all zones
 * - GET /api/personas    - List agent personas
 * - GET /api/quests      - List quests
 * - WS  /ws/events       - Real-time agent events
 */

import { 
  AgentRuntime, 
  AgentsResponse,
  AgentEvent, 
  Quest, 
  ChatMessage, 
  SendMessagePayload, 
  CreateQuestPayload, 
  UpdateQuestPayload,
  ZoneDefinition,
  ZonesResponse
} from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || '';

// Generic fetch wrapper with error handling
async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Unknown error' }));
    throw new Error(error.message || `API Error: ${response.status}`);
  }

  return response.json();
}

// ============ Agent Endpoints ============

export async function getAgents(): Promise<AgentsResponse> {
  return fetchApi<AgentsResponse>('/api/agents');
}

export async function getAgent(id: string): Promise<AgentRuntime> {
  return fetchApi<AgentRuntime>(`/api/agents/${id}`);
}

export async function getAgentStatus(id: string): Promise<{ status: string; currentTask?: string }> {
  return fetchApi(`/api/agents/${id}/status`);
}

// ============ Zone Endpoints ============

export async function getZones(): Promise<ZonesResponse> {
  return fetchApi<ZonesResponse>('/api/zones');
}

// ============ Quest Endpoints ============

export async function getQuests(): Promise<Quest[]> {
  return fetchApi<Quest[]>('/api/quests');
}

export async function getQuest(id: string): Promise<Quest> {
  return fetchApi<Quest>(`/api/quests/${id}`);
}

export async function createQuest(payload: CreateQuestPayload): Promise<Quest> {
  return fetchApi<Quest>('/api/quests', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateQuest(id: string, payload: UpdateQuestPayload): Promise<Quest> {
  return fetchApi<Quest>(`/api/quests/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

// ============ Chat Endpoints ============

export async function getChatHistory(): Promise<ChatMessage[]> {
  return fetchApi<ChatMessage[]>('/api/chat/history');
}

export async function sendChatMessage(payload: SendMessagePayload): Promise<ChatMessage> {
  return fetchApi<ChatMessage>('/api/chat/send', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/**
 * Send a message to the backend orchestrator.
 * This connects to the real A2A/Orchestrator backend.
 */
export interface BackendMessagePayload {
  message: string;
  session_id?: string;
}

export interface BackendChatResponse {
  response: string;
  session_id: string;
  is_complete: boolean;
  requires_input: boolean;
}

export async function sendMessageToOrchestrator(
  payload: BackendMessagePayload
): Promise<BackendChatResponse> {
  const response = await fetch(`${API_BASE}/api/chat/message`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
    throw new Error(error.detail || `API Error: ${response.status}`);
  }

  return response.json();
}

/**
 * Stream a message response from the backend orchestrator.
 * Returns an async generator that yields content chunks.
 */
export async function* streamMessageFromOrchestrator(
  payload: BackendMessagePayload
): AsyncGenerator<{ content: string; isComplete: boolean; sessionId: string }> {
  const response = await fetch(`${API_BASE}/api/chat/stream`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
    throw new Error(error.detail || `API Error: ${response.status}`);
  }

  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error('No response body');
  }

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          const data = JSON.parse(line.slice(6));
          yield {
            content: data.content || '',
            isComplete: data.is_complete || false,
            sessionId: data.session_id || '',
          };
        } catch {
          // Skip malformed JSON
        }
      }
    }
  }
}

// ============ Mock Data Exports ============
// Re-export mock data functions for development/testing
export { 
  getMockAgents, 
  getMockAgentsResponse,
  getMockZones, 
  getMockZonesResponse,
  getMockQuests, 
  getMockEvents 
} from './mock-data';
