import type { Product } from "@/lib/catalog/types";
import { isOwnStorePhoto } from "@/lib/shopify/image";

import { colourPhotoKey, panelPhotoKey } from "@/lib/facade/photo-lookup";

/** One photo per product and per colour, taken from that product's own Shopify files. */
export function facadeColourPhotos(products: Product[]): Record<string, string> {
  const photos: Record<string, string> = {};
  for (const product of products) {
    for (const variant of product.variants) {
      const url = variant.image?.url;
      if (!isOwnStorePhoto(url)) continue;
      photos[colourPhotoKey(product.slug, variant.colorName)] ??= url;
    }
    const main =
      product.images.find((image) => isOwnStorePhoto(image.url))?.url ??
      product.variants.find((variant) => variant.popular && isOwnStorePhoto(variant.image?.url))?.image?.url ??
      product.variants.find((variant) => isOwnStorePhoto(variant.image?.url))?.image?.url;
    if (main) photos[panelPhotoKey(product.slug)] = main;
  }
  return photos;
}
