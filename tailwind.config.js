/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: '#0b0f19',
        dusk: '#0f172a',
        accent: '#7c3aed'
      }
    },
  },
  plugins: [],
};
