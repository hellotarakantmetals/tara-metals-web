# 06 · Deployment Guide (GitHub → Vercel)

Same hosting as the reference site. No database or Firebase to set up.

## 1. Run it locally once

```bash
unzip tara-metals.zip && cd tara-metals
npm install
cp .env.example .env.local
npm run build && npm start      # open http://localhost:3000
```

`npm run build` must finish without errors before you deploy. Also run `npm run typecheck` and `npm run lint`.

## 2. Push to GitHub

```bash
git init
git add .
git commit -m "Tara Metals website v1"
git branch -M main
git remote add origin https://github.com/<your-account>/tara-metals.git
git push -u origin main
```

`.env.local` is git-ignored. Only `.env.example` is committed.

## 3. Import into Vercel

1. vercel.com → **Add New → Project** → import the GitHub repo.
2. Framework preset: **Next.js** (auto-detected). Leave build settings at defaults.
3. **Environment Variables:** add every key from `.env.example` (Production + Preview):

| Key | Value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://www.tarametals.in` (your final domain, no trailing slash) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | `919822296812` |
| `NEXT_PUBLIC_PHONE_DISPLAY` | `+91 98222 96812` |
| `NEXT_PUBLIC_EMAIL` | real business email |
| `NEXT_PUBLIC_GOOGLE_MAPS_URL` | `https://maps.app.goo.gl/yfXDtyeQkyPu7uuaA` |
| `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_SRC` | optional, from Google Maps → Share → Embed a map → the `src` value |
| `NEXT_PUBLIC_INSTAGRAM_URL` etc. | optional |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | from Search Console (step 5) |
| `NEXT_PUBLIC_GA_ID` | optional, `G-XXXXXXXXXX` |

4. **Deploy.** You get a `*.vercel.app` URL. Check it on your phone.

> Env vars are read at **build time**. After changing one, use Vercel → Deployments → **Redeploy**.

## 4. Connect the domain

1. Buy the domain (e.g. `tarametals.in`) from any registrar.
2. Vercel → Project → **Settings → Domains** → add `tarametals.in` and `www.tarametals.in`.
3. At the registrar, add the DNS records Vercel shows (typically `A @ 76.76.21.21` and `CNAME www cname.vercel-dns.com`).
4. Pick `www` as primary and let Vercel redirect the bare domain to it. HTTPS is automatic.
5. Make sure `NEXT_PUBLIC_SITE_URL` matches the primary domain exactly, then redeploy.

## 5. Google Search Console

1. search.google.com/search-console → **Add property → URL prefix** → `https://www.tarametals.in`.
2. Choose **HTML tag**, copy only the `content="…"` value into `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, redeploy, then click Verify.
3. **Sitemaps** → submit `sitemap.xml`.
4. **URL Inspection** → request indexing for `/`, `/products`, `/bulk-orders`.

## 6. Google Analytics 4 (optional)

1. analytics.google.com → create property → Web stream → copy the Measurement ID.
2. Set `NEXT_PUBLIC_GA_ID`, redeploy.
3. Every WhatsApp click sends the event **`whatsapp_enquiry`** with `enquiry` (product name or "general") and `page`. Mark it as a **Key event** (conversion) in GA4.
4. If you enable GA, mention cookies in the Privacy Policy (already worded for this).

## 7. Updating the site later

Edit a JSON file in `src/data/` (or a photo in `public/images/`) → commit → push. Vercel rebuilds and publishes automatically in about a minute.

## 8. Troubleshooting

| Symptom | Fix |
|---|---|
| Build fails on fonts | Vercel needs internet for Google Fonts (always available there). Locally, check your connection. |
| Stock photos missing | They come from images.pexels.com. If one is removed, the placeholder shows automatically; replace with your own photo. |
| Wrong domain in sitemap or share previews | `NEXT_PUBLIC_SITE_URL` not set or not redeployed |
| WhatsApp opens the wrong number | `NEXT_PUBLIC_WHATSAPP_NUMBER` must be digits only with 91 prefix |
