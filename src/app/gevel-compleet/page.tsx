import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { GevelCompleetFlow } from "@/components/facade/gevel-compleet-flow";
import { JsonLd } from "@/components/seo/json-ld";
import { listProducts } from "@/lib/catalog";
import { GEVEL_DESCRIPTION, GEVEL_FAQ, GEVEL_PATH, GEVEL_TITLE } from "@/lib/facade/copy";
import { completeGevelEnabled } from "@/lib/facade/flag";
import { facadeColourPhotos } from "@/lib/facade/photos";
import { faqJsonLd } from "@/lib/seo/schema";

export const revalidate = 3600;

type Props = {
  searchParams: Promise<{ paneel?: string; kleur?: string; sku?: string }>;
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  if (!completeGevelEnabled()) {
    return { title: GEVEL_TITLE, robots: { index: false, follow: false } };
  }
  const params = await searchParams;
  const filtered = Boolean(params.paneel || params.kleur || params.sku);
  return {
    title: GEVEL_TITLE,
    description: GEVEL_DESCRIPTION,
    alternates: { canonical: GEVEL_PATH },
    openGraph: {
      title: GEVEL_TITLE,
      description: GEVEL_DESCRIPTION,
      url: GEVEL_PATH,
    },
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function GevelCompleetPage({ searchParams }: Props) {
  if (!completeGevelEnabled()) redirect("/gevelbekleding");
  const params = await searchParams;
  const products = (await listProducts()).filter(
    (product) =>
      product.category === "gevelbekleding" ||
      product.category === "dakranden" ||
      product.category === "montage" ||
      product.category === "plafondpanelen",
  );
  return (
    <>
      <JsonLd data={faqJsonLd(GEVEL_FAQ)} />
      <GevelCompleetFlow
        products={products}
        photos={facadeColourPhotos(products)}
        initial={{ paneel: params.paneel, kleur: params.kleur, sku: params.sku }}
      />
    </>
  );
}
