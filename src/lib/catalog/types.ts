import type { EindkapSystem, KozijnType } from "./kozijn-types";

export const categorySlugs = [
  "gevelbekleding",
  "dakranden",
  "plafondpanelen",
  "kozijnafwerking",
  "vensterbanken",
  "montage",
  "hpl-platen",
  "sandwichpanelen",
  "composiet-vlonderplanken",
] as const;

export type CategorySlug = (typeof categorySlugs)[number];

export const profileTypes = [
  "sponning",
  "potdeksel",
  "rabat",
  "velling",
  "rondkant",
  "quattro",
  "steenstrip",
  "dakrand",
  "vensterbank",
  "profiel",
  "overig",
] as const;

export type ProfileType = (typeof profileTypes)[number];

/** Listing groups. The fine profile type stays for existing type= links. */
export const productGroups = ["gevelpaneel", "afwerkprofiel", "toebehoren"] as const;

export type ProductGroup = (typeof productGroups)[number];

export const productGroupLabels: Record<ProductGroup, string> = {
  gevelpaneel: "Gevelpanelen",
  afwerkprofiel: "Afwerkprofielen",
  toebehoren: "Toebehoren",
};

/** On the ceiling listing the panel group is not a gevel. */
export function labelForProductGroup(group: ProductGroup, basePath?: string) {
  const path = basePath?.split("?")[0] ?? "";
  if ((path === "/plafondpanelen" || path.startsWith("/plafondpanelen/")) && group === "gevelpaneel") {
    return "Plafondpanelen";
  }
  if (path === "/boeidelen" || path.startsWith("/boeidelen/")) {
    if (group === "gevelpaneel") return "Dakrandpanelen";
    if (group === "afwerkprofiel") return "Profielen";
    if (group === "toebehoren") return "Bevestiging";
  }
  if (path === "/rabatdelen" && group === "gevelpaneel") return "Rabatdelen";
  if (path === "/kunststof-vensterbank") {
    if (group === "gevelpaneel") return "Vensterbanken";
    if (group === "afwerkprofiel") return "Profielen en eindkappen";
    if (group === "toebehoren") return "Bevestiging";
  }
  return productGroupLabels[group];
}

export const colorFamilies = [
  "donker",
  "licht",
  "houtlook",
  "groen",
  "blauw",
  "rood",
  "bruin",
  "geel",
  "metaal",
  "steen",
  "overig",
] as const;

export type ColorFamily = (typeof colorFamilies)[number];

export const profileTypeLabels: Record<ProfileType, string> = {
  sponning: "Sponning",
  potdeksel: "Potdeksel",
  rabat: "Rabat",
  velling: "Velling",
  rondkant: "Rondkant",
  quattro: "Quattro",
  steenstrip: "Steenstrip",
  dakrand: "Dakrand",
  vensterbank: "Vensterbank",
  profiel: "Profiel",
  overig: "Overig",
};

export const colorFamilyLabels: Record<ColorFamily, string> = {
  donker: "Donker",
  licht: "Licht",
  houtlook: "Houtlook",
  groen: "Groen",
  blauw: "Blauw",
  rood: "Rood",
  bruin: "Bruin",
  geel: "Geel",
  metaal: "Metaal",
  steen: "Steen",
  overig: "Overig",
};

export type ProductBadge = "Bestseller" | "Nieuw" | "Actie";

export type Spec = {
  label: string;
  value: string;
};

export type ProductColor = {
  name: string;
  hex: string;
  ral?: string;
  popular?: boolean;
  family: ColorFamily;
  skuSuffix?: string;
  sampleId: string;
};

export type ProductVariant = {
  sku: string;
  ean: string;
  colorName: string;
  ral?: string;
  hex: string;
  length: string;
  price: number;
  inStock: boolean;
  stockText?: string;
  popular?: boolean;
  options?: { name: string; value: string }[];
  colorFamily: ColorFamily;
  panelsPerM2?: number;
  /** True when the length was not in the article data and we used 6 m. */
  lengthAssumed?: boolean;
  sampleId: string;
  image?: ProductImage;
  shopifyVariantId?: string;
  /** False als Shopify geen SKU had en de pagina een handle-nummer toont. */
  skuFromCatalog?: boolean;
};

export type ProductImage = {
  url: string;
  alt: string;
};

export type Brand = {
  slug: string;
  name: string;
  summary: string;
};

export type Category = {
  slug: CategorySlug;
  name: string;
  summary: string;
};

export type Product = {
  slug: string;
  name: string;
  vendor: string;
  brand: string;
  brandSlug: string;
  category: CategorySlug;
  description: string;
  specs: Spec[];
  relatedSlugs: string[];
  badge?: ProductBadge;
  variants: ProductVariant[];
  price: number;
  inStock: boolean;
  stockText?: string;
  meta: string;
  palette: string[];
  colors: ProductColor[];
  length: string;
  images: ProductImage[];
  productType?: string;
  source?: "static" | "shopify";
  /**
   * length-incl: variant.price is one whole length including VAT, the Shopify variant price.
   * Missing on older synced rows that still store a metre rate excluding VAT.
   */
  priceBasis?: "length-incl";
  /** Shopify tags, when the catalog row came from the Storefront API. */
  tags?: string[];
  workingWidthMm?: number;
  /** Front-end group for the product-type filter and the default sort. */
  productGroup?: ProductGroup;
  profileType: ProfileType;
  sampleable: boolean;
  /** Whole HPL sheet. The gevel calculator does not apply. */
  saleUnit?: "sheet";
  /** Square metres of one whole sheet. */
  sheetM2?: number;
  panelsPerM2?: number;
  /** Other Shopify handles that are the same article. Not written back to Shopify. */
  aliasSlugs?: string[];
  lengthAssumed?: boolean;
  /** Shopify product.updatedAt when the catalog comes from the Storefront API. */
  updatedAt?: string;
  /** Real files only. Empty means the downloads block stays quiet. */
  downloads?: { label: string; href: string }[];
};

export type SampleColor = {
  id: string;
  brandSlug: string;
  brandName: string;
  colorName: string;
  hex: string;
  ral?: string;
  /** Staalaanvraag line. The header tray only needs the colour fields. */
  path?: string[];
  colorId?: string;
  lineLabel?: string;
  code?: string;
  productSlugs?: string[];
  image?: string;
};

export type ListingFilters = {
  /** One brand. `merk` is a single slug. A list keeps only the first. */
  brandSlug?: string;
  /** Not written. If a list is still present, only the first slug is used. */
  brandSlugs?: string[];
  inStockOnly?: boolean;
  profileType?: ProfileType;
  profileTypes?: ProfileType[];
  productGroup?: ProductGroup;
  productGroups?: ProductGroup[];
  /** Finer type on /kozijnafwerking. Same `type` query as the gevel profile. */
  kozijnType?: KozijnType;
  kozijnTypes?: KozijnType[];
  /** Second filter for eindkappen: Keralit, Novaboard, Lignodur, Milinboard. */
  eindkapSystem?: EindkapSystem;
  eindkapSystems?: EindkapSystem[];
  colorFamily?: ColorFamily;
  workingWidthMm?: number;
  /** Exact colour name, slugified. One `kleurnaam` value. */
  colorSlug?: string;
  /** Two or more colour names. Same `kleurnaam` param, comma-separated. */
  colorSlugs?: string[];
  /** RAL digits, for example 7016. */
  ral?: string;
  /** One place. A single `plek` value stays this field. */
  ceilingPlace?: "binnen" | "buiten";
  /** Two places. Same `plek` param, comma-separated. */
  ceilingPlaces?: ("binnen" | "buiten")[];
  /**
   * One or more categories on /kozijnafwerking/afwerkprofielen.
   * Query `categorie`, comma-separated. Not a listing rewrite key.
   */
  afwerkCategories?: string[];
};
