import type { Product } from "@/lib/catalog/types";

import { colourPhotoKey, panelPhotoKey } from "@/lib/facade/photo-lookup";
import { normalizeColourKey } from "@/lib/facade/match";
import { applyFillout } from "@/lib/staal/fillout";
import { buildStaalTree, type StaalNode } from "@/lib/staal/tree";

/** Colour and panel photos already on the staal tree. No new product data. */
export function facadeColourPhotos(products: Product[]): Record<string, string> {
  const tree = applyFillout(buildStaalTree(products));
  const photos: Record<string, string> = {};
  const visit = (node: StaalNode) => {
    for (const slug of node.productSlugs) {
      if (node.image) photos[panelPhotoKey(slug)] ??= node.image;
      for (const color of node.colors) {
        if (!color.image || normalizeColourKey(color.name) === "panel-photo") continue;
        photos[colourPhotoKey(slug, color.name)] ??= color.image;
      }
    }
    for (const child of node.children ?? []) visit(child);
  };
  for (const group of tree.groups) visit(group);
  return photos;
}
