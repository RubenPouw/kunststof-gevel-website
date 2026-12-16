import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { ceilingPlaceOf } from "../src/lib/catalog/ceiling.ts";
import { applyListingFilters, listingFacets, listingHref, parseListingSearchParams } from "../src/lib/catalog/helpers.ts";
import { prepareListing } from "../src/lib/catalog/listing.ts";
import { listingRewriteTarget } from "../src/lib/catalog/paths.ts";
import { labelForProductGroup, type Product } from "../src/lib/catalog/types.ts";
import { sortProducts } from "../src/lib/catalog/listing.ts";
import type { Product } from "../src/lib/catalog/types.ts";
import { GROUPS } from "../src/lib/kozijnen/layouts.ts";
import { activeNavHref, footerColumns, kozijnNav, milinAfwerkCrumb, productNav, shopNav } from "../src/lib/site.ts";

const PRODUCT_HREFS = [
  "/gevelbekleding",
  "/plafondpanelen",
  "/boeidelen",
  "/hpl-plaat",
  "/sandwichpanelen",
  "/composiet-vlonderplanken",
];
const KOZIJN_HREFS = [
  "/kunststof-kozijnen",
  "/kunststof-kozijnen/ramen",
  "/kunststof-kozijnen/schuifpuien",
  "/kunststof-kozijnen/deuren",
  "/kozijnafwerking",
  "/kunststof-vensterbank",
];

test("categories sit under Producten and kozijnen has its own menu", () => {
  const underProducts = productNav.map((item) => item.href);
  assert.deepEqual(underProducts, PRODUCT_HREFS);
  for (const href of KOZIJN_HREFS) {
    assert.equal(underProducts.includes(href), false, href);
  }
  assert.deepEqual(
    kozijnNav.map((item) => item.href),
    KOZIJN_HREFS,
  );
  assert.deepEqual(
    kozijnNav.map((item) => item.label),
    ["Kunststof kozijnen", "Ramen", "Schuifpuien", "Deuren", "Kozijnafwerking", "Vensterbanken"],
  );
  assert.deepEqual(
    kozijnNav.filter((item) => item.nested).map((item) => item.label),
    ["Ramen", "Schuifpuien", "Deuren"],
  );
  assert.equal(
    kozijnNav.some((item) => item.href === "/gevel-en-kozijnen-renoveren"),
    false,
  );
  assert.equal(
    footerColumns
      .find((column) => column.title === "Service")
      ?.links.some((link) => link.href === "/gevel-en-kozijnen-renoveren" && link.label === "Gevel en kozijnen"),
    true,
  );
  assert.deepEqual(
    kozijnNav.slice(1, 4).map((item) => ({ href: item.href, label: item.label })),
    GROUPS.map((group) => ({ href: group.href, label: group.title })),
  );
  const top = shopNav.map((item) => item.href);
  for (const href of [...PRODUCT_HREFS, ...KOZIJN_HREFS]) {
    assert.equal(top.includes(href), false, href);
  }
  assert.deepEqual(top, ["/merken", "/zakelijk"]);
  assert.equal(productNav[0]?.label, "Gevelbekleding");
  assert.equal(productNav[1]?.label, "Plafondpanelen");
  assert.equal(productNav[2]?.label, "Dakranden");
  assert.equal(productNav[3]?.label, "HPL platen");
  assert.equal(productNav[4]?.label, "Sandwichpanelen");
  assert.equal(productNav[5]?.label, "Vlonderplanken");
  assert.equal(productNav.at(-1)?.label, "Vlonderplanken");
  assert.equal(productNav.some((item) => item.href === "/montage"), false);
});

test("the kozijnen hub links to kozijnafwerking in the subnav and as a tile", () => {
  const source = readFileSync(new URL("../src/app/kunststof-kozijnen/page.tsx", import.meta.url), "utf8");
  const finishing = source.match(/categoryPath\("kozijnafwerking"\)/g) ?? [];
  const sills = source.match(/categoryPath\("vensterbanken"\)/g) ?? [];
  assert.equal(finishing.length, 2);
  assert.equal(sills.length, 2);
  assert.match(source, /aria-label="Kozijnen"/);
  assert.match(source, />Kozijnafwerking</);
  assert.equal(source.includes("Afwerkprofielen"), false);
  assert.equal(source.includes("/kozijnafwerking/afwerkprofielen"), false);
  assert.match(source, />Vensterbanken</);
});

test("a kozijn type link stays current on its own pages", () => {
  assert.equal(activeNavHref("/kunststof-kozijnen", kozijnNav), "/kunststof-kozijnen");
  assert.equal(activeNavHref("/kunststof-kozijnen/ramen", kozijnNav), "/kunststof-kozijnen/ramen");
  assert.equal(activeNavHref("/kunststof-kozijnen/ramen/draaikiepraam", kozijnNav), "/kunststof-kozijnen/ramen");
  assert.equal(activeNavHref("/kunststof-kozijnen/schuifpuien", kozijnNav), "/kunststof-kozijnen/schuifpuien");
  assert.equal(activeNavHref("/kunststof-kozijnen/deuren", kozijnNav), "/kunststof-kozijnen/deuren");
  assert.equal(activeNavHref("/kozijnafwerking", kozijnNav), "/kozijnafwerking");
  assert.equal(activeNavHref("/kozijnafwerking/afwerkprofielen", kozijnNav), "/kozijnafwerking");
  assert.equal(activeNavHref("/", kozijnNav), null);
  assert.deepEqual(
    milinAfwerkCrumb({ brandSlug: "milin", category: "kozijnafwerking", productGroup: "afwerkprofiel" }),
    { name: "Kozijnafwerking", path: "/kozijnafwerking" },
  );
  assert.equal(milinAfwerkCrumb({ brandSlug: "milin", category: "gevelbekleding", productGroup: "afwerkprofiel" }), null);
  assert.equal(milinAfwerkCrumb({ brandSlug: "keralit", category: "kozijnafwerking", productGroup: "afwerkprofiel" }), null);
});

test("the header puts Kozijnen beside Producten, with its own mobile group", () => {
  const header = readFileSync(new URL("../src/components/site-header.tsx", import.meta.url), "utf8");
  const producten = header.indexOf('label="Producten"');
  const kozijnen = header.indexOf('label="Kunststof kozijnen"');
  const merken = header.indexOf("{shopNav.map");
  assert.ok(producten >= 0 && kozijnen > producten && merken > kozijnen);
  const mobileProducts = header.indexOf('aria-controls="producten-mobiel"');
  const mobileKozijnen = header.indexOf('aria-controls="kozijnen-mobiel"');
  const mobileRest = header.lastIndexOf("{shopNav.map");
  assert.ok(mobileProducts >= 0 && mobileKozijnen > mobileProducts && mobileRest > mobileKozijnen);
  const desktopItems = header.indexOf('submenuLinkClass(item.nested, itemActive, "light")');
  const mobileItems = header.indexOf('submenuLinkClass(item.nested, itemActive, "dark")');
  assert.ok(desktopItems >= 0 && desktopItems < kozijnen);
  assert.ok(mobileItems > mobileKozijnen && mobileItems < mobileRest);
  assert.match(header, /function SubMarker/);
  assert.match(header, /pl-8 pr-3 text-\[13px\]/);
});

test("vensterbanken list the sill before caps and fastening, per brand", () => {
  const item = (slug: string, name: string, brand: string): Product =>
    ({
      slug,
      name,
      brand,
      brandSlug: brand.toLowerCase(),
      category: "vensterbanken",
      vendor: brand,
      description: "",
      specs: [],
      relatedSlugs: [],
      variants: [],
      price: 10,
      inStock: true,
      meta: "",
      palette: [],
      colors: [],
      length: "stuk",
      images: [],
      profileType: "vensterbank",
      sampleable: false,
    }) as Product;
  const sorted = sortProducts(
    [
      item("milin-schroef", "Milinboard vensterbank schroef", "Milinboard"),
      item("werzalit-bank", "Werzalit vensterbank 250 mm", "Werzalit"),
      item("milin-kap", "Eindkap Milinboard vensterbank", "Milinboard"),
      item("milin-bank", "Milinboard vensterbank 300 mm", "Milinboard"),
    ],
    "relevantie",
  ).map((product) => product.slug);
  assert.deepEqual(sorted, ["milin-bank", "milin-kap", "milin-schroef", "werzalit-bank"]);
});

test("plafond panel group is labeled Plafondpanelen", () => {
  assert.equal(labelForProductGroup("gevelpaneel", "/plafondpanelen"), "Plafondpanelen");
  assert.equal(labelForProductGroup("gevelpaneel", "/gevelbekleding"), "Gevelpanelen");
  assert.equal(labelForProductGroup("afwerkprofiel", "/plafondpanelen"), "Afwerkprofielen");
});

function ceilingProduct(slug: string, name = slug, extra: Partial<Product> = {}): Product {
  return {
    slug,
    name,
    vendor: "Florence",
    brand: "Florence",
    brandSlug: "florence",
    category: "plafondpanelen",
    description: "",
    specs: [],
    relatedSlugs: [],
    variants: [],
    price: 10,
    inStock: true,
    meta: "",
    palette: [],
    colors: [],
    length: "stuk",
    images: [],
    profileType: "overig",
    sampleable: false,
    ...extra,
  };
}

test("Florence place comes from the name, then tags, then the explicit thickness map", () => {
  assert.equal(
    ceilingPlaceOf(ceilingProduct("florence-binnenplafond-paneel-250x10mm", "Florence binnenplafond paneel 250x10mm")),
    "binnen",
  );
  assert.equal(
    ceilingPlaceOf(
      ceilingProduct("florence-buitenplafond-paneel-250x16-5-mm", "Florence buitenplafond paneel 250x16,5 mm"),
    ),
    "buiten",
  );
  assert.equal(
    ceilingPlaceOf(ceilingProduct("startprofiel-2-dl-florence-buitenplafond", "Startprofiel 2-dl Florence buitenplafond")),
    "buiten",
  );
  assert.equal(ceilingPlaceOf(ceilingProduct("florence-h-verbindingprofiel-16-5mm", "Florence H-verbindingprofiel 16,5 mm")), "buiten");
  assert.equal(ceilingPlaceOf(ceilingProduct("florence-omrandingprofiel-10mm-2-delig", "Florence omrandingprofiel 10mm")), "binnen");
  assert.equal(ceilingPlaceOf(ceilingProduct("florence-knikhoekprofiel-10mm", "Florence knikhoekprofiel 10mm")), "binnen");
  assert.equal(ceilingPlaceOf(ceilingProduct("florence-plafondplint-35x6mm-2-delig", "Florence plafondplint 35x6mm")), undefined);

  const tagged = ceilingProduct("florence-los-profiel", "Florence profiel", { tags: ["buiten"] });
  assert.equal(ceilingPlaceOf(tagged), "buiten");
  const titled = ceilingProduct("florence-binnenplafond-paneel-250x10mm", "Florence binnenplafond paneel", {
    tags: ["buiten"],
  });
  assert.equal(ceilingPlaceOf(titled), "binnen");
});

test("plek filters the ceiling list and round-trips in the url", () => {
  const binnen = ceilingProduct("florence-binnenplafond-paneel-250x10mm", "Florence binnenplafond paneel");
  const buiten = ceilingProduct("florence-buitenplafond-paneel-250x16-5-mm", "Florence buitenplafond paneel");
  const unknown = ceilingProduct("florence-plafondplint-35x6mm-2-delig", "Florence plafondplint 35x6mm");
  const list = [binnen, buiten, unknown];

  assert.deepEqual(
    applyListingFilters(list, { ceilingPlace: "binnen" }).map((item) => item.slug),
    ["florence-binnenplafond-paneel-250x10mm"],
  );
  assert.deepEqual(
    applyListingFilters(list, { ceilingPlace: "buiten" }).map((item) => item.slug),
    ["florence-buitenplafond-paneel-250x16-5-mm"],
  );
  assert.equal(applyListingFilters(list, {}).length, 3);

  const href = listingHref("/plafondpanelen", {}, { ceilingPlace: "buiten" });
  assert.equal(href, "/plafondpanelen?plek=buiten");
  const path = listingRewriteTarget("/plafondpanelen", new URLSearchParams("plek=buiten"));
  assert.equal(path, "/weergave/categorie/plafondpanelen/p/1/plek/buiten");
  assert.equal(parseListingSearchParams({ plek: "buiten" }).ceilingPlace, "buiten");
  assert.equal(parseListingSearchParams({ plek: "ergens" }).ceilingPlace, undefined);
});

test("Toepassing counts stay visible and other facets follow the chosen place", () => {
  const binnenPaneel = ceilingProduct("florence-binnenplafond-paneel-250x10mm", "Florence binnenplafond paneel", {
    productGroup: "gevelpaneel",
  });
  const binnenProfiel = ceilingProduct("florence-omrandingprofiel-10mm-2-delig", "Florence omrandingprofiel 10mm", {
    productGroup: "afwerkprofiel",
  });
  const buiten = ceilingProduct("florence-buitenplafond-paneel-250x16-5-mm", "Florence buitenplafond paneel", {
    productGroup: "gevelpaneel",
  });
  const view = prepareListing([binnenPaneel, binnenProfiel, buiten], { ceilingPlace: "binnen" }, 1, 10);
  assert.deepEqual(view.facets.places, [
    { slug: "binnen", count: 2 },
    { slug: "buiten", count: 1 },
  ]);
  assert.deepEqual(
    view.facets.groups.map((item) => item.slug),
    ["gevelpaneel", "afwerkprofiel"],
  );
  assert.equal(view.facets.groups.find((item) => item.slug === "gevelpaneel")?.count, 1);
  assert.equal(view.facets.groups.find((item) => item.slug === "afwerkprofiel")?.count, 1);
  assert.equal(listingFacets([buiten]).places[0]?.slug, "buiten");
});
