/**
 * The words buyers type to find the shop, in English, Marathi and Hindi.
 *
 * Chosen in December 2026 from Google's own search suggestions for India (what people really type), not guessed.
 * Two things worth knowing before adding more:
 *  - Google ignores the "keywords" tag. A word only helps when it is in text visitors can read, so the names below are
 *    shown on the category pages and on /mr and /hi. The tag is still filled in for the smaller search engines.
 *  - Tambat Ali, the coppersmiths' lane people search for, is in Kasba Peth. The shop is in Guruwar Peth, so it is left out.
 */

/** The business name, the way people spell it. "ताराकांत" is VERIFY: confirm the Devanagari spelling with Tarakant. */
export const brandTerms = [
  "Tarakant",
  "Tarakant Pune",
  "Tarakant Metal",
  "Tara Metal",
  "Tara Metal Pune",
  "Tara Metals",
  "Tara Metals Pune",
  "तारा मेटल",
  "तारा मेटल पुणे",
  "ताराकांत",
  "ताराकांत पुणे",
];

export const englishTerms = [
  "copper utensils",
  "copper utensils shop in Pune",
  "copper utensils wholesale market in Pune",
  "brass utensils",
  "brass utensils shop in Pune",
  "brass utensils wholesale in Pune",
  "brass items wholesale in Pune",
  "wholesale brass shop in Pune",
  "bronze utensils",
  "kansa utensils",
  "kansa thali set",
  "brass samai",
  "brass diya wholesale in Pune",
  "brass kadhai with kalai",
  "copper bottle wholesale",
  "brass murti shop in Pune",
  "pooja items wholesale Pune",
  "brass return gifts wholesale",
  // Marathi and Hindi words typed in English letters.
  "pital bhandi",
  "pital bhandi wholesale market",
  "tambyachi bhandi",
  "kashachi bhandi",
  "pital bartan",
  "tamba bartan",
  "kansa ke bartan",
];

export const marathiTerms = [
  "पितळी भांडी",
  "पितळी भांडी पुणे",
  "पितळी भांडी दुकान पुणे",
  "पितळी भांडी किंमत",
  "पितळी भांडी होलसेल",
  "पितळेची भांडी",
  "तांब्याची भांडी",
  "तांब्याची भांडी किंमत",
  "तांब्याची बाटली",
  "काशाची भांडी",
  "काशाची भांडी किंमत",
  "कांस्य भांडी",
  "पितळी समई",
  "पितळी समई किंमत",
  "पितळी दिवा",
  "पितळी कढई",
  "पितळी मूर्ती पुणे",
  "पूजा साहित्य होलसेल",
  "कल्हई",
];

export const hindiTerms = [
  "पीतल के बर्तन",
  "पीतल के बर्तन की कीमत",
  "पीतल के बर्तन थोक",
  "पीतल के बर्तन पुणे",
  "तांबे के बर्तन",
  "तांबे के बर्तन का रेट",
  "तांबे की बोतल",
  "तांबे का लोटा",
  "कांसे के बर्तन",
  "कांसे के बर्तन की कीमत",
  "कांसे की थाली",
  "पीतल का दीपक",
  "पीतल का दीया",
  "पीतल की कढ़ाई",
  "पीतल की मूर्ति",
  "पूजा का सामान",
  "कलई वाले बर्तन",
];

export type LocalNames = { mr: string[]; hi: string[] };

/** What each category is called in Marathi and Hindi. The first name is the main one. */
export const categoryNames: Record<string, LocalNames> = {
  "brass-samai": { mr: ["पितळी समई", "पितळेची समई"], hi: ["पीतल की समई", "पीतल का बड़ा दीपक"] },
  "brass-diya": { mr: ["पितळी दिवा", "निरांजन", "नंदादीप"], hi: ["पीतल का दीया", "पीतल का दीपक", "अखंड दीपक", "कुबेर दीपक"] },
  "brass-decor": { mr: ["पितळी शोभेच्या वस्तू"], hi: ["पीतल का सजावटी सामान"] },
  "brass-utensils": { mr: ["पितळी भांडी", "पितळेची भांडी"], hi: ["पीतल के बर्तन"] },
  "copper-matka-drum": { mr: ["तांब्याचा माठ", "तांब्याचा हंडा"], hi: ["तांबे का मटका", "तांबे की पानी की टंकी"] },
  "copper-bottles": { mr: ["तांब्याची बाटली", "तांब्याची पाण्याची बाटली"], hi: ["तांबे की बोतल", "तांबे की पानी की बोतल"] },
  "copper-storage-jars": { mr: ["तांब्याचे डबे"], hi: ["तांबे के डिब्बे"] },
  "all-in-kansa": { mr: ["काशाची भांडी", "कांस्य भांडी", "काशाचे ताट"], hi: ["कांसे के बर्तन", "कांसे की थाली", "कांसे की कटोरी"] },
  "copper-utensils": { mr: ["तांब्याची भांडी", "तांब्याचा पेला", "तांब्याचा कलश"], hi: ["तांबे के बर्तन", "तांबे का गिलास", "तांबे का कलश"] },
  "brass-agardan": { mr: ["पितळी उदबत्ती स्टँड", "पितळी अगरदान"], hi: ["पीतल का अगरबत्ती स्टैंड", "पीतल का अगरदान"] },
  "brass-pancharti-dhooparti-bell": { mr: ["पितळी पंचारती", "धुपारती", "पितळी घंटा"], hi: ["पीतल की पंच आरती", "धूप आरती", "पीतल की घंटी"] },
  "brass-glass-pooja-articles": { mr: ["पूजा साहित्य", "पितळी पूजा साहित्य"], hi: ["पूजा का सामान", "पीतल का पूजा सामान"] },
  "brass-premium-housewares": { mr: ["पितळी गृहोपयोगी वस्तू"], hi: ["पीतल का घरेलू सामान"] },
  "brass-murti-and-handicrafts": { mr: ["पितळी मूर्ती", "पितळी गणपती मूर्ती"], hi: ["पीतल की मूर्ति", "पीतल के गणेश जी"] },
  "dinner-sets": { mr: ["पितळी आणि काशाचे डिनर सेट"], hi: ["पीतल और कांसे के डिनर सेट"] },
  cutlery: { mr: ["पितळी चमचे आणि पळी"], hi: ["पीतल के चम्मच और करछी"] },
  "brass-glass": { mr: ["पितळी पेला", "पितळी ग्लास"], hi: ["पीतल का गिलास"] },
  "brass-thalis": { mr: ["पितळी ताट", "पितळी पूजा थाळी"], hi: ["पीतल की थाली", "पीतल की पूजा थाली"] },
  "brass-premium-cookwares": { mr: ["कल्हई केलेली पितळी भांडी", "पितळी कढई", "पितळी पातेले"], hi: ["कलई वाले पीतल के बर्तन", "पीतल की कढ़ाई", "पीतल की पतीली"] },
  "copper-premium-cookwares": { mr: ["कल्हई केलेली तांब्याची भांडी", "तांब्याची हंडी"], hi: ["कलई वाले तांबे के बर्तन", "तांबे की हांडी"] },
  "copper-jug-bottle-sets": { mr: ["तांब्याचा जग आणि ग्लास सेट"], hi: ["तांबे का जग और गिलास सेट"] },
  "brass-jug-glass-sets": { mr: ["पितळी जग आणि ग्लास सेट"], hi: ["पीतल का जग और गिलास सेट"] },
};
