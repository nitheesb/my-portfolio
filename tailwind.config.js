/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        // Every colour resolves through a CSS variable so the dark theme is a
        // token swap in one place, not a second set of utility classes.
        brand: 'rgb(var(--brand) / <alpha-value>)',
        brandLight: 'rgb(var(--brand-light) / <alpha-value>)',
        brandDeep: 'rgb(var(--brand-deep) / <alpha-value>)',
        wash: 'rgb(var(--wash) / <alpha-value>)',
        paper: 'rgb(var(--paper) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        muted: 'rgb(var(--muted) / <alpha-value>)',
        faint: 'rgb(var(--faint) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)',
        ok: 'rgb(var(--ok) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: { card: '22px' },
      maxWidth: { shell: '1180px' },
      transitionTimingFunction: { out: 'cubic-bezier(.2,1,.3,1)' },
      animation: {
        marquee: 'marquee 34s linear infinite',
        'marquee-rev': 'marquee 34s linear infinite reverse',
        drift: 'drift 24s ease-in-out infinite',
      },
      keyframes: {
        marquee: { to: { transform: 'translateX(-50%)' } },
        drift: { '50%': { transform: 'translate(6vw,5vh) scale(1.12)' } },
      },
    },
  },
  plugins: [],
};
