import Link from "next/link";

import { CategoryListing } from "@/components/catalog/category-listing";
import { categoryRouteMetadata } from "@/data/seo/categories";

export const revalidate = 3600;

export function generateMetadata() {
  return categoryRouteMetadata("montage");
}

export default function MontagePage() {
  return (
    <>
      <div className="container-kg pt-8">
        <p className="text-[15px]">
          <Link href="/hulpstukken">Hulpstukken per productlijn, met kleurkiezer</Link>
        </p>
      </div>
      <CategoryListing slug="montage" filters={{}} page={1} />
    </>
  );
}
