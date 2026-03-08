/**
 * Council Decision Mock Data
 * 
 * Mock data for the focused decision-layer Council view.
 * Provides agent seats, recommendations, and feed items.
 * 
 * This is MOCK DATA - real data will come from backend adapters.
 */

import {
  CouncilSeat,
  CouncilFeedItem,
  CouncilRecommendation,
  CouncilConversation,
  CouncilContribution,
  CouncilViewState,
  CouncilEntryContext,
} from './council-decision-types';

// ============================================================
// AGENT SEATS
// ============================================================

export const MOCK_COUNCIL_SEATS: CouncilSeat[] = [
  {
    position: 'left',
    agentId: 'planner-agent',
    agentName: 'Lord Planner',
    agentTitle: 'Strategic Architect',
    agentIcon: '🎯',
    agentColor: '#7c3aed',
    presenceState: 'active',
    lastActivity: 'Analyzing task priorities...',
  },
  {
    position: 'center',
    agentId: 'workbench-orchestrator',
    agentName: 'Workbench Orchestrator',
    agentTitle: 'Chairman of the Council',
    agentIcon: '👑',
    agentColor: '#f59e0b',
    presenceState: 'listening',
    lastActivity: 'Ready to coordinate',
  },
  {
    position: 'right',
    agentId: 'builder-agent',
    agentName: 'Master Builder',
    agentTitle: 'Implementation Lead',
    agentIcon: '⚒️',
    agentColor: '#ef4444',
    presenceState: 'active',
    lastActivity: 'Reviewing build queue...',
  },
];

// ============================================================
// MOCK RECOMMENDATIONS
// ============================================================

export const MOCK_RECOMMENDATIONS: CouncilRecommendation[] = [
  {
    id: 'rec-1',
    type: 'recommendation',
    timestamp: new Date(Date.now() - 60000),
    agentId: 'planner-agent',
    content: 'I recommend restructuring the authentication flow before adding new features.',
    title: 'Refactor Authentication Module',
    description: 'The current auth flow has accumulated technical debt. Recommend a focused refactoring sprint before feature development.',
    priority: 'high',
    reasoning: 'Multiple downstream features depend on auth. Fixing it now prevents cascade of issues.',
    actions: [
      { id: 'accept-1', label: 'Accept & Plan', variant: 'primary', action: 'accept-recommendation' },
      { id: 'modify-1', label: 'Modify Scope', variant: 'secondary', action: 'modify-recommendation' },
      { id: 'defer-1', label: 'Defer', variant: 'secondary', action: 'defer-recommendation' },
    ],
  },
  {
    id: 'rec-2',
    type: 'recommendation',
    timestamp: new Date(Date.now() - 120000),
    agentId: 'builder-agent',
    content: 'Based on the current build queue, I suggest parallelizing the API and UI work.',
    title: 'Parallel Development Tracks',
    description: 'API and UI components have no dependencies. Running them in parallel would cut delivery time by 40%.',
    priority: 'medium',
    reasoning: 'Clear separation of concerns enables parallel work without merge conflicts.',
    actions: [
      { id: 'accept-2', label: 'Enable Parallel', variant: 'primary', action: 'enable-parallel' },
      { id: 'review-2', label: 'Review Dependencies', variant: 'secondary', action: 'review-deps' },
    ],
    relatedLandmark: 'builder-forge',
  },
  {
    id: 'rec-3',
    type: 'recommendation',
    timestamp: new Date(Date.now() - 180000),
    agentId: 'workbench-orchestrator',
    content: 'I\'ve identified an optimal task assignment for the current sprint.',
    title: 'Sprint Task Assignment',
    description: 'Based on agent capabilities and current workload, I recommend the following assignment matrix.',
    priority: 'medium',
    actions: [
      { id: 'view-3', label: 'View Assignment', variant: 'primary', action: 'view-assignment' },
      { id: 'adjust-3', label: 'Adjust', variant: 'secondary', action: 'adjust-assignment' },
    ],
  },
];

// ============================================================
// MOCK FEED ITEMS
// ============================================================

export const MOCK_FEED_ITEMS: CouncilFeedItem[] = [
  {
    id: 'feed-1',
    type: 'status',
    timestamp: new Date(Date.now() - 300000),
    content: 'Council session started. All agents online.',
  },
  {
    id: 'feed-2',
    type: 'message',
    timestamp: new Date(Date.now() - 240000),
    agentId: 'workbench-orchestrator',
    content: 'Good morning. I\'ve reviewed overnight activity and have several items for discussion.',
  },
  ...MOCK_RECOMMENDATIONS,
  {
    id: 'feed-3',
    type: 'task-update',
    timestamp: new Date(Date.now() - 30000),
    agentId: 'builder-agent',
    content: 'Completed: API endpoint for user preferences. Ready for review.',
    metadata: { taskId: 'task-api-prefs', status: 'completed' },
  },
];

// ============================================================
// MOCK CONVERSATION
// ============================================================

export const MOCK_CONVERSATION: CouncilConversation = {
  id: 'conv-1',
  startedAt: new Date(Date.now() - 300000),
  topic: 'Sprint Planning Session',
  participants: ['planner-agent', 'workbench-orchestrator', 'builder-agent'],
  status: 'active',
  contributions: [
    {
      id: 'contrib-1',
      agentId: 'workbench-orchestrator',
      content: 'Let\'s review the current sprint backlog and prioritize tasks.',
      timestamp: new Date(Date.now() - 280000),
      type: 'insight',
    },
    {
      id: 'contrib-2',
      agentId: 'planner-agent',
      content: 'I\'ve analyzed the dependencies. We should tackle the auth refactor first.',
      timestamp: new Date(Date.now() - 260000),
      type: 'suggestion',
    },
    {
      id: 'contrib-3',
      agentId: 'builder-agent',
      content: 'I can start on the API work in parallel. The interfaces are already defined.',
      timestamp: new Date(Date.now() - 240000),
      type: 'response',
    },
  ],
};

// ============================================================
// DATA ADAPTER
// ============================================================

export interface CouncilDecisionAdapter {
  getSeats(): CouncilSeat[];
  getSeat(agentId: string): CouncilSeat | undefined;
  getFeed(): CouncilFeedItem[];
  getRecommendations(): CouncilRecommendation[];
  getActiveConversation(): CouncilConversation | null;
  
  // Actions
  acceptRecommendation(id: string): Promise<void>;
  rejectRecommendation(id: string): Promise<void>;
  sendMessage(content: string): Promise<CouncilContribution>;
  updateSeatPresence(agentId: string, state: CouncilSeat['presenceState']): void;
}

class MockCouncilDecisionAdapter implements CouncilDecisionAdapter {
  private seats: CouncilSeat[] = [...MOCK_COUNCIL_SEATS];
  private feed: CouncilFeedItem[] = [...MOCK_FEED_ITEMS];
  private recommendations: CouncilRecommendation[] = [...MOCK_RECOMMENDATIONS];
  private conversation: CouncilConversation = { ...MOCK_CONVERSATION };
  
  getSeats(): CouncilSeat[] {
    return this.seats;
  }
  
  getSeat(agentId: string): CouncilSeat | undefined {
    return this.seats.find(s => s.agentId === agentId);
  }
  
  getFeed(): CouncilFeedItem[] {
    return this.feed.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }
  
  getRecommendations(): CouncilRecommendation[] {
    return this.recommendations;
  }
  
  getActiveConversation(): CouncilConversation | null {
    return this.conversation;
  }
  
  async acceptRecommendation(id: string): Promise<void> {
    const rec = this.recommendations.find(r => r.id === id);
    if (rec) {
      this.feed.push({
        id: `decision-${Date.now()}`,
        type: 'decision',
        timestamp: new Date(),
        content: `Accepted: ${rec.title}`,
        metadata: { recommendationId: id, action: 'accepted' },
      });
      this.recommendations = this.recommendations.filter(r => r.id !== id);
    }
  }
  
  async rejectRecommendation(id: string): Promise<void> {
    const rec = this.recommendations.find(r => r.id === id);
    if (rec) {
      this.feed.push({
        id: `decision-${Date.now()}`,
        type: 'decision',
        timestamp: new Date(),
        content: `Deferred: ${rec.title}`,
        metadata: { recommendationId: id, action: 'rejected' },
      });
      this.recommendations = this.recommendations.filter(r => r.id !== id);
    }
  }
  
  async sendMessage(content: string): Promise<CouncilContribution> {
    const contribution: CouncilContribution = {
      id: `contrib-${Date.now()}`,
      agentId: 'user',
      content,
      timestamp: new Date(),
      type: 'response',
    };
    
    this.conversation.contributions.push(contribution);
    
    // Simulate agent response
    setTimeout(() => {
      const responderId = ['planner-agent', 'workbench-orchestrator', 'builder-agent'][
        Math.floor(Math.random() * 3)
      ];
      
      const response: CouncilContribution = {
        id: `contrib-${Date.now() + 1}`,
        agentId: responderId,
        content: this.generateMockResponse(content, responderId),
        timestamp: new Date(),
        type: 'response',
      };
      
      this.conversation.contributions.push(response);
      
      // Update seat state
      this.updateSeatPresence(responderId, 'speaking');
      setTimeout(() => this.updateSeatPresence(responderId, 'active'), 2000);
    }, 1000);
    
    return contribution;
  }
  
  updateSeatPresence(agentId: string, state: CouncilSeat['presenceState']): void {
    const seat = this.seats.find(s => s.agentId === agentId);
    if (seat) {
      seat.presenceState = state;
    }
  }
  
  private generateMockResponse(userMessage: string, agentId: string): string {
    const responses: Record<string, string[]> = {
      'planner-agent': [
        'I\'ve analyzed your request and created a structured plan.',
        'Let me break that down into actionable steps.',
        'Based on the dependencies, here\'s my recommendation...',
      ],
      'workbench-orchestrator': [
        'I\'ll coordinate with the other agents on this.',
        'Let me route this to the appropriate specialist.',
        'Here\'s how I suggest we approach this task.',
      ],
      'builder-agent': [
        'I can implement that. Let me estimate the effort.',
        'I\'ll need to check the current build queue first.',
        'Here\'s my initial implementation plan.',
      ],
    };
    
    const agentResponses = responses[agentId] || responses['workbench-orchestrator'];
    return agentResponses[Math.floor(Math.random() * agentResponses.length)];
  }
}

// Export singleton
export const councilDecisionAdapter: CouncilDecisionAdapter = new MockCouncilDecisionAdapter();

// ============================================================
// INITIAL STATE FACTORY
// ============================================================

export function createInitialCouncilState(context?: CouncilEntryContext): CouncilViewState {
  return {
    seats: councilDecisionAdapter.getSeats(),
    feed: councilDecisionAdapter.getFeed(),
    activeConversation: councilDecisionAdapter.getActiveConversation(),
    entryContext: context || null,
    isProcessing: false,
    connectionStatus: 'connected',
  };
}
