/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        accent: { DEFAULT: '#ff2a2a', deep: '#cc0000' },
        ok: '#15803d',
        warn: '#b45309',
      },
    },
  },
  plugins: [],
}
