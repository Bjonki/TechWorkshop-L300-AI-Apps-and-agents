/**
 * Quest Types for the Engineering Task System
 * 
 * Quests represent engineering tasks in the Agent Kingdom.
 */

// Quest status progression
export type QuestStatus = 
  | 'pending'      // Not yet started
  | 'in_progress'  // Currently being worked on
  | 'review'       // Under review
  | 'completed'    // Successfully finished
  | 'failed';      // Did not complete successfully

// Quest priority levels
export type QuestPriority = 'low' | 'medium' | 'high' | 'critical';

// Quest category/type
export type QuestCategory = 
  | 'architecture'
  | 'implementation'
  | 'refactoring'
  | 'debugging'
  | 'documentation'
  | 'testing'
  | 'deployment';

// Main quest definition
export interface Quest {
  id: string;
  title: string;
  description: string;
  status: QuestStatus;
  priority: QuestPriority;
  category: QuestCategory;
  assignedAgents: string[];  // Agent IDs
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  estimatedTime?: number;    // In minutes
  progress?: number;         // 0-100
  subtasks?: QuestSubtask[];
  parentQuestId?: string;    // For nested quests
}

// Subtasks within a quest
export interface QuestSubtask {
  id: string;
  title: string;
  completed: boolean;
  assignedAgent?: string;
}

// Quest creation payload
export interface CreateQuestPayload {
  title: string;
  description: string;
  priority: QuestPriority;
  category: QuestCategory;
}

// Quest update payload
export interface UpdateQuestPayload {
  status?: QuestStatus;
  progress?: number;
  assignedAgents?: string[];
}
