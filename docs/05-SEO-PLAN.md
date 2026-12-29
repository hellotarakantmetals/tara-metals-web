# 05 · SEO Plan

**Goal:** rank in Pune and Maharashtra for wholesale searches for brass, copper, kansa, idols and pooja items, and convert that traffic into WhatsApp enquiries.
**Reality check:** a new domain takes **3–6 months** to build organic rankings. **Google Business Profile (GBP) is the fastest win** for "near me" and "Pune" searches. Do section 5 in week 1.

---

## 1. Keyword strategy

Updated 30 December 2026. The phrases below come from Google's own search suggestions for India, so people do type them. Suggestions don't give search volumes: check those in Google Keyword Planner or Search Console.

The lists live in `src/data/search-terms.ts`. Marathi and Hindi page text is in `src/data/local-home.ts`.

| Cluster | English | Marathi | Hindi | Page |
|---|---|---|---|---|
| Brand | tarakant pune, tara metal pune, tara metals | तारा मेटल, ताराकांत | तारा मेटल, ताराकांत | Home, About, Contact |
| Shop in Pune | brass utensils shop in pune, copper utensils shop in pune, brass shop in pune | पितळी भांडी पुणे, पितळी भांडी दुकान पुणे | पीतल के बर्तन पुणे | Contact, /mr, /hi |
| Wholesale | copper utensils wholesale market in pune, brass utensils wholesale in pune, pital bhandi wholesale market | पितळी भांडी होलसेल, पूजा साहित्य होलसेल | पीतल के बर्तन थोक | Home, Products, /mr, /hi |
| Price | brass samai price, pital bartan price per kg, bronze utensils price per kg | पितळी भांडी किंमत, पितळी समई किंमत | पीतल के बर्तन की कीमत, तांबे के बर्तन का रेट | Category FAQs, /mr, /hi |
| Samai and diya | brass samai, brass diya wholesale in pune, kuber diya brass, kamakshi diya brass | पितळी समई, पितळी दिवा, निरांजन | पीतल का दीपक, अखंड दीपक, कुबेर दीपक | Category and product pages |
| Kansa / bronze | kansa utensils, bronze utensils, kansa thali set | काशाची भांडी, कांस्य भांडी | कांसे के बर्तन, कांसे की थाली | Kansa category |
| Copper | copper utensils, copper bottle wholesale | तांब्याची भांडी, तांब्याची बाटली | तांबे के बर्तन, तांबे की बोतल | Copper categories |
| Cookware | brass kadhai with kalai | पितळी कढई, कल्हई | पीतल की कढ़ाई | Cookware category |
| Questions | are brass utensils safe, how to clean brass | पितळी भांडी स्वच्छ कशी करावी, कल्हई म्हणजे काय | पीतल के बर्तन कैसे साफ करें, कांसे के बर्तन की पहचान | FAQs, /mr, /hi |

**Rules**

* Put a keyword in text visitors can read. Google ignores the `keywords` tag, and hidden or repeated keyword lists can count as spam.
* One main keyword per page, with "Pune" in the titles of selling pages.
* Keep one language per page. Category pages carry only a short line of Marathi and Hindi names; full text goes on /mr and /hi.
* Don't use "Tambat Ali" as our location. That lane is in Kasba Peth; the shop is in Guruwar Peth.
* Another business is listed as "Tara Metals" in Kolhapur, so pair the name with "Pune" or "Tarakant" everywhere.
* `llms.txt` is for AI assistants that choose to read it. Google Search doesn't use it.

## 2. On-page SEO (implemented)

* Unique `<title>` and meta description on every page, all within limits (titles ≤ 70, descriptions ≤ 160).
* Title template `%s | Tara Metals`; home uses an absolute title.
* Canonical URL on every page (from `NEXT_PUBLIC_SITE_URL`).
* Open Graph + Twitter cards, with a generated 1200×630 share image (`/opengraph-image`) used in WhatsApp link previews.
* Exactly **one H1 per page**, verified on all 45 pages. Logical H2/H3 order.
* Descriptive alt text on every image, verified.
* Clean URLs: `/products/brass-ganesha-idol`.
* Internal linking: categories ↔ products ↔ related products; breadcrumbs on all inner pages; footer links to categories and policies.
* `lang="en-IN"`, `en_IN` locale.
* 404 page is `noindex`.

### Meta tags (generated from the code)

| URL | Title (chars) | Description (chars) |
|---|---|---|
| `/` | Tara Metals Pune \| Wholesale Brass, Copper & Kansa Utensils (59) | Pune wholesaler of brass, copper & kansa cookware, kansa thalis, copper bottles, brass idols, samai and pooja items. Bulk & gifting orders — WhatsApp for rates. (160) |
| `/about` | About Us — Brass & Copper Wholesaler, Pune \| Tara Metals (56) | Tara Metals, Guruwar Peth, Pune: wholesale brass, copper & kansa utensils, idols, lamps and pooja items for retailers, gifting companies, temples and hotels. (157) |
| `/products` | Brass, Copper & Kansa Products Catalogue \| Tara Metals (54) | Brass kadhai & handi, kansa thali sets, copper bottles, brass Ganesha & Lakshmi idols, samai, diyas & pooja thalis — wholesale. Enquire on WhatsApp for rates. (158) |
| `/gallery` | Gallery — Brass Idols, Lamps & Utensils \| Tara Metals (53) | Photos of brass idols, samai and diyas, copper and kansa utensils and corporate gift sets from Tara Metals, Guruwar Peth, Pune. (127) |
| `/faqs` | FAQs — Wholesale Orders, MOQ, Kalai & Care \| Tara Metals (56) | Wholesale ordering, MOQ, engraving, kalai (tin coating), brass vs copper vs kansa, payment, pan-India delivery and cleaning — answered by Tara Metals, Pune. (156) |
| `/contact` | Contact — WhatsApp & Shop in Guruwar Peth \| Tara Metals (55) | Wholesale enquiries for brass, copper & kansa: WhatsApp +91-9225526877, call, or visit our shop at 83/84, Guruwar Peth, Pune 411042. (133) |
| `/bulk-orders` | Bulk Orders & Corporate Gifting \| Tara Metals (45) | Logo-engraved copper bottles, brass idols, kansa thali sets, pooja kits and Diwali hampers in bulk — wholesale rates from Tara Metals, Pune. (140) |
| `/privacy-policy` | Privacy Policy \| Tara Metals (28) | How Tara Metals collects, uses and protects information shared through this website, WhatsApp, phone and email. (111) |
| `/terms-and-conditions` | Terms & Conditions \| Tara Metals (32) | Terms for wholesale enquiries, quotations, orders, payment, delivery and use of the Tara Metals website. (104) |
| `/refund-and-cancellation` | Refund & Cancellation Policy \| Tara Metals (42) | How cancellations, transit damage, wrong items, replacements and refunds work for wholesale orders with Tara Metals, Pune. (122) |
| `/shipping-policy` | Shipping & Delivery Policy \| Tara Metals (40) | Dispatch times, freight, packing, local Pune delivery and pan-India transport for Tara Metals wholesale orders. (111) |
| `/products/brass-kadhai-with-kalai` | Brass Kadhai with Kalai Wholesale, Pune \| Tara Metals (53) | Brass Kadhai with Kalai in Brass (tin-lined) (1 L, 2 L, 3 L, 5 L, 8 L). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp… (154) |
| `/products/brass-handi-with-lid` | Brass Handi with Lid Wholesale, Pune \| Tara Metals (50) | Brass Handi with Lid in Brass (tin-lined) (1 L to 6 L). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates & MOQ. (154) |
| `/products/brass-patila-tope` | Brass Patila / Tope Wholesale, Pune \| Tara Metals (49) | Brass Patila / Tope in Brass (tin-lined) (1 L to 15 L). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates & MOQ. (154) |
| `/products/brass-lagan-biryani-pot` | Brass Lagan (Wide Biryani Pot) Wholesale, Pune \| Tara Metals (60) | Brass Lagan (Wide Biryani Pot) in Brass (tin-lined) (2 L, 3 L, 4 L, 6 L). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on… (147) |
| `/products/brass-tea-saucepan` | Brass Tea Pan / Saucepan Wholesale, Pune \| Tara Metals (54) | Brass Tea Pan / Saucepan in Brass (tin-lined) (0.75 L, 1 L, 1.5 L). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for… (154) |
| `/products/brass-tawa` | Brass Tawa Wholesale, Pune \| Tara Metals (40) | Brass Tawa in Brass (10 in, 12 in, 14 in). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates & MOQ. (141) |
| `/products/copper-handi-with-lid` | Copper Handi with Lid Wholesale, Pune \| Tara Metals (51) | Copper Handi with Lid in Copper (tin-lined) (1 L to 5 L). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates &… (152) |
| `/products/kansa-kadhai` | Kansa (Bronze) Kadhai Wholesale, Pune \| Tara Metals (51) | Kansa (Bronze) Kadhai in Kansa / Bronze (1 L, 2 L, 3 L). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates & MOQ. (155) |
| `/products/kansa-thali-set` | Kansa Thali Set (5 pcs) Wholesale, Pune \| Tara Metals (53) | Kansa Thali Set (5 pcs) in Kansa / Bronze (Thali 10, 11, 12 in). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for… (151) |
| `/products/brass-thali` | Brass Thali Wholesale, Pune \| Tara Metals (41) | Brass Thali in Brass (10 in to 16 in). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates & MOQ. (137) |
| `/products/kansa-katori-bowl` | Kansa Katori / Bowl Wholesale, Pune \| Tara Metals (49) | Kansa Katori / Bowl in Kansa / Bronze (100 ml to 400 ml). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates &… (152) |
| `/products/copper-glass-tumbler` | Copper Glass / Tumbler Wholesale, Pune \| Tara Metals (52) | Copper Glass / Tumbler in Copper (250 ml, 300 ml, 350 ml). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates &… (153) |
| `/products/copper-water-bottle` | Copper Water Bottle Wholesale, Pune \| Tara Metals (49) | Copper Water Bottle in Copper (750 ml, 1 L). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates & MOQ. (143) |
| `/products/copper-jug` | Copper Jug with Lid Wholesale, Pune \| Tara Metals (49) | Copper Jug with Lid in Copper (1.5 L, 2 L). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates & MOQ. (142) |
| `/products/copper-lota` | Copper Lota Wholesale, Pune \| Tara Metals (41) | Copper Lota in Copper (250 ml to 1 L). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates & MOQ. (137) |
| `/products/brass-masala-dabba` | Brass Masala Dabba Wholesale, Pune \| Tara Metals (48) | Brass Masala Dabba in Brass (7 bowl — 8 in, 9 in). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates & MOQ. (149) |
| `/products/brass-serving-ladle-set` | Brass Serving Ladle Set Wholesale, Pune \| Tara Metals (53) | Brass Serving Ladle Set in Brass (Set of 3 / 5). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates & MOQ. (147) |
| `/products/brass-ghee-pot` | Brass Ghee Pot Wholesale, Pune \| Tara Metals (44) | Brass Ghee Pot in Brass (200 ml, 400 ml). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates & MOQ. (140) |
| `/products/glass-storage-jar` | Glass Storage Jars Wholesale, Pune \| Tara Metals (48) | Glass Storage Jars in Glass with metal lid (500 ml to 3 L). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates &… (154) |
| `/products/brass-ganesha-idol` | Brass Ganesha Idol Wholesale, Pune \| Tara Metals (48) | Brass Ganesha Idol in Brass (2 in to 24 in). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates & MOQ. (143) |
| `/products/brass-lakshmi-idol` | Brass Lakshmi Idol Wholesale, Pune \| Tara Metals (48) | Brass Lakshmi Idol in Brass (3 in to 12 in). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates & MOQ. (143) |
| `/products/brass-ganesh-lakshmi-set` | Ganesh-Lakshmi Idol Set Wholesale, Pune \| Tara Metals (53) | Ganesh-Lakshmi Idol Set in Brass (3 in to 8 in). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates & MOQ. (147) |
| `/products/brass-krishna-idol` | Brass Krishna / Bal Gopal Wholesale, Pune \| Tara Metals (55) | Brass Krishna / Bal Gopal in Brass (2 in to 12 in). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates & MOQ. (150) |
| `/products/brass-balaji-idol` | Brass Balaji / Vitthal Idol Wholesale, Pune \| Tara Metals (57) | Brass Balaji / Vitthal Idol in Brass (4 in to 12 in). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates & MOQ. (152) |
| `/products/brass-hanuman-idol` | Brass Hanuman Idol Wholesale, Pune \| Tara Metals (48) | Brass Hanuman Idol in Brass (3 in to 18 in). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates & MOQ. (143) |
| `/products/brass-nandi-idol` | Brass Nandi Idol Wholesale, Pune \| Tara Metals (46) | Brass Nandi Idol in Brass (2 in to 10 in). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates & MOQ. (141) |
| `/products/bronze-statue-decor` | Bronze Statues & Décor Wholesale, Pune \| Tara Metals (52) | Bronze Statues & Décor in Bronze (On request). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates & MOQ. (145) |
| `/products/brass-samai-oil-lamp` | Brass Samai (Oil Lamp) Wholesale, Pune \| Tara Metals (52) | Brass Samai (Oil Lamp) in Brass (8 in to 36 in). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates & MOQ. (147) |
| `/products/brass-diya` | Brass Diya Wholesale, Pune \| Tara Metals (40) | Brass Diya in Brass (1 in to 6 in). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates & MOQ. (134) |
| `/products/copper-brass-kalash` | Kalash (Copper / Brass) Wholesale, Pune \| Tara Metals (53) | Kalash (Copper / Brass) in Copper / Brass (250 ml to 2 L). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates &… (153) |
| `/products/brass-pooja-thali-set` | Brass Pooja Thali Set Wholesale, Pune \| Tara Metals (51) | Brass Pooja Thali Set in Brass (8 in to 12 in). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates & MOQ. (146) |
| `/products/brass-pooja-bell` | Brass Pooja Ghanti (Bell) Wholesale, Pune \| Tara Metals (55) | Brass Pooja Ghanti (Bell) in Brass (4 in to 10 in). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates & MOQ. (150) |
| `/products/copper-panchpatra-set` | Copper Panchpatra & Achamani Wholesale, Pune \| Tara Metals (58) | Copper Panchpatra & Achamani in Copper (Small, Medium, Large). Wholesale & bulk orders from Tara Metals, Guruwar Peth, Pune. Enquire on WhatsApp for rates… (155) |

## 3. Technical SEO (implemented)

| Item | Status |
|---|---|
| `sitemap.xml` (44 URLs, priorities, change frequency) | ✅ `src/app/sitemap.ts` |
| `robots.txt` → sitemap | ✅ `src/app/robots.ts` |
| Static generation for all pages (fast TTFB) | ✅ `generateStaticParams`, `dynamicParams = false` |
| Image optimisation (AVIF/WEBP) for local photos | ✅ next/image |
| Font loading without layout shift | ✅ next/font with `display: swap` |
| Mobile-first responsive layout, tested at 390px | ✅ |
| Security headers (nosniff, referrer, frame, permissions) | ✅ `next.config.mjs` |
| Web manifest + SVG favicon | ✅ |
| Google Search Console verification via env | ✅ `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` |
| GA4 + `whatsapp_enquiry` event | ✅ (enable with `NEXT_PUBLIC_GA_ID`) |

## 4. Structured data (JSON-LD, implemented)

| Schema | Where | Purpose |
|---|---|---|
| `Store` + `WholesaleStore` (LocalBusiness) | every page | name, address, geo, hours, phone, GSTIN (taxID), area served, languages |
| `WebSite` | every page | site entity |
| `BreadcrumbList` | all inner pages | breadcrumb trail in results |
| `FAQPage` | /faqs | FAQ understanding |
| `ItemList` | /products | catalogue list |
| `Product` | each product page | entity understanding (no price → not eligible for price rich results, by design) |

Validate after launch at https://search.google.com/test/rich-results and https://validator.schema.org.
⚠️ Update `geo` (lat/lng) in `src/lib/site.ts` from the exact Google Maps pin.

## 5. Local SEO: do these in week 1

**Google Business Profile** (highest impact)
1. Claim or verify the listing behind the Maps link (`maps.app.goo.gl/yfXDtyeQkyPu7uuaA`).
2. Primary category: **Wholesaler** or **Kitchen supply store**. Secondary: *Brass supplier*, *Religious goods store*, *Gift shop*, *Utensil store*.
3. Name exactly as on signboard and website (consistent **NAP**: Name, Address, Phone).
4. Add website URL, WhatsApp number, hours, and products (use the same 4 categories).
5. Upload 20+ real photos: shop front, interior, product shelves, packing.
6. Ask happy buyers for reviews. Reply to every review.
7. Post weekly: new stock, festival sets (Ganesh Chaturthi, Navratri, Diwali, wedding season).

**Citations (same NAP everywhere):** IndiaMART (existing, add website link), JustDial, TradeIndia, Sulekha, Facebook Page, Instagram bio, Bing Places, Apple Business Connect.

## 6. Content plan (Phase 3, months 2–3)

Add a `/guides` section (simple MDX pages). Suggested first 6 articles:
1. Brass vs Copper vs Kansa: a buyer's guide for retailers
2. What is kalai (tin coating) and when to re-tin brass and copper cookware
3. Diwali corporate gift ideas in brass and copper (with MOQ and lead times)
4. How to clean and store brass idols and lamps
5. Choosing a samai: sizes and styles for homes, temples and stages
6. Wedding return gifts in kansa and copper: quantity planning guide

Each article: 800–1,200 words, one primary keyword, links to 3–5 product pages, ends with a WhatsApp CTA. Avoid medical claims.

## 7. Off-page

* Link the website from IndiaMART, GBP, Instagram/Facebook bios and WhatsApp Business profile.
* Ask supplier and partner businesses (gift companies, temple trusts) for a "where we source" link.
* List in Pune business directories and local trade association pages.

## 8. Measurement

| Tool | What to watch | Frequency |
|---|---|---|
| Search Console | impressions & clicks by query, indexed pages, errors | weekly for first month, then monthly |
| GA4 | `whatsapp_enquiry` events by page and product | monthly |
| GBP Insights | calls, direction requests, website clicks | monthly |
| WhatsApp | ask new buyers "how did you find us?" | always |

## 9. Launch SEO checklist

- [ ] Set `NEXT_PUBLIC_SITE_URL` to the final domain before the production build
- [ ] Verify Search Console (env token) and submit `/sitemap.xml`
- [ ] Request indexing for Home, Products, Bulk Orders
- [ ] Update GBP website link to the new domain
- [ ] Test rich results for Home, /faqs and one product page
- [ ] Replace placeholder art with real photos (better image search and trust)
