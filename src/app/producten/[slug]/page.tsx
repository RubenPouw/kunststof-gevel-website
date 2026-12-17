import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";

import { ProductDetail } from "@/app/producten/[slug]/product-detail";
import { ProductDetailFromUrl } from "@/app/producten/[slug]/product-detail-from-url";
import { ProductSprintArticle } from "@/components/catalog/product-sprint-article";
import { JsonLd } from "@/components/seo/json-ld";
import { categoryPath } from "@/data/seo/category-pages";
import { milinAfwerkCrumb } from "@/lib/site";
import { shoppingMetaDescription, sprintForProduct, sprintSpecRows, SPRINT_DELIVERY_SENTENCE } from "@/data/seo/product-sprint";
import { GOOGLE_REVIEW_STAT, WEBWINKELKEUR_PROFILE_URL, WEBWINKELKEUR_PUBLIC } from "@/lib/reviews/config";
import { formatDutchScore, googleReviewHref, googleReviewScoreText } from "@/lib/reviews/format";
import { getWebwinkelkeurScore } from "@/lib/reviews/read";
import { getCategory, getProduct, getRelatedProducts, listProducts } from "@/lib/catalog";
import { brandLogoSrc, officialBrandLogo } from "@/lib/catalog/brand-logos";
import { customerPageProduct, isHiddenCustomerBrand } from "@/lib/catalog/customer-text";
import { panelPhotoForProduct } from "@/lib/catalog/hero-aside";
import { companionProducts, isCladdingPanel } from "@/lib/facade/match";
import { breadcrumbJsonLd, faqJsonLd, productJsonLd } from "@/lib/seo/schema";
import { shopifyThumb } from "@/lib/shopify/image";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 3600;
export const dynamicParams = true;
/** Fail the build if a shared layout reads request data again. */
export const dynamic = "error";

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
  const story = sprintForProduct(product);
  const description = shoppingMetaDescription(product);
  const title = story?.title ?? product.name;
  const canonical = `/producten/${product.slug}`;
  return {
    title: story ? { absolute: title } : title,
    description,
    alternates: { canonical },
    openGraph: {
      title: story?.h1 ?? product.name,
      description,
      url: canonical,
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
  const story = sprintForProduct(product);
  const description = shoppingMetaDescription(product);
  const webwinkelkeur = (await getWebwinkelkeurScore()) ?? WEBWINKELKEUR_PUBLIC;
  const reviews = {
    google: `Google ${googleReviewScoreText()}/${GOOGLE_REVIEW_STAT.count}`,
    googleHref: googleReviewHref(),
    webwinkelkeur: `WebwinkelKeur ${formatDutchScore(webwinkelkeur.average)}/${new Intl.NumberFormat("nl-NL").format(webwinkelkeur.amount)}`,
    webwinkelkeurHref: WEBWINKELKEUR_PROFILE_URL,
  };

  const afwerkCrumb = milinAfwerkCrumb(product);
  const categoryName =
    product.category === "montage" ? "Hulpstukken" : (afwerkCrumb?.name ?? category?.name ?? product.category);
  const categoryHref =
    product.category === "montage" ? "/hulpstukken" : (afwerkCrumb?.path ?? categoryPath(product.category));
  const crumbs = story
    ? [...story.crumbs, { name: story.h1, path: `/producten/${product.slug}` }]
    : [
        { name: "Home", path: "/" },
        { name: categoryName, path: categoryHref },
        { name: product.name, path: `/producten/${product.slug}` },
      ];
  const detail = {
    product: customerPageProduct(product),
    related: related.map((item) => customerPageProduct(item)),
    companions: companions.map((item) => customerPageProduct(item)),
    categoryName,
    categoryHref: story ? (story.crumbs.at(-1)?.path ?? categoryHref) : categoryHref,
    crumbs: story ? story.crumbs : undefined,
    heading: story?.h1,
    deliveryNote: story ? SPRINT_DELIVERY_SENTENCE : undefined,
    asidePhoto: panelPhotoForProduct(product, products),
    brandLogo: isHiddenCustomerBrand(product.brandSlug, product.brand)
      ? undefined
      : (officialBrandLogo(product.brandSlug) ?? brandLogoSrc(product.brandSlug)),
    reviews,
  };
  const heroSrc = product.images[0]?.url;
  return (
    <>
      {heroSrc ? <link rel="preload" as="image" href={shopifyThumb(heroSrc, 800)} fetchPriority="high" /> : null}
      <JsonLd
        data={productJsonLd(product, categoryName, {
          includeBrand: true,
          ...(story
            ? {
                name: story.h1,
                description,
                properties: sprintSpecRows(product, story).map((row) => ({ name: row.label, value: row.value })),
              }
            : {}),
        })}
      />
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd data={story ? faqJsonLd(story.faqs) : null} />
      <Suspense fallback={<ProductDetail {...detail} />}>
        <ProductDetailFromUrl {...detail} />
      </Suspense>
      <ProductSprintArticle product={product} />
    </>
  );
}
