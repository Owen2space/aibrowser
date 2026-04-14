/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        luna: {
          bg: '#0C0C10',
          surface: '#13131A',
          card: '#18181F',
          indigo: '#6366F1',
          violet: '#8B5CF6',
        }
      },
    },
  },
  plugins: [],
}
