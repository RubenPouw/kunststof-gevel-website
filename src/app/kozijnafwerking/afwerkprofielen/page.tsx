import type { Metadata } from "next";

import { CategoryListing } from "@/components/catalog/category-listing";
import { categoryPath, pageSeo } from "@/data/seo/category-pages";
import { parseListingPresentation, parseListingSearchParams } from "@/lib/catalog/helpers";

export const revalidate = 3600;

const page = pageSeo.kozijnAfwerkprofielen;

export const metadata: Metadata = {
  title: { absolute: page.title },
  description: page.description,
  alternates: { canonical: page.path },
};

type Search = Record<string, string | string[] | undefined>;

export default async function AfwerkprofielenPage({
  searchParams,
}: {
  searchParams?: Promise<Search>;
}) {
  const query = searchParams ? await searchParams : {};
  const parsed = parseListingSearchParams(query);
  const presentation = parseListingPresentation(query);
  const rawPage = Array.isArray(query.pagina) ? query.pagina[0] : query.pagina;
  const pagina = Number(rawPage || "1");
  return (
    <CategoryListing
      slug="kozijnafwerking"
      filters={{ ...parsed, productGroup: undefined, productGroups: undefined }}
      productNarrow="afwerkprofielen"
      page={Number.isFinite(pagina) && pagina > 0 ? pagina : 1}
      presentation={presentation}
      heading={{ h1: page.h1, path: page.path, description: page.description, intro: page.description }}
      crumbs={[
        { name: "Home", path: "/" },
        { name: "Kunststof kozijnen", path: "/kunststof-kozijnen" },
        { name: page.h1, path: page.path },
      ]}
      article={{
        sections: [
          {
            heading: "Afwerking rond het kozijn",
            paragraphs: [
              "Afwerkprofielen en hoeken horen bij het kozijn. De vensterbank kiest u apart.",
            ],
          },
        ],
        faqs: [],
        links: [
          { href: categoryPath("kozijnafwerking"), label: "Alle kozijnafwerking" },
          { href: categoryPath("vensterbanken"), label: "Vensterbanken" },
        ],
      }}
    />
  );
}
