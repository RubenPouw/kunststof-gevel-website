import type { Metadata } from "next";
import Link from "next/link";

import { CategoryListing } from "@/components/catalog/category-listing";
import { pageSeo, VINYPLUS_DAKRAND_CANONICAL } from "@/data/seo/category-pages";

const page = pageSeo.boeiVinyplus;

export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: page.title },
  description: page.description,
  alternates: { canonical: VINYPLUS_DAKRAND_CANONICAL },
};

export default function VinyplusDakrandenPage() {
  return (
    <CategoryListing
      slug="dakranden"
      filters={{ brandSlug: page.brand }}
      page={1}
      pageSize={500}
      sidebar={false}
      heading={{
        h1: page.h1,
        path: `${page.path}/`,
        description: page.description,
        intro: page.description,
      }}
      belowIntro={
        <p className="mt-4 max-w-2xl text-kg-text-2">
          Gevelpanelen van hetzelfde merk vind je bij <Link href="/merken/vinyplus">VinyPlus gevelbekleding</Link>.
        </p>
      }
    />
  );
}
