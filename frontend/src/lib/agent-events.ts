/**
 * WebSocket Event System for Agent Kingdom
 * 
 * ARCHITECTURE: This service manages real-time communication with the backend.
 * Agent events are received via WebSocket and distributed to UI components.
 * 
 * Event Types:
 * - agent_started_task: Agent began working on a task
 * - agent_finished_task: Agent completed a task
 * - agent_generated_code: Agent produced code output
 * - agent_reviewed_code: Agent completed a code review
 * - agent_collaboration: Two agents are working together
 * - agent_insight: Agent discovered something noteworthy
 * - agent_warning: Agent encountered a potential issue
 * - agent_error: Agent encountered an error
 * - system: System-level event
 */

import { AgentEvent, AgentEventType, AgentRuntime } from '@/types';

type EventCallback = (event: AgentEvent) => void;
type AgentUpdateCallback = (agents: AgentRuntime[]) => void;
type ConnectionCallback = (connected: boolean) => void;

interface WebSocketMessage {
  type: 'agent_event' | 'agents_update' | 'ping' | 'pong';
  payload: unknown;
  timestamp: string;
}

/**
 * AgentEventEmitter - Manages WebSocket connection and event distribution
 */
class AgentEventEmitter {
  private ws: WebSocket | null = null;
  private eventListeners: Map<string, Set<EventCallback>> = new Map();
  private agentUpdateListeners: Set<AgentUpdateCallback> = new Set();
  private connectionListeners: Set<ConnectionCallback> = new Set();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private pingInterval: NodeJS.Timeout | null = null;
  private isConnected = false;

  /**
   * Connect to the WebSocket server
   */
  connect(url?: string): void {
    const wsUrl = url || this.getWebSocketUrl();
    
    try {
      this.ws = new WebSocket(wsUrl);
      this.setupEventHandlers();
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      this.scheduleReconnect();
    }
  }

  /**
   * Disconnect from the WebSocket server
   */
  disconnect(): void {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.isConnected = false;
  }

  /**
   * Subscribe to specific event types
   */
  on(eventType: AgentEventType | 'all', callback: EventCallback): () => void {
    const key = eventType;
    if (!this.eventListeners.has(key)) {
      this.eventListeners.set(key, new Set());
    }
    this.eventListeners.get(key)!.add(callback);

    // Return unsubscribe function
    return () => {
      this.eventListeners.get(key)?.delete(callback);
    };
  }

  /**
   * Subscribe to agent state updates
   */
  onAgentsUpdate(callback: AgentUpdateCallback): () => void {
    this.agentUpdateListeners.add(callback);
    return () => {
      this.agentUpdateListeners.delete(callback);
    };
  }

  /**
   * Subscribe to connection state changes
   */
  onConnectionChange(callback: ConnectionCallback): () => void {
    this.connectionListeners.add(callback);
    // Immediately notify of current state
    callback(this.isConnected);
    return () => {
      this.connectionListeners.delete(callback);
    };
  }

  /**
   * Check if connected
   */
  getConnectionState(): boolean {
    return this.isConnected;
  }

  private getWebSocketUrl(): string {
    const protocol = typeof window !== 'undefined' && window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = process.env.NEXT_PUBLIC_WS_URL || 
                 (typeof window !== 'undefined' ? window.location.host : 'localhost:8000');
    return `${protocol}//${host}/ws/events`;
  }

  private setupEventHandlers(): void {
    if (!this.ws) return;

    this.ws.onopen = () => {
      console.log('WebSocket connected');
      this.isConnected = true;
      this.reconnectAttempts = 0;
      this.notifyConnectionChange(true);
      this.startPingInterval();
    };

    this.ws.onclose = () => {
      console.log('WebSocket disconnected');
      this.isConnected = false;
      this.notifyConnectionChange(false);
      if (this.pingInterval) {
        clearInterval(this.pingInterval);
        this.pingInterval = null;
      }
      this.scheduleReconnect();
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    this.ws.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);
        this.handleMessage(message);
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };
  }

  private handleMessage(message: WebSocketMessage): void {
    switch (message.type) {
      case 'agent_event':
        this.handleAgentEvent(message.payload as AgentEvent);
        break;
      case 'agents_update':
        this.handleAgentsUpdate(message.payload as AgentRuntime[]);
        break;
      case 'pong':
        // Heartbeat response
        break;
    }
  }

  private handleAgentEvent(event: AgentEvent): void {
    // Notify specific event type listeners
    this.eventListeners.get(event.type)?.forEach(callback => {
      try {
        callback(event);
      } catch (error) {
        console.error('Error in event callback:', error);
      }
    });

    // Notify 'all' event listeners
    this.eventListeners.get('all')?.forEach(callback => {
      try {
        callback(event);
      } catch (error) {
        console.error('Error in event callback:', error);
      }
    });
  }

  private handleAgentsUpdate(agents: AgentRuntime[]): void {
    this.agentUpdateListeners.forEach(callback => {
      try {
        callback(agents);
      } catch (error) {
        console.error('Error in agents update callback:', error);
      }
    });
  }

  private notifyConnectionChange(connected: boolean): void {
    this.connectionListeners.forEach(callback => {
      try {
        callback(connected);
      } catch (error) {
        console.error('Error in connection callback:', error);
      }
    });
  }

  private startPingInterval(): void {
    this.pingInterval = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'ping' }));
      }
    }, 30000);
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('Max reconnection attempts reached');
      return;
    }

    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts);
    this.reconnectAttempts++;
    
    console.log(`Scheduling reconnect in ${delay}ms (attempt ${this.reconnectAttempts})`);
    setTimeout(() => this.connect(), delay);
  }
}

// Singleton instance
export const agentEvents = new AgentEventEmitter();

/**
 * Hook-friendly event subscription
 */
export function subscribeToAgentEvents(
  callback: EventCallback,
  eventType: AgentEventType | 'all' = 'all'
): () => void {
  return agentEvents.on(eventType, callback);
}

/**
 * Hook-friendly agents update subscription
 */
export function subscribeToAgentsUpdate(callback: AgentUpdateCallback): () => void {
  return agentEvents.onAgentsUpdate(callback);
}

/**
 * Hook-friendly connection state subscription
 */
export function subscribeToConnectionState(callback: ConnectionCallback): () => void {
  return agentEvents.onConnectionChange(callback);
}

/**
 * Generate a unique event ID
 */
export function generateEventId(): string {
  return `evt-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create an agent event object
 */
export function createAgentEvent(
  agentId: string,
  type: AgentEventType,
  message: string,
  details?: string
): AgentEvent {
  return {
    id: generateEventId(),
    agentId,
    type,
    message,
    details,
    timestamp: new Date().toISOString(),
  };
}
