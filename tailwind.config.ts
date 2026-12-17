import type { Config } from "tailwindcss";

// WutUp? palette. "teal" is the logo's blue-teal, #0087ac (public/brand/logo.svg), as a scale.
// Contrast (WCAG AA: 4.5:1 normal text, 3:1 large text and graphics):
//  - ink #1a1a1a body text (17.4:1 on white)
//  - teal-500 = the logo colour: fills, icons, large type only (white on it is 4.15:1 — too low for
//    small text; ink on it 4.19:1)
//  - teal-700 buttons with white text and teal text links on white (6.5:1; 6.0:1 on teal-50)
//  - teal-300 text/accents on the dark footer (9.1:1 on ink)
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        teal: {
          DEFAULT: "#0087ac",
          50: "#ebf8fc",
          100: "#d2eff8",
          200: "#a6def0",
          300: "#6cc8e4",
          400: "#2eabd0",
          500: "#0087ac", // the logo
          600: "#007697",
          700: "#006682", // white text 6.5:1
          800: "#08546a",
          900: "#0b4558",
        },
        ink: { DEFAULT: "#1a1a1a", soft: "#4a4a4a", faint: "#6b6b6b" },
        paper: "#fafaf7",
        tile: "#e6e6e6", // product photo backdrop, as on the Fourthwall shop
        pop: { 300: "#ffd84d", 500: "#ffc400" }, // speech-bubble / sticker accent
      },
      fontFamily: {
        sans: ["var(--font-body)", "ui-rounded", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "ui-rounded", "system-ui", "sans-serif"],
        // Page titles and section headings (h1, h2): bubbly like the logo.
        headline: ["var(--font-headline)", "ui-rounded", "system-ui", "sans-serif"],
      },
      borderRadius: {
        "4xl": "2rem",
      },
    },
  },
  plugins: [],
};
export default config;
