/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: '#3730a3',
        accent: '#f59e0b',
      },
      boxShadow: {
        glow: '0 24px 80px rgba(55, 48, 163, 0.25)',
      },
    },
  },
  plugins: [],
}
