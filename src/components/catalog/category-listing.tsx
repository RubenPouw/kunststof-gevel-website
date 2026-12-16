import Link from "next/link";
import type { ReactNode } from "react";

import { CategoryHeader } from "@/components/catalog/category-header";
import { CategoryPage } from "@/components/catalog/category-page";
import { HplHubPage } from "@/components/catalog/hpl-hub-page";
import { KozijnPassenBlock } from "@/components/kozijn-passen-block";
import { JsonLd } from "@/components/seo/json-ld";
import { SeoArticle } from "@/components/seo/article";
import { ReviewBar } from "@/components/reviews/review-bar";
import { categoryPageSeo, categoryPath } from "@/data/seo/category-pages";
import type { SeoFaq, SeoLink, SeoSection } from "@/data/seo/brands";
import { getCategoryStory } from "@/data/seo/categories";
import { hplSheetLink } from "@/data/seo/product-sprint";
import { brandsInProducts, getCategory, getProductsByCategory, listProducts, type CategorySlug } from "@/lib/catalog";
import { narrowToAfwerkprofielen } from "@/lib/catalog/afwerk-categories";
import { brandsForCategoryPage, brandsForCategoryStrip, withoutExcludedCategoryBrand, withoutUnipanel } from "@/lib/catalog/category-brands";
import { selectedBrands } from "@/lib/catalog/helpers";
import { CATEGORY_PAGE_SIZE, DEFAULT_PRESENTATION, prepareListing, type ListingPresentation } from "@/lib/catalog/listing";
import { breadcrumbJsonLd, collectionPageJsonLd } from "@/lib/seo/schema";
import { ZIERER_MANUAL } from "@/lib/catalog/manuals";
import { categoryStaalGroup } from "@/lib/staal/tree";
import type { ListingFilters } from "@/lib/catalog/types";

export async function CategoryListing({
  slug,
  filters,
  page,
  presentation = DEFAULT_PRESENTATION,
  heading,
  article,
  crumbs,
  searchParams,
  belowIntro,
  omitUnipanel = false,
  cardsOnly = false,
  productNarrow,
}: {
  slug: CategorySlug;
  filters: ListingFilters;
  page: number;
  presentation?: ListingPresentation;
  heading?: { h1: string; path: string; description: string; intro: string };
  article?: { sections: SeoSection[]; faqs: SeoFaq[]; links: SeoLink[] };
  crumbs?: { name: string; path: string }[];
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
  belowIntro?: ReactNode;
  /** Alleen /boeidelen. Niet op merkdakranden of merkpagina's. */
  omitUnipanel?: boolean;
  /** Product cards in a grid. No filter sidebar and no list view. */
  cardsOnly?: boolean;
  /** Keep the page on afwerkprofielen. The group is not a shareable filter. */
  productNarrow?: "afwerkprofielen";
}) {
  const category = await getCategory(slug);
  if (!category) return null;
  const story = article ?? getCategoryStory(slug);
  const seo = categoryPageSeo[slug];
  const path = heading?.path ?? categoryPath(slug);
  const h1 = heading?.h1 ?? seo.h1;
  const description = heading?.description ?? seo.description;
  const intro = heading?.intro ?? category.summary;
  const staalGroep = categoryStaalGroup(slug);
  const sampleHref = staalGroep ? `/staalaanvraag?groep=${staalGroep}` : undefined;

  const schema = (
    <>
      <JsonLd
        data={breadcrumbJsonLd(
          crumbs ?? [
            { name: "Home", path: "/" },
            { name: h1, path },
          ],
        )}
      />
      <JsonLd data={collectionPageJsonLd({ name: h1, description, path })} />
    </>
  );

  if (slug === "hpl-platen") {
    const plate = hplSheetLink(await listProducts());
    const hplLinks = [...(plate ? [plate] : []), ...(story?.links ?? [])];
    return (
      <>
        {schema}
        <div className="bg-kg-kalk">
          <CategoryHeader
            kicker="Assortiment"
            title={h1}
            intro={intro}
            brands={brandsForCategoryStrip(await brandsInProducts(await getProductsByCategory("hpl-platen")))}
            sampleHref={sampleHref}
          />
        </div>
        <HplHubPage
          basePath={path}
          searchParams={searchParams ?? Promise.resolve({})}
          embedded
        />
        <ReviewBar mobileLine />
        {story ? (
          <SeoArticle
            sections={story.sections}
            faqs={story.faqs}
            links={hplLinks}
            faqAccordion
          />
        ) : null}
      </>
    );
  }

  const loaded = await getProductsByCategory(slug);
  const all = omitUnipanel ? withoutUnipanel(loaded) : loaded;
  const listingSource = productNarrow === "afwerkprofielen" ? narrowToAfwerkprofielen(all) : all;
  const listingFilters = withoutExcludedCategoryBrand(slug, filters);
  const scopedFilters =
    productNarrow === "afwerkprofielen"
      ? { ...listingFilters, productGroup: undefined, productGroups: undefined }
      : listingFilters;
  const view = prepareListing(listingSource, scopedFilters, page, CATEGORY_PAGE_SIZE, presentation.sort);
  const stream = slug === "gevelbekleding";

  return (
    <>
      {schema}
      <CategoryPage
        kicker="Assortiment"
        title={h1}
        intro={intro}
        cards={stream ? [] : view.cards}
        streamInitial={stream}
        crawlLinks={stream ? view.cards.map((card) => ({ href: `/producten/${card.slug}`, name: card.name })) : []}
        total={view.total}
        totalUnfiltered={view.totalUnfiltered}
        facets={view.facets}
        page={view.page}
        pageSize={view.pageSize}
        brandOptions={brandsForCategoryPage(slug, await brandsInProducts(all))}
        basePath={path}
        filters={scopedFilters}
        presentation={presentation}
        showStockChip
        sampleHref={sampleHref}
        cardsOnly={cardsOnly}
        belowIntro={
          <>
            {belowIntro}
            {slug === "montage" && selectedBrands(filters)[0] === "zierer" ? (
              <p className="mt-2">
                <Link href={ZIERER_MANUAL.href}>{ZIERER_MANUAL.label} (PDF)</Link>
              </p>
            ) : null}
          </>
        }
      />
      {slug === "gevelbekleding" ? <KozijnPassenBlock /> : null}
      {story && (story.sections.length > 0 || story.faqs.length > 0 || story.links.length > 0) ? (
        <SeoArticle
          sections={story.sections}
          faqs={story.faqs}
          links={story.links}
          faqAccordion={!article && (slug === "dakranden" || slug === "plafondpanelen")}
        />
      ) : null}
    </>
  );
}
