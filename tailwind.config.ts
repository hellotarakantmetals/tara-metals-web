import type { Config } from "tailwindcss";

/**
 * Tara Metals theme v2 — Elevated heritage.
 * Warm espresso ink (not flat black), antique brushed gold, kumkum red
 * dialed back to a precision accent, and a cream "paper" tone for the
 * occasional editorial-contrast panel.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "1.25rem", sm: "1.5rem", lg: "2rem" },
      screens: { "2xl": "1280px" },
    },
    extend: {
      colors: {
        ink: {
          DEFAULT: "#0D0B08", // page background — warm espresso, not pure black
          900: "#070605",
          800: "#15120D",
          700: "#1D1812", // cards
          600: "#2B2419", // hairlines
          500: "#3C3322",
        },
        gold: {
          DEFAULT: "#C6A058", // antique brushed gold
          50: "#FAF4E6",
          100: "#F1E3C2",
          200: "#E3CA92",
          300: "#D4B06C",
          400: "#C6A058",
          500: "#A9823F",
          600: "#876530",
          700: "#5F4722",
        },
        kumkum: {
          DEFAULT: "#A81F2A", // deeper, used sparingly as a precision accent
          400: "#C23A3F",
          500: "#A81F2A",
          600: "#861520",
          700: "#5E0E17",
        },
        paper: {
          DEFAULT: "#F3ECDA", // editorial contrast panel
          ink: "#1D1812",
          line: "#DCCFAE",
        },
        cream: "#FBF6EC",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "gold-sheen":
          "linear-gradient(135deg, #F1E3C2 0%, #C6A058 35%, #876530 70%, #D4B06C 100%)",
        "gold-glow":
          "radial-gradient(ellipse at center, rgba(198,160,88,0.16) 0%, rgba(13,11,8,0) 65%)",
        grain:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")",
      },
      boxShadow: {
        gold: "0 1px 0 0 rgba(198,160,88,0.25), 0 20px 50px -20px rgba(198,160,88,0.18)",
        lift: "0 24px 60px -24px rgba(0,0,0,0.6)",
      },
      letterSpacing: {
        widest2: "0.28em",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        shimmer: "shimmer 7s linear infinite",
        "fade-up": "fade-up 0.7s cubic-bezier(0.16,1,0.3,1) both",
        marquee: "marquee 32s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
