import { categoryRedirectTarget } from "@/data/seo/category-pages";
import { hiddenBrandTarget } from "@/lib/catalog/customer-text";
import { isMerchantFeedPath } from "@/lib/feeds/paths";
import rows from "../../../data/seo/redirects.json" with { type: "json" };

import { preserveClickSearch } from "../tracking/clicks";

export type RedirectRow = {
  from: string;
  to: string;
  status: "200" | "301" | "308";
  reason: string;
};

export const redirectRows = rows as RedirectRow[];

type QueryRule = { params: Array<[string, string]>; row: RedirectRow };

function splitRule(from: string) {
  const index = from.indexOf("?");
  const path = normalizePath(index === -1 ? from : from.slice(0, index));
  if (index === -1) return { path, params: [] as Array<[string, string]> };
  return { path, params: [...new URLSearchParams(from.slice(index + 1)).entries()] };
}

const byFrom = new Map<string, RedirectRow>();
const queryByPath = new Map<string, QueryRule[]>();
for (const row of redirectRows) {
  const rule = splitRule(row.from);
  if (rule.params.length) {
    const list = queryByPath.get(rule.path) ?? [];
    list.push({ params: rule.params, row });
    queryByPath.set(rule.path, list);
    continue;
  }
  byFrom.set(rule.path, row);
}

function searchParamsOf(search: string) {
  const text = search.startsWith("?") ? search.slice(1) : search;
  return new URLSearchParams(text);
}

/** Path plus the attribute in the approved map. Other parameters do not block the match. */
function matchQuery(path: string, search: string): RedirectRow | null {
  const rules = queryByPath.get(path);
  if (!rules?.length || !search) return null;
  const incoming = searchParamsOf(search);
  const hits = rules.filter((rule) => rule.params.every(([key, value]) => incoming.get(key) === value));
  if (!hits.length) return null;
  hits.sort((a, b) => b.params.length - a.params.length);
  return hits[0].row;
}

const PUBLIC_BRANDS = [
  "vinyplus",
  "kerrafront",
  "eurotexx",
  "keralit",
  "milexx",
  "unipanel",
  "florence",
  "zierer",
  "profex",
] as const;

/** Product URLs with a query stay out of the index, but links on them can be followed. */
export function productQueryRobotsHeader(pathname: string, search: string) {
  if (search.length <= 1) return undefined;
  if (!/^\/producten\/[^/]+$/.test(normalizePath(pathname))) return undefined;
  return "noindex, follow" as const;
}

export function normalizePath(pathname: string) {
  let path = pathname || "/";
  try {
    path = decodeURIComponent(path);
  } catch {
    // Leave an invalid escape as-is.
  }
  if (!path.startsWith("/")) path = `/${path}`;
  if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
  return path;
}

function dakrandFallback(brand: string | undefined) {
  // VinyPlus dakranden hebben een eigen canonieke URL. Geen tweede hop via /boeidelen/vinyplus.
  if (brand === "vinyplus") return "/vinyplus-dakranden";
  if (brand === "keralit" || brand === "milexx") return `/boeidelen/${brand}`;
  return brand ? `/boeidelen?merk=${brand}` : "/boeidelen";
}

/** Live WordPress hield deze URL mét slash. Beide vormen zijn dezelfde pagina; de slash strippen we niet. */
export function keepsTrailingSlash(pathname: string) {
  return normalizePath(pathname) === "/vinyplus-dakranden";
}

function brandOf(value: string) {
  const text = value.toLowerCase();
  if (text.includes("duafort") || text.includes("canexel")) return "profex";
  return PUBLIC_BRANDS.find((brand) => text.includes(brand));
}

/** Patterns for old URLs that were not in the crawled sitemap. */
function supplierBrandTarget(path: string): string | null {
  if (!/milin|cavemen/i.test(path)) return null;
  if (/milinboard|vensterbank|overzet/i.test(path)) return "/kunststof-vensterbank";
  if (/\bmilin\b|\/milin(?:\/|$)/i.test(path)) return "/kozijnafwerking";
  if (/cavemen/i.test(path)) return "/gevelbekleding";
  return null;
}

export function fallbackTarget(path: string) {
  const supplier = supplierBrandTarget(path);
  if (
    supplier &&
    (path.startsWith("/product/") ||
      path.startsWith("/product-categorie/") ||
      path.startsWith("/merk/") ||
      path.startsWith("/merken/"))
  ) {
    return supplier;
  }
  // Duafort is not a brand page. The proposal sends both old URLs to gevelbekleding.
  if (path === "/duafort-gevelbekleding" || path === "/merk/duafort" || path === "/merk/canexel") {
    return "/gevelbekleding";
  }
  if (path.startsWith("/product/")) {
    const slug = path.slice("/product/".length);
    const brand = brandOf(slug);
    if (slug.includes("hpl") && !slug.includes("reiniger")) return "/hpl-plaat";
    if (slug.includes("dakrand") || slug.includes("boei")) {
      return dakrandFallback(brand);
    }
    if (slug.includes("vensterbank")) return "/kunststof-vensterbank";
    if (slug.includes("plafond")) return "/merken/florence";
    if (brand) return `/merken/${brand}`;
    return "/gevelbekleding";
  }
  if (path.startsWith("/product-categorie/")) {
    const brand = brandOf(path);
    if (path.includes("hpl") && !path.includes("reiniger")) return "/hpl-plaat";
    if (path.includes("dakrand") || path.includes("boei")) {
      return dakrandFallback(brand);
    }
    if (path.includes("plaatmateriaal")) return "/kozijnafwerking";
    if (path.includes("vensterbank")) return "/kunststof-vensterbank";
    if (path.includes("plafond") || path.includes("overstek")) return "/merken/florence";
    if (path.includes("montage")) return "/hulpstukken";
    if (brand) return `/merken/${brand}`;
    return "/gevelbekleding";
  }
  if (path.startsWith("/merk/")) {
    const slug = path.slice("/merk/".length);
    const hidden = hiddenBrandTarget(slug);
    if (hidden) return hidden;
    if (slug === "duafort" || slug === "canexel") return "/gevelbekleding";
    return (PUBLIC_BRANDS as readonly string[]).includes(slug) ? `/merken/${slug}` : "/merken";
  }
  if (path.startsWith("/wp-content/")) return "/gevelbekleding";
  return null;
}

/**
 * De productcategorie /montage is van de site. /offerte-montage en de kennisbank blijven.
 * Subpaden en de gefilterde weergave gaan mee naar de hulpstukken.
 */
export function montageCategoryTarget(path: string): string | null {
  if (path === "/montage" || path.startsWith("/montage/")) return "/hulpstukken";
  if (path === "/weergave/categorie/montage" || path.startsWith("/weergave/categorie/montage/")) {
    return "/hulpstukken";
  }
  return null;
}

/** Linerio is off the shop. Wonderboard stays in Shopify for the other site. */
const RETIRED_KG = /linerio|wonderboard/i;

export function retiredKgTarget(path: string): string | null {
  if (RETIRED_KG.test(path)) return "/gevelbekleding";
  return null;
}

/** Oude WP-permalink → blog op Render. Eén hop, ook met slash via normalizePath. */
const blogPostRedirects: Record<string, string> = {
  "/overkapping-plafond-kunststof": "/blog/overkapping-plafond-kunststof",
  "/carport-plafond-bekleden-kunststof": "/blog/carport-plafond-bekleden-kunststof",
  "/steenlook-vensterbank": "/blog/steenlook-vensterbank",
  "/keralit-kleuren": "/blog/keralit-kleuren",
  "/kunststof-rabatdelen-monteren": "/blog/kunststof-rabatdelen-monteren",
  "/vensterbank-vervangen": "/blog/vensterbank-vervangen",
  "/kunststof-gevelbekleding-kiezen": "/blog/kunststof-gevelbekleding-kiezen",
  "/kunststof-gevel-schoonmaken-onderhoud": "/blog/kunststof-gevel-schoonmaken-onderhoud",
  "/kosten-kunststof-gevelbekleding": "/blog/wat-kost-kunststof-gevelbekleding",
};

export function lookupRedirect(pathname: string, search = ""): RedirectRow {
  let pathInput = pathname || "/";
  let searchInput = search || "";
  const embedded = pathInput.indexOf("?");
  if (embedded !== -1) {
    const extra = pathInput.slice(embedded + 1);
    pathInput = pathInput.slice(0, embedded);
    searchInput = searchInput ? `${extra}&${searchInput.replace(/^\?/, "")}` : extra;
  }
  const path = normalizePath(pathInput);
  const montageGone = montageCategoryTarget(path);
  if (montageGone) {
    return { from: path, to: montageGone, status: "301", reason: "categorie-montage-weg" };
  }
  const retired = retiredKgTarget(path);
  if (retired) {
    return { from: path, to: retired, status: "301", reason: "niet-op-kunststof-gevel" };
  }
  if (path === "/kozijnafwerking/afwerkprofielen") {
    return { from: path, to: "/kozijnafwerking", status: "308", reason: "afwerkprofielen-een-categorie" };
  }
  const queried = matchQuery(path, searchInput);
  if (queried) return queried;
  if (path === "/dakkapel-renovatie") {
    return { from: path, to: "/blog/dakkapel-renovatie", status: "308", reason: "blogpost" };
  }
  const brandPage = path.startsWith("/merken/") ? hiddenBrandTarget(path.slice("/merken/".length)) : null;
  if (brandPage) {
    return { from: path, to: brandPage, status: "301", reason: "merk-verborgen" };
  }
  const blog = blogPostRedirects[path];
  if (blog) return { from: path, to: blog, status: "301", reason: "blogpost" };
  const legal = legalTarget(path);
  if (legal) return legal;
  const known = byFrom.get(path);
  if (known) return known;
  const categoryHop = categoryRedirectTarget(path);
  if (categoryHop) {
    return { from: path, to: categoryHop, status: "301", reason: "categorie-slug" };
  }
  const fallback = fallbackTarget(path);
  if (!fallback || fallback === path) {
    return { from: path, to: path, status: "200", reason: "unchanged" };
  }
  return { from: path, to: fallback, status: "301", reason: "fallback" };
}

export type NavDecision =
  | { action: "next"; noindex: boolean }
  | { action: "redirect"; pathname: string; search: string; hash: string; host: string | null; noindex: boolean };

function splitTarget(target: string) {
  const hashAt = target.indexOf("#");
  const hash = hashAt === -1 ? "" : target.slice(hashAt);
  const bare = hashAt === -1 ? target : target.slice(0, hashAt);
  const index = bare.indexOf("?");
  if (index === -1) return { pathname: bare || "/", search: "", hash };
  return { pathname: bare.slice(0, index) || "/", search: `?${bare.slice(index + 1)}`, hash };
}

/** Oude voorwaarden-URL's en het WP-modelformulier. Het anker zit in de doel-URL. */
export function legalTarget(path: string): RedirectRow | null {
  const key = path.toLowerCase();
  if (key === "/wp-content/uploads/2022/05/formulier_voor_herroeping.pdf") {
    return {
      from: path,
      to: "/downloads/modelformulier-herroeping-kunststof-gevel.pdf",
      status: "301",
      reason: "herroeping-pdf",
    };
  }
  if (path === "/leveringsvoorwaarden") {
    return { from: path, to: "/algemene-voorwaarden#deel-b", status: "301", reason: "av-deel" };
  }
  if (path === "/montagevoorwaarden") {
    return { from: path, to: "/algemene-voorwaarden#deel-c", status: "301", reason: "av-deel" };
  }
  if (path === "/kassa") {
    return { from: path, to: "/winkelwagen", status: "301", reason: "oude-kassa" };
  }
  return null;
}

export function resolveNavigation(
  input: { host: string; pathname: string; search: string },
  env: { noindex?: string } = { noindex: process.env.NOINDEX },
): NavDecision {
  const hostname = input.host.split(":")[0].toLowerCase();
  const normalized = normalizePath(input.pathname);
  // De feed moet opgehaald kunnen worden, ook op de Render-host die verder noindex is.
  const noindex =
    !isMerchantFeedPath(normalized) &&
    (hostname.endsWith(".onrender.com") || env.noindex === "1" || env.noindex === "true");
  const row = lookupRedirect(input.pathname, input.search);
  const target = splitTarget(row.to);
  const apex = hostname === "kunststof-gevel.nl";
  const slash = input.pathname.length > 1 && input.pathname.endsWith("/") && !keepsTrailingSlash(input.pathname);
  const pathChanged = target.pathname !== normalized;
  const carryQuery = row.reason === "categorie-slug" && !target.search;
  if (!apex && !pathChanged && !slash && !target.search) {
    return { action: "next", noindex };
  }
  return {
    action: "redirect",
    pathname: target.pathname,
    search: preserveClickSearch(target.search || (pathChanged && !carryQuery ? "" : input.search), input.search),
    hash: target.hash,
    host: apex ? "www.kunststof-gevel.nl" : null,
    noindex,
  };
}
