import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

/**
 * TARA METAL theme v6: three brand colours (client's final choice, Dec 2026). Values are in globals.css.
 *
 *  - bone      the only white: page, cards, inputs, and text on burgundy
 *  - burgundy  text, headings, buttons and borders on bone; the background of the banner, footer and bands
 *  - marigold  the one loud colour: a few highlights and calls to action
 *
 * Any other colour (green for WhatsApp, red for errors, amber for warnings) comes from Tailwind's default palette.
 *
 * Contrast: burgundy and bone 10.8:1 either way. Text on bone needs burgundy/70 or stronger (4.9:1).
 * Marigold and burgundy 6.4:1 either way. Marigold as text on bone, or bone on marigold, is unreadable (1.7:1).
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
        bone: "rgb(var(--bone) / <alpha-value>)",
        burgundy: "rgb(var(--burgundy) / <alpha-value>)",
        marigold: "rgb(var(--marigold) / <alpha-value>)",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        lift: "0 24px 60px -28px rgb(var(--burgundy) / 0.4)",
      },
      letterSpacing: {
        widest2: "0.28em",
      },
    },
  },
  corePlugins: { container: false },
  plugins: [
    // The animations themselves are in globals.css. This staggers a group: `animate-delay-50` to `animate-delay-2000`
    // in steps of 50 (milliseconds), or any time as `animate-delay-[1.2s]`.
    plugin(({ matchUtilities }) => {
      const steps = Array.from({ length: 40 }, (_, i) => (i + 1) * 50);
      matchUtilities(
        { "animate-delay": (value) => ({ animationDelay: value }) },
        { values: Object.fromEntries(steps.map((ms) => [ms, `${ms}ms`])) },
      );
    }),
  ],
};

export default config;
