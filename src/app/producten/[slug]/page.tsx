import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";

import { ProductDetail } from "@/app/producten/[slug]/product-detail";
import { ProductDetailFromUrl } from "@/app/producten/[slug]/product-detail-from-url";
import { ReviewBar } from "@/components/reviews/review-bar";
import { JsonLd } from "@/components/seo/json-ld";
import { getCategory, getProduct, getRelatedProducts, listProducts } from "@/lib/catalog";
import { companionProducts, isCladdingPanel } from "@/lib/facade/match";
import { breadcrumbJsonLd, productJsonLd } from "@/lib/seo/schema";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  const products = await listProducts();
  // A full Shopify copy is cached on the first request (revalidate). Baking
  // every product into the Render build kept that build from finishing.
  if (products.length > 80) return [];
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product" };
  const description = product.description.replace(/\s+/g, " ").trim().slice(0, 160);
  return {
    title: product.name,
    description,
    alternates: { canonical: `/producten/${product.slug}` },
    openGraph: {
      title: product.name,
      description,
      url: `/producten/${product.slug}`,
      type: "website",
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  if (product.slug !== slug) permanentRedirect(`/producten/${product.slug}`);
  const products = await listProducts();
  const related = isCladdingPanel(product) ? [] : await getRelatedProducts(product);
  const companions = isCladdingPanel(product) ? companionProducts(product, products) : [];
  const category = await getCategory(product.category);

  const categoryName = category?.name ?? product.category;
  const detail = { product, related, companions, categoryName };
  return (
    <>
      <JsonLd data={productJsonLd(product, categoryName)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: categoryName, path: `/${product.category}` },
          { name: product.name, path: `/producten/${product.slug}` },
        ])}
      />
      <ReviewBar />
      <Suspense fallback={<ProductDetail {...detail} />}>
        <ProductDetailFromUrl {...detail} />
      </Suspense>
    </>
  );
}
