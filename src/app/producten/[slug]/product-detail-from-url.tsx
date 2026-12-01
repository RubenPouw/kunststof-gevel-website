"use client";

import { useSearchParams } from "next/navigation";

import { ProductDetail } from "@/app/producten/[slug]/product-detail";
import type { Product } from "@/lib/catalog/types";

type Props = {
  product: Product;
  related: Product[];
  companions: Product[];
  categoryName: string;
};

export function ProductDetailFromUrl(props: Props) {
  const kleur = useSearchParams().get("kleur") || undefined;
  return <ProductDetail {...props} initialColor={kleur} />;
}
