import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17201a",
        moss: "#4d6b4a",
        leaf: "#7fa35a",
        saffron: "#f0b84b",
        clay: "#c7654d",
        mist: "#f4f6f1"
      }
    }
  },
  plugins: []
};

export default config;
