/**
 * Stock photography (Pexels — free for commercial use, no attribution required;
 * credits are kept in docs/IMAGE_CREDITS.md as good practice).
 *
 * Every remote photo has an on-brand SVG fallback in /public/images so the site
 * never shows a broken image. Replace these with TARA METAL's own product and
 * shop photos before launch — real photos convert far better for B2B buyers.
 */

export const pexels = (_id: number, _w = 1400) => "/placeholder.svg";
export const pexelsOriginal = (id: number, w = 1400) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

export const stock = {
  heroLamps: { src: pexels(33853980, 1800), fallback: "/images/gallery/showroom.svg", alt: "Brass oil lamps lit during an aarti ceremony" },
  ganesha: { src: pexels(2430288), fallback: "/images/products/idol-ganesha.svg", alt: "Brass Ganesha idol with marigold garlands" },
  brassLamp: { src: pexels(34899896), fallback: "/images/products/samai.svg", alt: "Traditional Indian brass oil lamp" },
  diyas: { src: pexels(6213685), fallback: "/images/products/diya.svg", alt: "Brass diyas with flowers" },
  copperPot: { src: pexels(39521), fallback: "/images/products/copper-handi.svg", alt: "Copper cooking pot on a wooden table" },
  copperWall: { src: pexels(10397050), fallback: "/images/products/patila.svg", alt: "Copper pans hanging on a kitchen wall" },
  indianKitchen: { src: pexels(32048482), fallback: "/images/gallery/bulk-stock.svg", alt: "Traditional Indian kitchen with metal utensils" },
  copperJugs: { src: pexels(37061312), fallback: "/images/products/jug.svg", alt: "Handcrafted copper jugs" },
  artisan: { src: pexels(16041153), fallback: "/images/gallery/packing.svg", alt: "Metal artisan at work in a workshop" },
  brassBowls: { src: pexels(3544171), fallback: "/images/products/katori.svg", alt: "Antique brass bowls" },
  vishnu: { src: pexels(12556091), fallback: "/images/products/idol-vitthal.svg", alt: "Brass idol of Lord Vishnu" },
  hanuman: { src: pexels(33799080), fallback: "/images/products/idol-hanuman.svg", alt: "Brass Hanuman statue" },
} as const;

export type StockKey = keyof typeof stock;
