import { lengthMeters } from "@/lib/catalog/brand-profiles";
import type { Product } from "@/lib/catalog/types";
import { roundMoney, VAT_RATE } from "@/lib/format";

/**
 * A Shopify variant price is the amount for one whole length, including 21% VAT.
 * It is not a metre rate and it is not a net price. The site shows this figure.
 */
export function shopifyVariantPriceIncl(amount: string | number): number {
  const value = typeof amount === "number" ? amount : Number.parseFloat(amount);
  if (!Number.isFinite(value) || value <= 0) return 0;
  return roundMoney(value);
}

/**
 * Rows synced before the variant price was the length price stored the metre
 * rate excluding VAT. €14,70 × 6 m × 1,21 = €106,72. Piece prices above this
 * cap, sheets and rolls are already the variant amount and stay as they are.
 */
export const LEGACY_METRE_RATE_MAX = 80;

export function lengthInclFromMetreExcl(metreExcl: number, meters: number) {
  return roundMoney(metreExcl * meters * VAT_RATE);
}

function isRoll(name: string) {
  return /\brol\b/i.test(name);
}

/**
 * Lift a stored metre rate excl. VAT to the length price incl. VAT.
 * An assumed 6 m counts: the label already says that length. A price above
 * the cap, or a row already marked length-incl, is left alone so a second
 * pass does not multiply a length price again.
 */
export function applySellingPrices(product: Product): Product {
  if (product.source !== "shopify" || product.priceBasis === "length-incl") return product;
  if (product.saleUnit === "sheet" || isRoll(product.name)) {
    return { ...product, priceBasis: "length-incl" };
  }

  const variants = product.variants.map((variant) => {
    const meters = lengthMeters(variant.length);
    if (!meters || !(variant.price > 0) || variant.price > LEGACY_METRE_RATE_MAX) return variant;
    return { ...variant, price: lengthInclFromMetreExcl(variant.price, meters) };
  });
  const prices = variants.map((variant) => variant.price).filter((price) => price > 0);
  return {
    ...product,
    variants,
    price: prices.length ? Math.min(...prices) : product.price,
    priceBasis: "length-incl",
  };
}
