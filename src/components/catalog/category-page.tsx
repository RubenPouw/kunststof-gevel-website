import { CategoryHeader } from "@/components/catalog/category-header";
import { ProductListing } from "@/components/catalog/product-listing";
import { ReviewBar } from "@/components/reviews/review-bar";
import { SheetCalculator } from "@/components/catalog/sheet-calculator";
import { brandsForCategoryStrip } from "@/lib/catalog/category-brands";
import { DEFAULT_PRESENTATION, type ListingCardModel, type ListingFacets, type ListingPresentation } from "@/lib/catalog/listing";
import type { Brand, ListingFilters } from "@/lib/catalog/types";

export function CategoryPage({
  kicker,
  title,
  intro,
  cards,
  total,
  totalUnfiltered,
  facets,
  page,
  pageSize,
  brandOptions = [],
  basePath,
  filters,
  presentation = DEFAULT_PRESENTATION,
  showStockChip = false,
  photoGrid = false,
  cardsOnly = false,
  sheetCalculator = false,
  emptyMessage,
  sampleHref,
  belowIntro,
  streamInitial = false,
  crawlLinks = [],
}: {
  kicker: string;
  title: string;
  intro: string;
  cards: ListingCardModel[];
  total: number;
  totalUnfiltered: number;
  facets: ListingFacets;
  page: number;
  pageSize: number;
  brandOptions?: Brand[];
  basePath: string;
  filters: ListingFilters;
  presentation?: ListingPresentation;
  showStockChip?: boolean;
  /** HPL shows colour photos in a grid. Other categories keep the list. */
  photoGrid?: boolean;
  /** Product cards in a grid, without the filter sidebar or a second list. */
  cardsOnly?: boolean;
  sheetCalculator?: boolean;
  emptyMessage?: React.ReactNode;
  sampleHref?: string;
  belowIntro?: React.ReactNode;
  /** Load the first page from the catalog API so the HTML stays small. */
  streamInitial?: boolean;
  crawlLinks?: { href: string; name: string }[];
}) {
  const brands = brandsForCategoryStrip(brandOptions);
  return (
    <div className="bg-kg-kalk">
      <CategoryHeader
        kicker={kicker}
        title={title}
        intro={intro}
        brands={brands}
        sampleHref={sampleHref}
        belowIntro={belowIntro}
      />

      {sheetCalculator ? (
        <div className="container-kg mt-3 max-w-3xl">
          <SheetCalculator />
        </div>
      ) : null}

      <div className="mt-1 md:mt-4">
        <ReviewBar mobileLine />
      </div>

      <div className="container-kg pt-2 pb-10 md:pt-3 md:pb-12">
        <ProductListing
          cards={cards}
          total={total}
          totalUnfiltered={totalUnfiltered}
          facets={facets}
          page={page}
          pageSize={pageSize}
          brands={brands}
          filters={filters}
          basePath={basePath}
          view={presentation.view}
          sort={presentation.sort}
          showStockChip={showStockChip}
          photoGrid={photoGrid}
          cardsOnly={cardsOnly}
          emptyMessage={emptyMessage}
          streamInitial={streamInitial}
          tight
        />
        {crawlLinks.length > 0 ? (
          <noscript>
            <ul>
              {crawlLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.name}</a>
                </li>
              ))}
            </ul>
          </noscript>
        ) : null}
      </div>
    </div>
  );
}
