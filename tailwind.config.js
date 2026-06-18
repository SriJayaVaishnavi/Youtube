/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // YouTube-red accent (kept as `accent` so existing references hold)
        accent: { DEFAULT: '#ff2a2a', deep: '#cc0000' },
        ok: { DEFAULT: '#0f8a4f', deep: '#0a6b3d' },
        warn: { DEFAULT: '#b45309', deep: '#92400e' },
        // YouTube-true neutrals
        ink: { DEFAULT: '#0f0f0f', soft: '#272727' },
        muted: '#606060',
        faint: '#8b8b8b',
        line: '#e5e5e5',
        page: '#f7f7f5',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Hanken Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,15,15,0.04), 0 10px 30px -18px rgba(15,15,15,0.18)',
        rail: '0 1px 0 rgba(255,255,255,0.04) inset, 0 8px 24px -12px rgba(0,0,0,0.6)',
        pop: '0 18px 50px -20px rgba(15,15,15,0.30)',
      },
      borderRadius: {
        xl2: '1.125rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-150% 0' },
          '100%': { backgroundPosition: '250% 0' },
        },
        grow: {
          '0%': { transform: 'scaleX(0)' },
          '100%': { transform: 'scaleX(1)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s cubic-bezier(0.16,1,0.3,1) both',
        'fade-in': 'fade-in 0.4s ease both',
        shimmer: 'shimmer 2.6s linear infinite',
      },
    },
  },
  plugins: [],
}
