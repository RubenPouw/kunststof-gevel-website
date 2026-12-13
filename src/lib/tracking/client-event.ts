import { clientIp } from "@/lib/kozijnen/rate-limit";

import { isObviousBotUa } from "./bot";
import { adsFromCookies, consentGranted } from "./consent";
import { settleTracking, trackServerEvent } from "./dispatch";
import type { EcommerceItem } from "./ecommerce-item";
import { isClientEvent } from "./events";
import { rateLimitTracking } from "./rate-limit";

function readItems(raw: unknown): EcommerceItem[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const items: EcommerceItem[] = [];
  for (const entry of raw.slice(0, 10)) {
    if (!entry || typeof entry !== "object") continue;
    const row = entry as Record<string, unknown>;
    const item_id = typeof row.item_id === "string" ? row.item_id.replace(/[^\w.:-]/g, "").slice(0, 80) : "";
    const item_name = typeof row.item_name === "string" ? row.item_name.replace(/\s+/g, " ").trim().slice(0, 120) : "";
    if (!item_id || !item_name) continue;
    const price = typeof row.price === "number" && Number.isFinite(row.price) && row.price >= 0 ? Math.round(row.price * 100) / 100 : 0;
    const quantity =
      typeof row.quantity === "number" && Number.isFinite(row.quantity) && row.quantity > 0
        ? Math.min(999, Math.round(row.quantity))
        : 1;
    const item_brand = typeof row.item_brand === "string" ? row.item_brand.replace(/[^\w .+-]/g, "").trim().slice(0, 60) : "";
    items.push({ item_id, item_name, ...(item_brand ? { item_brand } : {}), price, quantity });
  }
  return items.length ? items : undefined;
}

export async function acceptClientEvent(request: Request, env: NodeJS.ProcessEnv = process.env, fetchImpl: typeof fetch = fetch) {
  if (!rateLimitTracking(clientIp(request))) {
    return new Response(null, { status: 429, headers: { "Cache-Control": "no-store" } });
  }
  if (isObviousBotUa(request.headers.get("user-agent") ?? "")) {
    return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  }
  const raw = await request.text();
  if (raw.length > 8000) return new Response(null, { status: 400, headers: { "Cache-Control": "no-store" } });
  let body: unknown;
  try {
    body = JSON.parse(raw) as unknown;
  } catch {
    return new Response(null, { status: 400, headers: { "Cache-Control": "no-store" } });
  }
  const name = body && typeof body === "object" && "name" in body ? String((body as { name?: unknown }).name ?? "") : "";
  if (!isClientEvent(name)) return new Response(null, { status: 400, headers: { "Cache-Control": "no-store" } });
  const params =
    body && typeof body === "object" && "params" in body ? (body as { params?: unknown }).params : {};
  const items = body && typeof body === "object" && "items" in body ? readItems((body as { items?: unknown }).items) : undefined;
  const header = request.headers.get("cookie");
  const ads = adsFromCookies(header);
  await settleTracking(
    trackServerEvent(
      name,
      (params ?? {}) as Record<string, string | number>,
      {
        consent: consentGranted(header),
        clientId: ads?.clientId,
        gclid: ads?.gclid,
        gbraid: ads?.gbraid,
        wbraid: ads?.wbraid,
        items,
      },
      env,
      fetchImpl,
    ),
  );
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}
