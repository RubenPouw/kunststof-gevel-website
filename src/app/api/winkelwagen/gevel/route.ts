import { NextResponse } from "next/server";

import { listProducts } from "@/lib/catalog";
import { isCladdingPanel } from "@/lib/facade/match";

export const dynamic = "force-dynamic";

/** Slim lookup for the cart upsell. The cart page does not embed the catalog. */
export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("slugs") ?? "";
  const wanted = new Set(
    raw
      .split(",")
      .map((slug) => slug.trim())
      .filter((slug) => /^[a-z0-9-]{1,120}$/.test(slug))
      .slice(0, 40),
  );
  if (!wanted.size) {
    return NextResponse.json({ slugs: [] }, { headers: { "cache-control": "private, no-store" } });
  }
  const products = await listProducts();
  const slugs = products.filter((product) => wanted.has(product.slug) && isCladdingPanel(product)).map((product) => product.slug);
  return NextResponse.json({ slugs }, { headers: { "cache-control": "private, no-store" } });
}
