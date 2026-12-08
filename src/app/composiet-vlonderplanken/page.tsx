import type { Metadata } from "next";

import { CategoryListing } from "@/components/catalog/category-listing";
import { categoryPageSeo, categoryPath } from "@/data/seo/category-pages";

const page = categoryPageSeo["composiet-vlonderplanken"];

export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: page.title },
  description: page.description,
  alternates: { canonical: categoryPath("composiet-vlonderplanken") },
};

export default function ComposietVlonderplankenPage() {
  return <CategoryListing slug="composiet-vlonderplanken" filters={{}} page={1} cardsOnly />;
}
