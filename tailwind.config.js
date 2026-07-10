export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#14b8a6',
        secondary: '#8b5cf6',
        success: '#22c55e',
        danger: '#ef4444',
        darkbg: '#111827',
        darktext: '#e5e7eb',
        lightbg: '#f9fafb',
        lighttext: '#1f2937',
      },
      spacing: {
        18: '4.5rem',
        88: '22rem',
      },
      borderRadius: {
        'xl': '0.75rem',
        '2xl': '1rem',
      },
    },
  },
  plugins: [],
}