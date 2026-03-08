'use client';

/**
 * StatusBlocks
 * 
 * Row of status indicators showing key metrics at a glance.
 */

import React from 'react';
import { StatusBlock as StatusBlockType } from '@/lib/workbench-types';

interface StatusBlocksProps {
  blocks: StatusBlockType[];
  className?: string;
}

interface SingleBlockProps {
  block: StatusBlockType;
}

const STATUS_STYLES = {
  normal: 'border-slate-700/50',
  warning: 'border-yellow-500/50',
  error: 'border-red-500/50',
  inactive: 'border-slate-700/50 opacity-50',
};

const TREND_ICONS = {
  up: '↑',
  down: '↓',
  stable: '→',
};

function StatusBlockCard({ block }: SingleBlockProps) {
  const statusStyle = STATUS_STYLES[block.status];
  
  return (
    <div className={`
      flex flex-col p-3 rounded-xl bg-slate-800/60 border ${statusStyle}
      transition-all duration-200 hover:bg-slate-800/80
    `}>
      <div className="flex items-center justify-between mb-1">
        <span className="text-lg">{block.icon}</span>
        {block.trend && (
          <span className={`
            text-xs font-medium
            ${block.trend === 'up' && block.status === 'normal' ? 'text-green-400' : ''}
            ${block.trend === 'up' && block.status !== 'normal' ? 'text-red-400' : ''}
            ${block.trend === 'down' ? 'text-slate-400' : ''}
            ${block.trend === 'stable' ? 'text-slate-500' : ''}
          `}>
            {TREND_ICONS[block.trend]}
          </span>
        )}
      </div>
      
      <div className="flex items-baseline gap-1">
        <span className="text-xl font-bold text-white">
          {block.value}
        </span>
        {block.unit && (
          <span className="text-xs text-slate-400">{block.unit}</span>
        )}
      </div>
      
      <span className="text-[10px] text-slate-400 mt-1 uppercase tracking-wide">
        {block.label}
      </span>
    </div>
  );
}

export function StatusBlocks({ blocks, className = '' }: StatusBlocksProps) {
  return (
    <div className={`grid grid-cols-5 gap-3 ${className}`}>
      {blocks.map(block => (
        <StatusBlockCard key={block.id} block={block} />
      ))}
    </div>
  );
}

export default StatusBlocks;
