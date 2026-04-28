/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dex: {
          bg: "#03060F",          // Deep Navy-Black
          surface: "#080D1A",     // Slightly lighter Navy surface
          border: "#0F1E33",      // Dark Navy border
          cyan: "#F59E0B",        // Energy Amber — primary accent
          amber: "#F59E0B",       // Alias
          amber2: "#FBBF24",      // Lighter amber for hover/glow
          indigo: "#3B82F6",      // Electric Blue — secondary accent
          rail: "#E85D04",        // Rail Orange — tertiary signal
          tx: "#F1F5F9",          // Primary text
          tx2: "#94A3B8",         // Secondary text
          tx3: "#4A5F7A",         // Muted text
        },
      },
      fontFamily: {
        sans: ["system-ui", "sans-serif"],
        mono: ["'Courier New'", "monospace"],
        display: ["'Arial Narrow'", "Arial", "sans-serif"],
      },
      keyframes: {
        "slide-in-right": {
          from: { transform: "translateX(100%)", opacity: "0" },
          to: { transform: "translateX(0)", opacity: "1" },
        },
        "slide-out-right": {
          from: { transform: "translateX(0)", opacity: "1" },
          to: { transform: "translateX(100%)", opacity: "0" },
        },
        "fade-in": {
          from: { opacity: "0", transform: "scale(0.97)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        "slide-in-right": "slide-in-right 0.35s cubic-bezier(0.22,1,0.36,1)",
        "slide-out-right": "slide-out-right 0.3s ease-in",
        "fade-in": "fade-in 0.2s ease-out",
      },
    },
  },
  plugins: [],
};
