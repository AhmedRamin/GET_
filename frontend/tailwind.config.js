/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        get: {
          50: "#f0f7ff",
          500: "#1565c0",
          600: "#0d47a1"
        }
      }
    }
  },
  plugins: []
};
