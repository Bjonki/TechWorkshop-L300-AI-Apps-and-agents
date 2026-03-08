/**
 * useCouncil Hook - State management for The Little Council
 * 
 * Provides council configuration, member management, and chat integration.
 * Reuses existing backend chat flow via the orchestrator.
 */

'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { CouncilMember, CouncilConfig, CouncilMessage } from '@/types';
import { getCouncilConfig, rotateInsights, COUNCIL_MEMBERS } from '@/lib/council-content';
import { generateId } from '@/lib/utils';

/**
 * Hook for council configuration and member management
 */
export function useCouncil() {
  const [config, setConfig] = useState<CouncilConfig | null>(null);
  const [members, setMembers] = useState<CouncilMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    try {
      const councilConfig = getCouncilConfig();
      setConfig(councilConfig);
      setMembers(councilConfig.members);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Rotate insights for a specific member
   */
  const refreshMemberInsights = useCallback((memberId: string) => {
    setMembers(prev => prev.map(member => {
      if (member.id === memberId) {
        return rotateInsights(member);
      }
      return member;
    }));
  }, []);

  /**
   * Get member by position
   */
  const getMemberByPosition = useCallback((position: 'center' | 'left' | 'right') => {
    return members.find(m => m.position === position);
  }, [members]);

  /**
   * Get member by ID
   */
  const getMemberById = useCallback((id: string) => {
    return members.find(m => m.id === id);
  }, [members]);

  return {
    config,
    members,
    loading,
    error,
    refreshMemberInsights,
    getMemberByPosition,
    getMemberById,
  };
}

/**
 * Hook for council chat - integrates with existing orchestrator backend
 */
export function useCouncilChat() {
  const [messages, setMessages] = useState<CouncilMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'error'>('disconnected');

  /**
   * Parse response to identify which council member(s) responded
   */
  const parseCouncilResponse = useCallback((content: string): {
    primaryResponder?: string;
    respondingMembers: string[];
    cleanContent: string;
  } => {
    const respondingMembers: string[] = [];
    let primaryResponder: string | undefined;
    
    // Check for agent mentions
    const agentPatterns: Record<string, string> = {
      'orchestrator': 'workbench-orchestrator',
      'workbench': 'workbench-orchestrator',
      'planner': 'planner-agent',
      'planning': 'planner-agent',
      'builder': 'builder-agent',
      'building': 'builder-agent',
      'implementation': 'builder-agent',
    };
    
    // Check for [AgentName] prefix
    const prefixMatch = content.match(/^\[(\w+)\]\s*/);
    if (prefixMatch) {
      const agentKey = prefixMatch[1].toLowerCase();
      for (const [pattern, id] of Object.entries(agentPatterns)) {
        if (agentKey.includes(pattern)) {
          primaryResponder = id;
          respondingMembers.push(id);
          break;
        }
      }
    }
    
    // If no primary found, default to orchestrator (it coordinates all responses)
    if (!primaryResponder) {
      primaryResponder = 'workbench-orchestrator';
      respondingMembers.push('workbench-orchestrator');
    }
    
    // Check if other agents are mentioned in the content
    for (const [pattern, id] of Object.entries(agentPatterns)) {
      if (content.toLowerCase().includes(pattern) && !respondingMembers.includes(id)) {
        respondingMembers.push(id);
      }
    }
    
    return {
      primaryResponder,
      respondingMembers,
      cleanContent: content.replace(/^\[\w+\]\s*/, ''),
    };
  }, []);

  /**
   * Send message to the council (via orchestrator)
   */
  const sendMessage = useCallback(async (content: string) => {
    // Add user message
    const userMessage: CouncilMessage = {
      id: generateId('council-msg'),
      role: 'user',
      content,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Add council context to message
      const councilContext = `[Council Session] The user is addressing The Little Council (Workbench Orchestrator, Planner Agent, Builder Agent): ${content}`;
      
      // Call backend via the existing API client
      const { sendMessageToOrchestrator } = await import('@/lib/api-client');
      const response = await sendMessageToOrchestrator({
        message: councilContext,
        session_id: sessionId || undefined,
      });

      // Store session ID
      if (response.session_id && !sessionId) {
        setSessionId(response.session_id);
      }

      // Parse response for council attribution
      const { primaryResponder, respondingMembers, cleanContent } = parseCouncilResponse(response.response);

      // Create council response
      const councilMessage: CouncilMessage = {
        id: generateId('council-msg'),
        role: 'council',
        content: cleanContent,
        timestamp: new Date(),
        primaryResponder,
        respondingMembers,
      };
      
      setMessages(prev => [...prev, councilMessage]);
      setConnectionStatus('connected');
    } catch (error) {
      console.error('Council chat error:', error);
      setConnectionStatus('error');
      
      // Add error message
      const errorMessage: CouncilMessage = {
        id: generateId('council-msg'),
        role: 'system',
        content: `The council chamber connection was interrupted. ${error instanceof Error ? error.message : 'Please try again.'}`,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [sessionId, parseCouncilResponse]);

  /**
   * Clear chat history
   */
  const clearChat = useCallback(() => {
    setMessages([]);
    setSessionId(null);
  }, []);

  return {
    messages,
    isLoading,
    sendMessage,
    clearChat,
    sessionId,
    connectionStatus,
  };
}
