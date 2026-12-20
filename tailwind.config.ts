import type { Config } from "tailwindcss";

/**
 * TARA METAL theme v5 — Cream & Maroon (client's final choice).
 *
 *  - canvas/surface/fg/heading/accent/cta   theme variables (see globals.css):
 *      light by default (cream page, maroon headings/buttons, dark wine text);
 *      `.theme-dark` flips them for the hero, footer and maroon bands
 *      (maroon with cream text, accents and buttons).
 *  - burgundy  the maroon scale (class name kept so markup doesn't change)
 *
 * Contrast: maroon #800000 on cream is ~10:1, same pair inverted on dark zones.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    // Full-width layout (client's request, Dec 2026): no max-width cap, so sections
    // run edge to edge on wide monitors with only side padding. Tailwind's own
    // `container` can't do responsive padding without a max-width, so it is
    // turned off below and defined in globals.css (@layer components).
    extend: {
      colors: {
        // Theme-aware colours: the values live in globals.css (:root = light, .theme-dark = dark zones
        // such as the hero, footer and burgundy bands), so the same class works on both.
        canvas: {
          DEFAULT: "rgb(var(--canvas) / <alpha-value>)", // page background
          alt: "rgb(var(--canvas-alt) / <alpha-value>)", // alternate sections, image wells
        },
        surface: "rgb(var(--surface) / <alpha-value>)", // cards
        fg: "rgb(var(--fg) / <alpha-value>)", // text, hairlines
        heading: "rgb(var(--heading) / <alpha-value>)",
        accent: "rgb(var(--accent) / <alpha-value>)", // links, icons, small accents
        cta: {
          DEFAULT: "rgb(var(--cta) / <alpha-value>)", // primary button fill
          fg: "rgb(var(--cta-fg) / <alpha-value>)",
        },
        ink: {
          DEFAULT: "#0A0708", // page background — black with a faint wine undertone
          900: "#060405",
          800: "#110B0D",
          700: "#1B1114", // cards
          600: "#2A1A1E", // hairlines
          500: "#3D262B",
        },
        burgundy: {
          DEFAULT: "#800000", // brand burgundy
          950: "#3D0000", // footer depth
          900: "#5C0000",
          800: "#6B0000", // section bands
          700: "#800000",
          600: "#8D1010", // buttons / hover
          500: "#9A2222",
          400: "#B04444",
          300: "#C96F6F", // lightest tone that reads as text on ink
          200: "#E5B3B3",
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
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "gold-sheen":
          "linear-gradient(135deg, #F1E3C2 0%, #C6A058 35%, #876530 70%, #D4B06C 100%)",
        "gold-glow":
          "radial-gradient(ellipse at center, rgba(128,0,0,0.07) 0%, rgba(128,0,0,0) 65%)",
        "burgundy-glow":
          "radial-gradient(ellipse at 30% 40%, rgba(128,0,0,0.12) 0%, rgba(128,0,0,0) 70%)",
        "burgundy-band":
          "linear-gradient(180deg, #800000 0%, #650000 100%)",
        grain:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")",
      },
      boxShadow: {
        gold: "0 1px 0 0 rgba(128,0,0,0.15), 0 20px 50px -20px rgba(128,0,0,0.25)",
        lift: "0 24px 60px -28px rgba(74,12,26,0.35)",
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
  corePlugins: { container: false },
  plugins: [],
};

export default config;
