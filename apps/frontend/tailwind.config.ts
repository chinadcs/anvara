import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class', '[data-theme="dark"]'],
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#F15A24',
          hover: '#D94E1A',
          light: '#FFF0EA',
          muted: '#FFD9C7',
        },
        bg: '#F2F1EE',
        border: {
          DEFAULT: '#E8E6E1',
          dashed: '#D9D7D1',
        },
        text: {
          primary: '#111111',
          secondary: '#555555',
          tertiary: '#999999',
        },
        success: {
          DEFAULT: '#22C55E',
          bg: '#DCFCE7',
        },
        warning: {
          DEFAULT: '#F59E0B',
          bg: '#FEF3C7',
        },
        info: {
          DEFAULT: '#3B82F6',
          bg: '#DBEAFE',
        },
        error: {
          DEFAULT: '#EF4444',
          bg: '#FEE2E2',
        },
        dark: {
          bg: '#1C1B19',
          surface: '#2A2926',
        },
      },
      fontFamily: {
        display: ['Syne', 'Cabinet Grotesk', 'sans-serif'],
        body: ['DM Sans', 'Figtree', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      fontSize: {
        xs: '0.75rem', // 12px
        sm: '0.875rem', // 14px
        base: '1rem', // 16px
        md: '1.125rem', // 18px
        lg: '1.25rem', // 20px
        xl: '1.5rem', // 24px
        '2xl': '2rem', // 32px
        '3xl': '2.75rem', // 44px
        '4xl': '3.5rem', // 56px
      },
      fontWeight: {
        regular: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
        extrabold: '800',
      },
      lineHeight: {
        tight: '1.15',
        snug: '1.3',
        normal: '1.5',
        relaxed: '1.7',
      },
      letterSpacing: {
        tight: '-0.03em',
        normal: '-0.01em',
        wide: '0.05em',
        wider: '0.12em',
      },
      spacing: {
        '1': '0.25rem',
        '2': '0.5rem',
        '3': '0.75rem',
        '4': '1rem',
        '5': '1.25rem',
        '6': '1.5rem',
        '8': '2rem',
        '10': '2.5rem',
        '12': '3rem',
        '16': '4rem',
        '20': '5rem',
        '24': '6rem',
      },
      borderRadius: {
        sm: '6px',
        md: '12px',
        lg: '16px',
        xl: '24px',
        full: '9999px',
      },
      boxShadow: {
        sm: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        md: '0 4px 16px rgba(0,0,0,0.07), 0 1px 4px rgba(0,0,0,0.04)',
        lg: '0 8px 32px rgba(0,0,0,0.09), 0 2px 8px rgba(0,0,0,0.04)',
        card: '0 2px 12px rgba(0,0,0,0.06)',
        orange: '0 8px 24px rgba(241, 90, 36, 0.35);',
      },
      maxWidth: {
        container: '1100px',
        narrow: '720px',
      },
      animation: {
        'fade-up': 'fade-up 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) both',
        'fade-in': 'fade-in 0.4s ease-out both',
        'scale-in': 'scale-in 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) both',
        shimmer: 'shimmer 1.6s infinite linear',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(18px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.95)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
    },
  },
  plugins: [],
};
export default config;
