module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class', // enable dark mode via class
  theme: {
    extend: {
      colors: {
        'bg-primary': '#0a0a0f',
        'bg-secondary': '#111118',
        'bg-card': '#16161f',
        'border': '#2a2a3a',
        'accent-blue': '#3b82f6',
        'accent-red': '#ef4444',
        'accent-amber': '#f59e0b',
        'accent-green': '#10b981',
        'text-primary': '#f1f5f9',
        'text-secondary': '#94a3b8',
        'text-muted': '#475569',
      },
    },
  },
  plugins: [],
};
