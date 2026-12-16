import type { Metadata } from "next";

import { CategoryListing } from "@/components/catalog/category-listing";
import { categoryMetadata } from "@/data/seo/categories";
import { categoryPageSeo, categoryPath } from "@/data/seo/category-pages";
import { getProductsByCategory } from "@/lib/catalog";
import { CATEGORY_PAGE_SIZE } from "@/lib/catalog/listing";

export const revalidate = 3600;

const intro =
  "Afwerkprofielen en toebehoren voor gevel, dakrand en kozijn. Artikelen zonder merk staan erbij, zonder merknaam. U filtert op afwerkprofielen of toebehoren. De prijs staat bij het artikel.";

export async function generateMetadata(): Promise<Metadata> {
  const products = await getProductsByCategory("montage");
  const pages = Math.ceil(products.length / CATEGORY_PAGE_SIZE);
  const path = categoryPath("montage");
  return {
    ...categoryMetadata("montage"),
    ...(pages > 1 ? { pagination: { next: `${path}?pagina=2` } } : {}),
  };
}

export default function HulpstukkenPage() {
  const seo = categoryPageSeo.montage;
  return (
    <CategoryListing
      slug="montage"
      filters={{}}
      page={1}
      heading={{
        h1: seo.h1,
        path: categoryPath("montage"),
        description: seo.description,
        intro,
      }}
    />
  );
}
