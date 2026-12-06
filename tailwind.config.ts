import type { Config } from "tailwindcss";

/**
 * Tara Metals theme v4 — Cream, Burgundy & Black (light, P-TAL-style).
 *
 *  - canvas/surface/fg/heading/accent/cta   theme variables (see globals.css):
 *      light by default (cream page, burgundy headings/buttons, dark wine text);
 *      `.theme-dark` flips them for the hero, footer and burgundy bands
 *      (near-black / burgundy with white text and gold accents).
 *  - burgundy  deep wine reds: headings, buttons, bands, footer
 *  - gold      antique brushed gold: accents on dark zones, decorative rules
 *  - ink       static near-black used for the hero banner and text on gold
 *
 * Contrast: burgundy #8E1B2E on cream is ~8.9:1; gold is NOT used as text on cream.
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
          DEFAULT: "#5E1022", // brand burgundy
          950: "#1E050B", // footer depth
          900: "#330811",
          800: "#4A0C1A", // section bands
          700: "#5E1022",
          600: "#7A1530", // buttons / hover
          500: "#962040",
          400: "#B93A58",
          300: "#D4607A", // lightest tone that reads as text on ink
          200: "#EBA9B8",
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
          "radial-gradient(ellipse at center, rgba(198,160,88,0.16) 0%, rgba(198,160,88,0) 65%)",
        "burgundy-glow":
          "radial-gradient(ellipse at 30% 40%, rgba(142,27,46,0.13) 0%, rgba(142,27,46,0) 70%)",
        "burgundy-band":
          "linear-gradient(180deg, #55111F 0%, #3A0A16 100%)",
        grain:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")",
      },
      boxShadow: {
        gold: "0 1px 0 0 rgba(198,160,88,0.25), 0 20px 50px -20px rgba(198,160,88,0.18)",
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
  plugins: [],
};

export default config;
