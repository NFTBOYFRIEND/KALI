import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        surface: "hsl(var(--surface))",
        muted: "hsl(var(--muted))",
        "muted-foreground": "hsl(var(--foreground) / .58)",
        border: "hsl(var(--border))",
        foreground: "hsl(var(--foreground))",
        accent: "hsl(var(--accent))",
        positive: "hsl(var(--positive))",
        warning: "hsl(var(--warning))"
      },
      boxShadow: { soft: "0 8px 30px rgba(15, 23, 42, .06)" }
    }
  },
  plugins: []
};
export default config;
