import assert from "node:assert/strict";
import test from "node:test";

import { MILINBOARD_PUBLIC_SLUGS, dedupeProducts, findListedProduct, publicProductSlug } from "../src/lib/catalog/dedupe.ts";
import { lookupRedirect } from "../src/lib/seo/redirects.ts";
import type { Product } from "../src/lib/catalog/types.ts";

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
