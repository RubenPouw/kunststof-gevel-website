import type { Product, ProductImage, ProductVariant } from "@/lib/catalog/types";
import { productAlt } from "@/lib/seo/alt";

import { coloursEqual, normalizeColourKey } from "@/lib/facade/match";

const PANEL_KEY = "panel-photo";

export function colourPhotoKey(slug: string, colorName: string) {
  return `${slug}::${normalizeColourKey(colorName)}`;
}

export function panelPhotoKey(slug: string) {
  return `${slug}::${PANEL_KEY}`;
}

export function lookupColourPhoto(photos: Record<string, string>, slug: string, colorName: string) {
  const exact = photos[colourPhotoKey(slug, colorName)];
  if (exact) return exact;
  const prefix = `${slug}::`;
  for (const [key, url] of Object.entries(photos)) {
    if (!key.startsWith(prefix)) continue;
    const name = key.slice(prefix.length);
    if (name === PANEL_KEY) continue;
    if (coloursEqual(name, colorName)) return url;
  }
  return undefined;
}

export function facadePhoto(
  photos: Record<string, string>,
  product: Pick<Product, "slug" | "name" | "brand" | "images">,
  colorName?: string,
  variant?: Pick<ProductVariant, "image" | "colorName">,
): ProductImage | undefined {
  if (variant?.image?.url) return variant.image;
  const colour = colorName ? lookupColourPhoto(photos, product.slug, colorName) : undefined;
  if (colour) return { url: colour, alt: productAlt(product, colorName) };
  const panel = photos[panelPhotoKey(product.slug)] ?? product.images[0]?.url;
  if (panel && !colorName) return { url: panel, alt: productAlt(product) };
  if (product.images[0]?.url && !colorName) return product.images[0];
  return undefined;
}
