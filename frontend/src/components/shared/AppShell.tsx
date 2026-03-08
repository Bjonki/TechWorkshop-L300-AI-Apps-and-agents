/**
 * AppShell Component
 * 
 * Main application shell with view switching between Kingdom Map and Council Chamber.
 * Provides consistent header, navigation, and content area.
 * 
 * Usage:
 * <AppShell>
 *   {(currentView) => 
 *     currentView === 'kingdom' ? <KingdomMap /> : <CouncilChamber />
 *   }
 * </AppShell>
 */

'use client';

import React, { useState, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Crown, Bell, Settings, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ViewSwitcher, ViewMode } from './ViewSwitcher';
import { StatusBadge } from './StatusBadge';

interface AppShellProps {
  children: React.ReactNode | ((currentView: ViewMode) => React.ReactNode);
  initialView?: ViewMode;
  className?: string;
  /** Show the view switcher in header */
  showViewSwitcher?: boolean;
  /** Custom header actions */
  headerActions?: React.ReactNode;
}

/**
 * AppShell - Unified layout shell with view mode management
 * 
 * Features:
 * - Kingdom-themed header with logo
 * - Integrated view switcher (Kingdom Map / Council Chamber)
 * - Connection status indicator
 * - Notification and settings buttons
 * - Mobile-responsive with slide-out menu
 * - Animated view transitions
 */
export function AppShell({ 
  children, 
  initialView = 'kingdom',
  className,
  showViewSwitcher = true,
  headerActions,
}: AppShellProps) {
  const [currentView, setCurrentView] = useState<ViewMode>(initialView);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleViewChange = useCallback((view: ViewMode) => {
    setCurrentView(view);
  }, []);

  // Render children - either as function or direct content
  const renderContent = () => {
    if (typeof children === 'function') {
      return children(currentView);
    }
    return children;
  };

  return (
    <div className={cn(
      'min-h-screen bg-kingdom-bg text-kingdom-text',
      'bg-gradient-to-br from-kingdom-bg via-kingdom-bg to-kingdom-arcane/5',
      className
    )}>
      {/* Header */}
      <header className={cn(
        'sticky top-0 z-40',
        'flex items-center justify-between px-4 md:px-6 py-3',
        'bg-kingdom-surface/95 backdrop-blur-sm',
        'border-b border-kingdom-gold/20'
      )}>
        {/* Left: Logo */}
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
            <div className="w-9 h-9 md:w-10 md:h-10 rounded-lg bg-gradient-to-br from-kingdom-gold to-kingdom-gold-dark flex items-center justify-center shadow-glow-gold">
              <Crown className="w-4 h-4 md:w-5 md:h-5 text-kingdom-bg" />
            </div>
            <div className="hidden sm:block">
              <h1 className="font-display font-bold text-lg md:text-xl text-kingdom-text tracking-wide">
                Agent Kingdom
              </h1>
              <p className="text-xs text-kingdom-muted hidden md:block">Agentic Engineering Workbench</p>
            </div>
          </Link>
        </div>

        {/* Center: View Switcher */}
        {showViewSwitcher && (
          <div className="hidden md:flex items-center justify-center flex-1 max-w-md mx-4">
            <ViewSwitcher 
              currentView={currentView} 
              onViewChange={handleViewChange}
            />
          </div>
        )}

        {/* Right: Status & Actions */}
        <div className="flex items-center gap-2 md:gap-3">
          {/* Connection Status */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-kingdom-bg border border-kingdom-gold/20">
            <StatusBadge status="connected" />
            <span className="text-xs text-kingdom-muted">Connected</span>
          </div>

          {/* Custom Actions */}
          {headerActions}

          {/* Notifications */}
          <button 
            className="relative p-2 rounded-lg hover:bg-kingdom-bg transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5 text-kingdom-muted hover:text-kingdom-text" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-kingdom-error" />
          </button>

          {/* Settings */}
          <button 
            className="p-2 rounded-lg hover:bg-kingdom-bg transition-colors hidden sm:flex"
            aria-label="Settings"
          >
            <Settings className="w-5 h-5 text-kingdom-muted hover:text-kingdom-text" />
          </button>

          {/* Mobile Menu Toggle */}
          <button
            className="p-2 rounded-lg hover:bg-kingdom-bg transition-colors md:hidden"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5 text-kingdom-muted" />
            ) : (
              <Menu className="w-5 h-5 text-kingdom-muted" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-kingdom-surface border-b border-kingdom-gold/20 overflow-hidden"
          >
            <div className="p-4 space-y-4">
              {/* Mobile View Switcher */}
              {showViewSwitcher && (
                <ViewSwitcher 
                  currentView={currentView} 
                  onViewChange={(view) => {
                    handleViewChange(view);
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full"
                />
              )}
              
              {/* Mobile Status */}
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-kingdom-bg">
                <StatusBadge status="connected" showLabel />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="p-4 md:p-6 max-w-[1800px] mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Background Decorations */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-kingdom-arcane/5 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-kingdom-gold/5 blur-3xl" />
      </div>
    </div>
  );
}

export default AppShell;
