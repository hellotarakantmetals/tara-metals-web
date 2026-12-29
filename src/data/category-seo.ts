/**
 * Search text for each category page (/category/<slug>).
 *
 * Written for three kinds of search:
 *  - Google (SEO): the title, description and keywords people type, including Hindi and Marathi words
 *    written in English letters (pital, tamba, kansa, samai, bhandi), because many buyers search that way.
 *  - Answer boxes and voice search (AEO): every FAQ starts with a direct answer in the first sentence.
 *  - AI assistants (GEO): plain facts (what it is, which metal, who buys it, where we are) that can be quoted as-is.
 *
 * Only facts the business has confirmed are used: Guruwar Peth, Pune; trading since 2000; wholesale with quotes on
 * WhatsApp; GST invoices; dispatch across India; kalai (tin lining) on brass and copper cookware.
 * A category added later in the admin without an entry here gets a sensible generated text (see categorySeo()).
 */

import { categoryNames, type LocalNames } from "./search-terms";

export type CategorySeo = {
  title: string;
  description: string;
  h1: string;
  intro: string[];
  keywords: string[];
  faqs: { q: string; a: string }[];
  /** What one product here is, for categories whose product names don't say it ("PARAM JYOTI" is a Brass Diya). */
  itemName?: string;
  /** Marathi and Hindi names, shown on the page. Filled in from search-terms.ts. */
  names?: LocalNames;
};

const base: Record<string, CategorySeo> = {
  "brass-samai": {
    title: "Brass Samai Wholesale in Pune | Pital Samai & Oil Lamps",
    description: "Brass samai (pital samai) oil lamps for pooja, festivals, temples and gifting. Wholesale from TARA METAL, Guruwar Peth, Pune. Get a quote on WhatsApp.",
    h1: "Brass Samai (Oil Lamps)",
    intro: [
      "A samai is the traditional standing oil lamp of Maharashtra, lit for daily pooja, festivals like Diwali and Gudi Padwa, weddings and temple aarti. Ours are made of solid brass (pital), so they hold their shine and last for generations.",
      "TARA METAL supplies brass samai in wholesale quantities to pooja shops, temples, gift companies and retailers from our store in Guruwar Peth, Pune. The range includes Kashi, Kerala, Mor (peacock), Murga, Kalash and hammered designs. Send us the sizes and quantities you need on WhatsApp and we reply with a quote.",
    ],
    itemName: "Brass Samai",
    keywords: ["brass samai", "pital samai", "brass samai price", "pital samai price", "brass samai Pune", "brass samai wholesale", "Kerala samai brass", "Kashi samai", "brass oil lamp for pooja", "samai diva", "brass deep stand"],
    faqs: [
      { q: "What is the price of a brass samai?", a: "The price depends on the size, weight and design of the samai and on the day's brass rate. Send TARA METAL the design and quantity on WhatsApp and we reply with the current wholesale price." },
      { q: "Which brass samai designs do you have?", a: "TARA METAL stocks Kashi, Kerala (South Indian), Mor (peacock), Murga, Kalash, lotus and hammered samai designs, from small to large. Each product page lists its sizes." },
      { q: "What is a brass samai used for?", a: "A brass samai is a standing oil lamp lit during daily pooja, festivals, weddings and temple aarti. It is filled with oil or ghee and cotton wicks." },
      { q: "Do you sell brass samai in bulk?", a: "Yes. TARA METAL is a wholesaler in Guruwar Peth, Pune, and supplies brass samai in bulk to shops, temples and gifting companies. Message us on WhatsApp for a quote." },
    ],
  },
  "brass-diya": {
    title: "Brass Diya Wholesale in Pune | Pital Diya for Pooja & Diwali",
    description: "Brass diyas (pital diya) for aarti, Diwali, mandir and gifting. Bulk supply from TARA METAL, Guruwar Peth, Pune, with dispatch across India.",
    h1: "Brass Diya",
    intro: [
      "Brass diyas are small oil lamps used for aarti, the mandir at home and festivals like Diwali. Unlike clay diyas they can be cleaned and reused every year, which is why many families and temples prefer brass.",
      "We supply brass diyas in wholesale quantities for pooja shops, temples, corporate Diwali gifts and wedding return gifts. Designs include nandadeep, kuber deep, kamakshi diya, pyali deep, devdas diya, lotus and peacock diyas, and aarti diyas with a handle. Get a quote on WhatsApp with the design and quantity you need.",
    ],
    itemName: "Brass Diya",
    keywords: ["brass diya", "pital diya", "pital diva", "brass diya wholesale", "brass diya wholesale in Pune", "brass diya price", "brass nandadeep", "kuber diya brass", "kamakshi diya brass", "pyali diya brass", "brass diya for pooja", "Diwali brass diya bulk", "brass deepak", "brass niranjan"],
    faqs: [
      { q: "What is the difference between a nandadeep and a samai?", a: "A nandadeep is a small lamp kept burning continuously in front of the deity. A samai is a tall standing lamp that holds several wicks. TARA METAL supplies both in brass." },
      { q: "What is the wholesale price of brass diyas?", a: "The price depends on the design, size and quantity and on the day's brass rate. Send TARA METAL the design and quantity on WhatsApp and we reply with the current wholesale price." },
      { q: "Are brass diyas better than clay diyas?", a: "Brass diyas last for years and can be cleaned and reused, while clay diyas are usually used once. Brass is also preferred for daily aarti in the home mandir." },
      { q: "Can I order brass diyas for Diwali gifting?", a: "Yes. TARA METAL supplies brass diyas in bulk for Diwali and corporate gifting. Share the quantity on WhatsApp and we will confirm price and dispatch time." },
    ],
  },
  "brass-decor": {
    title: "Brass Decor Items Wholesale in Pune | Brass Home Decor",
    description: "Brass décor for the home, mandir and gifting: urli, showpieces and decorative brassware. Wholesale from TARA METAL, Guruwar Peth, Pune.",
    h1: "Brass Decor",
    intro: [
      "Brass décor brings a warm, traditional look to homes, offices, temples and hotels. Pieces like urlis, showpieces and decorative bowls are also popular as festive and corporate gifts.",
      "TARA METAL supplies brass décor items in wholesale quantities from Guruwar Peth, Pune, to décor stores, interior designers and gifting companies. Ask for the current range on WhatsApp.",
    ],
    keywords: ["brass decor", "brass home decor", "brass urli", "brass showpiece", "brass decor wholesale Pune", "brass gift items"],
    faqs: [
      { q: "How do I keep brass décor shining?", a: "Wipe brass décor with a soft dry cloth. When it darkens, clean it with a paste of lemon and salt or tamarind, rinse and dry it fully." },
      { q: "Do you supply brass décor to interior designers?", a: "Yes. We supply brass décor in bulk to interior designers, décor stores and hotels. Send your requirement on WhatsApp for a quote." },
    ],
  },
  "brass-utensils": {
    title: "Brass Utensils Wholesale in Pune | Pital Bartan & Bhandi",
    description: "Brass utensils (pital bartan / pitalachi bhandi) for the kitchen and table: masala dabba, ladles, ghee pots. Wholesale from TARA METAL, Pune.",
    h1: "Brass Utensils",
    intro: [
      "Brass (pital) is an alloy of copper and zinc that has been used in Indian kitchens for centuries. Brass utensils like the masala dabba, ghee pot and serving ladles are long-lasting, easy to polish and look beautiful on the table.",
      "TARA METAL is a brass utensils wholesaler in Guruwar Peth, Pune, supplying retailers, caterers, hotels and gifting companies since 2000. Pick the items you need and get a quote on WhatsApp.",
    ],
    keywords: ["brass utensils", "pital bartan", "pital bhandi", "pitalachi bhandi", "pital bhandi set", "pital bartan price per kg", "brass utensils wholesale Pune", "brass utensils shop Pune", "brass kitchen utensils", "brass masala dabba"],
    faqs: [
      { q: "Is it safe to use brass utensils?", a: "Yes, for serving and storing dry items. For cooking, especially sour or salty food, brass vessels should have kalai (tin lining) on the inside, which we supply on our brass cookware." },
      { q: "Where can I buy brass utensils wholesale in Pune?", a: "TARA METAL sells brass utensils wholesale from its store at 83/84 Guruwar Peth, Pune, and dispatches orders across India. Quotes are given on WhatsApp." },
    ],
  },
  "copper-matka-drum": {
    title: "Copper Matka & Water Drum Wholesale | Tambyacha Matka Pune",
    description: "Copper matkas and copper water drums with tap for storing drinking water. Wholesale from TARA METAL, Guruwar Peth, Pune. Quotes on WhatsApp.",
    h1: "Copper Matka / Water Drum",
    intro: [
      "A copper matka or water drum stores drinking water in pure copper (tamba). Keeping water in copper overnight is a traditional Indian practice, and drums with a tap make it easy to use in homes, offices and temples.",
      "TARA METAL supplies copper matkas and water drums in wholesale quantities from Pune. Tell us the capacity and quantity on WhatsApp and we will send a quote.",
    ],
    keywords: ["copper matka", "copper water drum", "copper water dispenser", "tambyacha matka", "copper matka with tap", "copper water pot wholesale"],
    faqs: [
      { q: "How long should water be kept in a copper matka?", a: "Traditionally, water is stored in a copper vessel for 6 to 8 hours, usually overnight, before drinking." },
      { q: "How do I clean a copper water drum?", a: "Empty it, scrub the inside with lemon and salt or a mild cleaner, rinse well and let it dry before refilling." },
    ],
  },
  "copper-bottles": {
    title: "Copper Water Bottles Wholesale in Pune | Pure Copper Bottle",
    description: "Pure copper water bottles, plain and hand-engraved, for daily use and corporate gifting. Bulk supply from TARA METAL, Pune. Quote on WhatsApp.",
    h1: "Copper Bottles",
    intro: [
      "A copper water bottle lets you drink water stored in pure copper (tamba) through the day. Plain and engraved bottles are among the most popular corporate and festive gifts in India.",
      "TARA METAL supplies copper bottles in bulk to retailers and gifting companies from Guruwar Peth, Pune, with dispatch across India. Ask on WhatsApp for designs, quantities and prices.",
    ],
    keywords: ["copper water bottle", "copper bottle", "pure copper bottle", "copper bottle wholesale", "copper bottle corporate gift", "tamba bottle", "copper bottle Pune"],
    faqs: [
      { q: "Is drinking water from a copper bottle good for health?", a: "Storing water in copper is a long-standing Ayurvedic practice. Use plain water only, not juice or lemon water, and clean the bottle regularly." },
      { q: "Can I order copper bottles for corporate gifting?", a: "Yes. TARA METAL supplies copper bottles in bulk for corporate and festive gifting. Message us on WhatsApp with the quantity." },
    ],
  },
  "copper-storage-jars": {
    title: "Copper Storage Jars Wholesale | Copper Kitchen Containers",
    description: "Copper storage jars and containers for the kitchen and gifting. Wholesale from TARA METAL, Guruwar Peth, Pune. Get a quote on WhatsApp.",
    h1: "Copper Storage Jars",
    intro: [
      "Copper storage jars keep dry groceries, spices and grains while adding a traditional look to the kitchen. They are also a popular housewarming and festive gift.",
      "We supply copper storage jars in wholesale quantities from Pune. Share the sizes and quantity on WhatsApp for a quote.",
    ],
    keywords: ["copper storage jar", "copper container", "copper kitchen jar", "copper storage wholesale", "copper jar with lid"],
    faqs: [
      { q: "What can I store in copper jars?", a: "Copper jars are best for dry items like grains, pulses, sugar and dry spices. Avoid storing pickles, curd or sour foods in copper." },
      { q: "Do you supply copper jars in bulk?", a: "Yes. TARA METAL supplies copper storage jars in bulk from Pune. Send your requirement on WhatsApp." },
    ],
  },
  "all-in-kansa": {
    title: "Kansa (Bronze) Utensils Wholesale in Pune | Thali, Katori, Kadhai",
    description: "Kansa (bronze, bell metal) thali sets, katoris, glasses and kadhai. Wholesale from TARA METAL, Guruwar Peth, Pune. Kashachi bhandi, quotes on WhatsApp.",
    h1: "Kansa Utensils (Bronze)",
    intro: [
      "Kansa, also called bell metal or bronze, is an alloy of copper and tin. Kansa thalis, katoris and glasses are prized in Ayurveda and in Maharashtrian homes (kashachi bhandi), and kansa is generally used without kalai.",
      "TARA METAL supplies kansa thali sets, katoris, glasses and kadhais in wholesale quantities from Guruwar Peth, Pune, for retailers, gifting and weddings. Get a quote on WhatsApp.",
    ],
    keywords: ["kansa utensils", "kansa utensils price", "kansa thali", "kansa thali set", "bronze utensils", "bronze utensils price per kg", "bronze utensils Pune", "bell metal utensils", "kashachi bhandi", "kansa katori", "kansa ke bartan"],
    faqs: [
      { q: "What is the price of kansa utensils?", a: "Kansa is priced by weight and finish and by the day's metal rate, so the price changes. Send TARA METAL the item and quantity on WhatsApp for the current wholesale price." },
      { q: "What is kansa metal?", a: "Kansa is bronze, also called bell metal: an alloy of copper and tin. It has been used for Indian dining ware for centuries." },
      { q: "Does kansa need kalai (tin lining)?", a: "No. Kansa thalis, katoris and glasses are generally used without kalai. Brass and copper cooking vessels are the ones that need kalai." },
      { q: "Where can I buy kansa utensils wholesale?", a: "TARA METAL supplies kansa utensils wholesale from Guruwar Peth, Pune, with dispatch across India. Ask for a quote on WhatsApp." },
    ],
  },
  "copper-utensils": {
    title: "Copper Utensils Wholesale in Pune | Tamba Glass, Lota & Kalash",
    description: "Copper utensils (tambyachi bhandi) — copper glasses, jugs, lota, kalash and panchpatra. Wholesale from TARA METAL, Guruwar Peth, Pune.",
    h1: "Copper Utensils",
    intro: [
      "Pure copper (tamba) utensils are used for drinking water and for pooja. Copper glasses, jugs, lotas, kalash and panchpatra are everyday items in Indian homes and temples.",
      "TARA METAL is a copper utensils wholesaler in Guruwar Peth, Pune, supplying shops, temples, caterers and gifting companies since 2000. Pick your items and get a quote on WhatsApp.",
    ],
    keywords: ["copper utensils", "tambyachi bhandi", "tambe ke bartan", "tamba bartan price", "copper utensils wholesale Pune", "copper utensils shop in Pune", "copper glass", "copper lota", "copper kalash", "copper panchpatra"],
    faqs: [
      { q: "Where can I buy copper utensils wholesale in Pune?", a: "TARA METAL sells copper utensils wholesale from its store at 83/84 Guruwar Peth, Pune, and dispatches orders across India. Ask for the current rate on WhatsApp." },
      { q: "Which copper utensils are used for pooja?", a: "The kalash, lota, panchpatra with achamani and copper plates are the main copper utensils used in pooja." },
      { q: "Can copper utensils be used for cooking?", a: "Copper is used mainly for water and pooja. Copper cookware for cooking should be tin-lined (kalai) on the inside." },
    ],
  },
  "brass-agardan": {
    title: "Brass Agardan Wholesale | Brass Incense Stick Holder Pune",
    description: "Brass agardan (incense stick holders) for pooja and the home mandir. Wholesale from TARA METAL, Guruwar Peth, Pune. Quotes on WhatsApp.",
    h1: "Brass Agardan (Incense Holder)",
    intro: [
      "An agardan holds agarbatti (incense sticks) during pooja and catches the ash. Brass agardans are durable, easy to clean and suit every home mandir.",
      "We supply brass agardans in wholesale quantities to pooja shops and gifting companies from Pune. Get a quote on WhatsApp.",
    ],
    keywords: ["brass agardan", "agarbatti stand", "brass incense holder", "agarbatti holder brass", "brass agardan wholesale"],
    faqs: [
      { q: "What is an agardan?", a: "An agardan is a stand that holds incense sticks (agarbatti) during pooja and collects the falling ash." },
      { q: "Do you sell brass agardans in bulk?", a: "Yes, TARA METAL supplies brass agardans in bulk from Pune. Message us on WhatsApp for a quote." },
    ],
  },
  "brass-pancharti-dhooparti-bell": {
    title: "Brass Pancharti, Dhooparti & Pooja Bell Wholesale | Pune",
    description: "Brass pancharti (panch aarti), dhooparti and pooja ghanti (bell) for aarti and the mandir. Wholesale from TARA METAL, Guruwar Peth, Pune.",
    h1: "Brass Pancharti, Dhooparti & Bell",
    intro: [
      "The pancharti (five-wick aarti lamp), dhooparti (for dhoop and camphor) and the pooja ghanti (bell) are used together during aarti in homes and temples across Maharashtra.",
      "TARA METAL supplies brass pancharti, dhooparti and bells in wholesale quantities from Guruwar Peth, Pune, for pooja shops and temples. Get a quote on WhatsApp.",
    ],
    keywords: ["brass pancharti", "panch aarti", "brass dhooparti", "brass pooja bell", "brass ghanti", "aarti set brass", "pooja items wholesale Pune"],
    faqs: [
      { q: "What is a pancharti?", a: "A pancharti, or panch aarti, is a brass aarti lamp with five wicks, waved in front of the deity during aarti." },
      { q: "What is a dhooparti used for?", a: "A dhooparti holds burning dhoop or camphor during aarti, spreading fragrant smoke." },
    ],
  },
  "brass-glass-pooja-articles": {
    title: "Brass & Glass Pooja Articles Wholesale | Pooja Items Pune",
    description: "Brass and glass pooja articles for the home mandir and temples. Wholesale pooja items from TARA METAL, Guruwar Peth, Pune.",
    h1: "Brass & Glass Pooja Articles",
    intro: [
      "Brass and glass pooja articles combine traditional brass with glass for the modern home mandir: lamps, holders and other pooja essentials.",
      "TARA METAL is a pooja items wholesaler in Guruwar Peth, Pune. Send us the items and quantities on WhatsApp for a quote.",
    ],
    keywords: ["pooja articles", "pooja items wholesale Pune", "brass pooja items", "mandir accessories", "pooja samagri brass"],
    faqs: [
      { q: "Do you supply pooja items to shops?", a: "Yes. TARA METAL supplies brass and glass pooja articles in bulk to pooja samagri shops and temples. Ask on WhatsApp for a quote." },
    ],
  },
  "brass-premium-housewares": {
    title: "Premium Brass Housewares Wholesale | Brass Home Essentials",
    description: "Premium brass housewares and kitchen storage for the modern home and gifting. Wholesale from TARA METAL, Guruwar Peth, Pune.",
    h1: "Brass Premium Housewares",
    intro: [
      "Premium housewares for kitchens and dining tables that want a traditional touch, including storage jars and serving pieces. They are popular for housewarming and festive gifts.",
      "We supply premium housewares in wholesale quantities from Pune. Share your requirement on WhatsApp for a quote.",
    ],
    keywords: ["brass housewares", "brass kitchen storage", "premium brass gifts", "brass housewarming gift", "kitchen storage jars wholesale"],
    faqs: [
      { q: "Are these suitable as gifts?", a: "Yes. Premium brass housewares are popular housewarming, wedding and corporate gifts. We supply them in bulk for gifting." },
    ],
  },
  "brass-murti-and-handicrafts": {
    title: "Brass Murti & Idols Wholesale in Pune | Ganesh, Lakshmi, Balaji",
    description: "Brass murtis (idols) of Ganesha, Lakshmi, Krishna, Balaji, Hanuman and Nandi, plus bronze handicrafts. Wholesale from TARA METAL, Pune.",
    h1: "Brass Murti (Idols) & Handicrafts",
    intro: [
      "Brass murtis are made for the home mandir, temples and gifting. Our range includes Ganesha, Lakshmi, Ganesh-Lakshmi sets for Diwali, Krishna (Bal Gopal), Balaji, Vitthal, Hanuman and Nandi, along with bronze handicrafts.",
      "TARA METAL supplies brass idols in wholesale quantities from Guruwar Peth, Pune, to pooja shops, temples and corporate gifting companies. Get a quote on WhatsApp.",
    ],
    keywords: ["brass murti", "brass idol", "brass Ganesh idol", "brass Lakshmi idol", "Ganesh Lakshmi idol set", "brass idols wholesale Pune", "pital murti", "brass handicrafts"],
    faqs: [
      { q: "Which brass idols are popular for Diwali?", a: "The Ganesh-Lakshmi idol set is the most popular for Diwali pooja and gifting, followed by individual Ganesha and Lakshmi idols." },
      { q: "Do you sell brass idols wholesale?", a: "Yes. TARA METAL is a brass idol supplier in Guruwar Peth, Pune, selling to shops, temples and gifting companies. Ask for a quote on WhatsApp." },
    ],
  },
  "dinner-sets": {
    title: "Brass, Kansa & Copper Dinner Sets Wholesale | Pune",
    description: "Traditional dinner sets in brass, kansa and copper for family meals, weddings and gifting. Wholesale from TARA METAL, Guruwar Peth, Pune.",
    h1: "Dinner Sets",
    intro: [
      "A traditional dinner set usually includes a thali, katoris (bowls), a glass and a spoon. Brass, kansa and copper dinner sets are favourites for weddings, housewarmings and festive gifting.",
      "TARA METAL supplies dinner sets in wholesale quantities from Pune. Tell us the metal, number of pieces and quantity on WhatsApp for a quote.",
    ],
    keywords: ["brass dinner set", "kansa dinner set", "copper dinner set", "thali set", "dinner set for gifting", "wedding gift dinner set"],
    faqs: [
      { q: "What comes in a traditional dinner set?", a: "Usually a thali (plate), two or three katoris (bowls), a glass and a spoon. The exact pieces vary by set." },
    ],
  },
  cutlery: {
    title: "Brass & Copper Cutlery Wholesale | Spoons & Serving Ladles",
    description: "Brass and copper spoons, ladles and serving cutlery for homes, restaurants and caterers. Wholesale from TARA METAL, Guruwar Peth, Pune.",
    h1: "Cutlery",
    intro: [
      "Brass and copper cutlery, including spoons, ladles and serving pieces, completes a traditional table and is used by restaurants and caterers who serve in metalware.",
      "We supply cutlery in wholesale quantities from Pune. Send the items and quantity on WhatsApp for a quote.",
    ],
    keywords: ["brass cutlery", "brass spoon", "brass ladle", "copper cutlery", "serving spoons wholesale"],
    faqs: [
      { q: "Do you supply cutlery to restaurants and caterers?", a: "Yes. TARA METAL supplies brass and copper cutlery in bulk to restaurants, hotels and caterers. Ask on WhatsApp for a quote." },
    ],
  },
  "brass-glass": {
    title: "Brass Glass & Tumbler Wholesale | Pital Glass Pune",
    description: "Brass drinking glasses and tumblers (pital glass) for homes, restaurants and gifting. Wholesale from TARA METAL, Guruwar Peth, Pune.",
    h1: "Brass Glass",
    intro: [
      "Brass glasses (pital glass) are traditional drinking tumblers, used at home and by restaurants that serve in metalware. They are also a classic gift.",
      "TARA METAL supplies brass glasses in wholesale quantities from Pune. Get a quote on WhatsApp.",
    ],
    keywords: ["brass glass", "pital glass", "brass tumbler", "brass glass wholesale", "brass drinking glass"],
    faqs: [
      { q: "Can I drink water from a brass glass?", a: "Yes. Brass glasses are traditionally used for drinking water. Keep them clean and dry after use." },
    ],
  },
  "brass-thalis": {
    title: "Brass Thali & Pooja Thali Set Wholesale in Pune",
    description: "Brass thalis for meals and brass pooja thali sets for festivals and gifting. Wholesale from TARA METAL, Guruwar Peth, Pune. Quote on WhatsApp.",
    h1: "Brass Thalis",
    intro: [
      "Brass thalis are used for traditional meals and for pooja. A brass pooja thali set, with a diya, kumkum holder, bell and small bowls, is a favourite for festivals and gifting.",
      "TARA METAL supplies brass thalis and pooja thali sets in wholesale quantities from Guruwar Peth, Pune. Get a quote on WhatsApp.",
    ],
    keywords: ["brass thali", "brass pooja thali", "pooja thali set", "brass thali wholesale", "pital thali", "aarti thali"],
    faqs: [
      { q: "What is in a brass pooja thali set?", a: "A brass pooja thali set usually includes the thali, a diya, a bell, a kumkum-haldi holder and small bowls. Contents vary by set." },
      { q: "Do you supply pooja thalis for gifting?", a: "Yes. Brass pooja thali sets are popular festive and corporate gifts, and we supply them in bulk." },
    ],
  },
  "brass-premium-cookwares": {
    title: "Brass Cookware with Kalai Wholesale | Pital Kadhai, Handi, Patila",
    description: "Tin-lined (kalai) brass cookware: kadhai, handi, patila, lagan, tea pan and tawa. Wholesale from TARA METAL, Guruwar Peth, Pune.",
    h1: "Brass Premium Cookware (with Kalai)",
    intro: [
      "Brass cookware such as the kadhai, handi, patila (tope), lagan, tea pan and tawa is coming back to Indian kitchens. Brass vessels used for cooking are lined with kalai (tin) on the inside so they are safe for everyday food.",
      "TARA METAL supplies tin-lined brass cookware in wholesale quantities from Guruwar Peth, Pune, to retailers, restaurants, caterers and gifting companies. Get a quote on WhatsApp.",
    ],
    keywords: ["brass cookware", "brass kadhai", "brass kadhai with kalai", "brass handi", "brass patila", "pital kadhai", "brass cookware wholesale", "kalai brass utensils"],
    faqs: [
      { q: "Why does brass cookware need kalai?", a: "Kalai is a thin tin lining inside brass and copper cooking vessels. It stops sour and salty food from reacting with the metal, making the vessel safe for daily cooking." },
      { q: "How often does kalai need to be redone?", a: "It depends on use. When the silver-coloured lining wears through and the brass shows, the vessel should be re-tinned by a kalaiwala." },
    ],
  },
  "copper-premium-cookwares": {
    title: "Copper Cookware with Kalai Wholesale | Copper Handi & Kadhai",
    description: "Tin-lined (kalai) copper cookware: copper handi, kadhai and serving pots. Wholesale from TARA METAL, Guruwar Peth, Pune. Quote on WhatsApp.",
    h1: "Copper Premium Cookware (with Kalai)",
    intro: [
      "Copper heats quickly and evenly, which is why chefs love copper handis and serving pots. Copper cookware is lined with kalai (tin) on the inside so it is safe for cooking.",
      "TARA METAL supplies tin-lined copper cookware in wholesale quantities from Pune for restaurants, hotels, caterers and retailers. Get a quote on WhatsApp.",
    ],
    keywords: ["copper cookware", "copper handi", "copper kadhai", "copper cookware with kalai", "copper serving handi", "copper cookware wholesale"],
    faqs: [
      { q: "Is copper cookware safe for cooking?", a: "Yes, when it is tin-lined (kalai). The tin lining keeps food from touching the copper directly." },
    ],
  },
  "copper-jug-bottle-sets": {
    title: "Copper Jug & Glass Sets Wholesale | Copper Bottle Gift Sets",
    description: "Copper jug and glass sets and copper bottle gift sets for homes and corporate gifting. Wholesale from TARA METAL, Guruwar Peth, Pune.",
    h1: "Copper Jug & Bottle Sets",
    intro: [
      "A copper jug with matching glasses, or a copper bottle with glasses, makes a complete set for the table and one of the most popular corporate and wedding gifts.",
      "TARA METAL supplies copper jug and bottle sets in wholesale quantities from Pune. Get a quote on WhatsApp.",
    ],
    keywords: ["copper jug set", "copper jug with glasses", "copper bottle gift set", "copper gift set wholesale", "corporate gift copper set"],
    faqs: [
      { q: "Are copper jug sets good corporate gifts?", a: "Yes. Copper jug and glass sets are among the most popular corporate and festive gifts. We supply them in bulk." },
    ],
  },
  "brass-jug-glass-sets": {
    title: "Brass Jug & Glass Sets Wholesale | Pune",
    description: "Brass jug and glass sets for the dining table and gifting. Wholesale from TARA METAL, Guruwar Peth, Pune. Get a quote on WhatsApp.",
    h1: "Brass Jug & Glass Sets",
    intro: [
      "A brass jug with matching glasses brings a traditional look to the dining table and is a classic wedding and festive gift.",
      "We supply brass jug and glass sets in wholesale quantities from Pune. Get a quote on WhatsApp.",
    ],
    keywords: ["brass jug set", "brass jug with glasses", "brass gift set", "brass jug glass set wholesale"],
    faqs: [
      { q: "Do you supply brass jug sets for gifting?", a: "Yes, TARA METAL supplies brass jug and glass sets in bulk for weddings and festive gifting." },
    ],
  },
};

/** Categories the products sheet created next to the original ones ("Brass Diya" exists twice). They use the same text. */
const sameAs: Record<string, string> = { diya: "brass-diya", samai: "brass-samai" };

/**
 * The product name to show in Google. The shop's sheet has design names in capitals ("PARAM JYOTI"), which nobody
 * searches for on their own, so the result says what the item is: "Param Jyoti (Brass Diya)", "Brass Kashi Samai".
 */
export function productSearchName(p: { name: string; category: string }): string {
  const itemName = categorySeo({ slug: p.category, name: p.category }).itemName;
  const name = /[a-z]/.test(p.name)
    ? p.name
    : p.name.replace(/[A-Z]+/g, (w) => {
        if (!/[AEIOUY]/.test(w)) return w; // a code such as SLD or DLKH
        return ["ON", "WITH", "AND"].includes(w) ? w.toLowerCase() : w[0] + w.slice(1).toLowerCase();
      });
  if (!itemName) return name;
  const [metal, item] = itemName.split(" ");
  const says = (word: string) => new RegExp(`\\b${word}\\b`, "i").test(name);
  if (!says(item)) return `${name} (${itemName})`;
  return says(metal) ? name : `${metal} ${name}`;
}

/** The search text for a category, with a generated fallback for categories added later in the admin. */
export function categorySeo(c: { slug: string; name: string; blurb?: string; metals?: string }): CategorySeo {
  const key = sameAs[c.slug] ?? c.slug;
  const known = base[key];
  const names = categoryNames[key];
  if (known) return { ...known, names, keywords: [...known.keywords, ...(names ? [...names.mr, ...names.hi] : [])] };
  const metal = (c.metals ?? "").split("·")[0]?.trim() || "metal";
  return {
    title: `${c.name} Wholesale in Pune | TARA METAL`,
    description: `${c.name} in ${metal} — wholesale supply from TARA METAL, Guruwar Peth, Pune, with dispatch across India. Get a quote on WhatsApp.`,
    h1: c.name,
    intro: [
      c.blurb || `${c.name} from TARA METAL.`,
      `TARA METAL supplies ${c.name.toLowerCase()} in wholesale quantities from Guruwar Peth, Pune. Send us the items and quantities you need on WhatsApp and we reply with a quote.`,
    ],
    keywords: [c.name, `${c.name} wholesale`, `${c.name} Pune`],
    faqs: [],
  };
}
