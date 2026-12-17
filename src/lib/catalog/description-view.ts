/**
 * Turn a raw feed description into prose plus a spec table.
 * Banned supplier names never reach the customer.
 */

const BANNED = /\b(?:duafort|canexel|linerio|wonderboard|eko4u|eko|milin|cavemen)\b/gi;

const LABEL_SOURCE = [
  "Werkende breedte",
  "Productlijn",
  "Artikelnummers",
  "Artikelnummer",
  "Artikelnr",
  "Afmeting",
  "Categorie",
  "Materiaal",
  "Kleuren",
  "Kleur",
  "Product",
  "Dikte",
  "Lengte",
  "Merk",
  "SKU",
];

export type DescriptionRow = { label: string; value: string };

export function stripBannedBrands(text: string) {
  return text
    .replace(BANNED, " ")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([.,;:])/g, "$1")
    .replace(/^[\s,.;:]+|[\s,.;:]+$/g, "")
    .trim();
}

function canonicalLabel(label: string) {
  const key = label.toLowerCase();
  if (key === "sku" || key.startsWith("artikel")) return "Artikelnummer";
  if (key === "kleur") return "Kleuren";
  if (key === "productlijn") return "Productlijn";
  if (key === "werkende breedte") return "Werkende breedte";
  return label.charAt(0).toUpperCase() + label.slice(1).toLowerCase();
}

/** Whole sentences only. An unfinished tail is dropped when an earlier sentence exists. */
export function completeProse(text: string, max = 3) {
  const clean = stripBannedBrands(text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "));
  if (!clean) return "";
  const parts = clean
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const finished = parts.filter((part) => /[.!?]$/.test(part));
  if (finished.length) return finished.slice(0, max).join(" ");
  return parts.slice(0, max).join(" ");
}

function splitDump(text: string): { prose: string; rows: DescriptionRow[] } | null {
  const pattern = new RegExp(`\\b(${LABEL_SOURCE.join("|")})\\s*:`, "gi");
  const hits: { label: string; index: number; end: number }[] = [];
  for (const match of text.matchAll(pattern)) {
    if (match.index == null) continue;
    hits.push({ label: match[1] ?? "", index: match.index, end: match.index + match[0].length });
  }
  if (hits.length < 2) return null;
  const rows: DescriptionRow[] = [];
  for (let index = 0; index < hits.length; index += 1) {
    const hit = hits[index];
    if (!hit) continue;
    const label = canonicalLabel(hit.label);
    if (label === "Product") continue;
    const value = stripBannedBrands(text.slice(hit.end, hits[index + 1]?.index ?? text.length));
    if (!value) continue;
    if (label === "Merk" && !stripBannedBrands(value)) continue;
    rows.push({ label, value });
  }
  return { prose: completeProse(text.slice(0, hits[0]?.index ?? 0)), rows };
}

const ROW_ORDER = [
  "Werkende breedte",
  "Lengte",
  "Dikte",
  "Materiaal",
  "Kleuren",
  "Merk",
  "Productlijn",
  "Artikelnummer",
  "Categorie",
  "Afmeting",
];

function pushRow(rows: DescriptionRow[], label: string, value: string | undefined) {
  const next = stripBannedBrands(value ?? "");
  if (!next) return;
  if (rows.some((row) => row.label.toLowerCase() === label.toLowerCase())) return;
  rows.push({ label, value: next });
}

export function productDescriptionView(input: {
  description: string;
  workingWidthMm?: number;
  length?: string;
  specs?: { label: string; value: string }[];
  colors?: string[];
  brand?: string;
  skus?: string[];
  categoryName?: string;
}): { prose: string; rows: DescriptionRow[] } {
  const text = input.description.replace(/\s+/g, " ").trim();
  const dump = splitDump(text);
  const prose = dump ? dump.prose : completeProse(text);
  const rows = [...(dump?.rows ?? [])];
  for (const spec of input.specs ?? []) {
    const label = canonicalLabel(spec.label.trim());
    if (label === "Product") continue;
    pushRow(rows, label, spec.value);
  }
  if (input.workingWidthMm) pushRow(rows, "Werkende breedte", `${input.workingWidthMm} mm`);
  if (input.length) pushRow(rows, "Lengte", input.length);
  if (input.colors?.length) pushRow(rows, "Kleuren", input.colors.join(", "));
  pushRow(rows, "Merk", input.brand);
  if (input.skus?.length) pushRow(rows, "Artikelnummer", input.skus.join(", "));
  if (input.categoryName) pushRow(rows, "Categorie", input.categoryName);
  rows.sort((a, b) => {
    const left = ROW_ORDER.indexOf(a.label);
    const right = ROW_ORDER.indexOf(b.label);
    return (left === -1 ? 99 : left) - (right === -1 ? 99 : right);
  });
  return { prose, rows };
}
