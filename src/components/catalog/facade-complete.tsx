"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import type { CartLine } from "@/lib/cart";
import { FASE2_GEVEL_COMPLEET } from "@/lib/facade/config";
import { CART_COMPLETE_BUTTON, CART_COMPLETE_TEXT, GEVEL_TITLE } from "@/lib/facade/copy";
import { gevelCompleetHref } from "@/lib/facade/link";
import { cn } from "@/lib/utils";

export function FacadeComplete({ lines }: { lines: CartLine[] }) {
  const [cladding, setCladding] = useState<string[]>([]);
  const key = lines.map((line) => line.productSlug).join(",");

  useEffect(() => {
    if (!FASE2_GEVEL_COMPLEET || !key) {
      queueMicrotask(() => setCladding([]));
      return;
    }
    const controller = new AbortController();
    fetch(`/api/winkelwagen/gevel?slugs=${encodeURIComponent(key)}`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : { slugs: [] }))
      .then((data: { slugs?: string[] }) => {
        if (!controller.signal.aborted) setCladding(Array.isArray(data.slugs) ? data.slugs : []);
      })
      .catch(() => {
        if (!controller.signal.aborted) setCladding([]);
      });
    return () => controller.abort();
  }, [key]);

  const line = lines.find((item) => cladding.includes(item.productSlug));
  if (!FASE2_GEVEL_COMPLEET || !line) return null;

  return (
    <section className="mt-10 border border-kg-lijn bg-white p-5">
      <h2 className="text-[22px] font-medium tracking-[-0.03em]">{GEVEL_TITLE}</h2>
      <p className="mt-2 text-[15px] text-kg-text-2">{CART_COMPLETE_TEXT}</p>
      <Link
        href={gevelCompleetHref(line.productSlug, line.colorName || undefined, line.variantSku)}
        className={cn(buttonVariants({ variant: "signal" }), "mt-4 inline-flex no-underline hover:no-underline")}
      >
        {CART_COMPLETE_BUTTON}
      </Link>
    </section>
  );
}
