import { labelColour } from "@/lib/catalog/colours";
import { inferProductGroup } from "@/lib/catalog/measures";
import { parseLengthMeters } from "@/lib/catalog/text-rules";
import type { Product, ProductVariant } from "@/lib/catalog/types";

export const ACCESSORY_ROLES = ["begin", "eind", "hoek", "sluit", "schroef", "reiniger"] as const;

export type AccessoryRole = (typeof ACCESSORY_ROLES)[number];

export const ROLE_LABEL: Record<AccessoryRole, string> = {
  begin: "Beginprofiel",
  eind: "Eindprofiel",
  hoek: "Hoekprofiel",
  sluit: "Sluitprofiel",
  schroef: "Schroeven",
  reiniger: "Reiniger",
};

const FAMILIES = ["rondkant", "quattro", "potdeksel", "velling", "sponning", "rabat"] as const;

const UNIVERSAL_COLOUR =
  /^(rvs|rvs a2|standaard|standaardkleur|blank|naturel|transparant|zonder folie|default title)$/;

export function normalizeColourKey(value: string): string {
  return labelColour(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Same colour, or the same name with a RAL code behind it. Not a different wood decor. */
export function coloursEqual(a: string, b: string): boolean {
  const left = normalizeColourKey(a);
  const right = normalizeColourKey(b);
  if (!left || !right) return false;
  if (left === right) return true;
  const [short, long] = left.length <= right.length ? [left, right] : [right, left];
  if (short.length < 4) return false;
  return long.startsWith(`${short} `);
}

export function isUniversalColour(name: string): boolean {
  return UNIVERSAL_COLOUR.test(normalizeColourKey(name));
}

export function accessoryRole(name: string): AccessoryRole | null {
  const text = name.toLowerCase();
  if (/schroef/.test(text)) return "schroef";
  if (/reiniger|\bcleaner\b/.test(text)) return "reiniger";
  if (/eindkap/.test(text)) return null;
  if (/montage\s*profiel|montageprofiel/.test(text)) return "begin";
  if (/startprofiel|\bstart\b|beginprofiel|onderprofiel|ventilatieprofiel/.test(text)) return "begin";
  if (/eindprofiel|afwerkingsprofiel|bovenprofiel/.test(text)) return "eind";
  if (/sluitprofiel|\bsluit\b|verbind|binnenhoek|inwendig|stootvoeg/.test(text)) return "sluit";
  if (/hoekprofiel|buitenhoek|uitwendig|\bhoek\b/.test(text)) return "hoek";
  return null;
}

export function isCladdingPanel(product: Pick<Product, "name" | "category">): boolean {
  if (inferProductGroup(product.name) !== "gevelpaneel") return false;
  return (
    product.category === "gevelbekleding" ||
    product.category === "dakranden" ||
    product.category === "plafondpanelen"
  );
}

function mentionsDakrand(name: string) {
  return /dakrand|boeideel/.test(name.toLowerCase());
}

export function sameAccessoryLine(panel: Pick<Product, "name" | "category" | "brandSlug">, accessoryName: string): boolean {
  const panelDak = mentionsDakrand(panel.name) || panel.category === "dakranden";
  const accessoryDak = mentionsDakrand(accessoryName);
  const role = accessoryRole(accessoryName);
  if (panelDak) {
    if (role === "schroef" || role === "reiniger") return true;
    return accessoryDak;
  }
  return !accessoryDak;
}

function familyOf(name: string): (typeof FAMILIES)[number] | null {
  const text = name.toLowerCase();
  for (const family of FAMILIES) {
    if (text.includes(family)) return family;
  }
  return null;
}

function faceWidths(name: string): number[] {
  return [...name.matchAll(/(\d+(?:[.,]\d+)?)\s*mm/gi)]
    .map((match) => Number(match[1].replace(",", ".")))
    .filter((value) => value >= 80 && value <= 400)
    .map((value) => Math.round(value));
}

/** Negative when the accessory belongs to another width or profile family. */
export function accessoryFitScore(panelName: string, accessoryName: string): number {
  const accessoryFamily = familyOf(accessoryName);
  const panelFamily = familyOf(panelName);
  if (accessoryFamily && accessoryFamily !== panelFamily) return -1;

  const accessoryWidths = faceWidths(accessoryName);
  const panelWidths = faceWidths(panelName);
  const widthHit = accessoryWidths.length > 0 && panelWidths.some((width) => accessoryWidths.includes(width));
  if (accessoryWidths.length > 0 && panelWidths.length > 0 && !widthHit) return -1;

  let score = 0;
  if (accessoryFamily) score += 10;
  if (widthHit) score += 6;
  const text = accessoryName.toLowerCase();
  if (accessoryRole(accessoryName) === "begin" && /start/.test(text)) score += 3;
  if (accessoryRole(accessoryName) === "hoek" && /hoekprofiel|buitenhoek/.test(text)) score += 1;
  return score;
}

export function variantForAccessory(
  product: Product,
  role: AccessoryRole,
  colorName: string,
): ProductVariant | undefined {
  const exact = product.variants.find((variant) => coloursEqual(variant.colorName, colorName));
  if (exact) return exact;

  const priced = product.variants.filter((variant) => variant.price > 0);
  const pool = priced.length ? priced : product.variants;
  const universal = pool.filter((variant) => isUniversalColour(variant.colorName));
  const coloured = pool.filter((variant) => !isUniversalColour(variant.colorName));

  if (role === "schroef" || role === "reiniger") {
    return universal[0] ?? pool[0];
  }
  if (coloured.length === 0) return universal[0];
  return undefined;
}

export type MatchedAccessory = {
  role: AccessoryRole;
  product: Product;
  variant: ProductVariant;
  sameColour: boolean;
};

export function matchAccessories(panel: Product, products: Product[], colorName: string): MatchedAccessory[] {
  const picks = new Map<AccessoryRole, MatchedAccessory & { score: number }>();

  for (const candidate of products) {
    if (candidate.slug === panel.slug || candidate.brandSlug !== panel.brandSlug) continue;
    if (isCladdingPanel(candidate)) continue;
    const role = accessoryRole(candidate.name);
    if (!role) continue;
    if (!sameAccessoryLine(panel, candidate.name)) continue;
    const fit = accessoryFitScore(panel.name, candidate.name);
    if (fit < 0) continue;
    const variant = variantForAccessory(candidate, role, colorName);
    if (!variant) continue;
    const sameColour = coloursEqual(variant.colorName, colorName);
    const score = fit + (sameColour ? 2 : 0);
    const current = picks.get(role);
    if (
      !current ||
      score > current.score ||
      (score === current.score && candidate.slug.localeCompare(current.product.slug, "nl") < 0)
    ) {
      picks.set(role, { role, product: candidate, variant, sameColour, score });
    }
  }

  return ACCESSORY_ROLES.flatMap((role) => {
    const pick = picks.get(role);
    return pick ? [{ role, product: pick.product, variant: pick.variant, sameColour: pick.sameColour }] : [];
  });
}

export function companionsByRole(panel: Product, products: Product[]): { role: AccessoryRole; product: Product }[] {
  const picks = new Map<AccessoryRole, { product: Product; score: number }>();
  for (const candidate of companionProducts(panel, products)) {
    const role = accessoryRole(candidate.name);
    if (!role) continue;
    const score = accessoryFitScore(panel.name, candidate.name);
    const current = picks.get(role);
    if (!current || score > current.score || (score === current.score && candidate.slug.localeCompare(current.product.slug, "nl") < 0)) {
      picks.set(role, { product: candidate, score });
    }
  }
  return ACCESSORY_ROLES.flatMap((role) => {
    const pick = picks.get(role);
    return pick ? [{ role, product: pick.product }] : [];
  });
}

export function companionProducts(panel: Product, products: Product[]): Product[] {
  return products
    .filter((candidate) => {
      if (candidate.slug === panel.slug || candidate.brandSlug !== panel.brandSlug) return false;
      if (isCladdingPanel(candidate)) return false;
      const role = accessoryRole(candidate.name);
      if (!role) return false;
      if (!sameAccessoryLine(panel, candidate.name)) return false;
      return accessoryFitScore(panel.name, candidate.name) >= 0;
    })
    .sort((a, b) => a.name.localeCompare(b.name, "nl"));
}

export function piecesPerPack(product: Pick<Product, "name" | "specs">, fallback: number): number {
  const text = [product.name, ...product.specs.map((spec) => `${spec.label} ${spec.value}`)].join(" ");
  const match = text.match(/(\d{2,4})\s*stuks?/i);
  if (!match) return fallback;
  const count = Number(match[1]);
  if (count >= 10 && count <= 5000) return count;
  return fallback;
}

export function soldLengthMeters(length: string): number | undefined {
  return parseLengthMeters(length);
}
