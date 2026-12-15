import { exclVat, moneyFromInclCents, eurosToCents, roundMoney } from "@/lib/format";

export type OrderDiscountTier = {
  /** Materiaalsubtotaal inclusief btw vanaf waar deze korting geldt. */
  vanafBedrag: number;
  /** Korting inclusief btw. Staffels stapelen niet: de hoogste die past, geldt. */
  korting: number;
};

/**
 * Staffels, inclusief btw, op het materiaalsubtotaal.
 * Nu één trede: € 75 vanaf € 2.500. Een extra trede is een extra object.
 */
export const ORDER_DISCOUNT_TIERS: readonly OrderDiscountTier[] = [
  { vanafBedrag: 2500, korting: 75 },
];

/** Materiaalsubtotaal inclusief btw vanaf waar € 75 korting op de materiaalorder geldt. */
export const ORDER_DISCOUNT_THRESHOLD_INCL = ORDER_DISCOUNT_TIERS[0].vanafBedrag;
export const ORDER_DISCOUNT_INCL = ORDER_DISCOUNT_TIERS[0].korting;

/**
 * Shopify automatic discount that mirrors this rule.
 * It does not combine with order discounts, so checkout keeps one of the two.
 */
export const SHOPIFY_ORDER_DISCOUNT_ID = "gid://shopify/DiscountAutomaticNode/1945432588626";

/** Codes that replace the € 75. They do not stack with it. */
export const REPLACING_DISCOUNT_CODES = ["popup50", "Bestelling100"] as const;

/**
 * Korting over het materiaalsubtotaal volgens `ORDER_DISCOUNT_TIERS`.
 * Verzending en montage horen niet in `materialIncl` en krijgen geen korting.
 * Staat er een kortingscode op (popup50 of Bestelling100), dan vervalt de staffel.
 */
export function quoteOrderDiscount(
  materialIncl: number,
  codeApplied = false,
  tiers: readonly OrderDiscountTier[] = ORDER_DISCOUNT_TIERS,
) {
  const baseIncl = roundMoney(Math.max(0, materialIncl));
  const sorted = [...tiers].sort((a, b) => a.vanafBedrag - b.vanafBedrag);
  const appliedTier = codeApplied ? undefined : [...sorted].reverse().find((tier) => baseIncl >= tier.vanafBedrag);
  const nextTier = codeApplied ? undefined : sorted.find((tier) => baseIncl < tier.vanafBedrag);
  const discountIncl = appliedTier?.korting ?? 0;
  const remainingIncl = nextTier ? roundMoney(nextTier.vanafBedrag - baseIncl) : 0;
  const discount = moneyFromInclCents(eurosToCents(discountIncl));
  return {
    baseIncl,
    applied: Boolean(appliedTier),
    codeApplied,
    discountIncl,
    discountExcl: discountIncl ? exclVat(discountIncl) : 0,
    discountCents: discount,
    remainingIncl,
    remainingExcl: remainingIncl ? exclVat(remainingIncl) : 0,
    nextKortingIncl: nextTier?.korting ?? 0,
  };
}
