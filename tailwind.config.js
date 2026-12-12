import colors from 'tailwindcss/colors'

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: colors.violet, // brand color
      },
      fontFamily: {
        sans: ['Nunito', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '20px',
      },
      boxShadow: {
        soft: '0 8px 30px rgba(109, 40, 217, 0.10)',
        'soft-lg': '0 16px 50px rgba(109, 40, 217, 0.18)',
      },
    },
  },
  plugins: [],
}
