/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#010D1A',
          900: '#011427',
          800: '#06233F',
          700: '#0D3357',
        },
        teal: {
          50: '#EDF9FA',
          100: '#D4F0F3',
          200: '#BAE5E9',
          300: '#8AD0D7',
          400: '#49B0BC',
          500: '#1692A3',
          600: '#0E7E8E',
          700: '#0A6472',
          800: '#09505C',
          900: '#08414C',
        },
        primary: {
          50: '#EDF9FA',
          100: '#D4F0F3',
          200: '#BAE5E9',
          300: '#8AD0D7',
          400: '#49B0BC',
          500: '#1692A3',
          600: '#0E7E8E',
          700: '#0A6472',
          800: '#09505C',
          900: '#08414C',
        },
        mist: '#BAE5E9',
        canvas: '#EFEFEF',
        success: '#10B981',
        warning: '#F59E0B',
        danger: '#F43F5E',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.25s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [
    require('tailwindcss-animate'),
  ],
}
