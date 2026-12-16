import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  CATEGORY_BRAND_COPY,
  brandsForCategoryPage,
  brandsForCategoryStrip,
  withoutExcludedCategoryBrand,
} from "../src/lib/catalog/category-brands.ts";
import { staticBrands, staticProducts } from "../src/lib/catalog/static.ts";
import type { Brand, CategorySlug } from "../src/lib/catalog/types.ts";

const BANNED = ["Eko", "Duafort", "Canexel", "Linerio", "Wonderboard"];

function brand(slug: string, name = slug): Brand {
  return { slug, name, summary: "" };
}

function brandsIn(category: CategorySlug): Brand[] {
  const slugs = new Set(staticProducts.filter((product) => product.category === category).map((product) => product.brandSlug));
  return staticBrands.filter((item) => slugs.has(item.slug));
}

test("the strip keeps only the brands that have products in the category", () => {
  const gevel = brandsForCategoryStrip(brandsIn("gevelbekleding"));
  assert.deepEqual(
    gevel.map((item) => item.slug),
    ["eurotexx", "keralit", "kerrafront", "profex", "vinyplus", "zierer"],
  );
  const dakrand = brandsForCategoryStrip(brandsIn("dakranden")).map((item) => item.slug);
  assert.equal(dakrand.includes("milexx"), true);
  assert.equal(dakrand.includes("kerrafront"), false);
  assert.equal(brandsForCategoryStrip(brandsIn("vensterbanken")).map((item) => item.slug).includes("milinboard"), false);
  assert.equal(
    brandsForCategoryStrip(brandsIn("vensterbanken")).some((item) => /milin/i.test(`${item.slug} ${item.name}`)),
    false,
  );
  assert.equal(brandsForCategoryStrip(brandsIn("vensterbanken")).some((item) => item.slug === "keralit"), false);
  assert.deepEqual(brandsForCategoryStrip(brandsIn("hpl-platen")), []);
});

test("blocked brands, the leftover bucket and a repeated slug stay out", () => {
  const tiles = brandsForCategoryStrip([
    brand("keralit", "Keralit"),
    brand("keralit", "Keralit"),
    brand("overig", "Overig"),
    brand("duafort", "Duafort"),
    brand("canexel", "Canexel"),
    brand("linerio", "Linerio"),
    brand("wonderboard", "Wonderboard"),
    brand("eko-rabat", "Eko"),
    brand("eko4u", "Eko4u"),
    brand("eko-4u", "Eko 4u"),
    brand("milin", "Milin"),
    brand("milinboard", "Milinboard"),
    brand("zierer", "Zierer"),
  ]);
  assert.deepEqual(
    tiles.map((item) => item.slug),
    ["keralit", "zierer"],
  );
});

test("Heering is not a dakranden brand tile or filter, and stays on other categories", () => {
  const tiles = [
    brand("heering", "Heering"),
    brand("keralit", "Keralit"),
    brand("milexx", "Milexx"),
    brand("vinyplus", "VinyPlus"),
  ];
  assert.deepEqual(
    brandsForCategoryPage("dakranden", tiles).map((item) => item.slug),
    ["keralit", "milexx", "vinyplus"],
  );
  assert.deepEqual(
    brandsForCategoryPage("gevelbekleding", tiles).map((item) => item.slug),
    ["heering", "keralit", "milexx", "vinyplus"],
  );
  const cleared = withoutExcludedCategoryBrand("dakranden", { brandSlug: "heering", inStockOnly: true });
  assert.equal(cleared.brandSlug, undefined);
  assert.equal(cleared.inStockOnly, true);
  assert.equal(withoutExcludedCategoryBrand("dakranden", { brandSlug: "keralit" }).brandSlug, "keralit");
  assert.equal(withoutExcludedCategoryBrand("gevelbekleding", { brandSlug: "heering" }).brandSlug, "heering");
});

test("steenstrips with one brand still link to that brand page", () => {
  const tiles = brandsForCategoryStrip([brand("zierer", "Zierer")]);
  assert.deepEqual(
    tiles.map((item) => item.slug),
    ["zierer"],
  );
});

test("strip copy names the choice and skips banned words", () => {
  const text = Object.values(CATEGORY_BRAND_COPY).join(" ");
  assert.equal(text, "Kies je merk");
  assert.equal(text.includes("—"), false);
  assert.equal(text.includes("–"), false);
  for (const word of BANNED) assert.equal(text.includes(word), false, word);

  const source = readFileSync(new URL("../src/components/catalog/category-brand-strip.tsx", import.meta.url), "utf8");
  const header = readFileSync(new URL("../src/components/catalog/category-header.tsx", import.meta.url), "utf8");
  const page = readFileSync(new URL("../src/components/catalog/category-page.tsx", import.meta.url), "utf8");
  const listing = readFileSync(new URL("../src/components/catalog/category-listing.tsx", import.meta.url), "utf8");
  const intro = readFileSync(new URL("../src/components/catalog/category-intro.tsx", import.meta.url), "utf8");
  const brandPage = readFileSync(new URL("../src/app/merken/[slug]/page.tsx", import.meta.url), "utf8");
  assert.match(source, /\/merken\/\$\{brand\.slug\}/);
  assert.match(source, /CATEGORY_BRAND_COPY\.title/);
  assert.match(source, /kies-je-merk/);
  assert.match(source, /flex-col/);
  assert.match(source, /flex-nowrap/);
  assert.match(source, /md:flex-wrap/);
  assert.match(source, /md:contents/);
  assert.match(source, /overflow-x-auto/);
  assert.match(source, /snap-x/);
  assert.match(source, /h-10/);
  assert.match(source, /md:h-8/);
  assert.match(source, /from-kg-kalk/);
  assert.match(source, /scrollbar-width:none/);
  assert.equal(source.includes("Alle merken"), false);
  assert.equal(source.includes("—"), false);
  assert.match(header, /<CategoryBrandStrip/);
  assert.match(header, /Gratis kleurstalen aanvragen/);
  assert.match(header, /hidden[\s\S]*md:inline/);
  assert.equal(header.includes("—"), false);
  assert.match(intro, /Lees meer/);
  assert.match(intro, /line-clamp-1/);
  assert.match(intro, /md:line-clamp-2/);
  assert.equal(intro.includes("—"), false);
  assert.match(page, /<CategoryHeader/);
  assert.match(page, /<ReviewBar mobileLine/);
  assert.match(listing, /<CategoryHeader/);
  const stripAt = listing.indexOf("<CategoryHeader");
  const hubAt = listing.indexOf("<HplHubPage");
  assert.ok(stripAt > 0 && hubAt > stripAt);
  assert.equal(brandPage.includes("logo=1"), false);
  assert.match(readFileSync(new URL("../src/components/catalog/brand-listing.tsx", import.meta.url), "utf8"), /showLogo = true/);
});

test("the category listing drops the Onze merken carousel and the homepage keeps its bar", () => {
  const products = readFileSync(new URL("../src/components/catalog/product-listing.tsx", import.meta.url), "utf8");
  const home = readFileSync(new URL("../src/app/page.tsx", import.meta.url), "utf8");
  assert.equal(products.includes("BrandRow"), false);
  assert.equal(products.includes("Onze merken"), false);
  assert.match(home, /<BrandMarquee/);
});
