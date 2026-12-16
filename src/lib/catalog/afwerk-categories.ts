import { ROLE_LABEL } from "@/lib/facade/match";
import { slugKey } from "@/lib/catalog/derive";
import { kozijnTypeLabels, kozijnTypeOf, kozijnTypes, type KozijnType } from "@/lib/catalog/kozijn-types";

/** Old listing path. The shop 308s it to /kozijnafwerking. The catalog API still accepts it as a basis. */
export const AFWERKPROFIELEN_PATH = "/kozijnafwerking/afwerkprofielen";

export type AfwerkCategory = {
  slug: string;
  label: string;
};

const HIDDEN_BRAND =
  /\b(?:milinboard|milin|cavemen|duafort|canexel|linerio|wonderboard|eko4u|eko)\b/gi;

/**
 * Product kinds that are not a kozijn type, spelled as in the catalog titles.
 * Hoekprofiel is the same label as the gevel accessory role.
 */
const NAMED_KINDS: { slug: string; label: string; test: RegExp }[] = [
  { slug: "platpaneel", label: "Platpaneel", test: /platpaneel/ },
  { slug: "kamerprofiel", label: "Kamerprofiel", test: /\bkamerprofiel\b/ },
  { slug: "hoekprofiel", label: ROLE_LABEL.hoek, test: /hoekprofiel|\bbinnenhoek\b|\bbuitenhoek\b/ },
];

function titleBlob(product: { name: string; slug: string }) {
  return `${product.name} ${product.slug.replace(/-/g, " ")}`.toLowerCase();
}

/** Phrase before the first measurement, without a hidden supplier name. */
function kindHead(name: string): string | undefined {
  const beforeSize = name.split(/\d/)[0] ?? "";
  const head = beforeSize
    .replace(HIDDEN_BRAND, " ")
    .replace(/[+/]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\b(?:van|voor|door|met)\s*$/i, "")
    .replace(/^[\s,.;:–—-]+|[\s,.;:–—-]+$/g, "")
    .trim();
  if (head.length < 3) return undefined;
  return head.charAt(0).toUpperCase() + head.slice(1);
}

/**
 * Category for one afwerkprofiel.
 * A kozijn type keeps the catalog page label. Other products use the kind
 * in the title (Platpaneel, Hoekprofiel, Kamerprofiel, or the name before the size).
 */
export function afwerkCategoryOf(product: { name: string; slug: string; tags?: string[] }): AfwerkCategory | undefined {
  const type = kozijnTypeOf(product);
  if (type) return { slug: type, label: kozijnTypeLabels[type] };
  const text = titleBlob(product);
  for (const kind of NAMED_KINDS) {
    if (kind.test.test(text)) return { slug: kind.slug, label: kind.label };
  }
  const head = kindHead(product.name);
  if (!head) return undefined;
  return { slug: slugKey(head), label: head };
}

const EXTRA_RANK: Record<string, number> = {
  platpaneel: 0,
  hoekprofiel: 1,
  kamerprofiel: 2,
};

export function afwerkCategoryRank(slug: string) {
  const kozijnIndex = (kozijnTypes as readonly string[]).indexOf(slug);
  if (kozijnIndex >= 0) return kozijnIndex;
  if (slug in EXTRA_RANK) return kozijnTypes.length + EXTRA_RANK[slug];
  return kozijnTypes.length + 10;
}

export function sortAfwerkCategories<T extends AfwerkCategory>(categories: T[]): T[] {
  return [...categories].sort(
    (a, b) => afwerkCategoryRank(a.slug) - afwerkCategoryRank(b.slug) || a.label.localeCompare(b.label, "nl"),
  );
}

export function isKozijnCategorySlug(slug: string): slug is KozijnType {
  return (kozijnTypes as readonly string[]).includes(slug);
}

/** `categorie` query. Unknown tokens are dropped. One or more slugs, comma-separated. */
export function parseAfwerkCategoryParam(value: string | undefined): string[] | undefined {
  if (!value) return undefined;
  const slugs = [
    ...new Set(
      value
        .split(",")
        .map((part) => part.trim().toLowerCase())
        .filter((part) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(part) && part.length <= 60),
    ),
  ].slice(0, 12);
  return slugs.length ? slugs : undefined;
}

export function narrowToAfwerkprofielen<T extends { productGroup?: string | null }>(products: T[]): T[] {
  return products.filter((product) => product.productGroup === "afwerkprofiel");
}
