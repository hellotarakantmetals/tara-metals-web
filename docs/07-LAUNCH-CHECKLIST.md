# 07 · Launch Checklist

## A. Facts to verify with Tarakant (marked `VERIFY` in `src/lib/site.ts`)

| # | Item | Current value | Source | ✔ |
|---|---|---|---|---|
| 1 | Display name | Tara Metals | Client brief | ☐ |
| 2 | Registered trade name | Tara Metal | IndiaMART listing | ☐ |
| 3 | Owner name & title | Tarakant | Client brief | ☐ |
| 4 | Address | 83/84, Guruwar Peth, Pune 411042 | IndiaMART listing (Google Maps link could not be opened from the build environment) | ☐ |
| 5 | GSTIN | 27AAMFT5115F1Z5 | IndiaMART listing | ☐ |
| 6 | Map pin lat/lng | 18.5059, 73.8652 (approximate) | Estimated for Guruwar Peth | ☐ |
| 7 | Business hours | Mon–Sat 9:30 AM–8:00 PM, Sun closed | Placeholder | ☐ |
| 8 | Email | sales@tarametals.in | Placeholder | ☐ |
| 9 | Domain | www.tarametals.in | Placeholder | ☐ |
| 10 | WhatsApp / phone | +91-9225526877 | Client brief | ☐ |
| 11 | Payment methods (bank transfer, UPI) | in FAQs and Terms | Standard B2B default | ☐ |
| 12 | Dispatch time (2–5 working days) | in FAQs and Shipping | Standard default | ☐ |
| 13 | Damage claim window (48 h + unboxing video) | Refund policy | Standard default | ☐ |
| 14 | Quote validity (3 days) | Terms | Standard default | ☐ |
| 15 | Refund timeline (7–10 working days) | Refund policy | Standard default | ☐ |

> The policy pages are written as practical B2B defaults. I'm not a lawyer; have a CA or lawyer review them before launch.

## B. Content

- [ ] Product list matches real stock (add, remove, rename in `products.json`)
- [ ] Real photos added for at least the 12 featured or most-enquired products
- [ ] Real photos of the shop front, bulk stock and packing added to `gallery.json` (those tiles were removed because no real photos existed; the old drawings are in `public/images/gallery/`)
- [ ] Gallery stock photos (Pexels) swapped for Tarakant's own photos where available
- [ ] About page: founding year and story added (remove the `VERIFY` comment)
- [ ] Social links added to env (or left empty to hide icons)
- [ ] Spelling of product names checked by Tarakant

## C. Technical

- [ ] `npm run build`, `npm run lint` and `npm run typecheck` all pass locally
- [ ] All env vars set in Vercel (Production + Preview)
- [ ] Domain connected, HTTPS working, www ↔ bare redirect correct
- [ ] `/sitemap.xml` and `/robots.txt` show the real domain
- [ ] Share a link on WhatsApp and check the preview card shows the Tara Metals image
- [ ] Lighthouse (Chrome DevTools) on mobile: target Performance ≥ 90, SEO 100, Accessibility ≥ 95

## D. Functional smoke test (5 minutes, on a phone)

- [ ] Header menu opens and closes; every nav link works
- [ ] Home → category card → filtered products
- [ ] Product filter tabs + search work; "can't find it" state shows for nonsense search
- [ ] Enquire Now on 3 different products opens WhatsApp **9225526877** with the right product name
- [ ] Floating WhatsApp button works
- [ ] Contact form: validation message, then opens WhatsApp with filled details
- [ ] Get Directions opens Google Maps at the shop
- [ ] Tap-to-call works
- [ ] Gallery lightbox opens, arrows and Esc work
- [ ] A wrong URL shows the 404 page

## E. After launch

- [ ] Search Console verified + sitemap submitted
- [ ] Google Business Profile updated with website link, photos, products
- [ ] IndiaMART, JustDial, Instagram and Facebook bios link to the website
- [ ] GA4 `whatsapp_enquiry` marked as a key event
