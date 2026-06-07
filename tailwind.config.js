/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0b0f1a',
        panel: '#121829',
        panel2: '#1a2238',
        edge: '#2a3552',
        accent: '#7c5cff',
        accent2: '#22d3ee',
        good: '#34d399',
        warn: '#fbbf24',
        hot: '#fb7185',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(124,92,255,0.5)',
      },
    },
  },
  plugins: [],
}
