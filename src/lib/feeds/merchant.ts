import { lengthMeters } from "@/lib/catalog/brand-profiles";
import { publicProductSlug } from "@/lib/catalog/dedupe";
import { applySellingPrices } from "@/lib/catalog/length-price";
import { isHiddenOnKunststofGevel } from "@/lib/catalog/visibility";
import { labelForProductGroup, type CategorySlug, type Product, type ProductVariant } from "@/lib/catalog/types";
import { shopifyOfferPrice, catalogSku, schemaAvailability } from "@/lib/seo/schema";
import { shopifyNumericId } from "@/lib/shopify/ids";

import { feedSiteOrigin } from "./origin";

/**
 * Eén item per variant. De winkelprijs is de prijs van één hele lengte of één plaat,
 * inclusief btw, en die hangt af van lengte en kleur. Eén prijs per product zou alleen
 * de goedkoopste lengte zijn. item_group_id is de publieke productslug.
 * g:sale_price ontbreekt: de catalogus heeft geen compare-at prijs.
 * Zonder merk blijft g:brand weg. identifier_exists is alleen ja bij een GTIN,
 * of bij een MPN samen met een merk. Een los artikelnummer of een los merk blijft staan.
 */

export const FEED_CACHE_CONTROL = "public, max-age=3600, s-maxage=3600";

export const EXCLUSION_REASONS = ["geen-foto", "geen-prijs", "niet-publiek", "montagedienst", "staal"] as const;

export type ExclusionReason = (typeof EXCLUSION_REASONS)[number];

export type FeedExclusion = {
  slug: string;
  variantId?: string;
  reason: ExclusionReason;
};

export type MerchantItem = {
  id: string;
  itemGroupId: string;
  title: string;
  description: string;
  link: string;
  imageLink: string;
  additionalImageLinks: string[];
  price: string;
  availability: "in_stock" | "out_of_stock";
  brand?: string;
  gtin?: string;
  mpn?: string;
  identifierExists: boolean;
  condition: "new";
  productType: string;
  googleProductCategory: string;
  shippingWeight?: string;
  productLength?: string;
  productWidth?: string;
  productHeight?: string;
  customLabel0: string;
  customLabel1: string;
  customLabel2: string;
};

export type FeedStats = {
  productsIn: number;
  items: number;
  excluded: number;
  excludedByReason: Record<ExclusionReason, number>;
  milinBrandOmitted: number;
  milinWithCustomerBrand: number;
  otherForbiddenBrandOmitted: number;
  withGtin: number;
  withMpn: number;
  identifierMissing: number;
  outOfStock: number;
  withDimensions: number;
  withWeight: number;
  svgImages: number;
};

export type MerchantFeed = {
  origin: string;
  items: MerchantItem[];
  exclusions: FeedExclusion[];
  stats: FeedStats;
};

/** Taxonomy-ids, Google product taxonomy (en-US). */
const GOOGLE_PRODUCT_CATEGORY: Record<CategorySlug, string> = {
  gevelbekleding: "503775",
  dakranden: "123",
  plafondpanelen: "7053",
  kozijnafwerking: "7112",
  vensterbanken: "125",
  montage: "115",
  "hpl-platen": "125",
  sandwichpanelen: "125",
  "composiet-vlonderplanken": "2826",
};

const CATEGORY_LABEL: Record<CategorySlug, string> = {
  gevelbekleding: "Gevelbekleding",
  dakranden: "Dakranden",
  plafondpanelen: "Plafondpanelen",
  kozijnafwerking: "Kozijnafwerking",
  vensterbanken: "Vensterbanken",
  montage: "Hulpstukken",
  "hpl-platen": "HPL platen",
  sandwichpanelen: "Sandwichpanelen",
  "composiet-vlonderplanken": "Vlonderplanken",
};

const FORBIDDEN_SOURCE =
  "eko\\s*4u|eko4u|\\beko\\b|milin\\s*board|milinboard|\\bmilin\\b|cavemen|duafort|canexel|linerio|wonderboard";

const FORBIDDEN_BRAND = new RegExp(FORBIDDEN_SOURCE, "i");
const FORBIDDEN_OTHER = /eko\s*4u|eko4u|\beko\b|cavemen|duafort|canexel|linerio|wonderboard/i;
const MILIN = /milinboard|milin\s*board|\bmilin\b/i;
const PHYSICAL =
  /profiel|schroef|clip|kit|reiniger|hoek|kap|plaat|paneel|plank|lat|anker|plug|boor|tape|folie|verbinder|eindkap|start|ventilatie/i;
const SAMPLE = /\b(kleurstalen|kleurstaal|proefmonster|proefstaal|staalset|samplebox|samples|sample)\b/i;
const NOT_SAMPLE = /staalversterking|cortenstaal|edelstaal|\brvs\b/i;

const CSV_COLUMNS = [
  "id",
  "item_group_id",
  "title",
  "description",
  "link",
  "image_link",
  "additional_image_link",
  "price",
  "availability",
  "brand",
  "gtin",
  "mpn",
  "identifier_exists",
  "condition",
  "product_type",
  "google_product_category",
  "shipping_weight",
  "product_length",
  "product_width",
  "product_height",
  "custom_label_0",
  "custom_label_1",
  "custom_label_2",
] as const;

export function merchantAvailability(inStock: boolean): "in_stock" | "out_of_stock" {
  return schemaAvailability(inStock) === "https://schema.org/InStock" ? "in_stock" : "out_of_stock";
}

export function merchantPrice(amount: number) {
  return `${amount.toFixed(2)} EUR`;
}

export function priceClass(incl: number) {
  if (incl < 25) return "tot 25";
  if (incl < 75) return "25 tot 75";
  if (incl < 150) return "75 tot 150";
  if (incl < 400) return "150 tot 400";
  return "vanaf 400";
}

/** GS1-controlecijfer. Alleen 8, 12, 13 of 14 cijfers. */
export function validGtin(value: string | undefined) {
  const digits = (value ?? "").replace(/\s+/g, "");
  if (!/^\d{8}$|^\d{12}$|^\d{13}$|^\d{14}$/.test(digits)) return undefined;
  const body = digits.slice(0, -1);
  const check = Number(digits.at(-1));
  let sum = 0;
  const reversed = [...body].reverse();
  for (let index = 0; index < reversed.length; index += 1) {
    const n = Number(reversed[index]);
    sum += index % 2 === 0 ? n * 3 : n;
  }
  const calc = (10 - (sum % 10)) % 10;
  return calc === check ? digits : undefined;
}

export function isMontageService(product: Pick<Product, "name" | "slug" | "category" | "productType">) {
  const blob = `${product.name} ${product.productType ?? ""} ${product.slug.replace(/-/g, " ")}`;
  if (/\b(montagedienst|montage\s*door\s*ons|plaatsingsdienst|arbeidsloon)\b/i.test(blob)) return true;
  if (PHYSICAL.test(blob)) return false;
  const bare = product.name.trim();
  if (product.category === "montage" && /^montage\b/i.test(bare)) return true;
  const type = (product.productType ?? "").trim().toLowerCase();
  return type === "montage" && product.category === "montage" && !/\d/.test(product.name);
}

export function isNonSaleSample(product: Pick<Product, "name" | "slug" | "productType" | "tags">) {
  const blob = `${product.name} ${product.slug.replace(/-/g, " ")} ${product.productType ?? ""} ${(product.tags ?? []).join(" ")}`;
  if (NOT_SAMPLE.test(blob) && !SAMPLE.test(blob)) return false;
  if (SAMPLE.test(blob)) return true;
  return (product.tags ?? []).some((tag) => /^(sample|kleurstaal|kleurstalen)$/i.test(tag.trim()));
}

export function buildMerchantFeed(products: Product[], options?: { origin?: string }): MerchantFeed {
  const origin = (options?.origin ?? feedSiteOrigin()).replace(/\/$/, "");
  const items: MerchantItem[] = [];
  const exclusions: FeedExclusion[] = [];
  const seen = new Map<string, number>();
  const stats = emptyStats(products.length);

  for (const raw of products) {
    const product = applySellingPrices(raw);
    const blocked = blockReason(product);
    if (blocked) {
      excludeAll(product, blocked, exclusions);
      continue;
    }
    if (!product.variants.length) {
      exclusions.push({ slug: product.slug, reason: "geen-prijs" });
      continue;
    }
    const many = product.variants.length > 1;
    for (const [index, variant] of product.variants.entries()) {
      const variantId = rawVariantId(product, variant, index);
      const price = shopifyOfferPrice(product, variant.price);
      if (price == null) {
        exclusions.push({ slug: product.slug, variantId, reason: "geen-prijs" });
        continue;
      }
      const images = collectImages(product, variant, origin);
      if (!images.length) {
        exclusions.push({ slug: product.slug, variantId, reason: "geen-foto" });
        continue;
      }
      const brand = publicBrand(product);
      const title = variantTitle(product.name, variant, many);
      const description = clip(leadCapital(feedPlain(product.description)) || `${title}. ${categoryLabel(product)}.`, 5000);
      const gtin = validGtin(variant.ean);
      const mpn = catalogSku(product, variant);
      // Merchant: GTIN, of MPN plus merk. Anders identifier_exists=no, met de codes die er wel zijn.
      const identifierExists = Boolean(gtin || (mpn && brand.brand));
      const size = dimensions(product, variant);
      const weight = shippingWeight(product);
      const item: MerchantItem = {
        id: uniqueId(fitId(variantId), seen),
        itemGroupId: fitId(publicProductSlug(product.slug)),
        title,
        description,
        link: `${origin}/producten/${publicProductSlug(product.slug)}`,
        imageLink: images[0]!,
        additionalImageLinks: images.slice(1, 11),
        price: merchantPrice(price),
        availability: merchantAvailability(variant.inStock),
        brand: brand.brand,
        gtin,
        mpn,
        identifierExists,
        condition: "new",
        productType: customerProductType(product, brand.brand),
        googleProductCategory: GOOGLE_PRODUCT_CATEGORY[product.category] ?? "115",
        shippingWeight: weight,
        productLength: size.productLength,
        productWidth: size.productWidth,
        productHeight: size.productHeight,
        customLabel0: categoryLabel(product),
        customLabel1: brand.brand ?? "zonder merk",
        customLabel2: priceClass(price),
      };
      items.push(item);
      if (brand.milin && !brand.brand) stats.milinBrandOmitted += 1;
      if (brand.milin && brand.brand) stats.milinWithCustomerBrand += 1;
      if (!brand.milin && brand.otherForbidden && !brand.brand) stats.otherForbiddenBrandOmitted += 1;
      if (gtin) stats.withGtin += 1;
      if (mpn) stats.withMpn += 1;
      if (!identifierExists) stats.identifierMissing += 1;
      if (item.availability === "out_of_stock") stats.outOfStock += 1;
      if (item.productLength || item.productWidth || item.productHeight) stats.withDimensions += 1;
      if (item.shippingWeight) stats.withWeight += 1;
      if (/\.svg(?:$|\?)/i.test(item.imageLink)) stats.svgImages += 1;
    }
  }

  stats.items = items.length;
  stats.excluded = exclusions.length;
  for (const row of exclusions) stats.excludedByReason[row.reason] += 1;
  return { origin, items, exclusions, stats };
}

export function renderGoogleRss(feed: MerchantFeed) {
  const items = feed.items.map(itemXml).join("\n    ");
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
    "  <channel>",
    `    <title>${xmlText("kunststof-gevel.nl")}</title>`,
    `    <link>${xmlText(`${feed.origin}/`)}</link>`,
    `    <description>${xmlText("Productfeed van kunststof-gevel.nl. Prijzen zijn inclusief btw.")}</description>`,
    items ? `    ${items}` : "",
    "  </channel>",
    "</rss>",
    "",
  ]
    .filter((line) => line !== "")
    .join("\n");
  return body;
}

export function renderProductsCsv(feed: MerchantFeed) {
  const lines = [CSV_COLUMNS.map((column) => csvCell(column)).join(",")];
  for (const item of feed.items) {
    const cells: Record<(typeof CSV_COLUMNS)[number], string> = {
      id: item.id,
      item_group_id: item.itemGroupId,
      title: item.title,
      description: item.description,
      link: item.link,
      image_link: item.imageLink,
      additional_image_link: item.additionalImageLinks.join(","),
      price: item.price,
      availability: item.availability,
      brand: item.brand ?? "",
      gtin: item.gtin ?? "",
      mpn: item.mpn ?? "",
      identifier_exists: item.identifierExists ? "" : "no",
      condition: item.condition,
      product_type: item.productType,
      google_product_category: item.googleProductCategory,
      shipping_weight: item.shippingWeight ?? "",
      product_length: item.productLength ?? "",
      product_width: item.productWidth ?? "",
      product_height: item.productHeight ?? "",
      custom_label_0: item.customLabel0,
      custom_label_1: item.customLabel1,
      custom_label_2: item.customLabel2,
    };
    lines.push(CSV_COLUMNS.map((column) => csvCell(cells[column])).join(","));
  }
  return `${lines.join("\n")}\n`;
}

/** Fouttekst, of null als de XML netjes open- en dichtgaat. */
export function xmlWellFormed(xml: string): string | null {
  if (!xml.startsWith("<?xml")) return "declaratie ontbreekt";
  const body = xml.replace(/<\?xml[^?]*\?>/, "").trim();
  const stack: string[] = [];
  const re = /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<\/([A-Za-z0-9:_-]+)>|<([A-Za-z0-9:_-]+)(\s[^<>]*?)?\s*(\/)?>/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(body))) {
    const text = body.slice(last, match.index);
    if (/[<>]/.test(text)) return "los teken in tekst";
    last = match.index + match[0].length;
    if (match[0].startsWith("<!--") || match[0].startsWith("<![CDATA[")) continue;
    if (match[1]) {
      const open = stack.pop();
      if (open !== match[1]) return `sluit ${match[1]}, verwacht ${open ?? "niets"}`;
      continue;
    }
    if (!match[4]) stack.push(match[2] ?? "");
  }
  if (body.slice(last).trim()) return "rest na de laatste tag";
  if (stack.length) return `open: ${stack.join(", ")}`;
  return null;
}

function emptyStats(productsIn: number): FeedStats {
  return {
    productsIn,
    items: 0,
    excluded: 0,
    excludedByReason: {
      "geen-foto": 0,
      "geen-prijs": 0,
      "niet-publiek": 0,
      montagedienst: 0,
      staal: 0,
    },
    milinBrandOmitted: 0,
    milinWithCustomerBrand: 0,
    otherForbiddenBrandOmitted: 0,
    withGtin: 0,
    withMpn: 0,
    identifierMissing: 0,
    outOfStock: 0,
    withDimensions: 0,
    withWeight: 0,
    svgImages: 0,
  };
}

function blockReason(product: Product): ExclusionReason | null {
  if (isHiddenOnKunststofGevel(product) || isDraft(product) || isShippingProduct(product)) return "niet-publiek";
  if (isMontageService(product)) return "montagedienst";
  if (isNonSaleSample(product)) return "staal";
  return null;
}

function isDraft(product: Product) {
  return (product.tags ?? []).some((tag) => /^(draft|unpublished|niet-publiek|niet publiek|hidden)$/i.test(tag.trim()));
}

function isShippingProduct(product: Product) {
  return /^(verzendkosten|pakketservice)(-|$)/i.test(product.slug) || /verzendkosten|pakketservice/i.test(product.name);
}

function excludeAll(product: Product, reason: ExclusionReason, exclusions: FeedExclusion[]) {
  if (!product.variants.length) {
    exclusions.push({ slug: product.slug, reason });
    return;
  }
  product.variants.forEach((variant, index) => {
    exclusions.push({ slug: product.slug, variantId: rawVariantId(product, variant, index), reason });
  });
}

function publicBrand(product: Product) {
  const blob = `${product.brand} ${product.brandSlug} ${product.vendor}`;
  const milin = MILIN.test(blob);
  const cleaned = feedCustomerText(product.brand);
  const brand = cleaned && !FORBIDDEN_BRAND.test(cleaned) ? leadCapital(cleaned) : undefined;
  const otherForbidden = !milin && !brand && FORBIDDEN_OTHER.test(blob);
  return { brand, milin, otherForbidden };
}

function categoryLabel(product: Product) {
  return CATEGORY_LABEL[product.category] ?? product.category;
}

function productTypePath(product: Product, brand?: string) {
  const parts = [categoryLabel(product)];
  if (product.productGroup) parts.push(labelForProductGroup(product.productGroup, `/${product.category}`));
  if (brand) parts.push(brand);
  return parts.join(" > ");
}

function customerProductType(product: Product, brand?: string) {
  const text = feedCustomerText(productTypePath(product, brand))
    .replace(/^(?:\s*>\s*)+|(?:\s*>\s*)+$/g, "")
    .trim();
  return text || categoryLabel(product);
}

function variantTitle(name: string, variant: ProductVariant, many: boolean) {
  const base = leadCapital(feedPlain(name)) || "Artikel";
  if (!many) return clip(base, 150);
  const extras: string[] = [];
  const color = feedPlain(variant.colorName);
  if (color && !/^(standaard|default title)$/i.test(color) && !containsFold(base, color)) extras.push(color);
  const length = variant.length.trim();
  if (length && !/^stuk$/i.test(length) && !containsFold(base, length)) extras.push(length);
  return clip([base, ...extras].join(", "), 150);
}

function rawVariantId(product: Product, variant: ProductVariant, index: number) {
  const numeric = shopifyNumericId(variant.shopifyVariantId);
  if (variant.shopifyVariantId && /^\d+$/.test(numeric)) return numeric;
  const sku = variant.sku.trim();
  if (sku && variant.skuFromCatalog !== false) return sku;
  return `${publicProductSlug(product.slug)}-${index + 1}`;
}

function fitId(value: string) {
  const text = value.trim();
  if (text.length <= 50) return text;
  return `${text.slice(0, 41)}-${fnv32(text)}`;
}

function uniqueId(id: string, seen: Map<string, number>) {
  if (!seen.has(id)) {
    seen.set(id, 1);
    return id;
  }
  const next = (seen.get(id) ?? 1) + 1;
  seen.set(id, next);
  const suffix = `-${next}`;
  return `${id.slice(0, 50 - suffix.length)}${suffix}`;
}

function fnv32(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function collectImages(product: Product, variant: ProductVariant, origin: string) {
  const urls: string[] = [];
  const push = (url?: string) => {
    const absolute = absoluteImage(origin, url);
    if (!absolute || urls.includes(absolute)) return;
    urls.push(absolute);
  };
  push(variant.image?.url);
  for (const image of product.images) push(image.url);
  return urls;
}

function absoluteImage(origin: string, url: string | undefined) {
  const value = url?.trim() ?? "";
  if (!value) return undefined;
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith("/")) return `${origin}${value}`;
  return undefined;
}

function dimensions(product: Product, variant: ProductVariant) {
  if (product.saleUnit === "sheet") {
    return { productLength: "305 cm", productWidth: "130 cm", productHeight: "0.6 cm" };
  }
  const meters = lengthMeters(variant.length);
  const thick = thicknessMm(product);
  return {
    productLength: meters ? cmLabel(meters * 100) : undefined,
    productWidth: product.workingWidthMm ? cmLabel(product.workingWidthMm / 10) : undefined,
    productHeight: thick ? cmLabel(thick / 10) : undefined,
  };
}

function thicknessMm(product: Product) {
  const row = product.specs.find((spec) => /^dikte$/i.test(spec.label));
  const match = row?.value.match(/(\d+(?:[.,]\d+)?)\s*mm/i);
  if (!match?.[1]) return undefined;
  const value = Number(match[1].replace(",", "."));
  if (!Number.isFinite(value) || value <= 0 || value > 500) return undefined;
  return value;
}

function shippingWeight(product: Product) {
  const row = product.specs.find((spec) => /^gewicht$/i.test(spec.label));
  if (!row) return undefined;
  const kg = row.value.match(/(\d+(?:[.,]\d+)?)\s*kg\b/i);
  if (kg?.[1]) return `${kg[1].replace(",", ".")} kg`;
  const grams = row.value.match(/(\d+(?:[.,]\d+)?)\s*g\b/i);
  if (grams?.[1]) return `${grams[1].replace(",", ".")} g`;
  return undefined;
}

function cmLabel(cm: number) {
  const rounded = Math.round(cm * 10) / 10;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return `${text} cm`;
}

function stripBrands(value: string) {
  return value.replace(new RegExp(FORBIDDEN_SOURCE, "gi"), " ");
}

/** Leeg of weggehaald merk: de merkzin en een leeg label Merk: horen niet in de tekst. */
function dropEmptyBrandCopy(value: string) {
  return value
    .replace(/\bonderdeel\s+(?:van\s+)?het\s*-?\s*assortiment\.?/gi, "")
    .replace(/\bvan\s+is\b/gi, "is")
    .replace(
      /\bMerk\s*:\s*(?=(?:Productlijn|Categorie|Afmeting|Materiaal|Toepassing|Uitvoeringen|SKU|Product)\s*:|[.\s]*$)/gi,
      "",
    );
}

function feedCustomerText(value: string) {
  return tidy(dropEmptyBrandCopy(tidy(stripBrands(value))));
}

function feedPlain(value: string) {
  const withoutTags = value.replace(/<br\s*\/?>/gi, " ").replace(/<\/p>/gi, " ").replace(/<[^>]+>/g, " ");
  const decoded = withoutTags
    .replace(/&mdash;|&#8212;|&#x2014;/gi, "-")
    .replace(/&ndash;|&#8211;|&#x2013;/gi, "-")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");
  const dashed = decoded.replace(/[—–]/g, "-");
  const kept = dashed
    .split(/(?<=[.!?])\s+/)
    .filter((sentence) => !/\b(inkoopprijs|inkoop|kostprijs)\b/i.test(sentence))
    .map((sentence) => readableSentence(sentence))
    .filter(Boolean);
  return tidy(kept.join(" "));
}

function readableSentence(sentence: string) {
  const next = feedCustomerText(sentence);
  if (!next || !sentenceHasContent(next)) return "";
  return next;
}

function sentenceHasContent(sentence: string) {
  const words = sentence
    .replace(/[^a-zA-Zà-ÿ]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter((word) => word && !/^(van|door|voor|met|en|of|het|de|een|niet|ook|dit|die|is|zijn)$/i.test(word));
  return words.length > 0;
}

function tidy(value: string) {
  return value
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([.,;:)])/g, "$1")
    .replace(/[(]\s+/g, "(")
    .replace(/\(\s*\)/g, "")
    .replace(/\bvan\s+voor\b/gi, "voor")
    .replace(/\bdoor\s+voor\b/gi, "voor")
    .replace(/\b(van|door|voor|met)(\s*\.)?$/i, (_match, _word, dot) => (dot ? "." : ""))
    .replace(/\s+([.,;:)])/g, "$1")
    .replace(/^[\s,.;:/|-]+/, "")
    .replace(/[\s,;:/|-]+$/, "")
    .trim();
}

function leadCapital(value: string) {
  const text = value.trim();
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function containsFold(haystack: string, needle: string) {
  return haystack.toLowerCase().includes(needle.trim().toLowerCase());
}

function clip(value: string, max: number) {
  const text = value.trim();
  if (text.length <= max) return text;
  const sliced = text.slice(0, max);
  const space = sliced.lastIndexOf(" ");
  return (space > max - 40 ? sliced.slice(0, space) : sliced).trim();
}

function itemXml(item: MerchantItem) {
  const lines = [
    tag("g:id", item.id),
    tag("g:item_group_id", item.itemGroupId),
    tag("g:title", item.title),
    tag("g:description", item.description),
    tag("g:link", item.link),
    tag("g:image_link", item.imageLink),
    ...item.additionalImageLinks.map((url) => tag("g:additional_image_link", url)),
    tag("g:price", item.price),
    tag("g:availability", item.availability),
    tag("g:brand", item.brand),
    tag("g:gtin", item.gtin),
    tag("g:mpn", item.mpn),
    item.identifierExists ? "" : tag("g:identifier_exists", "no"),
    tag("g:condition", item.condition),
    tag("g:product_type", item.productType),
    tag("g:google_product_category", item.googleProductCategory),
    tag("g:shipping_weight", item.shippingWeight),
    tag("g:product_length", item.productLength),
    tag("g:product_width", item.productWidth),
    tag("g:product_height", item.productHeight),
    tag("g:custom_label_0", item.customLabel0),
    tag("g:custom_label_1", item.customLabel1),
    tag("g:custom_label_2", item.customLabel2),
  ].filter(Boolean);
  return `<item>\n${lines.map((line) => `      ${line}`).join("\n")}\n    </item>`;
}

function tag(name: string, value: string | undefined) {
  if (!value) return "";
  return `<${name}>${xmlText(value)}</${name}>`;
}

function xmlText(value: string) {
  return value
    .replace(/[—–]/g, "-")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function csvCell(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}
