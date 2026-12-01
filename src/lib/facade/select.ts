import { getDefaultVariant } from "@/lib/catalog/helpers";
import type { Product, ProductVariant } from "@/lib/catalog/types";

import { showsGevelCompleetLink } from "@/lib/facade/link";
import { coloursEqual } from "@/lib/facade/match";

export type FacadeChoice = {
  slug: string;
  colorName: string;
  length: string;
};

export type FacadeQuery = {
  paneel?: string;
  kleur?: string;
  sku?: string;
};

function choiceOf(product: Product, variant: ProductVariant): FacadeChoice {
  return { slug: product.slug, colorName: variant.colorName, length: variant.length };
}

export function choiceFromQuery(products: Product[], query: FacadeQuery): FacadeChoice | null {
  if (query.sku) {
    for (const product of products) {
      if (!showsGevelCompleetLink(product)) continue;
      const variant = product.variants.find((item) => item.sku === query.sku);
      if (variant) return choiceOf(product, variant);
    }
  }
  if (!query.paneel) return null;
  const product = products.find((item) => item.slug === query.paneel && showsGevelCompleetLink(item));
  if (!product) return null;
  const colored = query.kleur
    ? product.variants.find((item) => coloursEqual(item.colorName, query.kleur ?? ""))
    : undefined;
  const variant = colored ?? getDefaultVariant(product);
  if (!variant) return null;
  return choiceOf(product, variant);
}

export function choiceFromCart(
  products: Product[],
  lines: { productSlug: string; variantSku: string; colorName?: string }[],
): FacadeChoice | null {
  for (const line of lines) {
    const product = products.find((item) => item.slug === line.productSlug);
    if (!product || !showsGevelCompleetLink(product)) continue;
    const bySku = product.variants.find((item) => item.sku === line.variantSku);
    if (bySku) return choiceOf(product, bySku);
    const colored = line.colorName
      ? product.variants.find((item) => coloursEqual(item.colorName, line.colorName ?? ""))
      : undefined;
    if (colored) return choiceOf(product, colored);
  }
  return null;
}

export function variantForChoice(product: Product, choice: FacadeChoice): ProductVariant | undefined {
  return (
    product.variants.find((item) => item.colorName === choice.colorName && item.length === choice.length) ??
    product.variants.find((item) => coloursEqual(item.colorName, choice.colorName))
  );
}
