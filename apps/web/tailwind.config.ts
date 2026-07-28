import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: { colors: { ink: "#111827", mint: "#b8f5d1", coral: "#ff8066" } } },
  plugins: [],
} satisfies Config;
