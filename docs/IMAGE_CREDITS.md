# Image Credits

## Tarakant's own photos (real)
`public/images/real/` and two gallery photos (`public/images/gallery/corporate-gift-set.jpg`, `public/images/gallery/kansa-thali-set.jpg`) come from Tarakant's own Instagram catalogue, supplied by the client. The two gallery photos are the original social-media graphics, so they carry the Tarakant logo and a caption.

## AI-generated product photos
`public/images/products/photos/*.jpg` are AI-generated photorealistic renders (prompts in `docs/PRODUCT-PHOTO-PROMPTS.md`). They show typical items, **not** photographs of Tara Metals' actual stock. The gallery reuses four of them: brass kadhai, copper handi, Ganesh-Lakshmi set and copper & brass kalash. Replace them with real photos when available.

## Original artwork (owned by the project)
The `.svg` files in `public/images/products/`, `public/images/gallery/` and `public/images/brand/`, and `src/app/icon.svg`, are original illustrations made for this website. Every product and gallery tile now has a photo, so these are only a fallback if a photo fails to load.

## Stock photography — Pexels
Used under the Pexels License (free for commercial use, no attribution required; credit given here as good practice). Photos are loaded from `images.pexels.com`. If one becomes unavailable, the site automatically shows the matching placeholder.

| Where used | Pexels photo page |
|---|---|
| Home hero (lamps) | https://www.pexels.com/photo/ceremonial-brass-oil-lamps-with-flames-33853980/ |
| Home hero, gallery (Ganesha) | https://www.pexels.com/photo/brown-lord-ganesha-figurine-2430288/ |
| Product: Brass Ganesha Idol | https://www.pexels.com/photo/brass-colored-lord-ganesha-figurine-2280845/ |
| Product: Brass Hanuman Idol, gallery | https://www.pexels.com/photo/intricate-brass-hanuman-statue-in-bengaluru-33799080/ |
| Product: Brass Balaji / Vitthal Idol, gallery | https://www.pexels.com/photo/lord-vishnu-golden-brass-12556091/ |
| Product: Brass Samai | https://www.pexels.com/photo/brass-oil-lamp-decor-9743110/ |
| About, gallery (brass lamp) | https://www.pexels.com/photo/traditional-indian-brass-oil-lamp-display-34899896/ |
| Product: Brass Diya, Bulk Orders, gallery | https://www.pexels.com/photo/lighted-diya-beside-the-flowers-6213685/ |
| Product: Copper Jug, About, gallery | https://www.pexels.com/photo/handcrafted-copper-jugs-from-gaziantep-market-37061312/ |
| Home metals guide | https://www.pexels.com/photo/traditional-indian-kitchen-with-earthenware-and-utensils-32048482/ |
| Gallery (copper cookware) | https://www.pexels.com/photo/old-fashioned-copper-baking-pans-hanging-on-wall-in-kitchen-10397050/ |
| About, gallery (artisan) | https://www.pexels.com/photo/tinsmith-at-work-in-his-shop-16041153/ |
| Registry (unused by default) | https://www.pexels.com/photo/close-up-photography-of-brass-bowls-3544171/ |

Pexels photo 39521 (copper cooking pot) now returns 404 and is no longer used. `stock.copperPot` in `src/lib/images.ts` still points to it, but nothing references that entry.

⚠️ Stock photos show *similar* items, not Tara Metals' actual stock. Product pages carry a "photos are representative" note. Replace them with your own photos as soon as possible.

Competitors' product photos were **not** used: they're copyrighted.
