import type { Metadata } from "next";

import { CategoryListing } from "@/components/catalog/category-listing";
import { categoryPath, pageSeo } from "@/data/seo/category-pages";

export const revalidate = 3600;

const page = pageSeo.kozijnAfwerkprofielen;

export const metadata: Metadata = {
  title: { absolute: page.title },
  description: page.description,
  alternates: { canonical: page.path },
};

export default function AfwerkprofielenPage() {
  return (
    <CategoryListing
      slug="kozijnafwerking"
      filters={{ productGroups: ["afwerkprofiel"] }}
      page={1}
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
              "Afwerkprofielen en hoeken horen bij het kozijn. Milin staat in deze groep. De vensterbank kiest u apart.",
            ],
          },
        ],
        faqs: [],
        links: [
          { href: categoryPath("kozijnafwerking"), label: "Alle kozijnafwerking" },
          { href: "/merken/milin", label: "Milin" },
          { href: categoryPath("vensterbanken"), label: "Vensterbanken" },
        ],
      }}
    />
  );
}
