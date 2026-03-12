/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bone: {
          50: '#fdfaf4',
          100: '#f7f0e0',
          200: '#ecdcb8',
          300: '#dec48a',
          400: '#cea55a',
          500: '#c08c3a',
          600: '#a87030',
          700: '#8b542a',
          800: '#724428',
          900: '#5f3924',
        },
      },
    },
  },
  plugins: [],
};
