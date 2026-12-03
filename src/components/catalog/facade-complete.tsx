"use client";

import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import type { CartLine } from "@/lib/cart";
import type { Product } from "@/lib/catalog/types";
import { CART_COMPLETE_BUTTON, CART_COMPLETE_TEXT, GEVEL_TITLE } from "@/lib/facade/copy";
import { gevelCompleetHref } from "@/lib/facade/link";
import { isCladdingPanel } from "@/lib/facade/match";
import { cn } from "@/lib/utils";

export function FacadeComplete({
  lines,
  catalog,
  enabled = false,
}: {
  lines: CartLine[];
  catalog: Product[];
  enabled?: boolean;
}) {
  if (!enabled) return null;
  let group: { slug: string; colorName: string; sku: string } | null = null;
  for (const line of lines) {
    const product = catalog.find((item) => item.slug === line.productSlug);
    if (!product || !isCladdingPanel(product)) continue;
    group = { slug: product.slug, colorName: line.colorName ?? "", sku: line.variantSku };
    break;
  }

  if (!group) return null;

  return (
    <section className="mt-10 border border-kg-lijn bg-white p-5">
      <h2 className="text-[22px] font-medium tracking-[-0.03em]">{GEVEL_TITLE}</h2>
      <p className="mt-2 text-[15px] text-kg-text-2">{CART_COMPLETE_TEXT}</p>
      <Link
        href={gevelCompleetHref(group.slug, group.colorName || undefined, group.sku)}
        className={cn(buttonVariants({ variant: "signal" }), "mt-4 inline-flex no-underline hover:no-underline")}
      >
        {CART_COMPLETE_BUTTON}
      </Link>
    </section>
  );
}
