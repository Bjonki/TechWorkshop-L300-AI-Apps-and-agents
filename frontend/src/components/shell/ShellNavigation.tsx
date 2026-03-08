'use client';

/**
 * Shell Navigation Component
 * 
 * Persistent navigation bar for the tri-view shell.
 * Shows Kingdom, Council, and Workbench navigation with active state.
 * 
 * Part of Living AI City implementation.
 */

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { SHELL_NAV_ITEMS, ShellView } from './types';

interface ShellNavigationProps {
  className?: string;
}

export function ShellNavigation({ className }: ShellNavigationProps) {
  const pathname = usePathname();
  
  // Determine active view from pathname
  const getActiveView = (): ShellView | null => {
    if (pathname.startsWith('/kingdom')) return 'kingdom';
    if (pathname.startsWith('/council')) return 'council';
    if (pathname.startsWith('/workbench')) return 'workbench';
    return null;
  };
  
  const activeView = getActiveView();

  return (
    <nav 
      className={cn(
        'fixed top-0 left-0 right-0 z-50',
        'bg-kingdom-surface/95 backdrop-blur-sm',
        'border-b border-kingdom-gold/20',
        'px-4 py-2',
        className
      )}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo / Brand */}
        <Link 
          href="/"
          className="flex items-center gap-2 text-kingdom-gold hover:text-kingdom-gold-light transition-colors"
        >
          <span className="text-xl">👑</span>
          <span className="font-display font-bold text-lg hidden sm:inline">
            Agent Kingdom
          </span>
        </Link>

        {/* View Navigation */}
        <div className="flex items-center gap-1">
          {SHELL_NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            
            return (
              <Link
                key={item.id}
                href={item.href}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-lg',
                  'text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-kingdom-gold/20 text-kingdom-gold border border-kingdom-gold/30'
                    : 'text-kingdom-muted hover:text-kingdom-text hover:bg-kingdom-elevated',
                )}
                title={item.description}
              >
                <span className="text-base">{item.icon}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Status / Settings */}
        <div className="flex items-center gap-2">
          {/* Connection status indicator */}
          <div 
            className="w-2 h-2 rounded-full bg-kingdom-active animate-pulse"
            title="System healthy"
          />
          <Link
            href="/"
            className="text-kingdom-muted hover:text-kingdom-text px-2 py-1 rounded text-sm"
            title="Back to Dashboard"
          >
            ⚙️
          </Link>
        </div>
      </div>
    </nav>
  );
}
