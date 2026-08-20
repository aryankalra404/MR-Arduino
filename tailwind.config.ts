import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        accent: "rgb(var(--accent-rgb) / <alpha-value>)",
      },
      boxShadow: {
        glow: "0 0 48px rgb(var(--accent-rgb) / 0.16)",
      },
    },
  },
  plugins: [],
};

export default config;
