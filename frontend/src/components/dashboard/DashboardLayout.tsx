'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { Header } from './Header';

interface DashboardLayoutProps {
  children: React.ReactNode;
  className?: string;
}

export function DashboardLayout({ children, className }: DashboardLayoutProps) {
  return (
    <div className={cn(
      'min-h-screen bg-kingdom-bg text-kingdom-text',
      // Background pattern/gradient
      'bg-gradient-to-br from-kingdom-bg via-kingdom-bg to-kingdom-arcane/5',
      className
    )}>
      <Header />
      <main className="p-4 md:p-6 max-w-[1800px] mx-auto">
        {children}
      </main>
      
      {/* Decorative background elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        {/* Top-right glow */}
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-kingdom-arcane/5 blur-3xl" />
        {/* Bottom-left glow */}
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-kingdom-gold/5 blur-3xl" />
      </div>
    </div>
  );
}

export default DashboardLayout;
