import type { Product } from "@/lib/catalog/types";
import { staalTarget } from "@/lib/staal/tree";

/** Free sample page, with the panel prefilled when the staal tree knows it. */
export function profileSampleHref(product: Product): string {
  const params = new URLSearchParams();
  const target = staalTarget(product);
  if (target) params.set("groep", target.groupId);
  params.set("product", product.slug);
  return `/staalaanvraag?${params.toString()}`;
}
