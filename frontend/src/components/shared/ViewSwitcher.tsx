/**
 * ViewSwitcher Component
 * 
 * Toggle between Kingdom Map and Council Chamber viewing modes.
 * Uses framer-motion for smooth indicator animations.
 * 
 * Usage:
 * const [view, setView] = useState<ViewMode>('kingdom');
 * <ViewSwitcher currentView={view} onViewChange={setView} />
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Map, Users2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ViewMode = 'kingdom' | 'council';

interface ViewSwitcherProps {
  currentView: ViewMode;
  onViewChange: (view: ViewMode) => void;
  className?: string;
}

const views: { id: ViewMode; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'kingdom', label: 'Kingdom Map', icon: Map },
  { id: 'council', label: 'Council Chamber', icon: Users2 },
];

/**
 * ViewSwitcher - Animated toggle between Kingdom/Council views
 * 
 * Features:
 * - Smooth sliding indicator
 * - Icon + label for each mode
 * - Keyboard accessible
 */
export function ViewSwitcher({ currentView, onViewChange, className }: ViewSwitcherProps) {
  return (
    <div
      className={cn(
        'relative inline-flex items-center',
        'bg-kingdom-bg rounded-lg p-1',
        'border border-kingdom-gold/20',
        className
      )}
      role="tablist"
      aria-label="View mode"
    >
      {/* Animated background indicator */}
      <motion.div
        className="absolute inset-y-1 rounded-md bg-kingdom-surface border border-kingdom-gold/30"
        layoutId="view-indicator"
        initial={false}
        animate={{
          left: currentView === 'kingdom' ? '4px' : '50%',
          width: 'calc(50% - 4px)',
        }}
        transition={{
          type: 'spring',
          stiffness: 400,
          damping: 30,
        }}
      />

      {/* View options */}
      {views.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          role="tab"
          aria-selected={currentView === id}
          onClick={() => onViewChange(id)}
          className={cn(
            'relative z-10 flex items-center gap-2 px-4 py-2 rounded-md',
            'text-sm font-medium transition-colors duration-200',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-kingdom-gold/50',
            currentView === id
              ? 'text-kingdom-gold'
              : 'text-kingdom-muted hover:text-kingdom-text'
          )}
        >
          <Icon className="w-4 h-4" />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  );
}

export default ViewSwitcher;
