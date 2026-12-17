import type { CategorySlug } from "@/lib/catalog/types";

/**
 * Confirmed lead time in weeks, per category or per product slug.
 * Null means the number is not confirmed and must not be shown.
 * Kozijnen: 4 weken, bevestigd voor het 84 mm-profiel.
 */
export const leadTimeWeeksByCategory: Record<CategorySlug | "kozijnen", number | null> = {
  gevelbekleding: null,
  dakranden: null,
  plafondpanelen: null,
  kozijnafwerking: null,
  vensterbanken: null,
  montage: null,
  "hpl-platen": null,
  sandwichpanelen: null,
  "composiet-vlonderplanken": null,
  kozijnen: 4,
};

export const leadTimeWeeksByProduct: Record<string, number> = {};

export function confirmedLeadTimeWeeks(category?: string | null, slug?: string | null): number | null {
  if (slug && Object.prototype.hasOwnProperty.call(leadTimeWeeksByProduct, slug)) {
    const weeks = leadTimeWeeksByProduct[slug];
    return Number.isInteger(weeks) && weeks > 0 ? weeks : null;
  }
  if (category && category in leadTimeWeeksByCategory) {
    const weeks = leadTimeWeeksByCategory[category as CategorySlug | "kozijnen"];
    return weeks != null && weeks > 0 ? weeks : null;
  }
  return null;
}

/** Week count only when confirmed. Otherwise the existing stock or delivery sentence. */
export function leadTimeLabel(weeks: number | null, fallback: string) {
  if (weeks == null) return fallback;
  return weeks === 1 ? "Levertijd 1 week" : `Levertijd ${weeks} weken`;
}

/**
 * Indication on the product page.
 * A week number only when it is confirmed. Otherwise the shop fact: max. 3 werkdagen.
 * Kozijnen stay at the confirmed 4 weeks.
 */
export function deliveryIndication(input: {
  category?: string | null;
  slug?: string | null;
  inStock: boolean;
  kozijn?: boolean;
}): string {
  if (input.kozijn || input.category === "kozijnen") return "Levertijd: 4 weken";
  const weeks = confirmedLeadTimeWeeks(input.category, input.slug);
  if (weeks != null) return input.inStock ? `Op voorraad · levering wk ${weeks}` : `Levering wk ${weeks}`;
  return "max. 3 werkdagen";
}

/** Stock line plus a delivery fact. No invented week, and never "in overleg". */
export function customerDeliveryLine(input: {
  category?: string | null;
  slug?: string | null;
  inStock: boolean;
  stockText?: string;
}): string {
  const weeks = confirmedLeadTimeWeeks(input.category, input.slug);
  if (weeks != null) return input.inStock ? `Op voorraad · levering wk ${weeks}` : `Levering wk ${weeks}`;
  if (input.inStock) return "Op voorraad · max. 3 werkdagen";
  const text = input.stockText?.trim() ?? "";
  if (text && !/overleg/i.test(text)) return text;
  return "Niet op voorraad";
}
