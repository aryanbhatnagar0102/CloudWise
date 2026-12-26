/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,jsx,mdx}",
    "./src/components/**/*.{js,jsx,mdx}",
    "./src/app/**/*.{js,jsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-space)", "system-ui", "sans-serif"],
        display: ["var(--font-space)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        ink: "4px 4px 0px #1c1917",
        "ink-sm": "2px 2px 0px #1c1917",
        "ink-dark": "4px 4px 0px #000000",
        "ink-dark-sm": "2px 2px 0px #000000",
        "ink-orange": "4px 4px 0px #c2410c",
      },
    },
  },
  plugins: [],
};
