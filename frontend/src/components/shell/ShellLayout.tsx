'use client';

/**
 * Shell Layout Component
 * 
 * Wraps view content with persistent navigation and layout structure.
 * Provides the consistent frame for Kingdom, Council, and Workbench views.
 * 
 * Part of Living AI City implementation.
 */

import React, { ReactNode } from 'react';
import { ShellNavigation } from './ShellNavigation';
import { cn } from '@/lib/utils';

interface ShellLayoutProps {
  children: ReactNode;
  /** Additional class names for the content area */
  className?: string;
  /** Whether the content should fill the full viewport (useful for canvas views) */
  fullScreen?: boolean;
}

export function ShellLayout({ 
  children, 
  className,
  fullScreen = false 
}: ShellLayoutProps) {
  return (
    <div className="min-h-screen bg-kingdom-bg">
      {/* Persistent Navigation */}
      <ShellNavigation />
      
      {/* Main Content Area */}
      <main 
        className={cn(
          // Add top padding to account for fixed nav
          fullScreen ? 'pt-14' : 'pt-14 px-4 pb-8',
          // Full screen mode removes padding for canvas views
          fullScreen && 'h-screen overflow-hidden',
          className
        )}
      >
        {children}
      </main>
    </div>
  );
}
