/** Fixed photo spots on the website the owner can fill from /admin/photos. Category spots are added per category. */
export type Slot = { id: string; label: string; shape: "square" | "tall" | "wide" | "round" };
export type TextField = { key: string; label: string; default: string };
export type SlotGroup = { title: string; where: string; href: string; size?: string; slots: Slot[]; texts?: TextField[] };

export const fixedGroups: SlotGroup[] = [
  {
    title: "Products in Spotlight",
    where: "Home page",
    href: "/",
    size: "Tall photo, 900 × 1600",
    texts: [
      { key: "spotlight-heading", label: "Section heading", default: "Products in Spotlight" },
      { key: "spotlight-1", label: "Photo 1 title", default: "Hammered Copper Glasses" },
      { key: "spotlight-2", label: "Photo 2 title", default: "Engraved Copper Bottle" },
      { key: "spotlight-3", label: "Photo 3 title", default: "Brass Cow & Calf" },
      { key: "spotlight-4", label: "Photo 4 title", default: "Hammered Copper Jug" },
      { key: "spotlight-5", label: "Photo 5 title", default: "Antique Copper Vase" },
    ],
    slots: [
      { id: "spotlight-1", label: "Hammered Copper Glasses", shape: "tall" },
      { id: "spotlight-2", label: "Engraved Copper Bottle", shape: "tall" },
      { id: "spotlight-3", label: "Brass Cow & Calf", shape: "tall" },
      { id: "spotlight-4", label: "Hammered Copper Jug", shape: "tall" },
      { id: "spotlight-5", label: "Antique Copper Vase", shape: "tall" },
    ],
  },
  {
    title: "From Our Journal",
    where: "Home page",
    href: "/",
    size: "Square photo, 1200 × 1200",
    texts: [
      { key: "journal-heading", label: "Section heading", default: "From Our Journal" },
      { key: "journal-1", label: "Card 1 title", default: "Caring for copper: keeping the shine without harsh chemicals" },
      { key: "journal-2", label: "Card 2 title", default: "Why copper vessels are traditionally used to store water" },
      { key: "journal-3", label: "Card 3 title", default: "Choosing a brass idol for your home mandir" },
    ],
    slots: [
      { id: "journal-1", label: "Caring for copper", shape: "square" },
      { id: "journal-2", label: "Why copper vessels", shape: "square" },
      { id: "journal-3", label: "Choosing a brass idol", shape: "square" },
    ],
  },
  {
    title: "Three-metal dish",
    where: "Home page and About page",
    href: "/about",
    size: "Square photo, 1200 × 1200, item in the centre",
    texts: [
      { key: "legacy-heading", label: "Heading next to the dish", default: "products crafted by professional artisans" },
      { key: "legacy-subheading", label: "Subheading next to the dish", default: "Makers of premium kitchen essentials since 2000" },
    ],
    slots: [{ id: "dish", label: "Dish", shape: "round" }],
  },
  {
    title: "About page",
    where: "About page",
    href: "/about",
    size: "Big photo 1600 × 1000, small ones 1200 × 1200",
    slots: [
      { id: "about-1", label: "Big photo", shape: "wide" },
      { id: "about-2", label: "Small photo, left", shape: "square" },
      { id: "about-3", label: "Small photo, right", shape: "square" },
    ],
  },
];

/** Home page headings without a photo of their own, plus two photo spots further down the site. */
fixedGroups.unshift({
  title: "Home page headings",
  where: "Home page",
  href: "/",
  slots: [],
  texts: [
    { key: "hero-heading", label: "Big heading on the top banner", default: "Brass, Copper & Kansa" },
    { key: "shop-heading", label: "Shop section heading", default: "Bulk Orders Only" },
    { key: "shop-subheading", label: "Shop section line below", default: "Select from our range of premium products" },
    { key: "categories-heading", label: "Categories heading", default: "Everything TARA METAL Offers" },
    { key: "reviews-heading", label: "Reviews heading", default: "Customers Are Saying" },
    { key: "buyers-heading", label: "Who we supply heading", default: "Crafted for homes, temples & businesses" },
    { key: "steps-heading", label: "How it works heading", default: "From our store to your doorstep" },
    { key: "faq-heading", label: "Questions heading", default: "Common questions" },
    
  ],
});
fixedGroups.push(
  {
    title: "Metals guide",
    where: "Home page",
    href: "/",
    size: "Wide photo, 1600 × 1200",
    texts: [{ key: "metals-heading", label: "Heading", default: "Cook in brass, Eat in kansa, & Drink from copper" }],
    slots: [{ id: "metals-guide", label: "Photo", shape: "wide" }],
  },
  {
    title: "Bulk orders page",
    where: "Bulk orders page",
    href: "/bulk-orders",
    size: "Wide photo, 1600 × 1200",
    slots: [{ id: "bulk-orders", label: "Gifting photo", shape: "wide" }],
  },
);

/** Every editable heading with its built-in wording. */
export const textDefaults: Record<string, string> = Object.fromEntries(fixedGroups.flatMap((g) => g.texts ?? []).map((t) => [t.key, t.default]));

export const PLACEHOLDER = "/placeholder.svg";
