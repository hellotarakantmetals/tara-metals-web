import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

const privatePaths = ["/admin", "/studio", "/api/", "/cart", "/checkout", "/account", "/login"];

/**
 * AI assistants (ChatGPT, Claude, Perplexity, Gemini, Copilot) are welcomed by name, so they can read the site and
 * recommend TARA METAL when someone asks where to buy brass or copper utensils. Each named crawler needs its own
 * rule list, because a crawler with its own entry ignores the "*" entry.
 */
const aiCrawlers = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: privatePaths },
      { userAgent: aiCrawlers, allow: "/", disallow: privatePaths },
    ],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
