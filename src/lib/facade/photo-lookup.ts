import type { Product, ProductImage, ProductVariant } from "@/lib/catalog/types";
import { productAlt } from "@/lib/seo/alt";
import { isOwnStorePhoto } from "@/lib/shopify/image";

import { coloursEqual, normalizeColourKey } from "@/lib/facade/match";

const PANEL_KEY = "panel-photo";

export type FacadePhotoProduct = Pick<Product, "slug" | "name" | "brand" | "images"> & {
  variants?: Pick<ProductVariant, "image" | "colorName" | "popular">[];
};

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

function ownImage(image: ProductImage | undefined): ProductImage | undefined {
  return image && isOwnStorePhoto(image.url) ? image : undefined;
}

function productOwns(product: FacadePhotoProduct, url: string) {
  if (product.images.some((image) => image.url === url)) return true;
  return product.variants?.some((variant) => variant.image?.url === url) ?? false;
}

/**
 * Photo for /gevel-compleet.
 * The chosen colour variant first, then this product's own Shopify photo.
 * A shared staal drawing or another shop's file is not a product photo.
 */
export function facadePhoto(
  photos: Record<string, string>,
  product: FacadePhotoProduct,
  colorName?: string,
  variant?: Pick<ProductVariant, "image" | "colorName">,
): ProductImage | undefined {
  const chosen = ownImage(variant?.image);
  if (chosen) return chosen;

  if (colorName) {
    const match = product.variants?.find(
      (item) => coloursEqual(item.colorName, colorName) && ownImage(item.image),
    );
    if (match?.image && ownImage(match.image)) return match.image;
    const remembered = lookupColourPhoto(photos, product.slug, colorName);
    if (isOwnStorePhoto(remembered) && productOwns(product, remembered)) {
      return { url: remembered, alt: productAlt(product, colorName) };
    }
  }

  const main = product.images.find((image) => isOwnStorePhoto(image.url));
  if (main) return main;

  const fallback =
    product.variants?.find((item) => item.popular && ownImage(item.image)) ??
    product.variants?.find((item) => ownImage(item.image));
  if (fallback?.image && ownImage(fallback.image)) return fallback.image;
  return undefined;
}
