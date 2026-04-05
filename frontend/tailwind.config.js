/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
        colors: {
            background: "#0f172a", // slat-900
            surface: "#1e293b", // slate-800
            primary: "#ef4444", // red-500
            secondary: "#3b82f6", // blue-500
        }
    },
  },
  plugins: [],
}
