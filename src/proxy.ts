import { NextResponse, type NextRequest } from "next/server";

import { boeiBrandSlugs, categoryInternalRewrite } from "@/data/seo/category-pages";
import { listingRewriteTarget } from "@/lib/catalog/paths";
import { lookupRedirect, normalizePath, productQueryRobotsHeader, resolveNavigation } from "@/lib/seo/redirects";
import { isPreviewHost, PREVIEW_GTM_CSP } from "@/lib/tracking/gtm";

const BOEI_BRANDS = new Set<string>(boeiBrandSlugs);

function seal(response: NextResponse, host: string, noindex = false) {
  if (noindex) response.headers.set("X-Robots-Tag", "noindex, nofollow");
  if (isPreviewHost(host)) response.headers.set("Content-Security-Policy", PREVIEW_GTM_CSP);
  return response;
}

export function proxy(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  const productRobots = productQueryRobotsHeader(request.nextUrl.pathname, request.nextUrl.search);
  const finish = (response: NextResponse, noindex = false) => {
    const sealed = seal(response, host, noindex);
    if (productRobots) sealed.headers.set("X-Robots-Tag", productRobots);
    return sealed;
  };
  // The public slug is rewritten onto the catalog folder. Middleware runs again
  // on that folder and would 301 back here, so the second pass only renders.
  if (request.headers.get("x-kg-rewrite") === "1") {
    return finish(NextResponse.next());
  }

  const path = normalizePath(request.nextUrl.pathname);
  const merk = request.nextUrl.searchParams.get("merk");
  const onlyBrand =
    merk &&
    BOEI_BRANDS.has(merk) &&
    [...request.nextUrl.searchParams.keys()].every((key) => key === "merk" || key === "pagina");
  if ((path === "/dakranden" || path === "/boeidelen") && onlyBrand) {
    const url = request.nextUrl.clone();
    url.pathname = merk === "vinyplus" ? "/vinyplus-dakranden" : `/boeidelen/${merk}`;
    url.search = "";
    return NextResponse.redirect(url, 301);
  }

  const decision = resolveNavigation({
    host,
    pathname: request.nextUrl.pathname,
    search: request.nextUrl.search,
  });

  if (decision.action === "next") {
    const target = listingRewriteTarget(
      normalizePath(request.nextUrl.pathname),
      request.nextUrl.searchParams,
    );
    if (target) {
      const url = request.nextUrl.clone();
      url.pathname = target;
      url.search = "";
      const response = NextResponse.rewrite(url);
      return finish(response, decision.noindex);
    }
    const internal = categoryInternalRewrite(normalizePath(request.nextUrl.pathname));
    if (internal) {
      const url = request.nextUrl.clone();
      url.pathname = internal;
      const headers = new Headers(request.headers);
      headers.set("x-kg-rewrite", "1");
      const response = NextResponse.rewrite(url, { request: { headers } });
      return finish(response, decision.noindex);
    }
    return finish(NextResponse.next(), decision.noindex);
  }

  const url = new URL(request.url);
  url.pathname = decision.pathname;
  url.search = decision.search;
  url.hash = decision.hash;
  if (decision.host) {
    url.protocol = "https:";
    url.hostname = decision.host;
    url.port = "";
  }
  const status = lookupRedirect(request.nextUrl.pathname, request.nextUrl.search).status === "308" ? 308 : 301;
  return finish(NextResponse.redirect(url, status), decision.noindex);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|api/).*)"],
};
