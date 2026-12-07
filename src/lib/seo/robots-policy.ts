import type { MetadataRoute } from "next";

import { isPreviewHost } from "@/lib/tracking/gtm";

/** Zelfde paden als de bestaande wildcard-regel. */
export const ROBOTS_DISALLOW = [
  "/afrekenen",
  "/account",
  "/inloggen",
  "/registreren",
  "/winkelwagen",
  "/weergave",
  "/api/",
] as const;

/** Crawlers die een eigen user-agentgroep nodig hebben om Allow te zien. */
export const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "Google-Extended",
  "PerplexityBot",
  "ClaudeBot",
] as const;

const SITEMAP = "https://www.kunststof-gevel.nl/sitemap.xml";

function rule(userAgent: string) {
  return {
    userAgent,
    allow: "/",
    disallow: [...ROBOTS_DISALLOW],
  };
}

/**
 * Preview (*.onrender.com) houdt de bestaande robots.txt.
 * De noindex-header voor die host zit in de proxy en blijft daar.
 * AI-Allow geldt alleen buiten die preview.
 */
export function robotsPolicy(host: string): MetadataRoute.Robots {
  if (isPreviewHost(host)) {
    return {
      rules: rule("*"),
      sitemap: SITEMAP,
    };
  }
  return {
    rules: [rule("*"), ...AI_CRAWLERS.map((userAgent) => rule(userAgent))],
    sitemap: SITEMAP,
  };
}
