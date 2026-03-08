'use client';

/**
 * View Placeholder Component
 * 
 * Temporary placeholder for views under construction.
 * Shows view information and planned features.
 * 
 * Part of Living AI City implementation.
 */

import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { ShellView, SHELL_NAV_ITEMS } from './types';

interface ViewPlaceholderProps {
  view: ShellView;
  title: string;
  description: string;
  features: string[];
  /** Optional link to legacy/existing implementation */
  legacyRoute?: string;
  legacyLabel?: string;
}

const VIEW_COLORS: Record<ShellView, { bg: string; border: string; icon: string }> = {
  kingdom: {
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    icon: '🗺️',
  },
  council: {
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/30',
    icon: '🏛️',
  },
  workbench: {
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    icon: '⚒️',
  },
};

export function ViewPlaceholder({
  view,
  title,
  description,
  features,
  legacyRoute,
  legacyLabel,
}: ViewPlaceholderProps) {
  const colors = VIEW_COLORS[view];
  const navItem = SHELL_NAV_ITEMS.find(item => item.id === view);

  return (
    <div className="max-w-4xl mx-auto py-12">
      {/* Header */}
      <div className="text-center mb-12">
        <div 
          className={cn(
            'inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-6',
            colors.bg,
            'border',
            colors.border
          )}
        >
          <span className="text-4xl">{colors.icon}</span>
        </div>
        <h1 className="text-3xl font-display font-bold text-kingdom-text mb-4">
          {title}
        </h1>
        <p className="text-lg text-kingdom-muted max-w-2xl mx-auto">
          {description}
        </p>
      </div>

      {/* Features List */}
      <div className={cn(
        'rounded-xl p-8 mb-8',
        colors.bg,
        'border',
        colors.border
      )}>
        <h2 className="text-xl font-display font-semibold text-kingdom-text mb-6">
          Planned Features
        </h2>
        <ul className="space-y-3">
          {features.map((feature, index) => (
            <li 
              key={index}
              className="flex items-start gap-3 text-kingdom-muted"
            >
              <span className="text-kingdom-gold mt-0.5">▸</span>
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Status Badge */}
      <div className="text-center mb-8">
        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-kingdom-surface border border-kingdom-gold/20 text-sm text-kingdom-muted">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          Under Construction
        </span>
      </div>

      {/* Navigation Links */}
      <div className="flex flex-wrap items-center justify-center gap-4">
        {legacyRoute && (
          <Link
            href={legacyRoute}
            className="btn btn-primary"
          >
            {legacyLabel || 'View Existing Implementation'}
          </Link>
        )}
        <Link
          href="/"
          className="btn btn-secondary"
        >
          Back to Dashboard
        </Link>
      </div>

      {/* Quick Nav to Other Views */}
      <div className="mt-12 pt-8 border-t border-kingdom-gold/10">
        <p className="text-center text-sm text-kingdom-dim mb-4">
          Explore other views:
        </p>
        <div className="flex items-center justify-center gap-4">
          {SHELL_NAV_ITEMS.filter(item => item.id !== view).map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-kingdom-surface hover:bg-kingdom-elevated border border-kingdom-gold/10 hover:border-kingdom-gold/30 transition-colors text-kingdom-muted hover:text-kingdom-text"
            >
              <span>{item.icon}</span>
              <span className="text-sm">{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
