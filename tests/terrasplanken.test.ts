import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { getCategoryStory } from "../src/data/seo/categories.ts";
import { categoryPageSeo, categoryPath } from "../src/data/seo/category-pages.ts";
import { footerColumns, hero, homeTitle, productNav } from "../src/lib/site.ts";
import { lookupRedirect } from "../src/lib/seo/redirects.ts";
import {
  categoryFromCollectionHandle,
  categoryFromProductType,
  inferCategory,
  resolvePublicCategory,
} from "../src/lib/shopify/map.ts";

const SLUG = "composiet-vlonderplanken" as const;
const PATH = "/composiet-vlonderplanken";
const TITLE = "Composiet vlonderplanken en terrasplanken";
const H1 = "Composiet vlonderplanken en toebehoren";
const DESCRIPTION =
  "Composiet terrasplanken van Twinson en ThomDeck, met profielen, plinten, clips en terrasverhogers. Splintervrij en onderhoudsarm. Bestel direct online.";
const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

test("vlonderplanken is the menu name and /composiet-vlonderplanken is the url", () => {
  const seo = categoryPageSeo[SLUG];
  assert.equal(categoryPath(SLUG), PATH);
  assert.equal(seo.slug, SLUG);
  assert.equal(seo.id, SLUG);
  assert.equal(seo.title, TITLE);
  assert.equal(seo.h1, H1);
  assert.equal(seo.description, DESCRIPTION);
  assert.deepEqual(seo.previousSlugs, []);
  assert.equal(seo.direct, true);
  assert.equal(lookupRedirect(PATH).status, "200");
  assert.equal(lookupRedirect(PATH).to, PATH);
  assert.equal(lookupRedirect("/terrasplanken").status, "200");
  assert.equal(lookupRedirect("/terrasplanken").to, "/terrasplanken");
  assert.equal(homeTitle, "Kunststof gevelbekleding kopen | Kunststof-gevel.nl");
  assert.equal(hero.heading, "Kunststof gevelbekleding, dakranden en vensterbanken");

  const menu = productNav.map((item) => item.label);
  const sandwich = menu.indexOf("Sandwichpanelen");
  const vlonder = menu.indexOf("Vlonderplanken");
  assert.equal(vlonder, sandwich + 1);
  assert.equal(productNav[vlonder]?.href, PATH);
  assert.equal(menu.includes("Terrasplanken"), false);

  const assortiment = footerColumns.find((column) => column.title === "Assortiment");
  const footer = assortiment?.links.find((link) => link.label === "Vlonderplanken");
  assert.equal(footer?.href, PATH);
  const footerLabels = assortiment?.links.map((link) => link.label) ?? [];
  assert.equal(footerLabels.indexOf("Vlonderplanken"), footerLabels.indexOf("Sandwichpanelen") + 1);
  assert.equal(footerLabels.includes("Terrasplanken"), false);

  const page = read("../src/app/composiet-vlonderplanken/page.tsx");
  const gevel = read("../src/app/gevelbekleding/page.tsx");
  assert.match(page, /slug="composiet-vlonderplanken"/);
  assert.match(page, /CategoryListing/);
  assert.equal(page.includes("cardsOnly"), false);
  assert.match(gevel, /CategoryListing/);
  assert.equal(gevel.includes("cardsOnly"), false);
  assert.equal(page.includes("noindex"), false);
  assert.match(read("../src/app/sitemap.ts"), /categoryPath\("composiet-vlonderplanken"\)/);
  assert.equal(read("../src/app/page.tsx").includes("composiet-vlonderplanken"), false);

  const story = getCategoryStory(SLUG);
  assert.equal(story?.description, DESCRIPTION);
  assert.deepEqual(story?.sections, []);
  assert.deepEqual(story?.faqs, []);
  const categories = read("../src/data/catalog/categories.json");
  assert.match(categories, /"name": "Vlonderplanken"/);
  assert.match(categories, new RegExp(DESCRIPTION.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  const copy = `${seo.title}\n${seo.h1}\n${seo.description}`;
  assert.equal(copy.includes("—"), false);
  assert.equal(copy.includes("–"), false);
  assert.equal(/levertijd|werkdagen|garantie/i.test(copy), false);
});

test("the Shopify collection, product type and tag land on composiet vlonderplanken", () => {
  assert.equal(categoryFromProductType("Wand plafond en vloer"), SLUG);
  assert.equal(categoryFromCollectionHandle("wand-plafond-en-vloer"), SLUG);
  assert.equal(
    inferCategory(
      {
        handle: "thomdeck-terrasplank-classic-26x140-mm",
        title: "ThomDeck terrasplank classic 26x140 mm",
        productType: "Wand plafond en vloer",
        tags: [],
      },
      ["gevelbekleding"],
    ),
    SLUG,
  );
  assert.equal(
    inferCategory(
      {
        handle: "twinson-mont-clip-schr-kunststof-85st",
        title: "Twinson mont clip schroef kunststof 85st",
        productType: "Kunststof profielen",
        tags: ["terrasplanken"],
      },
      ["montage"],
    ),
    SLUG,
  );
  assert.equal(
    inferCategory(
      {
        handle: "twinson-terrasplank-140x28mm",
        title: "Twinson terrasplank 140x28mm",
        productType: "",
        tags: [],
      },
      ["wand-plafond-en-vloer"],
    ),
    SLUG,
  );
  assert.equal(
    resolvePublicCategory({
      category: "montage",
      productType: "Kunststof profielen",
      name: "Startclip ThomDeck",
      slug: "thomdeck-startclip",
      brandSlug: "thomdeck",
      tags: ["terrasplanken"],
    }),
    SLUG,
  );
  assert.equal(
    resolvePublicCategory({
      category: "montage",
      productType: "Wand plafond en vloer",
      name: "ThomDeck terrasplank classic 26x140 mm",
      slug: "thomdeck-terrasplank-classic-26x140-mm",
      brandSlug: "thomdeck",
    }),
    SLUG,
  );
});

test("existing categories stay put when the vlonderplanken signal is absent", () => {
  assert.equal(
    inferCategory({
      handle: "keralit-sponningdeel-143",
      title: "Keralit sponningdeel 143 mm",
      productType: "Gevelbekleding",
      tags: ["keralit"],
    }),
    "gevelbekleding",
  );
  assert.equal(
    inferCategory(
      {
        handle: "sandwichpaneel-hpl-hpl-3050-x-1150-x-24-mm",
        title: "Sandwichpaneel HPL/HPL 3050 x 1150 x 24 mm",
        productType: "Wand plafond en vloer",
        tags: ["terrasplanken"],
      },
      ["wand-plafond-en-vloer"],
    ),
    "sandwichpanelen",
  );
  assert.equal(
    resolvePublicCategory({
      category: "dakranden",
      productType: "Dakranden",
      name: "Keralit dakrandpaneel 250 mm",
      slug: "keralit-dakrandpaneel-250",
      brandSlug: "keralit",
      tags: ["terrasplanken"],
    }),
    "dakranden",
  );
  assert.equal(
    resolvePublicCategory({
      category: "gevelbekleding",
      productType: "Gevelbekleding",
      name: "Keralit sponningdeel 143 mm",
      slug: "keralit-sponningdeel-143",
      brandSlug: "keralit",
    }),
    "gevelbekleding",
  );
  assert.equal(categoryPageSeo.gevelbekleding.slug, "gevelbekleding");
  assert.equal(categoryPageSeo.dakranden.slug, "boeidelen");
  assert.equal(categoryPageSeo["hpl-platen"].slug, "hpl-plaat");
  assert.equal(categoryPageSeo.sandwichpanelen.slug, "sandwichpanelen");
});
