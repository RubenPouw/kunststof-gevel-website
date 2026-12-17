"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { VatSwitch } from "@/components/brand/vat-switch";
import { ListingCard } from "@/components/catalog/listing-card";
import { KozijnTypeTiles } from "@/components/catalog/kozijn-type-tiles";
import { ActiveFilterChips, AfwerkCategoryBar, ListingFiltersPanel } from "@/components/catalog/listing-filters";
import { ListingPhotoGrid } from "@/components/catalog/listing-photo-grid";
import { ListingRow } from "@/components/catalog/listing-row";
import { buttonVariants } from "@/components/ui/button";
import {
  hasActiveFilters,
  mergeListingFilters,
  parseListingPresentation,
  parseListingSearchParams,
  type ListingFilterPatch,
} from "@/lib/catalog/helpers";
import {
  catalogusQuery,
  DEFAULT_PRESENTATION,
  listingPageHref,
  type ListingCardModel,
  type ListingFacets,
  type ListingPresentation,
  type ListingSort,
  type ListingView,
} from "@/lib/catalog/listing";
import type { Brand, ListingFilters } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

export function ProductListing({
  cards: initialCards,
  total: initialTotal,
  totalUnfiltered,
  facets: initialFacets,
  page,
  pageSize,
  filters: initialFilters,
  brands = [],
  basePath,
  view: initialView = DEFAULT_PRESENTATION.view,
  sort: initialSort = DEFAULT_PRESENTATION.sort,
  showStockChip = false,
  photoGrid = false,
  cardsOnly = false,
  emptyMessage,
  streamInitial = false,
  tight = false,
}: {
  cards: ListingCardModel[];
  total: number;
  totalUnfiltered: number;
  facets: ListingFacets;
  page: number;
  pageSize: number;
  filters: ListingFilters;
  brands?: Brand[];
  basePath: string;
  view?: ListingView;
  sort?: ListingSort;
  showStockChip?: boolean;
  /** Square photo cards instead of the list or the wide raster card. HPL only. */
  photoGrid?: boolean;
  /** Product cards in a grid, without the filter sidebar or the list view. */
  cardsOnly?: boolean;
  emptyMessage?: React.ReactNode;
  /** First page comes from /api/catalogus so the category HTML stays small. */
  streamInitial?: boolean;
  /** Less space above the first product row on category pages. */
  tight?: boolean;
}) {
  const [cards, setCards] = useState(initialCards);
  const [total, setTotal] = useState(initialTotal);
  const [facets, setFacets] = useState(initialFacets);
  const [streamReady, setStreamReady] = useState(!streamInitial);
  const [filters, setFilters] = useState(initialFilters);
  const [view, setView] = useState(initialView);
  const [sort, setSort] = useState(initialSort);
  const [originPage, setOriginPage] = useState(page);
  const [nextPagina, setNextPagina] = useState(page + 1);
  const busy = useRef(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const presentation: ListingPresentation = { view, sort };

  useEffect(() => {
    if (!streamInitial) return;
    const controller = new AbortController();
    fetch(catalogusQuery(basePath, initialFilters, page, { view: initialView, sort: initialSort }), {
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((body: { cards?: ListingCardModel[]; total?: number; facets?: ListingFacets } | null) => {
        if (!body || controller.signal.aborted) return;
        if (Array.isArray(body.cards)) setCards(body.cards);
        if (typeof body.total === "number") setTotal(body.total);
        if (body.facets) setFacets(body.facets);
        setStreamReady(true);
      })
      .catch(() => {
        if (!controller.signal.aborted) setStreamReady(true);
      });
    return () => controller.abort();
  }, [basePath, initialFilters, initialSort, initialView, page, streamInitial]);

  const replaceFromApi = useCallback(
    async (nextFilters: ListingFilters, pagina: number, nextPresentation: ListingPresentation, push: boolean) => {
      const response = await fetch(catalogusQuery(basePath, nextFilters, pagina, nextPresentation));
      if (!response.ok) {
        if (push) window.location.assign(listingPageHref(basePath, nextFilters, pagina, nextPresentation));
        return;
      }
      const body = (await response.json()) as {
        cards: ListingCardModel[];
        total: number;
        page: number;
        facets?: ListingFacets;
      };
      setCards(body.cards);
      setTotal(body.total);
      if (body.facets) setFacets(body.facets);
      setFilters(nextFilters);
      setView(nextPresentation.view);
      setSort(nextPresentation.sort);
      setOriginPage(body.page);
      setNextPagina(body.page + 1);
      if (push) {
        window.history.pushState(null, "", listingPageHref(basePath, nextFilters, body.page, nextPresentation));
      }
    },
    [basePath],
  );

  useEffect(() => {
    function onPop() {
      const current = new URLSearchParams(window.location.search);
      const nextFilters = parseListingSearchParams(Object.fromEntries(current.entries()));
      const nextPresentation = parseListingPresentation(current);
      const pagina = Number(current.get("pagina") || "1");
      void replaceFromApi(nextFilters, Number.isFinite(pagina) && pagina > 0 ? pagina : 1, nextPresentation, false);
    }
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [replaceFromApi]);

  function plainClick(event: React.MouseEvent) {
    return event.button === 0 && !event.metaKey && !event.altKey && !event.ctrlKey && !event.shiftKey;
  }

  function onFilter(event: React.MouseEvent<HTMLAnchorElement>, patch: ListingFilterPatch) {
    if (!plainClick(event)) return;
    event.preventDefault();
    void replaceFromApi(mergeListingFilters(filters, patch), 1, presentation, true);
  }

  function clearFilters(event: React.MouseEvent<HTMLAnchorElement>) {
    if (!plainClick(event)) return;
    event.preventDefault();
    void replaceFromApi({}, 1, presentation, true);
  }

  useEffect(() => {
    if (!filtersOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setFiltersOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [filtersOpen]);

  async function showMore(event: React.MouseEvent<HTMLAnchorElement>) {
    if (!plainClick(event)) return;
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    try {
      const response = await fetch(catalogusQuery(basePath, filters, nextPagina, presentation));
      if (!response.ok) {
        window.location.assign(listingPageHref(basePath, filters, nextPagina, presentation));
        return;
      }
      const body = (await response.json()) as { cards: ListingCardModel[]; total: number; page: number };
      setCards((current) => {
        const seen = new Set(current.map((card) => card.slug));
        return [...current, ...body.cards.filter((card) => !seen.has(card.slug))];
      });
      setTotal(body.total);
      setNextPagina(body.page + 1);
    } finally {
      busy.current = false;
    }
  }

  function onSort(nextSort: ListingSort) {
    const next = { view, sort: nextSort };
    void replaceFromApi(filters, 1, next, true);
  }

  const rangeStart = total === 0 ? 0 : (originPage - 1) * pageSize + 1;
  const rangeEnd = total === 0 ? 0 : rangeStart + cards.length - 1;
  const remaining = Math.max(0, total - rangeEnd);
  const nextHref = listingPageHref(basePath, filters, nextPagina, presentation);
  const prevHref = originPage > 1 ? listingPageHref(basePath, filters, originPage - 1, presentation) : null;
  const showAfwerkCategories =
    basePath.split("?")[0] === "/kozijnafwerking/afwerkprofielen" && facets.afwerkCategories.length > 1;
  const showFilters =
    !cardsOnly &&
    (showStockChip ||
    showAfwerkCategories ||
    facets.places.length > 0 ||
    facets.groups.length > 1 ||
    facets.kozijnTypes.length > 1 ||
    facets.profileTypes.filter((item) => item.slug !== "overig").length > 1 ||
    facets.colorFamilies.length > 1 ||
    facets.sheetColors.length > 1 ||
    facets.rals.length > 1 ||
    facets.widths.length > 1);

  const filterPanel = showFilters ? (
    <ListingFiltersPanel
      facets={facets}
      filters={filters}
      basePath={basePath}
      presentation={presentation}
      showStockChip={showStockChip}
      onFilter={onFilter}
    />
  ) : null;
  const productWord = total === 1 ? "product" : "producten";

  if (streamInitial && !streamReady) {
    return (
      <div id="producten" className="scroll-mt-[calc(var(--kg-chrome)+16px)]" aria-busy="true">
        <p className="sr-only">Producten laden.</p>
        <div className="grid gap-4">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="h-28 animate-pulse border border-kg-lijn bg-white" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div id="producten" className="scroll-mt-[calc(var(--kg-chrome)+16px)]">
      {cardsOnly ? null : (
        <KozijnTypeTiles
          facets={facets}
          filters={filters}
          basePath={basePath}
          presentation={presentation}
          onFilter={onFilter}
        />
      )}
      <div
        className={cn(
          tight ? "mt-2" : "mt-8",
          "grid min-w-0 gap-10",
          cardsOnly ? "" : "lg:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] lg:gap-5",
        )}
      >
        {cardsOnly ? null : (
        <aside className="hidden h-fit lg:sticky lg:top-[calc(var(--kg-chrome)+12px)] lg:block">
          {showFilters ? (
            <div className="kg-soft-card p-5">
              <p className="font-mono text-[13px] text-kg-navy">Filters</p>
              {filterPanel}
            </div>
          ) : null}
        </aside>
        )}

        <div className={cn("min-w-0 lg:min-w-0", cardsOnly ? "pb-0" : "pb-24 lg:pb-0")}>
          {showAfwerkCategories ? (
            <AfwerkCategoryBar
              facets={facets}
              filters={filters}
              basePath={basePath}
              presentation={presentation}
              onFilter={onFilter}
            />
          ) : null}
          <ActiveFilterChips
            filters={filters}
            facets={facets}
            brands={brands}
            basePath={basePath}
            presentation={presentation}
            onFilter={onFilter}
            onClear={clearFilters}
          />
          <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5">
            <p className="font-mono text-[14px] text-kg-text-2">
              {total === 0
                ? totalUnfiltered === 0
                  ? "Geen artikelen"
                  : "Geen producten met deze filters."
                : `${rangeStart} - ${rangeEnd} van ${total} ${productWord}`}
              <span className="kg-vat ml-3">
                <span className="kg-vat-incl">Prijzen incl. btw</span>
                <span className="kg-vat-excl">Prijzen excl. btw</span>
              </span>
            </p>
            <div className="mt-2 xl:hidden">
              <VatSwitch tone="light" compact />
            </div>
            <div className="flex items-center gap-2">
              {showFilters ? (
                <button
                  type="button"
                  className="h-11 border border-kg-navy bg-white px-3 font-mono text-[13px] text-kg-navy lg:hidden"
                  onClick={() => setFiltersOpen(true)}
                >
                  Filters{hasActiveFilters(filters) ? " · aan" : ""}
                </button>
              ) : null}
              <label className="block">
                <span className="sr-only">Sorteren</span>
                <select
                  value={sort}
                  onChange={(event) => onSort(event.target.value as ListingSort)}
                  className="h-11 border border-kg-navy bg-white px-2 font-mono text-[13px] text-kg-navy"
                >
                  <option value="relevantie">Relevantie</option>
                  <option value="naam">Naam</option>
                  <option value="prijs-op">Prijs laag-hoog</option>
                  <option value="prijs-af">Prijs hoog-laag</option>
                </select>
              </label>
              {photoGrid || cardsOnly ? null : (
                <ViewToggle
                  view={view}
                  listHref={listingPageHref(basePath, filters, 1, { view: "lijst", sort })}
                  gridHref={listingPageHref(basePath, filters, 1, { view: "raster", sort })}
                />
              )}
            </div>
          </div>
          {cards.length === 0 ? (
            <p className="kg-soft-card mt-4 px-6 py-12 text-center text-kg-text-2">
              {emptyMessage ?? "Geen producten met deze filters."}
            </p>
          ) : photoGrid ? (
            <ListingPhotoGrid cards={cards} />
          ) : cardsOnly || view === "raster" ? (
            <div className={cn(tight ? "mt-2" : "mt-4", "grid gap-3 lg:grid-cols-2")}>
              {cards.map((card) => (
                <ListingCard key={card.slug} card={card} />
              ))}
            </div>
          ) : (
            <div className={cn(tight ? "mt-2" : "mt-4", "flex flex-col gap-3")}>
              {cards.map((card) => (
                <ListingRow key={card.slug} card={card} />
              ))}
            </div>
          )}
          {prevHref ? (
            <a href={prevHref} rel="prev" className="sr-only">
              Vorige pagina
            </a>
          ) : null}
          {remaining > 0 ? (
            <a
              href={nextHref}
              rel="next"
              onClick={showMore}
              className={cn(buttonVariants({ variant: "outline" }), "mt-8 no-underline hover:no-underline")}
            >
              Toon de volgende {Math.min(pageSize, remaining)}
            </a>
          ) : null}
        </div>
      </div>

      {showFilters && !filtersOpen ? (
        <div data-kg-dock="" className="fixed inset-x-0 bottom-0 z-40 border-t border-kg-lijn bg-white p-3 lg:hidden">
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className={cn(buttonVariants({ variant: "primary", block: true }), "w-full")}
          >
            Toon {total} {productWord}
          </button>
        </div>
      ) : null}

      {filtersOpen && showFilters ? (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button type="button" className="absolute inset-0 bg-kg-navy/40" aria-label="Sluit filters" onClick={() => setFiltersOpen(false)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            className="absolute inset-x-0 bottom-0 top-12 flex flex-col bg-kg-kalk"
          >
            <div className="flex items-center justify-between border-b border-kg-lijn bg-white px-4 py-3">
              <p className="font-mono text-[13px] text-kg-navy">Filters</p>
              <button type="button" className="h-11 px-3 font-mono text-[13px] text-kg-navy" onClick={() => setFiltersOpen(false)}>
                Sluiten
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-auto px-4 py-4">
              <div className="kg-soft-card p-5">{filterPanel}</div>
            </div>
            <div className="border-t border-kg-lijn bg-white p-4">
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className={cn(buttonVariants({ variant: "primary", block: true }), "w-full")}
              >
                Toon {total} {productWord}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ViewToggle({ view, listHref, gridHref }: { view: ListingView; listHref: string; gridHref: string }) {
  return (
    <div className="flex border border-kg-navy">
      <a
        href={listHref}
        aria-current={view === "lijst" ? "page" : undefined}
        className={cn(
          "grid h-11 min-w-11 place-items-center px-2 no-underline hover:no-underline",
          view === "lijst" ? "bg-kg-navy text-kg-kalk" : "bg-white text-kg-navy",
        )}
      >
        <span className="sr-only">Lijst</span>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
          <path d="M4 6h16M4 12h16M4 18h16" fill="none" stroke="currentColor" strokeWidth="3" />
        </svg>
      </a>
      <a
        href={gridHref}
        aria-current={view === "raster" ? "page" : undefined}
        className={cn(
          "grid h-11 min-w-11 place-items-center border-l border-kg-navy px-2 no-underline hover:no-underline",
          view === "raster" ? "bg-kg-navy text-kg-kalk" : "bg-white text-kg-navy",
        )}
      >
        <span className="sr-only">Raster</span>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
          <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" fill="currentColor" />
        </svg>
      </a>
    </div>
  );
}
