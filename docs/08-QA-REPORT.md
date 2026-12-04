# 08 · QA Report

**Date:** 25 Nov 2026 · **Build tested:** v1.0.0 (this zip)

## Test environment

The build sandbox had no internet access to npm, so `npm install` and `next build` could not run there. To still test the **real code**, I used a harness:

* **Rendering:** every page and component was bundled with esbuild and server-rendered with **React** (`renderToStaticMarkup`). Small stand-ins replaced Next.js-only modules (`next/link`, `next/image`, `next/navigation`, `next/font`, `next/script`).
* **Styling:** the project's own `tailwind.config.ts` + `globals.css` were compiled with the Tailwind compiler against every class used in the rendered HTML.
* **Browser:** the rendered site was opened in **headless Google Chrome** (Puppeteer) at 1366 px desktop and 390 px mobile.

➡️ **Still to run on your machine or Vercel:** `npm install && npm run build && npm run lint && npm run typecheck`. These are the only checks that need the real Next.js packages.

## Results

| # | Test | Scope | Result |
|---|---|---|---|
| 1 | Every route renders without runtime errors | 45 routes (11 pages + 33 products + 404) | ✅ Pass |
| 2 | Exactly one `<h1>` per page | 45 routes | ✅ Pass |
| 3 | No broken internal links | all `href="/…"` on all pages | ✅ Pass |
| 4 | No missing local images | all `<img>` sources | ✅ Pass |
| 5 | Every image has `alt` text | all pages | ✅ Pass |
| 6 | All WhatsApp links go to **919822296812** | 41 unique pre-filled messages | ✅ Pass |
| 7 | Product enquiry message has product, SKU, metal, sizes, quantity line | 33 products | ✅ Pass |
| 8 | JSON-LD parses as valid JSON | all pages | ✅ Pass |
| 9 | No duplicate HTML `id`s | all pages | ✅ Pass (after fix F2) |
| 10 | No "undefined" / "NaN" / "[object Object]" in visible text | all pages | ✅ Pass |
| 11 | Title ≤ 70 chars, meta description ≤ 160 | 44 indexable pages | ✅ Pass (after fix F1) |
| 12 | Sitemap lists all indexable URLs | 44 URLs | ✅ Pass |
| 13 | All Tailwind classes compile from the project config | 355 classes | ✅ Pass |
| 14 | TSX parse check + no unescaped JSX entities (ESLint rule) | 30 `.tsx` files | ✅ Pass |
| 15 | Syntax transpile of every `.ts/.tsx` file | all source files | ✅ Pass |
| 16 | Category deep link `?category=idols` shows only idols | Products | ✅ 8 of 8 idols |
| 17 | Category tab click filters | Products → Cookware | ✅ 8 cookware |
| 18 | Search filters | "copper" | ✅ 7 results |
| 19 | Mobile menu opens, closes after navigating | 390 px | ✅ Pass |
| 20 | Contact form validation + WhatsApp message composition | Contact | ✅ Pass |
| 21 | Unknown URL shows 404 | — | ✅ Pass |
| 22 | Browser console JS errors | all tested flows | ✅ None |
| 23 | Visual check: desktop & mobile layout, black background everywhere, gold/red/white theme | Home, Products, Product, Contact | ✅ Pass |

## Defects found and fixed during QA

| ID | Severity | Defect | Fix |
|---|---|---|---|
| F1 | Medium (SEO) | Most titles > 65 chars and descriptions > 160; home title would repeat the brand through the template | Shortened all copy; template `%s \| Tara Metals`; home uses an absolute title; product descriptions clamped on a word boundary |
| F2 | Low (a11y/validity) | Logo SVG gradient ids duplicated (logo appears in header and footer) | `Logo` takes an `id` prefix; footer uses `ftr` |
| F3 | Medium (robustness) | If a stock photo failed **before** React hydration, `onError` never fired, so no fallback | `SmartImage` checks `img.complete && naturalWidth === 0` on mount |
| F4 | Low (UX) | Product tabs clipped behind the search box on desktop | Tabs wrap on large screens; search fixed at 16rem |
| F5 | Low (content) | "Request Full Catalogue (PDF)" promised a PDF that may not exist | Renamed to "Request Full Catalogue" |
| F6 | Low (portability) | `@apply btn` (a custom class) inside other classes, which breaks on Tailwind v4 | Button classes made self-contained |
| F7 | Content honesty | About copy implied a history and repeat-buyer claims not confirmed by the client | Rewritten to neutral, verifiable statements |

## Known limitations

* Product and gallery imagery is placeholder art or stock photography until real photos are supplied.
* Stock photos load from images.pexels.com at runtime; if a URL changes, the placeholder shows (by design).
* Business facts marked `VERIFY` (see doc 07) come from public listings or are placeholders.
* The contact form doesn't send email. It opens WhatsApp by design (no backend/Firebase).
* The clickable preview link is a static rendering of this code (hash URLs, placeholder images, no lightbox). The deployed Next.js site has real URLs, photos and all interactions.
