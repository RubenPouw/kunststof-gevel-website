import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { getCategoryStory } from "../src/data/seo/categories.ts";
import { categoryPageSeo, categoryPath } from "../src/data/seo/category-pages.ts";
import { isSandwichPanelText } from "../src/lib/catalog/kozijn-types.ts";
import { productNav } from "../src/lib/site.ts";
import { categoryFromTitle, inferCategory, resolvePublicCategory } from "../src/lib/shopify/map.ts";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

test("a sandwich panel is the title, not the shared Shopify tag", () => {
  assert.equal(isSandwichPanelText("Sandwichpaneel HPL/HPL 3050 x 1150 x 24 mm"), true);
  assert.equal(isSandwichPanelText("PVC plaat 3000 x 1500 x 1,5 mm"), false);
  assert.equal(isSandwichPanelText("Zelfklevend schuim 3000 x 1000 x 17 mm"), false);

  const tag = ["cat-full:kozijnafwerking-kozijnvulling-sandwichpanelen", "category:kozijnafwerking", "milin"];
  assert.equal(
    inferCategory({
      handle: "sandwichpaneel-hpl-hpl-3050-x-1150-x-24-mm",
      title: "Sandwichpaneel HPL/HPL 3050 x 1150 x 24 mm",
      productType: "Kozijnafwerking",
      tags: tag,
    }),
    "sandwichpanelen",
  );
  assert.equal(
    inferCategory({
      handle: "pvc-plaat-3000-x-1500-x-1-5-mm",
      title: "PVC plaat 3000 x 1500 x 1,5 mm",
      productType: "Kozijnafwerking",
      tags: tag,
    }),
    "hpl-platen",
  );
  assert.equal(
    inferCategory({
      handle: "zelfklevend-schuim-3000-x-1000-x-17-mm",
      title: "Zelfklevend schuim 3000 x 1000 x 17 mm",
      productType: "Kozijnafwerking",
      tags: tag,
    }),
    "kozijnafwerking",
  );
  assert.equal(categoryFromTitle("Sandwichpaneel PVC/PVC 3000 x 1500 x 24 mm"), "sandwichpanelen");
  assert.equal(
    resolvePublicCategory({
      category: "hpl-platen",
      productType: "HPL plaat",
      name: "Sandwichpaneel HPL Folie/HPL 3050 x 1300 x 24 mm",
      slug: "sandwichpaneel-hpl-folie-hpl-3050-x-1300-x-24-mm",
      brandSlug: "milin",
    }),
    "sandwichpanelen",
  );
});

test("sandwichpanelen have their own page, menu item and short Dutch copy", () => {
  assert.equal(categoryPath("sandwichpanelen"), "/sandwichpanelen");
  assert.equal(categoryPageSeo.sandwichpanelen.h1, "Sandwichpanelen");
  const sandwichIndex = productNav.findIndex((item) => item.href === "/sandwichpanelen");
  assert.equal(productNav[sandwichIndex]?.label, "Sandwichpanelen");
  assert.equal(productNav[sandwichIndex + 1]?.href, "/merken/unipanel");
  assert.equal(productNav[sandwichIndex + 1]?.label, "Unipanel bouwpaneel");

  const story = getCategoryStory("sandwichpanelen");
  assert.ok(story);
  const page = read("../src/app/sandwichpanelen/page.tsx");
  const listing = read("../src/components/catalog/category-listing.tsx");
  const sitemap = read("../src/app/sitemap.ts");
  const footer = read("../src/lib/site.ts");
  assert.match(page, /cardsOnly/);
  assert.match(page, /slug="sandwichpanelen"/);
  assert.match(listing, /cardsOnly/);
  assert.match(sitemap, /categoryPath\("sandwichpanelen"\)/);
  assert.match(footer, /Sandwichpanelen/);

  const blob = `${categoryPageSeo.sandwichpanelen.title}\n${categoryPageSeo.sandwichpanelen.description}\n${JSON.stringify(story)}\n${page}`;
  assert.equal(blob.includes("—"), false);
  assert.equal(/eko|duafort|canexel|linerio|wonderboard/i.test(blob), false);
  assert.match(story?.description ?? "", /inclusief btw/);
  assert.match(story?.sections[1]?.paragraphs[0] ?? "", /hele paneel/);
});
