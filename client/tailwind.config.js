/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#142D5E',
          dark: '#0E2044',
          light: '#1E4082',
        },
        royal: {
          DEFAULT: '#2563EB',
          hover: '#1D4ED8',
          soft: '#EFF6FF',
        },
        surface: '#F5F7FB',
        ink: {
          DEFAULT: '#172033',
          muted: '#64748B',
        },
        success: '#16A34A',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(20, 45, 94, 0.06), 0 8px 24px rgba(20, 45, 94, 0.04)',
        elevated: '0 12px 32px rgba(20, 45, 94, 0.10)',
      },
    },
  },
  plugins: [],
};
