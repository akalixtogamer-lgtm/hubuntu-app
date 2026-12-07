/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      fontFamily: {
        sora: ['"Sora"', 'sans-serif'],
        inter: ['"Inter"', 'sans-serif'],
        literata: ['"Literata"', 'Georgia', 'serif'],
      },
      colors: {
        brand: {
          100: '#FFE5D5',
          400: '#F77745',
          600: '#D2491F',
          700: '#AA351A',
          900: '#6D281B',
        },
        warm: {
          50: '#FCFAF7',
          100: '#F5F0E9',
          150: '#F7EFE4',
          200: '#E8E0D5',
          300: '#D4C8BA',
          400: '#B3A394',
          700: '#5B4E45',
          800: '#40362F',
          900: '#2C241F',
          950: '#211B17',
          1000: '#1C1512',
        },
      },
    },
  },
  plugins: [],
};
