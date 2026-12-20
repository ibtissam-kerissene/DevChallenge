/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 900: '#0b2a5b', 800: '#103a7a', 700: '#14489a' },
        brand: { 50: '#eaf2fd', 100: '#d5e5fb', 500: '#1f6fde', 600: '#1a5fc0', 700: '#164fa0' },
      },
    },
  },
  plugins: [],
}
