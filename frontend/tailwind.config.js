/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class', // Enables class-based dark mode toggle
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        rose: {
          50: '#faf4f4',
          100: '#f3e6e6',
          200: '#e7cdcd',
          300: '#d6a9a9',
          400: '#c18383',
          500: '#b76e79', // Rose Gold principal
          600: '#9e5661',
          700: '#844d4d',
          800: '#6d3c45',
          900: '#5c333a',
        },
        gold: {
          50: '#fcf9ee',
          100: '#f6f0d0',
          200: '#edde9e',
          300: '#e1c562',
          400: '#d4af37', // Dourado Metálico principal
          500: '#bfa030',
          600: '#aa7c11',
          700: '#8c620c',
          800: '#6e4c09',
          900: '#563c07',
        },
        dark: {
          50: '#2d2d2d',
          100: '#222222',
          200: '#1a1a1a', // Card bg escuro
          300: '#121212', // Body bg escuro
          400: '#0a0a0a', // Darkest black
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
