/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}', './features/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        canvas: '#101010',
        surface: '#202020',
        border: '#303030',
        accent: '#163C36',
        'text-primary': '#F5F5F5',
        'text-muted': '#A3A3A3',
        'state-confirmed': '#163C36',
        'state-unresolved': '#3B2B17',
        'state-private': '#252B36',
      },
      spacing: {
        gutter: '20px',
      },
    },
  },
  plugins: [],
};
