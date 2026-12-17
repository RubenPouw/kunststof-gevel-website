/**
 * Customer-facing names and copy.
 * Slugs, SKUs and supplier sync keep the original Shopify words.
 */

const MILIN_NL = /\bmilin\.nl\b/gi;
const MILINBOARD = /\bmilin\s*board\b/gi;
const MILIN = /\bmilin\b/gi;
const CAVEMEN = /\bcavemen\b/gi;

export function mentionsHiddenSupplier(text: string) {
  return /\bmilin(?:\s*board)?\b|\bmilin\.nl\b|\bcavemen\b/i.test(text);
}

/** Vendor or brand that must not appear as a shop brand. */
export function isHiddenCustomerBrand(slug = "", name = "") {
  const text = `${slug} ${name}`.replace(/[-_]+/g, " ");
  return /\bmilin(?:\s*board)?\b/i.test(text) || /\bcavemen\b/i.test(text);
}

/**
 * Public id for a hidden supplier. The colour suffix of a sample id stays,
 * so swatch order does not change. Product URLs stay on their current slug.
 */
export function publicSupplierSlug(slug: string): string {
  const key = slug.trim().toLowerCase();
  if (key === "milinboard" || key === "milin-board") return "bank";
  if (key === "milin") return "profiel";
  return slug;
}

export function publicSampleId(id: string): string {
  const split = id.indexOf(":");
  if (split <= 0) return id;
  const prefix = publicSupplierSlug(id.slice(0, split));
  return prefix === id.slice(0, split) ? id : `${prefix}${id.slice(split)}`;
}

function publicArticleCode(sku: string) {
  return sku.replace(/milinboard/gi, "bank").replace(/milin/gi, "profiel");
}

/** Drop supplier handles from the object a client page serializes. Lookup aliases stay on the server. */
export function customerPageProduct<T extends { aliasSlugs?: string[] }>(product: T): T {
  if (!product.aliasSlugs?.some((item) => /milin/i.test(item))) return product;
  return { ...product, aliasSlugs: product.aliasSlugs.filter((item) => !/milin/i.test(item)) };
}

/**
 * Where a Milin or Milinboard brand page used to live.
 * Milinboard is the vensterbank line. Milin is the kozijnafwerking.
 */
export function hiddenBrandTarget(slug: string): string | null {
  const key = slug.trim().toLowerCase();
  if (key === "milinboard" || key === "milin-board") return "/kunststof-vensterbank";
  if (key === "milin") return "/kozijnafwerking";
  if (key === "cavemen") return "/gevelbekleding";
  return null;
}

function tidy(value: string) {
  return value
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([.,;:)])/g, "$1")
    .replace(/([(])\s+/g, "$1")
    .replace(/\(\s*\)/g, "")
    .replace(/^[\s,.;:–—-]+|[\s,.;:–—-]+$/g, "")
    .trim();
}

function stripSupplierWords(value: string) {
  return value
    .replace(/\bdoor\s+cavemen\b/gi, "door ons")
    .replace(MILIN_NL, " ")
    .replace(MILINBOARD, " ")
    .replace(MILIN, " ")
    .replace(CAVEMEN, " ");
}

/** Product title for the shop. Handles and SKUs are not passed in. */
export function customerProductName(name: string) {
  if (!mentionsHiddenSupplier(name)) return name;
  let next = tidy(stripSupplierWords(name));
  next = next.replace(/\b(voor|van|door|met)\s*$/i, "").trim();
  if (!next) return "";
  return next.charAt(0).toUpperCase() + next.slice(1);
}

function sentencesOf(line: string) {
  return line
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function neutralizeSentence(sentence: string) {
  if (!mentionsHiddenSupplier(sentence)) return sentence;
  if (/^\s*merk\s*:/i.test(sentence)) return "";
  const stripped = tidy(stripSupplierWords(sentence)).replace(/\b(de|het|een)\s+(de|het|een)\b/gi, "$1");
  const supplierAside = /\b(lijn|merk)\s+van\s+(milin(?:\s*board)?|cavemen)\b/i.test(sentence);
  if (supplierAside && (/lijn\s*\.?\s*$/i.test(stripped) || stripped.length < 28)) return "";
  if (stripped.length < 12) return "";
  if (/^(is|zijn|van|door|voor|met|en|of)\b/i.test(stripped)) return "";
  let next = stripped;
  if (/[.!?]\s*$/.test(sentence) && !/[.!?]$/.test(next)) {
    next = `${next}${sentence.trim().slice(-1)}`;
  }
  return next.charAt(0).toUpperCase() + next.slice(1);
}

/**
 * Drop Merk-lines and sentences that only name the supplier.
 * Other sentences lose the word and stay readable.
 */
export function customerDescription(text: string) {
  if (!text || !mentionsHiddenSupplier(text)) return text;
  const blocks = text.split(/\n+|<\/p>|<br\s*\/?>/i);
  const kept: string[] = [];
  for (const block of blocks) {
    const line = block.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (!line) continue;
    const next = sentencesOf(line)
      .map((sentence) => neutralizeSentence(sentence))
      .filter(Boolean)
      .join(" ");
    if (next.trim()) kept.push(next.trim());
  }
  return kept.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

export function customerAlt(text: string) {
  const name = customerProductName(text);
  return name || customerDescription(text);
}

type CustomerFields = {
  name: string;
  description: string;
  brand: string;
  brandSlug: string;
  vendor: string;
  sku?: string;
  tags?: string[];
  relatedSlugs?: string[];
  specs: { label: string; value: string }[];
  images: { alt: string }[];
  colors?: { name: string; sampleId?: string }[];
  variants: { colorName: string; sku?: string; sampleId?: string; image?: { alt: string } | undefined }[];
};

/** Shop view of a catalog row. The public product URL stays. Supplier ids in the payload do not. */
export function presentCustomerProduct<T extends CustomerFields>(product: T): T {
  const name = customerProductName(product.name) || "Artikel";
  const hiddenBrand = isHiddenCustomerBrand(product.brandSlug, product.brand);
  const unnamedBrand = hiddenBrand || product.brandSlug === "overig" || /^overig$/i.test(product.brand);
  const altOf = (alt: string) => {
    const next = customerAlt(alt);
    return next && !mentionsHiddenSupplier(next) ? next : name;
  };
  return {
    ...product,
    name,
    description: customerDescription(product.description),
    brand: unnamedBrand ? "" : product.brand,
    brandSlug: publicSupplierSlug(product.brandSlug),
    sku: product.sku ? publicArticleCode(product.sku) : product.sku,
    vendor: isHiddenCustomerBrand("", product.vendor) || /^overig$/i.test(product.vendor) ? "" : product.vendor,
    tags: product.tags?.filter((tag) => !/milin/i.test(tag)),
    relatedSlugs: product.relatedSlugs?.filter((slug) => !/milin/i.test(slug)),
    colors: product.colors?.map((color) => ({
      ...color,
      sampleId: color.sampleId ? publicSampleId(color.sampleId) : color.sampleId,
    })),
    specs: product.specs.flatMap((spec) => {
      if (/^merk$/i.test(spec.label) && (isHiddenCustomerBrand("", spec.value) || /^overig$/i.test(spec.value))) return [];
      const value = customerDescription(spec.value);
      if (!value.trim() || mentionsHiddenSupplier(value)) return [];
      return [{ ...spec, value }];
    }),
    images: product.images.map((image) => ({ ...image, alt: altOf(image.alt) })),
    variants: product.variants.map((variant) => ({
      ...variant,
      colorName: customerProductName(variant.colorName) || variant.colorName,
      sku: variant.sku ? publicArticleCode(variant.sku) : variant.sku,
      sampleId: variant.sampleId ? publicSampleId(variant.sampleId) : variant.sampleId,
      image: variant.image ? { ...variant.image, alt: altOf(variant.image.alt) } : variant.image,
    })),
  };
}
