/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["DM Sans", "sans-serif"], display: ["Manrope", "sans-serif"] },
      colors: { policy: { navy: "#101936", blue: "#3158ca", canvas: "#f5f7fc" } },
      boxShadow: { soft: "0 8px 28px rgba(30, 54, 110, 0.07)" },
    },
  },
  plugins: [],
};
