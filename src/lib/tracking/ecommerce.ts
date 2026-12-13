import { browserConsent } from "@/lib/tracking/browser";
import { isObviousBrowserBot } from "@/lib/tracking/bot";
import type { EcommerceItem } from "@/lib/tracking/ecommerce-item";

export const ECOMMERCE_EVENTS = ["view_item", "add_to_cart", "begin_checkout", "add_shipping_info"] as const;

export type EcommerceEventName = (typeof ECOMMERCE_EVENTS)[number];

export type { EcommerceItem };

const recent = new Map<string, number>();

function fresh(key: string) {
  const now = Date.now();
  const prev = recent.get(key) ?? 0;
  if (now - prev < 1500) return false;
  recent.set(key, now);
  return true;
}

function cleanItem(item: EcommerceItem): EcommerceItem | null {
  const item_id = item.item_id.replace(/[^\w.:-]/g, "").slice(0, 80);
  const item_name = item.item_name.replace(/\s+/g, " ").trim().slice(0, 120);
  if (!item_id || !item_name) return null;
  const price = Number.isFinite(item.price) && item.price >= 0 ? Math.round(item.price * 100) / 100 : 0;
  const quantity = Number.isFinite(item.quantity) && item.quantity > 0 ? Math.min(999, Math.round(item.quantity)) : 1;
  const item_brand = item.item_brand?.replace(/[^\w .+-]/g, "").trim().slice(0, 60);
  return { item_id, item_name, ...(item_brand ? { item_brand } : {}), price, quantity };
}

/**
 * GA4 e-commerce via dataLayer (GTM) and the first-party endpoint.
 * Skips obvious bots and visitors who have not accepted statistics.
 * Prices are incl. btw, the same amount as the Shopify order total.
 */
export function trackEcommerce(
  name: EcommerceEventName,
  input: { value: number; items: EcommerceItem[]; shipping_tier?: string },
) {
  if (typeof window === "undefined") return;
  if (isObviousBrowserBot()) return;
  if (browserConsent() !== "granted") return;
  const items = input.items.map(cleanItem).filter((item): item is EcommerceItem => Boolean(item)).slice(0, 10);
  if (!items.length) return;
  const value = Number.isFinite(input.value) && input.value >= 0 ? Math.round(input.value * 100) / 100 : 0;
  const shipping_tier = input.shipping_tier?.replace(/[^\w .+-]/g, "").trim().slice(0, 40);
  const key = `${name}:${items.map((item) => `${item.item_id}x${item.quantity}`).join(",")}:${shipping_tier ?? ""}`;
  if (!fresh(key)) return;

  const win = window as Window & { dataLayer?: unknown[] };
  win.dataLayer = win.dataLayer || [];
  win.dataLayer.push({ ecommerce: null });
  win.dataLayer.push({
    event: name,
    ecommerce: {
      currency: "EUR",
      value,
      ...(shipping_tier ? { shipping_tier } : {}),
      items,
    },
  });

  const params: Record<string, string | number> = { currency: "EUR", value };
  if (shipping_tier) params.shipping_tier = shipping_tier;
  const first = items[0];
  if (first && (name === "view_item" || name === "add_to_cart")) {
    params.item_id = first.item_id;
    params.item_name = first.item_name;
    if (first.item_brand) params.item_brand = first.item_brand;
    params.quantity = first.quantity;
  }

  try {
    void fetch("/api/tracking/gebeurtenis", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, params, items }),
      keepalive: true,
    });
  } catch {
    // Meten mag de winkel niet raken.
  }
}
