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
        // Council wow-factor animations
        'council-breathe': 'council-breathe 4s ease-in-out infinite',
        'council-speak': 'council-speak 0.6s ease-in-out infinite',
        'council-think': 'council-think 1.5s ease-in-out infinite',
        'council-glow': 'council-glow 2s ease-in-out infinite',
        'particle-float': 'particle-float 8s linear infinite',
        'slide-up': 'slide-up 0.4s ease-out forwards',
        'fade-scale-in': 'fade-scale-in 0.3s ease-out forwards',
        'typewriter-cursor': 'typewriter-cursor 1s step-end infinite',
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
        // Council wow-factor keyframes
        'council-breathe': {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.02)', opacity: '0.95' },
        },
        'council-speak': {
          '0%, 100%': { transform: 'scaleY(1)' },
          '50%': { transform: 'scaleY(0.95)' },
        },
        'council-think': {
          '0%, 100%': { opacity: '0.7', transform: 'translateY(0)' },
          '50%': { opacity: '1', transform: 'translateY(-3px)' },
        },
        'council-glow': {
          '0%, 100%': { boxShadow: '0 0 20px var(--tw-shadow-color)', opacity: '0.8' },
          '50%': { boxShadow: '0 0 35px var(--tw-shadow-color)', opacity: '1' },
        },
        'particle-float': {
          '0%': { transform: 'translateY(100%) translateX(0)', opacity: '0' },
          '10%': { opacity: '0.6' },
          '90%': { opacity: '0.6' },
          '100%': { transform: 'translateY(-100vh) translateX(30px)', opacity: '0' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'fade-scale-in': {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'typewriter-cursor': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'guild-pattern': 'url("/patterns/guild-pattern.svg")',
        'scroll-texture': 'url("/patterns/scroll-texture.png")',
      },
      // Z-index scale for Little Council tactical scene layers
      // IMPORTANT: Do not use values outside this scale without updating the layer contract
      // See: frontend/src/scene/council-scene/RENDERING_ARCHITECTURE.md
      zIndex: {
        '0': '0',    // Background gradient, corner decorations
        '5': '5',    // Atmosphere effects (particles, glow)
        '10': '10',  // Scene canvas (PixiJS chamber)
        '15': '15',  // Entity labels (HTML anchored to scene positions)
        '20': '20',  // Side panels / optional overlays (inside scene region)
        '30': '30',  // Reserved for future use
        '40': '40',  // HUD overlays (header, footer)
        '50': '50',  // Floating UI (status badge, notifications)
      },
    },
  },
  plugins: [],
};

export default config;
