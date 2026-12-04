import { stock } from "./images";

/**
 * Real Tarakant / Tara Metals product photography (sourced from the brand's
 * own Instagram catalogue), replacing the generic Pexels stock in lib/images.ts.
 */

export type RealPhoto = { src: string; alt: string };

/** Clean, caption-free shots for the hero band — nothing with baked-in text. */
export const heroPhotos: RealPhoto[] = [
  { src: "/images/real/antique-copper-vase.jpg", alt: "Antique-finish copper vase with hand-engraved floral band" },
  { src: "/images/real/copper-glasses-pair.jpg", alt: "Hammered copper drinking glasses with brass bases" },
  { src: "/images/real/copper-bottle-elephant-engraving.jpg", alt: "Copper bottle hand-engraved with a traditional elephant motif" },
  { src: "/images/real/brass-cow-calf-idols.jpg", alt: "Brass cow and calf idols in three sizes, lit by diyas" },
  { src: "/images/real/copper-pitcher-brass-handle.jpg", alt: "Hammered copper water pitcher with a brass handle" },
  { src: "/images/real/copper-pitcher-with-lid.jpg", alt: "Copper water pitcher with its lid set beside it" },
  { src: "/images/real/copper-jug-classic.jpg", alt: "Classic hammered copper jug with brass handle and base" },
  { src: "/images/real/copper-jug-lid-side.jpg", alt: "Copper jug shown with its hammered lid resting alongside" },
];

/**
 * Full-bleed rich photography (zero white-background cutouts) for the 3D Endless
 * corridor hero, alternating left/right like Tailoring Turba's showcase.
 */
export const corridorPhotos: RealPhoto[] = [
  { src: "/images/real/antique-copper-vase.jpg", alt: "Antique-finish copper vase with hand-engraved floral band" },
  { src: "/images/real/copper-jug-lid-side.jpg", alt: "Mughlai hammered copper jug and glass set" },
  { src: "/images/real/copper-bottle-elephant-engraving.jpg", alt: "Copper bottle hand-engraved with a traditional elephant motif" },
  { src: "/images/real/brass-cow-calf-idols.jpg", alt: "Brass cow and calf idols lit by diyas" },
  { src: "/images/real/copper-glasses-pair.jpg", alt: "Hammered copper drinking glasses with brass bases" },
  { src: stock.heroLamps.src, alt: stock.heroLamps.alt },
  { src: stock.ganesha.src, alt: stock.ganesha.alt },
  { src: stock.brassLamp.src, alt: stock.brassLamp.alt },
  { src: stock.artisan.src, alt: stock.artisan.alt },
  { src: stock.diyas.src, alt: stock.diyas.alt },
];

export const metalsGuidePhoto: RealPhoto = {
  src: "/images/real/copper-pot-rooted-in-tradition.jpg",
  alt: "Hand holding a hand-painted copper pot with traditional motifs",
};
