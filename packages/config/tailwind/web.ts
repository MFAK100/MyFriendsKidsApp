import type { Config } from "tailwindcss";

const config: Pick<Config, "theme" | "plugins"> = {
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f4f7f1",
          100: "#e4ebdf",
          200: "#cad8c3",
          300: "#abc1a2",
          400: "#86a07f",
          500: "#668260",
          600: "#55715b",
          700: "#455c49",
          800: "#394a3d",
          900: "#2c392f"
        },
        sand: "#f4f1e8",
        ink: "#24382b",
        success: "#4f765b",
        warning: "#b3894f",
        danger: "#b85c4f",
        clay: "#c8b39b",
        moss: "#7d9276"
      },
      boxShadow: {
        soft: "0 20px 42px -26px rgba(36, 56, 43, 0.22)"
      },
      borderRadius: {
        "4xl": "2rem"
      },
      fontFamily: {
        sans: ["var(--font-manrope)", "ui-sans-serif", "system-ui"],
        display: ["var(--font-plus-jakarta)", "ui-sans-serif", "system-ui"]
      }
    }
  },
  plugins: []
};

export default config;
