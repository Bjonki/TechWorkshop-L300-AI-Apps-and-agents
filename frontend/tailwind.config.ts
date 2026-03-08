import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Fantasy Guild Theme Colors
        kingdom: {
          // Primary dark backgrounds
          bg: '#0d0f1a',
          surface: '#151829',
          elevated: '#1c2038',
          // Gold accents
          gold: {
            DEFAULT: '#d4a853',
            light: '#f0d078',
            dark: '#b8912e',
            muted: '#8b7340',
          },
          // Purple mystical tones
          arcane: {
            DEFAULT: '#7c3aed',
            light: '#a78bfa',
            dark: '#5b21b6',
            glow: '#8b5cf6',
          },
          // Status colors
          active: '#22c55e',
          idle: '#6b7280',
          busy: '#f59e0b',
          error: '#ef4444',
          // Text colors
          text: '#e8e6e3',
          muted: '#9ca3af',
          dim: '#6b7280',
        },
        // Agent-specific theme colors
        agent: {
          architect: {
            primary: '#8b5cf6',
            secondary: '#c4b5fd',
            bg: '#1e1033',
          },
          planner: {
            primary: '#3b82f6',
            secondary: '#93c5fd',
            bg: '#0f1d33',
          },
          builder: {
            primary: '#22c55e',
            secondary: '#86efac',
            bg: '#0f2e1d',
          },
          reviewer: {
            primary: '#f59e0b',
            secondary: '#fcd34d',
            bg: '#2e220f',
          },
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        body: ['var(--font-body)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      boxShadow: {
        'glow-gold': '0 0 20px rgba(212, 168, 83, 0.3)',
        'glow-arcane': '0 0 20px rgba(124, 58, 237, 0.3)',
        'glow-active': '0 0 15px rgba(34, 197, 94, 0.4)',
        'kingdom-card': '0 4px 20px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'route-flow': 'route-flow 1s linear infinite',
        'route-pulse': 'route-pulse 2s ease-in-out infinite',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-5px)' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'route-flow': {
          'from': { strokeDashoffset: '0' },
          'to': { strokeDashoffset: '-24' },
        },
        'route-pulse': {
          '0%, 100%': { opacity: '0.6', strokeWidth: '2' },
          '50%': { opacity: '1', strokeWidth: '3' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'guild-pattern': 'url("/patterns/guild-pattern.svg")',
        'scroll-texture': 'url("/patterns/scroll-texture.png")',
      },
    },
  },
  plugins: [],
};

export default config;
