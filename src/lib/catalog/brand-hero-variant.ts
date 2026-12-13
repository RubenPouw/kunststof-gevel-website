export const BRAND_HERO_VARIANTS = ["a", "b", "c"] as const;

export type BrandHeroVariant = (typeof BRAND_HERO_VARIANTS)[number];

/** Preview switch on /merken/[slug]?variant=a|b|c. Unknown values stay on A. */
export function parseBrandHeroVariant(value: string | string[] | undefined): BrandHeroVariant {
  const raw = (Array.isArray(value) ? value[0] : value)?.trim().toLowerCase();
  if (raw === "b" || raw === "c") return raw;
  return "a";
}
