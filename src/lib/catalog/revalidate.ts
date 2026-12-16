import { revalidatePath, revalidateTag } from "next/cache";

import { clearCatalogCache } from "@/lib/catalog";
import type { CatalogTouch } from "@/lib/catalog/sync";
import { clearMerchantFeedCache } from "@/lib/feeds/cache";

export function revalidateAfterCatalogChange(touch: CatalogTouch) {
  clearCatalogCache();
  clearMerchantFeedCache();
  revalidateTag("shopify-catalog", { expire: 0 });
  if (touch.all) {
    revalidatePath("/", "layout");
    revalidatePath("/feeds/google.xml");
    revalidatePath("/feeds/products.csv");
    return;
  }
  revalidatePath("/");
  revalidatePath("/merken");
  revalidatePath("/sitemap.xml");
  revalidatePath("/feeds/google.xml");
  revalidatePath("/feeds/products.csv");
  revalidatePath("/weergave", "layout");
  for (const category of touch.categories) revalidatePath(`/${category}`);
  for (const brand of touch.brands) revalidatePath(`/merken/${brand}`);
  for (const slug of touch.slugs) {
    revalidatePath(`/producten/${slug}`);
  }
}
