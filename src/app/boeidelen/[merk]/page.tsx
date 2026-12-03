import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { CategoryListing } from "@/components/catalog/category-listing";
import { boeiKeralitArticle, pageSeo, VINYPLUS_DAKRAND_CANONICAL } from "@/data/seo/category-pages";
import { resolveSprintLink } from "@/data/seo/product-sprint";
import { getBrand, getProductsByCategory, listProducts } from "@/lib/catalog";
import { brandHit } from "@/lib/catalog/brand-page";
import { isProfileBrandBlocked } from "@/lib/catalog/brand-profiles";

export const revalidate = 3600;
export const dynamicParams = true;

const BRANDS = {
  keralit: pageSeo.boeiKeralit,
  vinyplus: pageSeo.boeiVinyplus,
  milexx: pageSeo.boeiMilexx,
} as const;

type BrandKey = keyof typeof BRANDS;

/** One page shows every dakrand of the brand. The category default stops at 16. */
const DAKRAND_PAGE_SIZE = 500;

type Props = { params: Promise<{ merk: string }> };

export async function generateStaticParams() {
  const slugs = new Set<string>(Object.keys(BRANDS));
  for (const product of await getProductsByCategory("dakranden")) {
    if (isProfileBrandBlocked(product.brandSlug, product.brand)) continue;
    if (/\beko\b/i.test(`${product.brandSlug} ${product.brand}`)) continue;
    slugs.add(product.brandSlug);
  }
  return [...slugs].map((merk) => ({ merk }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { merk } = await params;
  const page = BRANDS[merk as BrandKey];
  if (merk === "vinyplus") {
    return {
      title: { absolute: pageSeo.boeiVinyplus.title },
      description: pageSeo.boeiVinyplus.description,
      alternates: { canonical: VINYPLUS_DAKRAND_CANONICAL },
    };
  }
  if (page) {
    return {
      title: { absolute: page.title },
      description: page.description,
      alternates: { canonical: page.path },
    };
  }
  const brand = await getBrand(merk);
  if (!brand) return { title: "Dakranden" };
  return {
    title: `${brand.name} dakranden`,
    description: `${brand.name} dakranden en boeidelen. Alleen de dakranden van dit merk.`,
    alternates: { canonical: `/boeidelen/${brand.slug}` },
  };
}

export default async function BoeiBrandPage({ params }: Props) {
  const { merk } = await params;
  if (merk === "vinyplus") redirect("/vinyplus-dakranden/");
  if (isProfileBrandBlocked(merk, merk) || /\beko\b/i.test(merk)) notFound();
  const page = BRANDS[merk as BrandKey];
  const brand = await getBrand(merk);
  if (!page && !brand) notFound();
  const dakranden = (await getProductsByCategory("dakranden")).filter((product) => brandHit(product, merk));
  if (!page && dakranden.length === 0) notFound();
  const name = brand?.name ?? page?.h1 ?? merk;
  const products = merk === "keralit" ? await listProducts() : [];
  const widths =
    merk === "keralit"
      ? [
          { label: "boeideel 200 mm", slugs: ["keralit-dakrandpaneel-200mm", "keralit-dakrand-paneel-200"] },
          { label: "boeideel 250 mm", slugs: ["keralit-dakrandpaneel-250mm", "keralit-dakrand-paneel-250"] },
          { label: "boeideel 300 mm", slugs: ["keralit-dakrandpaneel-300mm", "keralit-dakrand-paneel-300"] },
          { label: "boeideel 350 mm", slugs: ["keralit-dakrandpaneel-350mm"] },
        ].flatMap((link) => {
          const resolved = resolveSprintLink(link, products);
          return resolved ? [resolved] : [];
        })
      : [];
  return (
    <CategoryListing
      slug="dakranden"
      filters={{ brandSlug: merk }}
      page={1}
      pageSize={DAKRAND_PAGE_SIZE}
      sidebar={false}
      heading={{
        h1: page?.h1 ?? `${name} dakranden`,
        path: page?.path ?? `/boeidelen/${merk}`,
        description: page?.description ?? `${name} dakranden en boeidelen. Alleen de dakranden van dit merk.`,
        intro: merk === "keralit" ? boeiKeralitArticle.intro : (page?.description ?? `${name} dakranden en boeidelen.`),
      }}
      belowIntro={
        <p className="mt-4 max-w-2xl text-kg-text-2">
          Gevelpanelen van hetzelfde merk vind je bij <Link href={`/merken/${merk}`}>{name}</Link>.
        </p>
      }
      article={
        merk === "keralit"
          ? { ...boeiKeralitArticle, links: [...widths, ...boeiKeralitArticle.links] }
          : undefined
      }
    />
  );
}
