import { CategoryListing } from "@/components/catalog/category-listing";
import { categoryRouteMetadata } from "@/data/seo/categories";
import { boeidelenIntro, categoryPageSeo, categoryPath } from "@/data/seo/category-pages";

export const revalidate = 3600;

export function generateMetadata() {
  return categoryRouteMetadata("dakranden");
}

export default function DakrandenPage() {
  const seo = categoryPageSeo.dakranden;
  return (
    <CategoryListing
      slug="dakranden"
      filters={{}}
      page={1}
      heading={{
        h1: seo.h1,
        path: categoryPath("dakranden"),
        description: seo.description,
        intro: boeidelenIntro,
      }}
      omitUnipanel
    />
  );
}
