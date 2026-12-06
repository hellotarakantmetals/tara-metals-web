# 01 · Website Plan — Tara Metals

**Client:** Tara Metals (trade name listed as "Tara Metal"), 83/84 Guruwar Peth, Pune 411042. Contact: Tarakant
**Prepared:** 25 Nov 2026
**Live preview:** https://claude.ai/artifact/UxLqzqpAdrpkNL6gkHzfsi

---

## 1. Business goal

Turn the website into Tara Metals' **24×7 wholesale counter**. Trade buyers who search Google, see an IndiaMART listing or receive a shared link should be able to:

1. see the range in under 10 seconds,
2. trust that this is a real, established Pune supplier, and
3. start a WhatsApp conversation with the product already named.

**Primary conversion:** a WhatsApp enquiry (tap on any *Enquire Now* / *Get Price List*).
**Secondary conversions:** phone call, *Get Directions* (shop visit), contact-form WhatsApp message.

## 2. Audience

| Segment | What they need from the site | Where we answer it |
|---|---|---|
| Utensil, gift & pooja retailers (Pune, Maharashtra) | Range, MOQ, rates, repeat supply | Products, FAQs, WhatsApp |
| Corporate gifting companies & HR/admin buyers | Gift ideas, engraving, boxes, lead times | Bulk Orders page |
| Temples & trusts | Large samai, kalash, bells, patilas | Pooja & Cookware categories |
| Hotels, restaurants, caterers | Handi, lagan, thalis, serveware in volume | Cookware & Kitchenware |
| Wedding / event planners | Return gifts in matched quantities | Bulk Orders |
| Online resellers | Photos, consistent supply, GST invoices | FAQs, Contact |

## 3. Positioning

> **"Brass, copper & kansa for businesses that sell tradition."**

The D2C brands (P-TAL, Vedansh Craft, Kansawala) sell to households at retail prices with discounts and carts. **Tara Metals is the trade source:** a physical Pune shop, wholesale rates linked to metal prices, the full range under one invoice, and WhatsApp-first service.

**Proof points to show (no exaggeration):** physical shop address · GSTIN · GST invoices · pan-India dispatch · custom engraving · real stock photos on request.

## 4. What competitors taught us (summary — full detail in doc 02)

* They all teach the **metal story** (cook in brass, eat in kansa, drink from copper). We use it as a short guide that helps retailers sell.
* They are **B2C carts** with prices and discounts. We deliberately show **no prices**, because rates move with metal. Every product says "price on request" with a one-tap WhatsApp enquiry.
* Vedansh Craft offers **logo engraving for 50+ pieces**, which shows corporate gifting is a real B2B wedge. That's why there's a dedicated Bulk Orders page.
* All of them note that **handmade pieces vary**. We say the same in FAQs, Terms and Refund policy to prevent disputes.

## 5. Site features (built)

| Feature | Detail |
|---|---|
| 45 pages | 11 main + 33 product pages + 404 |
| WhatsApp enquiry everywhere | Header, hero, every product card and page, floating button, footer, contact form |
| Pre-filled messages | Product, SKU, metal, sizes + "Quantity required: ___" |
| Catalogue filter & search | 4 categories, deep links (`/products?category=idols`), instant search |
| Product detail pages | Spec table, uses, related products, Product schema |
| Bulk & gifting page | Programmes, gift ideas, lead times, structured WhatsApp brief |
| Gallery | Filterable masonry + lightbox with keyboard support |
| Contact form → WhatsApp | No backend or database; nothing stored |
| Policies | Privacy, Terms, Refund & Cancellation, Shipping & Delivery |
| SEO | Per-page titles and descriptions, canonical, Open Graph image, sitemap.xml, robots.txt, JSON-LD (Store/WholesaleStore, WebSite, BreadcrumbList, FAQPage, ItemList, Product) |
| Performance | Static pages, next/image, font swap, no heavy libraries |
| Accessibility | Skip link, landmarks, 44px targets, focus rings, alt text, reduced-motion support |
| Analytics (optional) | GA4 with a `whatsapp_enquiry` event on every WhatsApp click |
| Theme | Cream, burgundy & black (light, P-TAL style) — cream page, burgundy headings and buttons, black hero banner, burgundy bands and footer, gold accents on dark zones |

## 6. Success metrics (first 90 days)

| KPI | How to measure | Target to review at day 90 |
|---|---|---|
| WhatsApp enquiries from website | GA4 event `whatsapp_enquiry` + ask "found us on website?" | Track baseline in month 1, then grow month on month |
| Enquiry → order conversion | Tarakant's WhatsApp log | Track |
| Google Business Profile calls & direction requests | GBP Insights | Grow month on month |
| Search impressions for "brass … wholesale Pune" | Search Console | Upward trend |
| Indexed pages | Search Console → Pages | All 44 sitemap URLs indexed |

(No numeric targets are set yet because there is no baseline. Set them after month 1.)

## 7. Roadmap

**Phase 1 — Launch (this delivery):** website, docs, deployment.
**Phase 2 — Weeks 1–4:** replace placeholders with real product and shop photos; verify all `VERIFY` items; launch Google Business Profile updates; submit sitemap.
**Phase 3 — Months 2–3:** add 10–20 more products from actual stock; downloadable PDF catalogue; 4 SEO articles (see doc 05); Marathi/Hindi landing page for "पितळी भांडी घाऊक पुणे".
**Phase 4 — Optional:** price-band display for trade-logged users, Google Sheets–driven catalogue, Instagram feed embed.

## 8. Decisions & assumptions

| Item | Decision / assumption | Owner to confirm |
|---|---|---|
| Domain | `tarametals.in` assumed (set in `.env`) | Tarakant |
| Email | `sales@tarametals.in` placeholder | Tarakant |
| Address, GSTIN | From IndiaMART listing | Tarakant |
| Business hours | Mon–Sat 9:30–8:00, Sun closed (placeholder) | Tarakant |
| Payment, dispatch, refund terms | Industry-standard B2B defaults written into policies | Tarakant (and a lawyer, ideally) |
| Product list | 33 representative products in the categories Tara Metal is listed for | Tarakant to edit to actual stock |
