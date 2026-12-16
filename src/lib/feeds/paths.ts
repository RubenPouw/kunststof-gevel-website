/** Publieke feedpaden. Niet in de sitemap, wel toegestaan in robots.txt. */
export const MERCHANT_FEED_PATHS = ["/feeds/google.xml", "/feeds/products.csv"] as const;

export function isMerchantFeedPath(pathname: string) {
  const path = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname || "/";
  return (MERCHANT_FEED_PATHS as readonly string[]).includes(path);
}
