import { NextResponse } from "next/server";

import { getProductsByBrand, getProductsByCategory, parseListingSearchParams, searchProducts } from "@/lib/catalog";
import { AFWERKPROFIELEN_PATH, narrowToAfwerkprofielen } from "@/lib/catalog/afwerk-categories";
import { withoutExcludedCategoryBrand, withoutUnipanel } from "@/lib/catalog/category-brands";
import { parseListingPresentation } from "@/lib/catalog/helpers";
import { productsForLandingSlug } from "@/lib/catalog/landing-products";
import { CATEGORY_PAGE_SIZE, PAGE_SIZE, prepareListing } from "@/lib/catalog/listing";
import { isCategorySlug, parseBasis } from "@/lib/catalog/paths";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const basis = parseBasis(url.searchParams.get("basis") ?? "");
  if (!basis) return NextResponse.json({ error: "Onbekende lijst" }, { status: 400 });
  if (basis.kind === "categorie" && (!isCategorySlug(basis.slug) || basis.slug === "montage")) {
    return NextResponse.json({ error: "Onbekende lijst" }, { status: 400 });
  }

  const parsedFilters = parseListingSearchParams(Object.fromEntries(url.searchParams.entries()));
  const filters =
    basis.kind === "categorie" && isCategorySlug(basis.slug)
      ? withoutExcludedCategoryBrand(basis.slug, parsedFilters)
      : parsedFilters;
  const presentation = parseListingPresentation(url.searchParams);
  const pagina = Number(url.searchParams.get("pagina") || "1");
  const query = url.searchParams.get("q") ?? "";
  const loaded =
    basis.kind === "zoeken"
      ? await searchProducts(query)
      : basis.kind === "land"
        ? await productsForLandingSlug(basis.slug)
        : basis.kind === "categorie" && isCategorySlug(basis.slug)
          ? await getProductsByCategory(basis.slug)
          : await getProductsByBrand(basis.slug);
  const basisPath = (url.searchParams.get("basis") ?? "").split("?")[0].replace(/\/$/, "");
  const narrowed = basisPath === "/boeidelen" || basisPath === "/dakranden" ? withoutUnipanel(loaded) : loaded;
  const onAfwerkprofielen = basisPath === AFWERKPROFIELEN_PATH;
  const all = onAfwerkprofielen ? narrowToAfwerkprofielen(narrowed) : narrowed;
  const scopedFilters = onAfwerkprofielen
    ? { ...filters, productGroup: undefined, productGroups: undefined }
    : filters;
  const pageSize = basis.kind === "categorie" || basis.kind === "land" ? CATEGORY_PAGE_SIZE : PAGE_SIZE;
  const view = prepareListing(all, scopedFilters, Number.isFinite(pagina) ? pagina : 1, pageSize, presentation.sort);

  return NextResponse.json(
    {
      cards: view.cards,
      total: view.total,
      totalUnfiltered: view.totalUnfiltered,
      page: view.page,
      pages: view.pages,
      facets: view.facets,
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}
