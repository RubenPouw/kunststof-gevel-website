"use client";

import { useSearchParams } from "next/navigation";
import type { ComponentProps } from "react";

import { ProductDetail } from "@/app/producten/[slug]/product-detail";

type Props = Omit<ComponentProps<typeof ProductDetail>, "initialColor">;

export function ProductDetailFromUrl(props: Props) {
  const kleur = useSearchParams().get("kleur") || undefined;
  return <ProductDetail {...props} initialColor={kleur} />;
}
