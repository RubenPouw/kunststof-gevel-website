import { registreerKozijnCalculatie } from "@/lib/kozijnen/calculaties-opslag";
import { getLayoutBySlug } from "@/lib/kozijnen/layouts";
import { parseConfig, sizeInRange, sizeMessage } from "@/lib/kozijnen/model";
import { pricesFlagActive, publicPrice } from "@/lib/kozijnen/prices";
import { blocksForLayout, priceLayoutConfig } from "@/lib/kozijnen/quote-price";
import { clientIp, rateLimitKozijn } from "@/lib/kozijnen/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!rateLimitKozijn(clientIp(request), 30)) {
    return Response.json({ pricesActive: false }, { status: 429 });
  }
  if (!pricesFlagActive()) return Response.json({ pricesActive: false });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ pricesActive: false }, { status: 400 });
  }
  if (!body || typeof body !== "object") return Response.json({ pricesActive: false }, { status: 400 });
  const raw = body as { layout?: string; query?: string };
  const layout = getLayoutBySlug(String(raw.layout ?? ""));
  if (!layout || typeof raw.query !== "string") return Response.json({ pricesActive: false }, { status: 400 });
  const config = parseConfig(new URLSearchParams(raw.query), layout);
  if (!sizeInRange(layout, config.width, config.height)) {
    return Response.json({ pricesActive: false, error: sizeMessage(layout, config.width, config.height) }, { status: 400 });
  }
  const priced = publicPrice(priceLayoutConfig(layout, config, true));
  if (!priced.pricesActive) return Response.json({ ...priced, blocks: blocksForLayout(layout, config) });
  let setCookie: string | null = null;
  try {
    setCookie = await registreerKozijnCalculatie(request);
  } catch {
    console.error("[calculaties] opslaan mislukt");
  }
  return Response.json(priced, setCookie ? { headers: { "Set-Cookie": setCookie } } : undefined);
}
