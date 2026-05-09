import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        graphite: {
          950: "#06080b",
          900: "#0b0f14",
          850: "#10161d",
          800: "#151d26"
        },
        aether: {
          blue: "#76a9ff",
          silver: "#c7d1dc",
          gold: "#d6b469",
          yellow: "#d9c76f",
          ember: "#c78358",
          mint: "#80c9bc"
        },
        border: "hsl(var(--border))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))"
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Inter", "system-ui", "sans-serif"]
      },
      boxShadow: {
        "aether-panel": "0 24px 70px rgba(0, 0, 0, 0.35)",
        "aether-line": "inset 0 1px 0 rgba(255,255,255,0.06)"
      },
      backgroundImage: {
        "panel-sheen":
          "linear-gradient(145deg, rgba(255,255,255,0.075), rgba(255,255,255,0.018) 42%, rgba(118,169,255,0.035))"
      }
    }
  },
  plugins: []
};

export default config;
