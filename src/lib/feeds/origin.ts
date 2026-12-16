/**
 * Absolute oorsprong van productlinks in de feed.
 * Zet FEED_SITE_URL op https://www.kunststof-gevel.nl bij go-live.
 * Zonder die variabele wijzen de links naar de Render-site, waar de pagina's nu staan.
 * Deze code wijzigt geen Render-variabelen.
 */
export const FEED_ORIGIN_FALLBACK = "https://kunststofgevel-website.onrender.com";

export function feedSiteOrigin(raw: string | undefined = process.env.FEED_SITE_URL) {
  const value = raw?.trim();
  if (!value) return FEED_ORIGIN_FALLBACK;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return FEED_ORIGIN_FALLBACK;
    return url.origin;
  } catch {
    return FEED_ORIGIN_FALLBACK;
  }
}
