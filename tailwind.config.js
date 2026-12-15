/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{ts,tsx,js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        bloodRed: '#B42332',
        healthGreen: '#0F5132',
        careCream: '#F8F8F8',
        charcoal: '#1F1F1F',
        white: '#FFFFFF',
      },
      fontFamily: {
        inter: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
        'hind-siliguri': ['var(--font-hind)', 'Hind Siliguri', 'Inter', 'system-ui', 'sans-serif'],
      },
      lineHeight: {
        'bn-body': '1.75',
        'bn-heading': '1.4',
      },
    },
  },
  plugins: [],
};
