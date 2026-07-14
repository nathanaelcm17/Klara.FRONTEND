import type { Config } from 'tailwindcss';

export const baseConfig: Config = {
  content: [],
  theme: {
    extend: {
      colors: {
        // Paleta principal — AkiDoc style
        primary: {
          DEFAULT: '#2563EB',
          hover: '#1D4ED8',
          bg: '#EFF6FF',
          light: '#DBEAFE',
          text: '#1D4ED8',
        },
        // Superficie y bordes
        surface: '#F8FAFC',
        border: {
          DEFAULT: '#E2E8F0',
          strong: '#CBD5E1',
        },
        // Texto
        slate: {
          950: '#0F172A', // Títulos
          700: '#334155', // Cuerpo
          500: '#64748B', // Muted
          400: '#94A3B8', // Placeholder
        },
        // Estados semánticos
        success: { bg: '#DCFCE7', text: '#166534', border: '#BBF7D0' },
        process: { bg: '#DBEAFE', text: '#1D4ED8', border: '#BFDBFE' },
        warning: { bg: '#FEF3C7', text: '#92400E', border: '#FDE68A' },
        danger: { bg: '#FEE2E2', text: '#991B1B', border: '#FECACA' },
        neutral: { bg: '#F1F5F9', text: '#475569', border: '#E2E8F0' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      fontSize: {
        hero: ['30px', { lineHeight: '1.15', fontWeight: '800', letterSpacing: '-0.5px' }],
        heading: ['20px', { lineHeight: '1.3', fontWeight: '700' }],
        subhead: ['16px', { lineHeight: '1.4', fontWeight: '600' }],
        body: ['14px', { lineHeight: '1.55', fontWeight: '400' }],
        label: ['12px', { lineHeight: '1.4', fontWeight: '600' }],
        caption: ['11px', { lineHeight: '1.4', fontWeight: '400' }],
      },
      borderRadius: {
        card: '12px',
        btn: '8px',
        pill: '99px',
        box: '10px',
      },
      boxShadow: {
        card: '0 1px 4px rgba(0,0,0,0.05), 0 4px 16px rgba(37,99,235,0.04)',
        modal: '0 8px 32px rgba(15,23,42,0.12), 0 2px 8px rgba(15,23,42,0.06)',
        login: '0 4px 24px rgba(37,99,235,0.08), 0 1px 4px rgba(0,0,0,0.04)',
        toast: '0 4px 12px rgba(0,0,0,0.1)',
      },
      backgroundImage: {
        // Fondo degradado de AkiDoc — sutil, azul pálido
        'klara-hero': 'linear-gradient(160deg, #ffffff 0%, #EFF6FF 60%, #DBEAFE 100%)',
        'klara-card': 'linear-gradient(135deg, #ffffff 0%, #F8FAFC 100%)',
      },
    },
  },
  plugins: [],
};

export default baseConfig;
