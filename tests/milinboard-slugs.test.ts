import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import redirects from "../data/seo/redirects.json" with { type: "json" };
import { MILINBOARD_PUBLIC_SLUGS, dedupeProducts, findListedProduct, publicProductSlug } from "../src/lib/catalog/dedupe.ts";
import { lookupRedirect } from "../src/lib/seo/redirects.ts";
import type { Product } from "../src/lib/catalog/types.ts";

/** Same branch as `src/app/producten/[slug]/page.tsx`: redirect only when the catalog slug differs. */
function pageSlugRedirect(products: Product[], requested: string) {
  const product = findListedProduct(products, requested);
  if (!product || product.slug === requested) return null;
  return `/producten/${product.slug}`;
}

const pairs = Object.entries(MILINBOARD_PUBLIC_SLUGS);

test("the eleven vensterbank urls drop milinboard and do not collide", () => {
  assert.equal(pairs.length, 11);
  const published = new Set(pairs.map(([, next]) => next));
  assert.equal(published.size, 11);
  for (const [current, next] of pairs) {
    assert.equal(current.startsWith("milinboard-"), true, current);
    assert.equal(next.includes("milin"), false, next);
    assert.equal(publicProductSlug(`${current}-1`), next);
    assert.equal(publicProductSlug(current), next);
    assert.equal(publicProductSlug(next), next);
  }
});

test("old vensterbank urls 308 to the public slug in one hop", () => {
  for (const [current, next] of pairs) {
    const from = `/producten/${current}`;
    const to = `/producten/${next}`;
    const row = lookupRedirect(from);
    assert.equal(row.status, "308", from);
    assert.equal(row.to, to, from);
    assert.equal(lookupRedirect(to).status, "200", to);
    assert.equal(lookupRedirect(to).to, to, to);

    const duplicate = lookupRedirect(`/producten/${current}-1`);
    assert.equal(duplicate.status, "308", current);
    assert.equal(duplicate.to, to, current);
  }

  assert.equal(lookupRedirect("/kozijnafwerking", "?merk=milinboard").status, "308");
  assert.equal(lookupRedirect("/kozijnafwerking", "?merk=milinboard").to, "/kunststof-vensterbank");
  assert.equal(lookupRedirect("/kozijnafwerking").status, "200");

  assert.equal(
    lookupRedirect("/product/milinboard-steenlook-vensterbank", "?attribute_pa_diepte-vensterbank=250-mm").to,
    "/producten/steenlook-vensterbank-250-mm",
  );
  assert.equal(lookupRedirect("/product/eindkap-vensterbank-type-b").to, "/producten/vensterbank-type-b-eindkap-2-zijdig-420-mm");
  assert.equal(lookupRedirect("/wp-content/uploads/2022/09/Overzet3.jpg").to, "/producten/overzetvensterbank-380-mm");
  assert.equal(lookupRedirect("/wp-content/uploads/2022/10/wit.jpg").to, "/kunststof-vensterbank");
  assert.equal(lookupRedirect("/product/milinboard-steenlook-vensterbank").to, "/kunststof-vensterbank");
  assert.equal(lookupRedirect("/merken/milinboard").to, "/kunststof-vensterbank");
});

test("each published slug still resolves the shopify handle", () => {
  for (const [current, next] of pairs) {
    const handle = `${current}-1`;
    const product = {
      slug: handle,
      name: next,
      vendor: "",
      brand: "Milinboard",
      brandSlug: "milinboard",
      category: "vensterbanken",
      description: "Vensterbank",
      specs: [],
      relatedSlugs: [],
      variants: [],
      price: 10,
      inStock: true,
      meta: "",
      palette: [],
      colors: [],
      length: "",
      images: [],
      profileType: "overig",
      sampleable: false,
    } as Product;
    const listed = dedupeProducts([product]);
    assert.equal(listed[0]?.slug, next, current);
    assert.equal(listed[0]?.aliasSlugs?.includes(handle), true, handle);
    assert.equal(listed[0]?.aliasSlugs?.includes(current), true, current);
    assert.equal(findListedProduct(listed, next)?.slug, next);
    assert.equal(findListedProduct(listed, current)?.slug, next);
    assert.equal(findListedProduct(listed, handle)?.slug, next);
  }
});

test("a stored milinboard row publishes the new slug and the page redirect does not loop", () => {
  const sources = new Set(
    (redirects as { from: string; status: string }[])
      .filter((row) => row.status !== "200")
      .map((row) => row.from.split("?")[0]),
  );
  const stored = pairs.map(([current], index) => {
    const handle = index % 2 === 0 ? current : `${current}-1`;
    return {
      slug: handle,
      name: current,
      vendor: "",
      brand: "Milinboard",
      brandSlug: "milinboard",
      category: "vensterbanken",
      description: "Vensterbank uit de database, nog op de oude slug.",
      specs: [],
      relatedSlugs: index === 0 ? [pairs[1][0]] : [],
      variants: [],
      price: 10,
      inStock: true,
      meta: "",
      palette: [],
      colors: [],
      length: "",
      images: [],
      profileType: "overig",
      sampleable: false,
    } as Product;
  });

  const listed = dedupeProducts(stored);
  const catalog = readFileSync(new URL("../src/lib/catalog/index.ts", import.meta.url), "utf8");
  assert.match(catalog, /dedupeProducts\(data\.products\)/);

  for (const [current, next] of pairs) {
    const product = findListedProduct(listed, current);
    assert.equal(product?.slug, next, current);
    assert.equal(pageSlugRedirect(listed, next), null, next);
    const hop = pageSlugRedirect(listed, current);
    assert.equal(hop, `/producten/${next}`, current);
    assert.equal(sources.has(hop ?? ""), false, hop ?? current);
    assert.equal(sources.has(`/producten/${next}`), false, next);
    const duplicateHop = pageSlugRedirect(listed, `${current}-1`);
    assert.equal(duplicateHop, `/producten/${next}`, `${current}-1`);
    assert.equal(sources.has(duplicateHop ?? ""), false, duplicateHop ?? current);
  }

  assert.deepEqual(findListedProduct(listed, pairs[0][1])?.relatedSlugs, [pairs[1][1]]);
});
