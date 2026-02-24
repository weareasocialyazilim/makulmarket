// src/lib/design-system.ts
/**
 * Profesyonel Renk Paleti & Tasarım Sistemi
 * 2026 Standartları
 */

export const DESIGN_SYSTEM = {
  colors: {
    primary: {
      50: '#f0f9f4',
      100: '#d8f0e3',
      200: '#bfe6d1',
      300: '#a6dcc0',
      400: '#8eb69b',
      500: '#769a7d',
      600: '#5e7d64',
      700: '#46604b',
      800: '#2e4332',
      900: '#162619'
    },
    accent: {
      50: '#fff5f0',
      100: '#ffe0d1',
      200: '#ffcbb3',
      300: '#ffb694',
      400: '#ff9a70',
      500: '#ff7d4d',
      600: '#ff602a',
      700: '#e64715',
      800: '#cc2e00',
      900: '#b31400'
    },
    success: {
      50: '#f0fdf4',
      100: '#dcfce7',
      200: '#bbf7d0',
      300: '#86efac',
      400: '#4ade80',
      500: '#22c55e',
      600: '#16a34a',
      700: '#15803d',
      800: '#166534',
      900: '#14532d'
    },
    warning: {
      50: '#fffbeb',
      100: '#fef3c7',
      200: '#fde68a',
      300: '#fcd34d',
      400: '#fbbf24',
      500: '#f59e0b',
      600: '#d97706',
      700: '#b45309',
      800: '#92400e',
      900: '#78350f'
    },
    info: {
      50: '#eff6ff',
      100: '#dbeafe',
      200: '#bfdbfe',
      300: '#93c5fd',
      400: '#60a5fa',
      500: '#3b82f6',
      600: '#2563eb',
      700: '#1d4ed8',
      800: '#1e40af',
      900: '#1e3a8a'
    }
  },

  typography: {
    display: {
      fontWeight: 800,
      fontSize: '3.5rem',
      lineHeight: 1.1,
      letterSpacing: '-0.02em'
    },
    heading: {
      fontWeight: 700,
      fontSize: '2.25rem',
      lineHeight: 1.2,
      letterSpacing: '-0.01em'
    },
    subheading: {
      fontWeight: 600,
      fontSize: '1.5rem',
      lineHeight: 1.3,
      letterSpacing: '-0.005em'
    },
    body: {
      fontWeight: 400,
      fontSize: '1rem',
      lineHeight: 1.6,
      letterSpacing: '0em'
    },
    bodySmall: {
      fontWeight: 400,
      fontSize: '0.875rem',
      lineHeight: 1.5,
      letterSpacing: '0em'
    },
    caption: {
      fontWeight: 500,
      fontSize: '0.75rem',
      lineHeight: 1.4,
      letterSpacing: '0.02em'
    },
    button: {
      fontWeight: 600,
      fontSize: '0.875rem',
      lineHeight: 1,
      letterSpacing: '0.01em'
    }
  },

  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    '2xl': '3rem',
    '3xl': '4rem',
    '4xl': '6rem'
  },

  radius: {
    xs: '0.5rem',
    sm: '0.75rem',
    md: '1.25rem',
    lg: '1.75rem',
    xl: '2.25rem',
    full: '9999px'
  },

  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    depth1: '0 4px 20px -2px rgba(0, 0, 0, 0.08)',
    depth2: '0 8px 30px -4px rgba(0, 0, 0, 0.12)',
    depth3: '0 12px 40px -6px rgba(0, 0, 0, 0.16)'
  },

  transitions: {
    fast: '150ms cubic-bezier(0.4, 0, 0.2, 1)',
    normal: '300ms cubic-bezier(0.4, 0, 0.2, 1)',
    slow: '450ms cubic-bezier(0.4, 0, 0.2, 1)',
    spring: '300ms cubic-bezier(0.34, 1.56, 0.64, 1)'
  },

  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px'
  }
};

/**
 * Tailwind CSS config için renk exportları
 */
export const TW_COLORS = {
  primary: DESIGN_SYSTEM.colors.primary,
  accent: DESIGN_SYSTEM.colors.accent,
  success: DESIGN_SYSTEM.colors.success,
  warning: DESIGN_SYSTEM.colors.warning,
  info: DESIGN_SYSTEM.colors.info
};

/**
 * CSS Variables olarak kullanım için
 */
export const CSS_VARIABLES = {
  '--primary-50': DESIGN_SYSTEM.colors.primary[50],
  '--primary-100': DESIGN_SYSTEM.colors.primary[100],
  '--primary-200': DESIGN_SYSTEM.colors.primary[200],
  '--primary-300': DESIGN_SYSTEM.colors.primary[300],
  '--primary-400': DESIGN_SYSTEM.colors.primary[400],
  '--primary-500': DESIGN_SYSTEM.colors.primary[500],
  '--primary-600': DESIGN_SYSTEM.colors.primary[600],
  '--primary-700': DESIGN_SYSTEM.colors.primary[700],
  '--primary-800': DESIGN_SYSTEM.colors.primary[800],
  '--primary-900': DESIGN_SYSTEM.colors.primary[900],
  '--accent-50': DESIGN_SYSTEM.colors.accent[50],
  '--accent-100': DESIGN_SYSTEM.colors.accent[100],
  '--accent-200': DESIGN_SYSTEM.colors.accent[200],
  '--accent-300': DESIGN_SYSTEM.colors.accent[300],
  '--accent-400': DESIGN_SYSTEM.colors.accent[400],
  '--accent-500': DESIGN_SYSTEM.colors.accent[500],
  '--accent-600': DESIGN_SYSTEM.colors.accent[600],
  '--accent-700': DESIGN_SYSTEM.colors.accent[700],
  '--accent-800': DESIGN_SYSTEM.colors.accent[800],
  '--accent-900': DESIGN_SYSTEM.colors.accent[900]
} as const;
