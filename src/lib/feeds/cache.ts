import { listProducts } from "@/lib/catalog";

import { buildMerchantFeed, renderGoogleRss, renderProductsCsv } from "./merchant";
import { feedSiteOrigin } from "./origin";

const TTL_MS = 60 * 60 * 1000;

type Slot = { key: string; at: number; xml: string; csv: string };

let slot: Slot | null = null;

export function clearMerchantFeedCache() {
  slot = null;
}

/** Eén cataloguslezing per uur, gedeeld door XML en CSV. */
export async function cachedMerchantBodies() {
  const origin = feedSiteOrigin();
  if (slot && slot.key === origin && Date.now() - slot.at < TTL_MS) return slot;
  const feed = buildMerchantFeed(await listProducts(), { origin });
  slot = {
    key: origin,
    at: Date.now(),
    xml: renderGoogleRss(feed),
    csv: renderProductsCsv(feed),
  };
  return slot;
}
