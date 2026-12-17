/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          copper: '#D97706',
          'copper-dark': '#B45309',
          'copper-light': '#FEF3C7',
          teal: '#0F766E',
          'teal-dark': '#0D5C75',
          'teal-light': '#F0FDFA',
          bean: '#4A2E18',
        },
        slate: {
          dark: '#111827',
          surface: '#1F2937',
        },
        surface: {
          canvas: '#FAF8F5',
          card: '#FFFFFF',
          border: '#E7E5E4',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['"Geist Mono"', '"Roboto Mono"', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
        receipt: ['"Courier New"', 'Courier', 'monospace'],
      },
      boxShadow: {
        'soft-resting': '0 1px 3px rgba(74, 46, 24, 0.05), 0 4px 12px rgba(74, 46, 24, 0.04)',
        'soft-floating': '0 4px 6px -1px rgba(74, 46, 24, 0.08), 0 12px 24px -4px rgba(74, 46, 24, 0.06)',
        'soft-modal': '0 20px 30px -10px rgba(74, 46, 24, 0.18), 0 10px 15px -3px rgba(0, 0, 0, 0.10)',
      },
    },
  },
  plugins: [],
};
