import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        field: { 50: "#f3f6f1", 100: "#e3ebdf", 200: "#c5d6bd", 600: "#2f6b3f", 700: "#25552f", 900: "#14281b" },
        wheat: { 100: "#f8edc9", 400: "#e0b43a", 600: "#b8861b" },
        clay: "#a2522f",
      },
      fontFamily: { sans: ["Public Sans", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
} satisfies Config;
