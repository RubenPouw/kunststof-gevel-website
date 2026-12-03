import assert from "node:assert/strict";
import test from "node:test";

import {
  brandHit,
  categoryBrandHref,
  dakrandBrandPath,
  splitBrandProducts,
} from "../src/lib/catalog/brand-page.ts";
import { staticProducts } from "../src/lib/catalog/static.ts";
import type { Product } from "../src/lib/catalog/types.ts";

function slugs(products: { slug: string }[]) {
  return products.map((product) => product.slug);
}

test("a brand page splits panels and profiles without duplicates", () => {
  for (const slug of ["eurotexx", "keralit", "vinyplus", "milexx"]) {
    const split = splitBrandProducts(staticProducts, slug);
    const panelSlugs = new Set(slugs(split.panels));
    assert.equal(
      split.profiles.some((product) => panelSlugs.has(product.slug)),
      false,
      slug,
    );
    assert.equal(new Set(slugs([...split.panels, ...split.profiles])).size, split.panels.length + split.profiles.length);
  }
  const euro = splitBrandProducts(staticProducts, "eurotexx");
  assert.ok(euro.panels.some((product) => /potdeksel|rabat/i.test(product.name)));
  assert.ok(euro.profiles.some((product) => /hoek|eind|stoot|ventilatie/i.test(product.name)));
  assert.equal(euro.profilesViaName.length, 0);
  assert.equal(euro.profilesViaTag.length, 0);
});

test("a distributor row joins the line only through the name or a tag", () => {
  const base = staticProducts.find((product) => product.brandSlug === "keralit");
  assert.ok(base);
  const cleaner: Product = {
    ...base,
    slug: "keralitreiniger-1000ml",
    name: "Keralitreiniger 1000ml",
    brand: "Heering",
    brandSlug: "heering",
    vendor: "Heering",
    category: "montage",
    productGroup: "toebehoren",
    tags: [],
  };
  const tagged: Product = {
    ...base,
    slug: "startprofiel-17-mm-euro",
    name: "Startprofiel 17 mm",
    brand: "Heering",
    brandSlug: "heering",
    vendor: "Heering",
    category: "montage",
    productGroup: "afwerkprofiel",
    tags: ["Eurotexx"],
  };
  const products = [...staticProducts, cleaner, tagged];
  const keralit = splitBrandProducts(products, "keralit");
  assert.deepEqual(slugs(keralit.profilesViaName), ["keralitreiniger-1000ml"]);
  assert.equal(brandHit(cleaner, "keralit"), "name");
  assert.equal(keralit.panels.some((product) => product.slug === cleaner.slug), false);

  const euro = splitBrandProducts(products, "eurotexx");
  assert.deepEqual(slugs(euro.profilesViaTag), ["startprofiel-17-mm-euro"]);
  assert.equal(brandHit(tagged, "eurotexx"), "tag");
  assert.equal(brandHit(tagged, "keralit"), null);
});

test("dakranden brands do not open the gevel brand page", () => {
  assert.equal(categoryBrandHref("dakranden", "keralit"), "/boeidelen/keralit");
  assert.equal(categoryBrandHref("dakranden", "vinyplus"), "/vinyplus-dakranden");
  assert.equal(categoryBrandHref("dakranden", "milexx"), "/boeidelen/milexx");
  assert.equal(categoryBrandHref("dakranden", "milin"), "/boeidelen/milin");
  assert.equal(dakrandBrandPath("vinyplus"), "/vinyplus-dakranden");
  assert.equal(categoryBrandHref("gevelbekleding", "keralit"), "/merken/keralit");
  assert.equal(categoryBrandHref("plafondpanelen", "florence"), "/merken/florence");
  assert.equal(categoryBrandHref(undefined, "keralit"), "/merken/keralit");
});

test("blocked lines and eko stay off the brand sections", () => {
  const base = staticProducts[0];
  const banned: Product = {
    ...base,
    slug: "duafort-rabat",
    name: "Duafort rabat",
    brand: "Duafort",
    brandSlug: "duafort",
    vendor: "Duafort",
  };
  const eko: Product = {
    ...base,
    slug: "eko-rabat",
    name: "Eko rabat",
    brand: "Eko",
    brandSlug: "eko",
    vendor: "Eko",
  };
  const split = splitBrandProducts([banned, eko], "duafort");
  assert.equal(split.panels.length + split.profiles.length, 0);
  assert.equal(brandHit(eko, "eko"), null);
});
