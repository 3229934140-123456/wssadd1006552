/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        medical: {
          50: '#F7F9FB',
          100: '#E9EEF3',
          200: '#C8D5E0',
          300: '#9CB2C5',
          400: '#6A8AA5',
          500: '#486B89',
          600: '#32516E',
          700: '#1F3A52',
          800: '#0F4C5C',
          900: '#0A3440',
          950: '#052129',
        },
        surgical: {
          50: '#F0FAFB',
          100: '#D8F1F3',
          200: '#B4E2E7',
          300: '#83CCCF',
          400: '#58A4B0',
          500: '#3D8A97',
          600: '#2E6E7B',
          700: '#255763',
          800: '#1E4650',
          900: '#1A3A43',
        },
        warning: {
          50: '#FFF8ED',
          100: '#FFEFD3',
          200: '#FFDCA5',
          300: '#FFC36D',
          400: '#FFA033',
          500: '#E8871E',
          600: '#C76B13',
          700: '#A45112',
          800: '#854116',
          900: '#6E3716',
        },
        danger: {
          50: '#FEF2EF',
          100: '#FEE1DA',
          200: '#FDC8BC',
          300: '#FBA592',
          400: '#F77559',
          500: '#EF5035',
          600: '#DC3419',
          700: '#BF3100',
          800: '#992806',
          900: '#7F250B',
        },
        safe: {
          50: '#F7F3E3',
          100: '#EEE9D0',
          200: '#DED6A7',
          300: '#CBBC76',
          400: '#BAA14E',
          500: '#A7883E',
          600: '#8B6B33',
          700: '#6F512D',
          800: '#5B422B',
          900: '#4C3827',
        }
      },
      fontFamily: {
        sans: ['"Noto Sans SC"', '"Source Han Sans SC"', '-apple-system', 'sans-serif'],
        serif: ['"Noto Serif SC"', '"Source Han Serif SC"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'soft': '0 2px 16px -4px rgba(15, 76, 92, 0.12)',
        'card': '0 4px 24px -6px rgba(15, 76, 92, 0.18)',
        'inner-soft': 'inset 0 2px 6px rgba(15, 76, 92, 0.06)',
      },
      animation: {
        'pulse-ring': 'pulse-ring 1.5s ease-out infinite',
        'slide-up-fade': 'slide-up-fade 0.35s ease-out',
        'stagger-in': 'stagger-in 0.4s ease-out both',
      },
      keyframes: {
        'pulse-ring': {
          '0%': { boxShadow: '0 0 0 0 rgba(88, 164, 176, 0.4)' },
          '100%': { boxShadow: '0 0 0 16px rgba(88, 164, 176, 0)' },
        },
        'slide-up-fade': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'stagger-in': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
