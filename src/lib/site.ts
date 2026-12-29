/**
 * Single source of truth for business details.
 * Edit here (or via .env) — every page, the footer, JSON-LD schema,
 * sitemap and WhatsApp links read from this file.
 *
 * ⚠ Items marked VERIFY came from public listings (IndiaMART) and must be
 *   confirmed with Tarakant before launch.
 */

const env = (key: string, fallback = ""): string => {
  const v = process.env[key];
  return v && v.trim() !== "" ? v.trim() : fallback;
};

export const site = {
  name: "TARA METAL",
  legalName: "TARA METAL", // VERIFY: exact registered firm name (IndiaMART lists "TARA METAL")
  tagline: "Wholesale Brass, Copper & Kansa — from the heart of Pune",
  shortDescription:
    "TARA METAL (Tarakant) is a Pune-based B2B wholesaler and supplier of brass, copper and kansa (bronze) utensils, cookware, idols, lamps and pooja essentials for retailers, gifting companies, temples, caterers and hotels.",
  owner: "Tarakant", // VERIFY: full name and title for About page
  /** Other names people search for: the logo says Tarakant and the domain is tarakant.com. */
  alternateNames: ["Tarakant", "Tarakant Metal", "Tara Metals", "Tarakant Metals Pune", "तारा मेटल", "ताराकांत"],
  foundingYear: "2000",
  url: env("NEXT_PUBLIC_SITE_URL", "https://www.tarakant.com").replace(/\/$/, ""),

  // One number for both WhatsApp (quotes & enquiries) and calls, as requested by the client.
  whatsappNumber: env("NEXT_PUBLIC_WHATSAPP_NUMBER", "919225526877"),
  whatsappDisplay: env("NEXT_PUBLIC_WHATSAPP_DISPLAY", "+91-9225526877"),
  phoneDisplay: env("NEXT_PUBLIC_PHONE_DISPLAY", "+91-9225526877"),
  phoneE164: "+" + env("NEXT_PUBLIC_PHONE_NUMBER", "919225526877"),
  email: env("NEXT_PUBLIC_EMAIL", "sales@tarametals.in"), // VERIFY

  // The address and hours are also written in Marathi and Hindi in src/data/local-home.ts.
  address: {
    // VERIFY against Google Maps listing
    street: "83/84, Guruwar Peth",
    locality: "Pune",
    region: "Maharashtra",
    postalCode: "411042",
    country: "IN",
    countryName: "India",
  },
  geo: { lat: 18.5095017, lng: 73.859416 }, // From the "TARA METAL" Google Maps listing pin
  gstin: "27AAMFT5115F1Z5", // VERIFY (from IndiaMART listing)
  hours: [
    // VERIFY
    { days: "Monday – Saturday", time: "9:30 AM – 8:00 PM", schema: "Mo-Sa 09:30-20:00" },
    { days: "Sunday", time: "Closed", schema: "" },
  ],

  mapsUrl: env("NEXT_PUBLIC_GOOGLE_MAPS_URL", "https://maps.app.goo.gl/yfXDtyeQkyPu7uuaA"),
  // Shows the "TARA METAL" Google listing (name, address, rating) pinned at the shop.
  mapsEmbedSrc: env(
    "NEXT_PUBLIC_GOOGLE_MAPS_EMBED_SRC",
    "https://maps.google.com/maps?q=Tara%20Metal%2C%20Guruwar%20Peth%2C%20Pune&ll=18.5095017,73.859416&z=17&output=embed"
  ),

  social: {
    instagram: env("NEXT_PUBLIC_INSTAGRAM_URL"),
    facebook: env("NEXT_PUBLIC_FACEBOOK_URL"),
    youtube: env("NEXT_PUBLIC_YOUTUBE_URL"),
    indiamart: env("NEXT_PUBLIC_INDIAMART_URL", "https://m.indiamart.com/tara-metal"),
  },

  gaId: process.env.NEXT_PUBLIC_GA_ID?.trim() ?? (process.env.VERCEL_ENV === "production" ? "G-4KT8EMV4TK" : ""),
  googleVerification: env("NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION"),
} as const;

export const fullAddress = `${site.address.street}, ${site.address.locality}, ${site.address.region} ${site.address.postalCode}, ${site.address.countryName}`;

export const mainNav = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/products", label: "Our Products" },
  { href: "/gallery", label: "Gallery" },
  { href: "/faqs", label: "FAQs" },
  { href: "/contact", label: "Contact" },
] as const;

export const legalNav = [
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-and-conditions", label: "Terms & Conditions" },
  { href: "/refund-and-cancellation", label: "Refund & Cancellation" },
  { href: "/shipping-policy", label: "Shipping & Delivery" },
] as const;

/** Date shown on legal pages. Update when policies change. */
export const POLICY_UPDATED = "25 November 2026";
