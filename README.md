# Tara Metals — B2B Website

Wholesale website for **Tara Metals**, Guruwar Peth, Pune (Tarakant): brass, copper and kansa cookware, kitchenware, idols and pooja essentials.
Every product has an **Enquire Now** button that opens WhatsApp **+91 98222 96812** with a pre-filled message.

**Stack:** Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS 3 · deployed on Vercel.
This is the same stack as the reference site (gayatrigatividyagurukul.vercel.app) **without Firebase**: there is no database, no login and no backend. The site is fully static.

---

## Quick start

```bash
# Node 18.18+ (Node 20 LTS recommended)
npm install
cp .env.example .env.local     # then edit values
npm run dev                    # http://localhost:3000
```

| Script | What it does |
|---|---|
| `npm run dev` | Local dev server with hot reload |
| `npm run build` | Production build (run this once before deploying) |
| `npm start` | Serve the production build locally |
| `npm run lint` | ESLint (Next.js rules) |
| `npm run typecheck` | TypeScript check with no output |

## Project structure

```
tara-metals/
├── .env.example            ← all settings (WhatsApp number, domain, maps, socials, GA)
├── next.config.mjs         ← image hosts, security headers
├── tailwind.config.ts      ← brand theme: cream, burgundy, black (+ gold on dark zones); colours are CSS variables in globals.css
├── public/images/          ← product, gallery and brand artwork (replace with real photos)
├── docs/                   ← plan, research, structure, content, SEO, deployment, QA
└── src/
    ├── app/                ← one folder per page (App Router)
    │   ├── layout.tsx      ← header, footer, fonts, global SEO, JSON-LD, GA4
    │   ├── page.tsx        ← Home
    │   ├── about/  products/  products/[slug]/  bulk-orders/  gallery/  faqs/  contact/
    │   ├── privacy-policy/  terms-and-conditions/  refund-and-cancellation/  shipping-policy/
    │   ├── sitemap.ts  robots.ts  manifest.ts  opengraph-image.tsx  icon.svg  not-found.tsx
    ├── components/         ← Header, Footer, ProductCard, EnquireButton, SmartImage, …
    ├── data/               ← products.json, categories.json, faqs.json, gallery.json  ← edit content here
    └── lib/                ← site.ts (business details), whatsapp.ts, seo.ts, catalog.ts, images.ts
```

## Editing content (no coding knowledge needed)

| To change… | Edit |
|---|---|
| Phone, WhatsApp, email, address, hours, GSTIN | `.env.local` / Vercel env vars, or `src/lib/site.ts` |
| Products (add / remove / rename / sizes) | `src/data/products.json` |
| Categories | `src/data/categories.json` |
| FAQs | `src/data/faqs.json` |
| Gallery | `src/data/gallery.json` |
| WhatsApp default messages | `src/lib/whatsapp.ts` |
| Policy text | `src/app/<policy>/page.tsx` |

**Adding a product:** copy one block in `products.json`, give it a unique `slug` and `sku`, set `category` to one of `cookware | kitchenware | idols | pooja`.
Put a photo at `public/images/products/<name>.jpg` and set `"photo": "/images/products/<name>.jpg"`. Keep `image` as a fallback.
The product page, sitemap entry, WhatsApp message and SEO tags are generated automatically.

## Images

* Every product has on-brand gold-on-black **placeholder artwork** (`public/images/products/*.svg`).
* Some products, the hero and the gallery use **free Pexels stock photos** (commercial use allowed). See `docs/IMAGE_CREDITS.md`.
* `SmartImage` shows the photo and silently falls back to the placeholder if the photo ever fails.
* **Before launch, replace these with Tara Metals' own photos.** Real stock photos win more trust from B2B buyers. Use square 1200×1200 JPG/WEBP on a dark or neutral background.

## Deploy

See `docs/06-DEPLOYMENT.md`. In short: push to GitHub → import in Vercel → add env vars → add domain.

## Documentation

| Doc | Purpose |
|---|---|
| `docs/01-WEBSITE-PLAN.md` | Goals, audience, positioning, features, KPIs, roadmap |
| `docs/02-COMPETITOR-RESEARCH.md` | P-TAL, Healthsmith, Cumin Co., Vedansh Craft and others |
| `docs/03-SITEMAP-AND-STRUCTURE.md` | Sitemap, page sections, components, data model |
| `docs/04-CONTENT.md` | Brand voice, page copy, product list, content to collect |
| `docs/05-SEO-PLAN.md` | Keywords, meta tags, schema, local SEO, Google Business Profile |
| `docs/06-DEPLOYMENT.md` | GitHub, Vercel, domain, Search Console, Analytics |
| `docs/07-LAUNCH-CHECKLIST.md` | Everything to verify before going live |
| `docs/08-QA-REPORT.md` | Tests run and results |
| `docs/IMAGE_CREDITS.md` | Stock photo sources |
