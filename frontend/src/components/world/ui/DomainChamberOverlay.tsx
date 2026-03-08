/**
 * Domain Chamber Overlay
 * 
 * A focused UI experience when the user enters a domain from the world map.
 * Provides domain-specific context, mock agent interaction, and council-style layout.
 * 
 * Part of World-to-Council Bridge (Phase 4.4).
 * 
 * DESIGN:
 * - Full-screen overlay with domain theming
 * - Animated entrance/exit transitions
 * - Mock data driven (adapter boundary preserved)
 * - Easy to disable/rollback (additive component)
 */

'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  ArrowLeft,
  Sparkles,
  MessageSquare,
  Activity,
  Users,
  Zap,
  Building2,
  Send,
  Bot,
} from 'lucide-react';
import { useWorldInteraction, DomainChamberType, LandmarkInfo } from '@/context/WorldInteractionContext';

// ============================================================
// DOMAIN THEMING
// ============================================================

interface DomainTheme {
  name: string;
  title: string;
  subtitle: string;
  gradient: string;
  accentColor: string;
  glowColor: string;
  borderColor: string;
  icon: React.ReactNode;
  agentTitle: string;
  agentDescription: string;
  capabilities: string[];
  welcomeMessage: string;
}

const DOMAIN_THEMES: Record<DomainChamberType, DomainTheme> = {
  planner: {
    name: 'Planner',
    title: 'The Strategist\'s Keep',
    subtitle: 'Strategic Planning & Task Orchestration',
    gradient: 'from-purple-900 via-purple-950 to-slate-950',
    accentColor: 'text-purple-400',
    glowColor: 'shadow-purple-500/30',
    borderColor: 'border-purple-500/30',
    icon: <Sparkles className="w-8 h-8" />,
    agentTitle: 'Lord Strategist',
    agentDescription: 'Master of plans and orchestration',
    capabilities: ['Task decomposition', 'Priority routing', 'Workflow planning', 'Agent coordination'],
    welcomeMessage: 'Welcome to the Strategist\'s Keep. How may I help orchestrate your journey today?',
  },
  builder: {
    name: 'Builder',
    title: 'The Great Forge',
    subtitle: 'Construction & Implementation',
    gradient: 'from-amber-900 via-amber-950 to-slate-950',
    accentColor: 'text-amber-400',
    glowColor: 'shadow-amber-500/30',
    borderColor: 'border-amber-500/30',
    icon: <Building2 className="w-8 h-8" />,
    agentTitle: 'Master Builder',
    agentDescription: 'Architect of solutions and code',
    capabilities: ['Code generation', 'Implementation', 'Refactoring', 'Build automation'],
    welcomeMessage: 'The forge fires are ready. What shall we construct together?',
  },
  workbench: {
    name: 'Workbench',
    title: 'The Testing Grounds',
    subtitle: 'Validation & Quality Assurance',
    gradient: 'from-red-900 via-red-950 to-slate-950',
    accentColor: 'text-red-400',
    glowColor: 'shadow-red-500/30',
    borderColor: 'border-red-500/30',
    icon: <Activity className="w-8 h-8" />,
    agentTitle: 'Chief Tester',
    agentDescription: 'Guardian of quality and validation',
    capabilities: ['Test generation', 'Quality checks', 'Validation', 'Regression testing'],
    welcomeMessage: 'All creations must pass the trials. What would you like to validate?',
  },
  library: {
    name: 'Library',
    title: 'The Archives',
    subtitle: 'Knowledge & Documentation',
    gradient: 'from-blue-900 via-blue-950 to-slate-950',
    accentColor: 'text-blue-400',
    glowColor: 'shadow-blue-500/30',
    borderColor: 'border-blue-500/30',
    icon: <Users className="w-8 h-8" />,
    agentTitle: 'Keeper of Records',
    agentDescription: 'Curator of knowledge and patterns',
    capabilities: ['Documentation', 'Knowledge retrieval', 'Pattern matching', 'Context synthesis'],
    welcomeMessage: 'The archives hold many secrets. What knowledge do you seek?',
  },
  watchtower: {
    name: 'Watchtower',
    title: 'The Beacon',
    subtitle: 'Monitoring & Observability',
    gradient: 'from-cyan-900 via-cyan-950 to-slate-950',
    accentColor: 'text-cyan-400',
    glowColor: 'shadow-cyan-500/30',
    borderColor: 'border-cyan-500/30',
    icon: <Zap className="w-8 h-8" />,
    agentTitle: 'The Watcher',
    agentDescription: 'Vigilant guardian of system health',
    capabilities: ['Health monitoring', 'Anomaly detection', 'Alert routing', 'Performance tracking'],
    welcomeMessage: 'The beacon never sleeps. All systems are under watch.',
  },
  marketplace: {
    name: 'Marketplace',
    title: 'The Exchange',
    subtitle: 'Integration & External Services',
    gradient: 'from-green-900 via-green-950 to-slate-950',
    accentColor: 'text-green-400',
    glowColor: 'shadow-green-500/30',
    borderColor: 'border-green-500/30',
    icon: <MessageSquare className="w-8 h-8" />,
    agentTitle: 'Trade Master',
    agentDescription: 'Broker of external connections',
    capabilities: ['API integration', 'Data exchange', 'Service discovery', 'Protocol handling'],
    welcomeMessage: 'The marketplace connects all realms. What connections do you require?',
  },
};

// ============================================================
// MOCK CHAT MESSAGES
// ============================================================

interface ChatMessage {
  id: string;
  role: 'user' | 'agent';
  content: string;
  timestamp: Date;
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export function DomainChamberOverlay() {
  const { 
    chamberState, 
    exitChamber,
    getLandmarkInfo,
  } = useWorldInteraction();
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  const domain = chamberState.domain;
  const theme = domain ? DOMAIN_THEMES[domain] : null;
  const landmarkInfo = chamberState.landmarkId ? getLandmarkInfo(chamberState.landmarkId) : null;
  
  // Reset messages when chamber opens
  useEffect(() => {
    if (chamberState.isOpen && theme) {
      setMessages([{
        id: 'welcome',
        role: 'agent',
        content: theme.welcomeMessage,
        timestamp: new Date(),
      }]);
      setInputValue('');
    }
  }, [chamberState.isOpen, theme]);
  
  // Handle sending a message (mock)
  const handleSend = () => {
    if (!inputValue.trim() || !theme) return;
    
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: inputValue.trim(),
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);
    
    // Simulate agent response
    setTimeout(() => {
      const agentMessage: ChatMessage = {
        id: `agent-${Date.now()}`,
        role: 'agent',
        content: getMockResponse(domain!, inputValue.trim()),
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, agentMessage]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000);
  };
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };
  
  if (!chamberState.isOpen || !theme || !domain) return null;
  
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="fixed inset-0 z-50"
      >
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={exitChamber}
        />
        
        {/* Chamber Panel */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ 
            duration: 0.4, 
            ease: [0.16, 1, 0.3, 1], // Custom ease for "entering" feel
          }}
          className={`
            absolute inset-4 md:inset-8 lg:inset-12
            rounded-2xl overflow-hidden
            bg-gradient-to-b ${theme.gradient}
            border ${theme.borderColor}
            shadow-2xl ${theme.glowColor}
            flex flex-col
          `}
        >
          {/* Header */}
          <header className="relative px-6 py-5 border-b border-white/10">
            {/* Ambient glow */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div 
                className={`absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 ${theme.glowColor} blur-3xl opacity-30`}
              />
            </div>
            
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={exitChamber}
                  className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                  aria-label="Return to world"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                
                <div className={`p-3 rounded-xl bg-white/10 ${theme.accentColor}`}>
                  {theme.icon}
                </div>
                
                <div>
                  <h1 className="text-xl font-bold text-white">{theme.title}</h1>
                  <p className={`text-sm ${theme.accentColor}`}>{theme.subtitle}</p>
                </div>
              </div>
              
              <button
                onClick={exitChamber}
                className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Close chamber"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </header>
          
          {/* Main Content */}
          <div className="flex-1 flex overflow-hidden">
            {/* Sidebar - Agent Info */}
            <aside className="w-72 border-r border-white/10 p-5 flex flex-col gap-5 overflow-y-auto">
              {/* Agent Card */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center ${theme.accentColor}`}>
                    <Bot className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{theme.agentTitle}</h3>
                    <p className="text-xs text-gray-400">{theme.agentDescription}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
                  </span>
                  <span className="text-green-400">Active</span>
                </div>
              </div>
              
              {/* Capabilities */}
              <div>
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  Capabilities
                </h4>
                <div className="space-y-2">
                  {theme.capabilities.map((cap, i) => (
                    <div 
                      key={i}
                      className={`flex items-center gap-2 text-sm text-gray-300`}
                    >
                      <div className={`w-1.5 h-1.5 rounded-full ${theme.accentColor.replace('text-', 'bg-')}`} />
                      {cap}
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Structure Info */}
              {landmarkInfo && (
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                    Structure
                  </h4>
                  <div className="text-sm text-gray-400">
                    <p>{landmarkInfo.landmark.name}</p>
                    <p className="text-xs mt-1">{landmarkInfo.landmark.description}</p>
                  </div>
                </div>
              )}
            </aside>
            
            {/* Chat Area */}
            <main className="flex-1 flex flex-col">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div 
                      className={`
                        max-w-[70%] px-4 py-3 rounded-2xl
                        ${msg.role === 'user' 
                          ? 'bg-white/10 text-white rounded-br-md' 
                          : `bg-white/5 border ${theme.borderColor} text-gray-200 rounded-bl-md`
                        }
                      `}
                    >
                      {msg.role === 'agent' && (
                        <div className={`text-xs ${theme.accentColor} mb-1 font-medium`}>
                          {theme.agentTitle}
                        </div>
                      )}
                      <p className="text-sm leading-relaxed">{msg.content}</p>
                    </div>
                  </motion.div>
                ))}
                
                {isTyping && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex justify-start"
                  >
                    <div className={`px-4 py-3 rounded-2xl bg-white/5 border ${theme.borderColor}`}>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
              
              {/* Input */}
              <div className="p-4 border-t border-white/10">
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={`Message the ${theme.name}...`}
                    className={`
                      flex-1 px-4 py-3 rounded-xl
                      bg-white/5 border border-white/10
                      text-white placeholder-gray-500
                      focus:outline-none focus:border-white/20
                      transition-colors
                    `}
                  />
                  <button
                    onClick={handleSend}
                    disabled={!inputValue.trim()}
                    className={`
                      p-3 rounded-xl
                      ${inputValue.trim() 
                        ? `bg-white/10 ${theme.accentColor} hover:bg-white/20` 
                        : 'bg-white/5 text-gray-600 cursor-not-allowed'
                      }
                      transition-colors
                    `}
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-xs text-gray-600 mt-2 text-center">
                  This is a mock interaction. Connect to real agents in a future update.
                </p>
              </div>
            </main>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ============================================================
// MOCK RESPONSE GENERATOR
// ============================================================

function getMockResponse(domain: DomainChamberType, userMessage: string): string {
  const responses: Record<DomainChamberType, string[]> = {
    planner: [
      'I\'ve analyzed your request. Let me break this down into actionable tasks for the kingdom.',
      'A wise approach. I\'ll coordinate with the Builder and Tester to ensure smooth execution.',
      'This aligns with our strategic priorities. I\'ll draft a plan for council review.',
    ],
    builder: [
      'I can construct that. Let me prepare the forge and gather the necessary components.',
      'Interesting challenge. I\'ll prototype a solution and have it ready for testing.',
      'The architecture looks sound. I\'ll begin implementation immediately.',
    ],
    workbench: [
      'I\'ll run comprehensive tests to validate this approach. Quality is paramount.',
      'Let me check this against our known patterns. I see some areas that need attention.',
      'All tests passing. The creation meets our quality standards.',
    ],
    library: [
      'I found several relevant documents in the archives. Let me summarize the key insights.',
      'This pattern has been documented before. Here\'s what we learned from previous implementations.',
      'I\'ve compiled the knowledge you seek. The archives hold many secrets.',
    ],
    watchtower: [
      'All systems nominal. I\'m monitoring for any anomalies in real-time.',
      'I detected some unusual activity. Investigating now.',
      'The beacon is lit. All agents are accounted for and performing within parameters.',
    ],
    marketplace: [
      'I can establish that connection. Let me negotiate the integration terms.',
      'The external service is available. I\'ll handle the protocol translation.',
      'Trade route established. Data is now flowing between the realms.',
    ],
  };
  
  const domainResponses = responses[domain];
  return domainResponses[Math.floor(Math.random() * domainResponses.length)];
}
