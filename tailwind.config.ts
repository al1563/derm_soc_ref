import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          900: "#0b1221",
          700: "#1f2937",
          500: "#4b5563",
          300: "#9ca3af",
        },
        accent: {
          50: "#f0f9ff",
          100: "#e0f2fe",
          500: "#0891b2",
          600: "#0e7490",
          700: "#155e75",
        },
        alert: {
          50: "#fff1f2",
          500: "#e11d48",
          700: "#9f1239",
        },
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Helvetica", "Arial", "sans-serif"],
      },
      maxWidth: {
        prose: "72ch",
      },
    },
  },
  plugins: [],
};

export default config;
