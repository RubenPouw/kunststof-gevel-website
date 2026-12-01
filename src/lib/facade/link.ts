import type { Product } from "@/lib/catalog/types";

import { GEVEL_PATH } from "@/lib/facade/copy";
import { isCalculablePanel } from "@/lib/facade/planes";

/** Deep link so /gevel-compleet opens on this panel, colour and length. */
export function gevelCompleetHref(slug: string, colorName?: string, sku?: string) {
  const params = new URLSearchParams();
  if (slug) params.set("paneel", slug);
  if (colorName) params.set("kleur", colorName);
  if (sku) params.set("sku", sku);
  const query = params.toString();
  return query ? `${GEVEL_PATH}?${query}` : GEVEL_PATH;
}

/**
 * Gevelbekleding the product page and /gevel-compleet step 1 may offer.
 * Dakrand, plafond, Unipanel, HPL, kozijnafwerking and loose profiles stay out.
 */
export function showsGevelCompleetLink(
  product: Pick<Product, "category" | "name" | "workingWidthMm" | "saleUnit" | "panelsPerM2" | "variants">,
) {
  return product.category === "gevelbekleding" && isCalculablePanel(product);
}
