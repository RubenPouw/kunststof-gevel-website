import type { CartLine } from "@/lib/cart";
import type { Product, ProductVariant } from "@/lib/catalog/types";
import { isFacadePanel } from "@/lib/catalog/derive";

/** Cart line at the stored variant price, incl. btw. No per-metre conversion. */
export function cartLineFromVariant(product: Product, variant: ProductVariant, qty: number): CartLine {
  const coverage = variant.panelsPerM2 ?? product.panelsPerM2;
  return {
    productSlug: product.slug,
    variantSku: variant.sku,
    qty,
    name: `${product.name}, ${variant.colorName.toLowerCase()}`,
    brand: product.brand,
    colorName: variant.colorName,
    price: variant.price,
    shopifyVariantId: variant.shopifyVariantId,
    hex: variant.hex,
    image: (variant.image ?? product.images[0])?.url,
    length: variant.length,
    areaM2: coverage && isFacadePanel(product) ? qty / coverage : undefined,
    skuLabel: `Art. ${variant.sku}`,
  };
}
