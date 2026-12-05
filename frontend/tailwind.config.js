/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17251e",
        forest: "#23563e",
        leaf: "#c5e36b",
        canvas: "#f5f7f2",
      },
      fontFamily: {
        sans: ["DM Sans", "sans-serif"],
        display: ["Manrope", "sans-serif"],
      },
      boxShadow: {
        soft: "0 18px 60px rgba(27, 46, 34, 0.09)",
      },
    },
  },
  plugins: [],
};
