"use client";

import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import type { Product, ProductVariant } from "@/lib/catalog/types";
import { FASE2_GEVEL_COMPLEET } from "@/lib/facade/config";
import { CART_COMPLETE_BUTTON } from "@/lib/facade/copy";
import { gevelCompleetHref, showsGevelCompleetLink } from "@/lib/facade/link";
import { cn } from "@/lib/utils";

/** Short pointer. The calculator itself lives on /gevel-compleet. */
export function CompleteFacade({ panel, variant }: { panel: Product; variant: ProductVariant }) {
  if (!FASE2_GEVEL_COMPLEET) return null;
  if (!showsGevelCompleetLink(panel)) return null;
  return (
    <section className="border border-kg-lijn bg-white p-4" aria-labelledby="complete-gevel-titel">
      <h2 id="complete-gevel-titel" className="text-[22px] font-medium tracking-[-0.03em]">
        Complete gevel
      </h2>
      <p className="mt-2 text-[15px] leading-normal text-kg-text-2">
        Reken elk vlak om, ook een puntgevel, en bestel panelen plus hulpstukken in deze kleur.
      </p>
      <Link
        href={gevelCompleetHref(panel.slug, variant.colorName, variant.sku)}
        className={cn(buttonVariants({ variant: "signal", size: "sm" }), "mt-4 no-underline hover:no-underline")}
      >
        {CART_COMPLETE_BUTTON}
      </Link>
    </section>
  );
}
