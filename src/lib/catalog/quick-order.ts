import type { Product } from "@/lib/catalog/types";

/** Wat de browser van een variant mag zien. Alleen verkoopprijs, geen inkoop. */
export type QuickOrderVariant = {
  sku: string;
  colorName: string;
  length: string;
  priceIncl: number;
  shopifyVariantId?: string;
  hex: string;
  image?: string;
};

export type QuickOrderItem = {
  slug: string;
  name: string;
  brand: string;
  variants: QuickOrderVariant[];
};

const CLIENT_KEYS = ["slug", "name", "brand", "variants"] as const;
const VARIANT_KEYS = ["sku", "colorName", "length", "priceIncl", "shopifyVariantId", "hex", "image"] as const;

export function quickOrderCatalog(products: Product[]): QuickOrderItem[] {
  return products.flatMap((product) => {
    const variants = product.variants.flatMap((variant) => {
      if (!variant.sku.trim() || !(variant.price > 0)) return [];
      const row: QuickOrderVariant = {
        sku: variant.sku,
        colorName: variant.colorName,
        length: variant.length,
        priceIncl: variant.price,
        hex: variant.hex,
      };
      if (variant.shopifyVariantId) row.shopifyVariantId = variant.shopifyVariantId;
      const image = variant.image?.url ?? product.images[0]?.url;
      if (image) row.image = image;
      return [row];
    });
    if (!variants.length) return [];
    return [{ slug: product.slug, name: product.name, brand: product.brand, variants }];
  });
}

export function quickOrderClientKeys() {
  return { item: CLIENT_KEYS, variant: VARIANT_KEYS };
}

export function searchQuickOrder(items: QuickOrderItem[], query: string, limit = 8) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const compact = q.replace(/[^a-z0-9]/g, "");
  return items
    .filter((item) => {
      const text = [item.name, item.brand, ...item.variants.flatMap((variant) => [variant.sku, variant.colorName])]
        .join(" ")
        .toLowerCase();
      if (text.includes(q)) return true;
      if (compact.length < 3) return false;
      return item.variants.some((variant) => variant.sku.toLowerCase().replace(/[^a-z0-9]/g, "").includes(compact));
    })
    .slice(0, limit);
}

export function findQuickVariant(items: QuickOrderItem[], sku: string) {
  const needle = sku.trim().toLowerCase();
  if (!needle) return undefined;
  for (const item of items) {
    const variant = item.variants.find((row) => row.sku.toLowerCase() === needle);
    if (variant) return { item, variant };
  }
  return undefined;
}

export type SkuQtyLine = { sku: string; qty: number };

/** Regels als `SKU;aantal`. Lege regels slaan we over. */
export function parseSkuQtyList(text: string): { ok: SkuQtyLine[]; bad: string[] } {
  const ok: SkuQtyLine[] = [];
  const bad: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const parts = line.split(";").map((part) => part.trim());
    const qty = parts.length === 2 ? Number(parts[1]) : Number.NaN;
    if (!parts[0] || parts.length !== 2 || !Number.isInteger(qty) || qty < 1 || qty > 999) {
      bad.push(line);
      continue;
    }
    ok.push({ sku: parts[0], qty });
  }
  return { ok, bad };
}
