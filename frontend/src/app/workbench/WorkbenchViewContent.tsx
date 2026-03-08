'use client';

/**
 * Workbench View Content
 * 
 * The execution and diagnostic layer - a technical inspector that
 * turns fantasy metaphor back into engineering clarity.
 * 
 * Part of Living AI City implementation.
 */

import React, { useState, useCallback } from 'react';
import { ShellLayout } from '@/components/shell';
import {
  TaskCard,
  TaskDetailPanel,
  LogPanel,
  StatusBlocks,
  RouteStatePanel,
  DiagnosticPanel,
} from '@/components/workbench';
import {
  workbenchDataAdapter,
  createInitialWorkbenchState,
} from '@/lib/workbench-data';
import { WorkbenchViewState, WorkbenchTab } from '@/lib/workbench-types';

const TABS: { id: WorkbenchTab; label: string; icon: string }[] = [
  { id: 'overview', label: 'Overview', icon: '📊' },
  { id: 'tasks', label: 'Tasks', icon: '📋' },
  { id: 'logs', label: 'Logs', icon: '📝' },
  { id: 'routes', label: 'Routes', icon: '🔗' },
  { id: 'diagnostics', label: 'Diagnostics', icon: '🔬' },
];

export function WorkbenchViewContent() {
  const [state, setState] = useState<WorkbenchViewState>(() =>
    createInitialWorkbenchState()
  );
  
  const { activeTab, selectedTaskId, tasks, logs, routes, adapters, diagnostics, statusBlocks, executionState, connectionStatus, isLive } = state;
  
  const selectedTask = selectedTaskId 
    ? tasks.find(t => t.id === selectedTaskId) 
    : null;
  
  // Handlers
  const handleTabChange = useCallback((tab: WorkbenchTab) => {
    setState(prev => ({ ...prev, activeTab: tab }));
  }, []);
  
  const handleTaskSelect = useCallback((taskId: string) => {
    setState(prev => ({ 
      ...prev, 
      selectedTaskId: prev.selectedTaskId === taskId ? null : taskId 
    }));
  }, []);
  
  const handleTaskAction = useCallback(async (
    action: 'pause' | 'resume' | 'cancel' | 'retry',
    taskId: string
  ) => {
    switch (action) {
      case 'pause':
        await workbenchDataAdapter.pauseTask(taskId);
        break;
      case 'resume':
        await workbenchDataAdapter.resumeTask(taskId);
        break;
      case 'cancel':
        await workbenchDataAdapter.cancelTask(taskId);
        break;
      case 'retry':
        await workbenchDataAdapter.retryTask(taskId);
        break;
    }
    
    // Refresh state
    setState(prev => ({
      ...prev,
      tasks: workbenchDataAdapter.getTasks(),
      logs: workbenchDataAdapter.getLogs(),
    }));
  }, []);
  
  const handleClearLogs = useCallback(() => {
    workbenchDataAdapter.clearLogs();
    setState(prev => ({
      ...prev,
      logs: workbenchDataAdapter.getLogs(),
    }));
  }, []);
  
  const handleToggleLive = useCallback(() => {
    setState(prev => ({ ...prev, isLive: !prev.isLive }));
  }, []);

  return (
    <ShellLayout>
      <div className="h-full flex flex-col bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950">
        {/* Header */}
        <header className="flex-shrink-0 px-6 py-4 border-b border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-white flex items-center gap-3">
                <span className="text-2xl">🔧</span>
                The Workbench
              </h1>
              <p className="text-sm text-slate-400 mt-0.5">
                Execution & diagnostic layer
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Execution state */}
              <div className="px-3 py-1.5 bg-slate-800/50 rounded-lg border border-slate-700/50 flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${
                  executionState.phase === 'executing' ? 'bg-green-500 animate-pulse' : 
                  executionState.phase === 'idle' ? 'bg-slate-500' : 
                  'bg-yellow-500'
                }`} />
                <span className="text-xs text-slate-300 capitalize">{executionState.phase}</span>
                {executionState.currentStep > 0 && (
                  <span className="text-xs text-slate-500">
                    Step {executionState.currentStep}/{executionState.stepCount}
                  </span>
                )}
              </div>
              
              {/* Live toggle */}
              <button
                onClick={handleToggleLive}
                className={`
                  px-3 py-1.5 rounded-lg text-xs font-medium transition-colors
                  ${isLive 
                    ? 'bg-green-600/20 text-green-400 border border-green-500/30'
                    : 'bg-slate-700 text-slate-400 border border-slate-600'
                  }
                `}
              >
                {isLive ? '● Live' : '○ Paused'}
              </button>
              
              {/* Connection status */}
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${
                  connectionStatus === 'connected' ? 'bg-green-500' :
                  connectionStatus === 'connecting' ? 'bg-yellow-500 animate-pulse' :
                  'bg-red-500'
                }`} />
                <span className="text-xs text-slate-400 capitalize">{connectionStatus}</span>
              </div>
            </div>
          </div>
          
          {/* Tabs */}
          <div className="flex gap-1 mt-4">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`
                  px-4 py-2 rounded-lg text-sm font-medium transition-all
                  ${activeTab === tab.id
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-800/50 text-slate-400 hover:bg-slate-700/50 hover:text-slate-300'
                  }
                `}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </header>
        
        {/* Content Area */}
        <div className="flex-1 overflow-hidden p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="h-full flex flex-col gap-4">
              {/* Status blocks */}
              <StatusBlocks blocks={statusBlocks} />
              
              {/* Main content grid */}
              <div className="flex-1 grid grid-cols-3 gap-4 min-h-0">
                {/* Tasks column */}
                <div className="flex flex-col bg-slate-900/30 rounded-xl border border-slate-700/30 p-4 overflow-hidden">
                  <h3 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
                    <span>📋</span>
                    Active Tasks
                  </h3>
                  <div className="flex-1 overflow-y-auto space-y-2">
                    {tasks.filter(t => ['running', 'queued', 'paused'].includes(t.status)).map(task => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        isSelected={selectedTaskId === task.id}
                        onClick={() => handleTaskSelect(task.id)}
                        onAction={(action) => handleTaskAction(action, task.id)}
                      />
                    ))}
                  </div>
                </div>
                
                {/* Logs column */}
                <LogPanel 
                  logs={logs.slice(0, 20)} 
                  className="overflow-hidden"
                />
                
                {/* Routes/Adapters column */}
                <div className="flex flex-col gap-4 overflow-y-auto">
                  <div className="bg-slate-900/30 rounded-xl border border-slate-700/30 p-4">
                    <h3 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
                      <span>🔗</span>
                      Active Routes
                    </h3>
                    <div className="space-y-2">
                      {routes.filter(r => r.status === 'active').slice(0, 3).map(route => (
                        <div 
                          key={route.id}
                          className="flex items-center justify-between p-2 bg-slate-800/50 rounded-lg"
                        >
                          <span className="text-xs text-slate-300">{route.name}</span>
                          <span className="text-[10px] text-slate-400">{route.latency}ms</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="bg-slate-900/30 rounded-xl border border-slate-700/30 p-4">
                    <h3 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
                      <span>🔬</span>
                      Quick Diagnostics
                    </h3>
                    <div className="space-y-2">
                      {diagnostics.items.filter(d => d.severity !== 'ok').slice(0, 3).map(item => (
                        <div 
                          key={item.id}
                          className={`p-2 rounded-lg ${
                            item.severity === 'warning' ? 'bg-yellow-500/10 border-l-2 border-yellow-500' :
                            item.severity === 'error' ? 'bg-red-500/10 border-l-2 border-red-500' :
                            'bg-slate-800/50'
                          }`}
                        >
                          <span className="text-xs text-slate-300">{item.title}</span>
                        </div>
                      ))}
                      {diagnostics.items.filter(d => d.severity !== 'ok').length === 0 && (
                        <p className="text-xs text-green-400 text-center py-2">✓ All systems healthy</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Tasks Tab */}
          {activeTab === 'tasks' && (
            <div className="h-full flex gap-4">
              {/* Task list */}
              <div className="w-1/3 flex flex-col bg-slate-900/30 rounded-xl border border-slate-700/30 p-4 overflow-hidden">
                <h3 className="text-sm font-medium text-white mb-3">All Tasks</h3>
                <div className="flex-1 overflow-y-auto space-y-2">
                  {tasks.map(task => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      isSelected={selectedTaskId === task.id}
                      onClick={() => handleTaskSelect(task.id)}
                      onAction={(action) => handleTaskAction(action, task.id)}
                    />
                  ))}
                </div>
              </div>
              
              {/* Task detail */}
              <div className="flex-1">
                {selectedTask ? (
                  <TaskDetailPanel
                    task={selectedTask}
                    onAction={(action) => handleTaskAction(action, selectedTask.id)}
                    onClose={() => handleTaskSelect(selectedTask.id)}
                  />
                ) : (
                  <div className="h-full flex items-center justify-center bg-slate-900/30 rounded-xl border border-slate-700/30">
                    <p className="text-slate-500">Select a task to view details</p>
                  </div>
                )}
              </div>
            </div>
          )}
          
          {/* Logs Tab */}
          {activeTab === 'logs' && (
            <LogPanel 
              logs={logs} 
              onClear={handleClearLogs}
              className="h-full"
            />
          )}
          
          {/* Routes Tab */}
          {activeTab === 'routes' && (
            <RouteStatePanel 
              routes={routes} 
              adapters={adapters}
              className="h-full overflow-y-auto"
            />
          )}
          
          {/* Diagnostics Tab */}
          {activeTab === 'diagnostics' && (
            <DiagnosticPanel 
              diagnostics={diagnostics}
              className="h-full overflow-y-auto"
            />
          )}
        </div>
      </div>
    </ShellLayout>
  );
}
