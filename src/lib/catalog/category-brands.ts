import { isProfileBrandBlocked } from "@/lib/catalog/brand-profiles";
import { isHiddenCustomerBrand } from "@/lib/catalog/customer-text";
import { selectedBrands } from "@/lib/catalog/helpers";
import type { Brand, CategorySlug, ListingFilters } from "@/lib/catalog/types";

export const CATEGORY_BRAND_COPY = {
  title: "Kies je merk",
} as const;

/** Milin, Milinboard and Cavemen stay out of the customer-facing selector. Duafort, Canexel, Linerio, Wonderboard, Eko and Eko4u too. */
export function isHiddenFromBrandSelector(slug: string, name = "") {
  const text = `${slug} ${name}`.replace(/-/g, " ");
  if (isProfileBrandBlocked(slug, name)) return true;
  if (isHiddenCustomerBrand(slug, name)) return true;
  if (/eko4u/i.test(text.replace(/\s+/g, "")) || /\beko\b/i.test(text)) return true;
  return false;
}

/** Brands of this category only. Blocked lines and the leftover bucket stay out. */
export function brandsForCategoryStrip(brands: Brand[]): Brand[] {
  const seen = new Set<string>();
  const tiles: Brand[] = [];
  for (const brand of brands) {
    if (seen.has(brand.slug) || brand.slug === "overig" || brand.slug === "profiel" || brand.slug === "bank") continue;
    if (!brand.name.trim()) continue;
    if (isHiddenFromBrandSelector(brand.slug, brand.name)) continue;
    seen.add(brand.slug);
    tiles.push(brand);
  }
  return tiles.sort((a, b) => a.name.localeCompare(b.name, "nl") || a.slug.localeCompare(b.slug));
}

/**
 * Heering stays a brand on its own page, on gevelbekleding and in the homepage row.
 * It is not a dakranden brand, tile or filter.
 */
const EXCLUDED_CATEGORY_BRANDS: Partial<Record<CategorySlug, ReadonlySet<string>>> = {
  dakranden: new Set(["heering"]),
};

/** Alleen de grid van /boeidelen. Merkpagina's en /vinyplus-dakranden houden Unipanel. */
export function withoutUnipanel<T extends { brandSlug: string; name: string }>(products: T[]): T[] {
  return products.filter((product) => product.brandSlug !== "unipanel" && !/\bunipanel\b/i.test(product.name));
}

export function isExcludedCategoryBrand(category: CategorySlug, slug: string) {
  return EXCLUDED_CATEGORY_BRANDS[category]?.has(slug) ?? false;
}

/** Brand tiles and filter names for one category page. */
export function brandsForCategoryPage(category: CategorySlug, brands: Brand[]) {
  return brandsForCategoryStrip(brands).filter((brand) => !isExcludedCategoryBrand(category, brand.slug));
}

/** `?merk=heering` on dakranden is not a brand filter. Other filters stay. */
export function withoutExcludedCategoryBrand(category: CategorySlug, filters: ListingFilters): ListingFilters {
  const selected = selectedBrands(filters);
  if (!selected.some((slug) => isExcludedCategoryBrand(category, slug))) return filters;
  const next = selected.filter((slug) => !isExcludedCategoryBrand(category, slug));
  return {
    ...filters,
    brandSlug: next.length === 1 ? next[0] : undefined,
    brandSlugs: next.length > 1 ? next : undefined,
  };
}
