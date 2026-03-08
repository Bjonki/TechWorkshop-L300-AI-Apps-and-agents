/**
 * Adapter Module Index
 * 
 * Unified entry point for the adapter system.
 * Provides factory functions for creating adapters and hooks for React components.
 */

// ============================================================
// TYPE EXPORTS
// ============================================================

export type {
  // Config
  AdapterConfig,
  AdapterStatus,
  SubscriptionHandle,
  
  // Base interfaces
  BaseAdapter,
  SystemAdapter,
  HealthAdapter,
  ChatAdapter,
  AgentAdapter,
  TaskAdapter,
  RouteAdapter,
  LogAdapter,
  ThreatAdapter,
  
  // Backend contract types
  HealthResponse,
  ChatMessageRequest,
  ChatMessageResponse,
  ChatStreamChunk,
  AgentCard,
  
  // Domain types
  SystemState,
  SystemHealth,
  AgentState,
  TaskState,
  RouteState,
  LogEntry,
  ThreatState,
  ChatSessionState,
} from './adapter-interfaces';

export { DEFAULT_ADAPTER_CONFIG, DEFAULT_ADAPTER_STATUS } from './adapter-interfaces';

// ============================================================
// VIEW MODEL EXPORTS
// ============================================================

export type {
  // Kingdom view models
  KingdomDistrict,
  KingdomAgent,
  KingdomLandmark,
  KingdomRoad,
  KingdomViewModel,
  
  // Council view models
  CouncilMember,
  CouncilUtterance,
  CouncilDecision,
  CouncilAmbience,
  CouncilViewModel,
  
  // Workbench view models
  WorkbenchTask,
  WorkbenchLogEntry,
  WorkbenchRoute,
  WorkbenchAlert,
  WorkbenchMetrics,
  WorkbenchViewModel,
} from './view-models';

export {
  // Transformation functions
  toKingdomAgent,
  toKingdomRoad,
  toKingdomViewModel,
  toCouncilMember,
  toCouncilViewModel,
  toWorkbenchTask,
  toWorkbenchRoute,
  toWorkbenchAlert,
  toWorkbenchViewModel,
  deriveWeather,
  deriveAmbience,
} from './view-models';

// ============================================================
// ADAPTER IMPLEMENTATIONS
// ============================================================

export { MockSystemAdapter, getMockSystemAdapter, resetMockSystemAdapter } from './mock-adapter';
export { LiveSystemAdapter, getLiveSystemAdapter, resetLiveSystemAdapter } from './live-adapter';

// ============================================================
// ADAPTER FACTORY
// ============================================================

import type { AdapterConfig, SystemAdapter } from './adapter-interfaces';
import { DEFAULT_ADAPTER_CONFIG } from './adapter-interfaces';
import { MockSystemAdapter, getMockSystemAdapter } from './mock-adapter';
import { LiveSystemAdapter, getLiveSystemAdapter } from './live-adapter';

export type AdapterMode = 'mock' | 'live' | 'auto';

export interface AdapterFactoryOptions {
  mode?: AdapterMode;
  config?: Partial<AdapterConfig>;
}

/**
 * Determine adapter mode based on environment
 */
function resolveMode(requestedMode: AdapterMode): 'mock' | 'live' {
  if (requestedMode === 'auto') {
    // Check environment
    const isDev = process.env.NODE_ENV === 'development';
    const forceMode = process.env.NEXT_PUBLIC_ADAPTER_MODE as AdapterMode | undefined;
    
    if (forceMode === 'live') return 'live';
    if (forceMode === 'mock') return 'mock';
    
    // In production, default to live
    // In development, default to mock
    return isDev ? 'mock' : 'live';
  }
  
  return requestedMode;
}

/**
 * Create a system adapter with the specified mode
 */
export function createSystemAdapter(options: AdapterFactoryOptions = {}): SystemAdapter {
  const mode = resolveMode(options.mode ?? 'auto');
  const config: AdapterConfig = {
    ...DEFAULT_ADAPTER_CONFIG,
    ...options.config,
    mode,
  };
  
  if (mode === 'live') {
    return new LiveSystemAdapter(config);
  }
  
  return new MockSystemAdapter(config);
}

/**
 * Get the singleton system adapter (creates if needed)
 */
export function getSystemAdapter(options: AdapterFactoryOptions = {}): SystemAdapter {
  const mode = resolveMode(options.mode ?? 'auto');
  const config: AdapterConfig = {
    ...DEFAULT_ADAPTER_CONFIG,
    ...options.config,
    mode,
  };
  
  if (mode === 'live') {
    return getLiveSystemAdapter(config);
  }
  
  return getMockSystemAdapter(config);
}

// ============================================================
// REACT INTEGRATION HELPERS
// ============================================================

import { useEffect, useState, useCallback, useRef } from 'react';
import type { SystemState, ChatSessionState } from './adapter-interfaces';
import type { 
  KingdomViewModel, 
  CouncilViewModel, 
  WorkbenchViewModel 
} from './view-models';
import { 
  toKingdomViewModel, 
  toCouncilViewModel, 
  toWorkbenchViewModel 
} from './view-models';

/**
 * Hook to subscribe to system state
 */
export function useSystemState(options: AdapterFactoryOptions = {}): {
  state: SystemState | null;
  isConnected: boolean;
  error: string | null;
  refresh: () => Promise<void>;
} {
  const adapterRef = useRef<SystemAdapter | null>(null);
  const [state, setState] = useState<SystemState | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const adapter = getSystemAdapter(options);
    adapterRef.current = adapter;

    const subscription = adapter.subscribe((newState) => {
      setState(newState);
    });

    adapter.connect()
      .then(() => {
        setIsConnected(true);
        setError(null);
      })
      .catch((err) => {
        setIsConnected(false);
        setError(err.message);
      });

    return () => {
      subscription.unsubscribe();
    };
  }, [options.mode]); // Re-connect on mode change

  const refresh = useCallback(async () => {
    if (adapterRef.current) {
      await adapterRef.current.refresh();
    }
  }, []);

  return { state, isConnected, error, refresh };
}

/**
 * Hook to get Kingdom view model
 */
export function useKingdomViewModel(options: AdapterFactoryOptions = {}): {
  viewModel: KingdomViewModel | null;
  isConnected: boolean;
  error: string | null;
} {
  const { state, isConnected, error } = useSystemState(options);
  
  const viewModel = state ? toKingdomViewModel(state) : null;
  
  return { viewModel, isConnected, error };
}

/**
 * Hook to get Council view model
 */
export function useCouncilViewModel(options: AdapterFactoryOptions = {}): {
  viewModel: CouncilViewModel | null;
  isConnected: boolean;
  error: string | null;
} {
  const { state, isConnected, error } = useSystemState(options);
  
  const viewModel = state ? toCouncilViewModel(state) : null;
  
  return { viewModel, isConnected, error };
}

/**
 * Hook to get Workbench view model
 */
export function useWorkbenchViewModel(options: AdapterFactoryOptions = {}): {
  viewModel: WorkbenchViewModel | null;
  isConnected: boolean;
  error: string | null;
} {
  const { state, isConnected, error } = useSystemState(options);
  
  const viewModel = state ? toWorkbenchViewModel(state) : null;
  
  return { viewModel, isConnected, error };
}

/**
 * Hook for chat functionality
 */
export function useChat(options: AdapterFactoryOptions = {}): {
  sessionId: string | null;
  session: ChatSessionState | null;
  sendMessage: (message: string) => Promise<void>;
  streamMessage: (message: string) => Promise<void>;
  createSession: () => Promise<void>;
} {
  const adapterRef = useRef<SystemAdapter | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [session, setSession] = useState<ChatSessionState | null>(null);

  useEffect(() => {
    adapterRef.current = getSystemAdapter(options);
  }, [options.mode]);

  const createSession = useCallback(async () => {
    if (adapterRef.current) {
      const newSessionId = await adapterRef.current.chat.createSession();
      setSessionId(newSessionId);
      
      // Subscribe to session updates
      adapterRef.current.chat.subscribeToSession(newSessionId, (state) => {
        setSession(state);
      });
    }
  }, []);

  const sendMessage = useCallback(async (message: string) => {
    if (adapterRef.current && sessionId) {
      await adapterRef.current.chat.sendMessage(sessionId, message);
    }
  }, [sessionId]);

  const streamMessage = useCallback(async (message: string) => {
    if (adapterRef.current && sessionId) {
      await adapterRef.current.chat.streamMessage(sessionId, message, () => {
        // Chunk handling is automatic via session subscription
      });
    }
  }, [sessionId]);

  return {
    sessionId,
    session,
    sendMessage,
    streamMessage,
    createSession,
  };
}
