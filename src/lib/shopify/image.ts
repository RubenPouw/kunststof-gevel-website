import type { ImageLoaderProps } from "next/image";

export function isShopifyImage(src: string) {
  return src.startsWith("https://cdn.shopify.com/");
}

/** Files of ajfust / kunststof-gevel.nl. Other Shopify shops stay out. */
export const OWN_SHOPIFY_STORE_PATH = "/1/1091/6698/5554/";

export function isOwnStorePhoto(url: string | undefined | null): url is string {
  if (!url || !isShopifyImage(url)) return false;
  try {
    return new URL(url).pathname.includes(OWN_SHOPIFY_STORE_PATH);
  } catch {
    return false;
  }
}

/** Shopify's CDN resizes and serves WebP/AVIF itself, so Next.js does not have to proxy these. */
export function shopifyImageLoader({ src, width }: ImageLoaderProps) {
  const url = new URL(src);
  url.searchParams.set("width", String(width));
  return url.toString();
}

/** Small CDN thumbnail. Other hosts stay untouched. */
export function shopifyThumb(src: string, width: number) {
  if (!isShopifyImage(src)) return src;
  try {
    return shopifyImageLoader({ src, width });
  } catch {
    return src;
  }
}
