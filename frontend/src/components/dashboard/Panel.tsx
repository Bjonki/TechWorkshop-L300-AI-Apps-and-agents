'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface PanelProps {
  title?: string;
  subtitle?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  headerActions?: React.ReactNode;
}

export function Panel({ 
  title, 
  subtitle, 
  icon, 
  children, 
  className,
  headerActions 
}: PanelProps) {
  return (
    <div className={cn(
      'flex flex-col bg-kingdom-surface rounded-xl border border-kingdom-gold/20',
      'shadow-kingdom-card overflow-hidden',
      className
    )}>
      {(title || icon) && (
        <div className="flex items-center justify-between px-4 py-3 border-b border-kingdom-gold/10">
          <div className="flex items-center gap-3">
            {icon && (
              <div className="w-8 h-8 rounded-full bg-kingdom-gold/10 flex items-center justify-center">
                {icon}
              </div>
            )}
            {title && (
              <div>
                <h3 className="font-display font-bold text-kingdom-text">{title}</h3>
                {subtitle && (
                  <p className="text-xs text-kingdom-muted">{subtitle}</p>
                )}
              </div>
            )}
          </div>
          {headerActions && (
            <div className="flex items-center gap-2">
              {headerActions}
            </div>
          )}
        </div>
      )}
      <div className="flex-1 overflow-auto">
        {children}
      </div>
    </div>
  );
}

export default Panel;
