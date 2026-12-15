import type { Config } from "tailwindcss";

// WutUp? palette. PLACEHOLDER teal until the logo files land in public/brand — then take the exact
// hex from logo.svg and contrast-check it (WCAG AA: 4.5:1 for normal text, 3:1 for large text/icons).
//  - ink #1a1a1a body text (17.4:1 on white)
//  - teal-500 logo teal: fills, icons, large type
//  - teal-700 button background with white text (must stay ≥ 4.5:1)
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        teal: {
          DEFAULT: "#14b8a6",
          50: "#effcfa",
          100: "#c9f5ef",
          300: "#5ee0d0",
          500: "#14b8a6",
          700: "#0f766e", // white text 5.5:1
          800: "#115e59",
          900: "#134e4a",
        },
        ink: { DEFAULT: "#1a1a1a", soft: "#4a4a4a", faint: "#6b6b6b" },
        paper: "#fafaf7",
        pop: { 300: "#ffd84d", 500: "#ffc400" }, // speech-bubble / sticker accent
      },
      fontFamily: {
        sans: ["var(--font-body)", "ui-rounded", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "ui-rounded", "system-ui", "sans-serif"],
      },
      borderRadius: {
        "4xl": "2rem",
      },
    },
  },
  plugins: [],
};
export default config;
