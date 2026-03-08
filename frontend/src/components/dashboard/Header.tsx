'use client';

import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Crown, Menu, Bell, Settings, Moon, Sun, Users } from 'lucide-react';

interface HeaderProps {
  className?: string;
}

export function Header({ className }: HeaderProps) {
  const [isDark, setIsDark] = React.useState(true);

  return (
    <header className={cn(
      'flex items-center justify-between px-6 py-3',
      'bg-kingdom-surface border-b border-kingdom-gold/20',
      className
    )}>
      {/* Logo / Brand */}
      <div className="flex items-center gap-3">
        <Link href="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-kingdom-gold to-kingdom-gold-dark flex items-center justify-center shadow-glow-gold">
            <Crown className="w-5 h-5 text-kingdom-bg" />
          </div>
          <div>
            <h1 className="font-display font-bold text-xl text-kingdom-text tracking-wide">
              Agent Kingdom
            </h1>
            <p className="text-xs text-kingdom-muted">Agentic Engineering Workbench</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="hidden md:flex items-center gap-1">
        {/* The Little Council link */}
        <Link 
          href="/little-council"
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-lg',
            'bg-gradient-to-r from-kingdom-arcane/10 to-kingdom-gold/10',
            'border border-kingdom-gold/20',
            'text-kingdom-text hover:text-kingdom-gold',
            'hover:border-kingdom-gold/40 hover:shadow-glow-gold',
            'transition-all duration-300',
          )}
        >
          <Users className="w-4 h-4" />
          <span className="text-sm font-medium">The Little Council</span>
        </Link>
        
        {/* Status / Connection Indicator */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-kingdom-bg border border-kingdom-gold/20 ml-2">
          <span className="w-2 h-2 rounded-full bg-kingdom-active animate-pulse" />
          <span className="text-xs text-kingdom-muted">Connected</span>
        </div>
      </nav>

      {/* Actions */}
      <div className="flex items-center gap-2">
        {/* Mobile Council Link */}
        <Link 
          href="/little-council"
          className="p-2 rounded-lg hover:bg-kingdom-bg transition-colors md:hidden"
          title="The Little Council"
        >
          <Users className="w-5 h-5 text-kingdom-arcane hover:text-kingdom-arcane-light" />
        </Link>

        {/* Notifications */}
        <button className="relative p-2 rounded-lg hover:bg-kingdom-bg transition-colors">
          <Bell className="w-5 h-5 text-kingdom-muted hover:text-kingdom-text" />
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-kingdom-error" />
        </button>

        {/* Theme Toggle */}
        <button 
          onClick={() => setIsDark(!isDark)}
          className="p-2 rounded-lg hover:bg-kingdom-bg transition-colors"
        >
          {isDark ? (
            <Sun className="w-5 h-5 text-kingdom-muted hover:text-kingdom-gold" />
          ) : (
            <Moon className="w-5 h-5 text-kingdom-muted hover:text-kingdom-arcane" />
          )}
        </button>

        {/* Settings */}
        <button className="p-2 rounded-lg hover:bg-kingdom-bg transition-colors">
          <Settings className="w-5 h-5 text-kingdom-muted hover:text-kingdom-text" />
        </button>

        {/* Mobile Menu */}
        <button className="p-2 rounded-lg hover:bg-kingdom-bg transition-colors md:hidden">
          <Menu className="w-5 h-5 text-kingdom-muted" />
        </button>
      </div>
    </header>
  );
}

export default Header;
