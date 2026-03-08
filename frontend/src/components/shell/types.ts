/**
 * Shell Type Definitions
 * 
 * Core types for the tri-view shell navigation system.
 */

export type ShellView = 'kingdom' | 'council' | 'workbench';

export interface ShellNavItem {
  id: ShellView;
  label: string;
  href: string;
  icon: string;
  description: string;
}

export interface ViewPlaceholderProps {
  view: ShellView;
  title: string;
  description: string;
  features: string[];
}

export const SHELL_NAV_ITEMS: ShellNavItem[] = [
  {
    id: 'kingdom',
    label: 'Kingdom',
    href: '/kingdom',
    icon: '🗺️',
    description: 'System overview map',
  },
  {
    id: 'council',
    label: 'Council',
    href: '/council',
    icon: '🏛️',
    description: 'Agent coordination',
  },
  {
    id: 'workbench',
    label: 'Workbench',
    href: '/workbench',
    icon: '⚒️',
    description: 'Task execution',
  },
];
