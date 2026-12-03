import type { Metadata } from "next";

import { CategoryListing } from "@/components/catalog/category-listing";
import { pageSeo } from "@/data/seo/category-pages";
import { getCategoryStory } from "@/data/seo/categories";

export const revalidate = 3600;

const page = pageSeo.rabatdelen;

export const metadata: Metadata = {
  title: { absolute: page.title },
  description: page.description,
  alternates: { canonical: page.path },
};

export default function RabatdelenPage() {
  const gevel = getCategoryStory("gevelbekleding");
  const article = gevel
    ? {
        sections: gevel.sections.map((section, index) =>
          index === 0
            ? {
                ...section,
                paragraphs: [
                  "Kunststof rabatdelen zijn een profielkeuze binnen [kunststof gevelbekleding](/), in enkel of dubbel rabat.",
                  ...section.paragraphs.slice(1),
                ],
              }
            : section,
        ),
        faqs: gevel.faqs,
        links: gevel.links,
      }
    : undefined;
  return (
    <CategoryListing
      slug="gevelbekleding"
      filters={{ profileType: "rabat" }}
      page={1}
      heading={{ h1: page.h1, path: page.path, description: page.description, intro: page.description }}
      article={article}
    />
  );
}
