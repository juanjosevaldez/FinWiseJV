/** @type {import('tailwindcss').Config} */
// Tokens from docs/11-ui-ux-design.md §2 (contrast verified there).
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#F0FDF4', 100: '#DCFCE7', 200: '#BBF7D0', 400: '#4ADE80',
          700: '#15803D', 800: '#166534', 900: '#14532D', 950: '#0B3D22',
        },
        ink: { 900: '#0F172A', 600: '#475569', 500: '#64748B' },
        night: { 950: '#0B1F17', 900: '#0F2A1F', 800: '#163828', 700: '#1E4A35' },
        danger: { 700: '#B91C1C', 400: '#F87171' },
        warning: { 700: '#B45309', 400: '#FBBF24' },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'],
      },
      borderRadius: { card: '1.25rem' },
      boxShadow: {
        card: '0 1px 2px rgba(15,23,42,0.04), 0 8px 24px -12px rgba(15,23,42,0.12)',
      },
    },
  },
  plugins: [],
};
