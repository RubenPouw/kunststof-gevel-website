import { isHplSheetCard, isProfileBrandBlocked } from "@/lib/catalog/brand-profiles";
import { isBannedSampleProduct } from "@/lib/staal/banned";
import {
  DISTRIBUTOR_BRAND_SLUGS,
  matchProductLine,
  matchProductLineLoose,
} from "@/lib/catalog/text-rules";
import type { CategorySlug, Product } from "@/lib/catalog/types";

export const BRAND_SECTION_COPY = {
  panels: "Panelen",
  profiles: "Profielen",
  lead: "De prijs is de totaalprijs van de hele lengte, incl. btw.",
  sheetLead: "De prijs is de totaalprijs van de hele plaat, incl. btw.",
} as const;

/** How a product landed on the brand page. */
export type BrandHit = "slug" | "name" | "tag";

const CATEGORY_RANK: Record<CategorySlug, number> = {
  gevelbekleding: 0,
  dakranden: 1,
  plafondpanelen: 2,
  "hpl-platen": 3,
  vensterbanken: 4,
  kozijnafwerking: 5,
  montage: 6,
};

function hiddenProduct(product: Product) {
  if (isBannedSampleProduct(product) || isProfileBrandBlocked(product.brandSlug, product.brand)) return true;
  return /\beko\b/i.test(`${product.slug} ${product.name} ${product.brand} ${product.vendor}`);
}

function ownsAnotherLine(product: Product, brandSlug: string) {
  if (product.brandSlug === brandSlug) return false;
  if (product.brandSlug === "overig" || DISTRIBUTOR_BRAND_SLUGS.has(product.brandSlug)) return false;
  const own = matchProductLineLoose(product.brandSlug.replace(/-/g, " "));
  return Boolean(own && own !== brandSlug);
}

/**
 * Slug match first. A distributor or leftover row can still join via the
 * product name or a Shopify tag when the vendor is not the line.
 */
export function brandHit(product: Product, brandSlug: string): BrandHit | null {
  if (!brandSlug || hiddenProduct(product)) return null;
  if (product.brandSlug === brandSlug) return "slug";
  if (ownsAnotherLine(product, brandSlug)) return null;
  const nameLine = matchProductLineLoose(`${product.name} ${product.slug.replace(/-/g, " ")}`);
  if (nameLine === brandSlug) return "name";
  const tagLine = matchProductLine((product.tags ?? []).join(" "));
  if (tagLine === brandSlug) return "tag";
  return null;
}

/** Boards, dakrand panels, ceiling panels, sheets and sills. Trim stays out. */
export function isBrandPanel(product: Product) {
  if (isHplSheetCard(product) || product.saleUnit === "sheet") return true;
  if (product.category === "vensterbanken") {
    return !/eindkap|profiel|hoek|kap\b/i.test(product.name);
  }
  return product.productGroup === "gevelpaneel";
}

export function isBrandProfile(product: Product) {
  return !isBrandPanel(product);
}

function byCatalogOrder(a: Product, b: Product) {
  const category = (CATEGORY_RANK[a.category] ?? 9) - (CATEGORY_RANK[b.category] ?? 9);
  if (category) return category;
  return a.name.localeCompare(b.name, "nl") || a.slug.localeCompare(b.slug);
}

export type BrandPageSplit = {
  panels: Product[];
  profiles: Product[];
  /** Profiles whose vendor slug is not this line. Name or tag is the only link. */
  profilesViaName: Product[];
  profilesViaTag: Product[];
};

export function splitBrandProducts(products: Product[], brandSlug: string): BrandPageSplit {
  const seen = new Set<string>();
  const panels: Product[] = [];
  const profiles: Product[] = [];
  const profilesViaName: Product[] = [];
  const profilesViaTag: Product[] = [];
  for (const product of products) {
    if (seen.has(product.slug)) continue;
    const hit = brandHit(product, brandSlug);
    if (!hit) continue;
    seen.add(product.slug);
    if (isBrandPanel(product)) {
      panels.push(product);
      continue;
    }
    profiles.push(product);
    if (hit === "name") profilesViaName.push(product);
    if (hit === "tag") profilesViaTag.push(product);
  }
  panels.sort(byCatalogOrder);
  profiles.sort(byCatalogOrder);
  return { panels, profiles, profilesViaName, profilesViaTag };
}

/** Dakranden > merk. VinyPlus keeps its canonical URL. */
export function dakrandBrandPath(slug: string) {
  if (slug === "vinyplus") return "/vinyplus-dakranden";
  return `/boeidelen/${slug}`;
}

/** Gevelbekleding and the other categories keep the brand page. Dakranden does not. */
export function categoryBrandHref(category: CategorySlug | undefined, slug: string) {
  if (category === "dakranden") return dakrandBrandPath(slug);
  return `/merken/${slug}`;
}
