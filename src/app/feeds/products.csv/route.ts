import { cachedMerchantBodies } from "@/lib/feeds/cache";
import { FEED_CACHE_CONTROL } from "@/lib/feeds/merchant";

export const dynamic = "force-dynamic";

export async function GET() {
  const { csv } = await cachedMerchantBodies();
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Cache-Control": FEED_CACHE_CONTROL,
    },
  });
}
