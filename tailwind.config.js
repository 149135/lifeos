/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--color-canvas)',
        surface: 'var(--color-surface)',
        sidebar: 'var(--color-sidebar)',
        topbar: 'var(--color-topbar)',
        subtle: 'var(--color-subtle)',
        track: 'var(--color-track)',
        insight: {
          bg: 'var(--color-insight-bg)',
          border: 'var(--color-insight-border)',
        },
        line: 'var(--color-border)',
        'dashed-line': 'var(--color-border-dashed)',
        ink: 'var(--color-text-primary)',
        muted: 'var(--color-text-secondary)',
        brand: {
          DEFAULT: 'var(--color-primary)',
          deep: 'var(--color-primary-deep)',
          soft: 'var(--color-primary-soft)',
          tint: 'var(--color-primary-tint)',
          'tint-text': 'var(--color-primary-tint-text)',
        },
        module: {
          life: 'var(--color-life)',
          work: 'var(--color-work)',
          study: 'var(--color-study)',
          skill: 'var(--color-skill)',
          finance: 'var(--color-finance)',
        },
        status: {
          success: 'var(--color-success)',
          warning: 'var(--color-warning)',
          danger: 'var(--color-danger)',
          'danger-bg': 'var(--color-danger-bg)',
          'danger-text': 'var(--color-danger-text)',
        },
      },
      fontFamily: {
        sans: ['"Noto Sans SC"', '"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        num: ['"Inter"', '"Noto Sans SC"', 'sans-serif'],
      },
      fontSize: {
        'kpi': ['32px', { lineHeight: '40px', fontWeight: '700', letterSpacing: '-0.02em' }],
        'page-title': ['24px', { lineHeight: '32px', fontWeight: '600', letterSpacing: '-0.01em' }],
        'card-title': ['18px', { lineHeight: '26px', fontWeight: '600' }],
        'body': ['14px', { lineHeight: '20px', fontWeight: '400' }],
        'caption': ['12px', { lineHeight: '16px', fontWeight: '400' }],
      },
      borderRadius: {
        tag: '4px',
        control: '8px',
        card: '12px',
        full: '9999px',
      },
      spacing: {
        sidebar: '240px',
        topbar: '64px',
        gutter: '16px',
        'card-pad': '20px',
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        popover: 'var(--shadow-popover)',
      },
    },
  },
  plugins: [],
};
