import { cachedMerchantBodies } from "@/lib/feeds/cache";
import { FEED_CACHE_CONTROL } from "@/lib/feeds/merchant";

export const dynamic = "force-dynamic";

export async function GET() {
  const { xml } = await cachedMerchantBodies();
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": FEED_CACHE_CONTROL,
    },
  });
}
