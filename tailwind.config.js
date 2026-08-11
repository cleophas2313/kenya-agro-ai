/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        inter: ['Inter', 'sans-serif'],
        poppins: ['Poppins', 'sans-serif'],
      },
      colors: {
        soil: {
          50: '#f8f5ef',
          100: '#ece3d6',
          200: '#d8c8b0',
          300: '#bea889',
          400: '#a18363',
          500: '#86684d',
          600: '#6d543f',
          700: '#5a4534',
          800: '#463529',
          900: '#32241c',
        },
        leaf: {
          100: '#dff0dc',
          700: '#306845',
          800: '#245339',
          900: '#173829',
        },
        sand: {
          50: '#fffdf8',
          100: '#f6eedf',
        },
      },
      backgroundImage: {
        'app-pattern':
          'radial-gradient(circle at 10% 10%, rgba(198, 170, 133, 0.28), transparent 34%), radial-gradient(circle at 90% 0%, rgba(62, 120, 86, 0.2), transparent 28%), linear-gradient(180deg, #f9f5ed 0%, #f3ecde 100%)',
      },
    },
  },
  plugins: [],
}

