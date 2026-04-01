/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'wb-bg': '#0d1117',
        'wb-sidebar': '#161b22',
        'wb-panel': '#21262d',
        'wb-border': '#30363d',
        'wb-text': '#c9d1d9',
        'wb-text-secondary': '#8b949e',
        'wb-accent': '#58a6ff',
        'wb-success': '#238636',
        'wb-warning': '#f0883e',
        'wb-danger': '#da3633'
      }
    },
  },
  plugins: [],
}
