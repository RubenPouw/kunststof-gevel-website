import type { Metadata } from "next";

import { CategoryListing } from "@/components/catalog/category-listing";
import { categoryPageSeo, categoryPath } from "@/data/seo/category-pages";

const page = categoryPageSeo.sandwichpanelen;

export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: page.title },
  description: page.description,
  alternates: { canonical: categoryPath("sandwichpanelen") },
};

export default function SandwichpanelenPage() {
  return <CategoryListing slug="sandwichpanelen" filters={{}} page={1} cardsOnly />;
}
