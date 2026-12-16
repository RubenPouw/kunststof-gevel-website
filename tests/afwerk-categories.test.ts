import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  afwerkCategoryOf,
  narrowToAfwerkprofielen,
  parseAfwerkCategoryParam,
} from "../src/lib/catalog/afwerk-categories.ts";
import { applyListingFilters, listingFacets, listingHref, parseListingSearchParams } from "../src/lib/catalog/helpers.ts";
import { kozijnTypeLabels } from "../src/lib/catalog/kozijn-types.ts";
import { listingRewriteTarget, parseBasis } from "../src/lib/catalog/paths.ts";
import { lookupRedirect } from "../src/lib/seo/redirects.ts";
import type { Product } from "../src/lib/catalog/types.ts";

const BANNED = /—|–|\b(?:Milin|Cavemen|Duafort|Canexel|Linerio|Wonderboard|Eko4u|Eko)\b/;

/** Afwerkprofiel names that used to sit on the separate listing, December 2026. */
const LIVE = [
  "Volschuim afwerkprofiel 20x6 mm",
  "Volschuim afwerkprofiel 22x20 mm",
  "Volschuim afwerkprofiel 68x8 mm",
  "Volschuim afwerkprofiel 90x5,5 mm",
  "Volschuim afwerkprofiel 98x8 mm",
  "Volschuim afwerkprofiel 40x5,5 mm",
  "Volschuim afwerkprofiel 60x5,5 mm",
  "Staalversterking behandeld tbv paneelprofiel",
  "Hoekprofiel 40x40x3 mm afgerond",
  "Paneelprofiel 100x24 mm",
  "Binnenhoek 50x50x2 mm",
  "Start en eindprofiel 2,3 mm inwendig",
  "Steenlook eindkap 500 mm",
  "Buitenhoekprofiel 2,3 mm inwendig",
  "Paneelprofiel 100x24 mm / wit",
  "Type B eindkap 2-zijdig 420 mm",
  "Verbindingsprofiel 2,3 mm inwendig",
  "Ronde binnenhoekprofiel 2,3 mm inwendig",
  "Eindkap+connector links voor 2814 (5st)",
  "Keralit eindkap voor 2827/2828",
  "Eindkap+connector rechts voor 2814 (5st)",
  "Eindkap+connector links voor 2817 (5st)",
  "Eindkap+connector rechts voor 2817 (5st)",
  "Eindkap+connector links voor 2819 (5st)",
  "Eindkap+connector rechts voor 2819 (5st)",
  "Novaboard eindkap links",
  "Novaboard eindkap 400mm (vlak)",
  "Eindkap Lignodur Stone 30cm",
  "Novaboard Stone Eindkap 400mm (vlak)",
  "Volschuim afwerkprofiel 25x6 mm",
  "Novaboard Stone Eindkap rechts & links",
  "Eindkap+connector links voor 2815 (5st)",
  "Eindkap+connector rechts voor 2815 (5st)",
  "Volschuim afwerkprofiel 48x8 mm",
  "Buitenhoek 50x50x2 mm",
  "Novaboard eindkap rechts",
  "Eindkap universeel, Lignodur",
  "Eindkap univers.Lignodur overz.vensterb.",
];

function row(name: string, index: number): Product {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return {
    slug: `${slug}-${index}`,
    name,
    vendor: "",
    brand: "",
    brandSlug: "overig",
    category: "kozijnafwerking",
    description: "",
    specs: [],
    relatedSlugs: [],
    variants: [],
    price: 1,
    inStock: true,
    meta: "",
    palette: [],
    colors: [],
    length: "stuk",
    images: [],
    profileType: "profiel",
    productGroup: "afwerkprofiel",
    sampleable: false,
  };
}

test("afwerkprofielen use the catalog labels and keep a shareable categorie query", () => {
  const products = LIVE.map(row);
  const facets = listingFacets(products);
  const counts = Object.fromEntries(facets.afwerkCategories.map((item) => [item.label, item.count]));
  assert.deepEqual(counts, {
    "Afwerkprofielen volschuim": 9,
    Paneelprofielen: 3,
    Eindkappen: 19,
    Hoekprofiel: 5,
    "Start en eindprofiel": 1,
    Verbindingsprofiel: 1,
  });
  for (const item of facets.afwerkCategories) {
    assert.equal(BANNED.test(item.label), false, item.label);
    if (item.slug in kozijnTypeLabels) {
      assert.equal(item.label, kozijnTypeLabels[item.slug as keyof typeof kozijnTypeLabels]);
    }
  }
  assert.equal(facets.afwerkCategories.reduce((sum, item) => sum + item.count, 0), LIVE.length);

  assert.equal(afwerkCategoryOf({ name: "Platpaneel 150x9mm", slug: "platpaneel-150x9mm" })?.label, "Platpaneel");
  assert.equal(afwerkCategoryOf({ name: "Volschuim platpaneel 150x9 mm", slug: "volschuim-platpaneel-150x9-mm" })?.label, "Platpaneel");
  assert.equal(afwerkCategoryOf({ name: "Kamerprofiel 60x7 mm", slug: "kamerprofiel-60x7-mm" })?.label, "Kamerprofiel");
  assert.equal(afwerkCategoryOf({ name: "Kamerprofiel aansluitlip zelfkl. 40x7x5 mm", slug: "kamerprofiel-aansluitlip" })?.label, "Kamerprofiel");
  assert.equal(afwerkCategoryOf({ name: "Milin hoekprofiel 20 mm", slug: "milin-hoekprofiel-20-mm" })?.label, "Hoekprofiel");
  assert.equal(BANNED.test(afwerkCategoryOf({ name: "Eko sierlijst 10 mm", slug: "eko-sierlijst-10" })?.label ?? ""), false);

  const hoek = applyListingFilters(products, { afwerkCategories: ["hoekprofiel"] });
  assert.equal(hoek.length, 5);
  const both = applyListingFilters(products, { afwerkCategories: ["hoekprofiel", "eindkap"] });
  assert.equal(both.length, 24);
  assert.equal(
    listingHref("/kozijnafwerking/afwerkprofielen", {}, { afwerkCategories: ["hoekprofiel"] }),
    "/kozijnafwerking/afwerkprofielen?categorie=hoekprofiel",
  );
  assert.equal(
    listingHref("/kozijnafwerking/afwerkprofielen", { afwerkCategories: ["hoekprofiel"] }, { afwerkCategories: ["hoekprofiel", "eindkap"] }),
    "/kozijnafwerking/afwerkprofielen?categorie=hoekprofiel%2Ceindkap",
  );
  assert.equal(
    listingHref("/kozijnafwerking/afwerkprofielen", { afwerkCategories: ["hoekprofiel"] }, { afwerkCategories: null }),
    "/kozijnafwerking/afwerkprofielen",
  );
  assert.deepEqual(parseAfwerkCategoryParam("hoekprofiel,eindkap"), ["hoekprofiel", "eindkap"]);
  assert.deepEqual(parseListingSearchParams({ categorie: "hoekprofiel,eindkap" }).afwerkCategories, ["hoekprofiel", "eindkap"]);
  assert.equal(parseListingSearchParams({}).afwerkCategories, undefined);
  assert.equal(listingRewriteTarget("/kozijnafwerking/afwerkprofielen", new URLSearchParams("categorie=hoekprofiel")), null);
  assert.equal(parseBasis("/kozijnafwerking/afwerkprofielen")?.slug, "kozijnafwerking");
  assert.equal(narrowToAfwerkprofielen([{ productGroup: "afwerkprofiel" }, { productGroup: "toebehoren" }]).length, 1);

  for (const path of ["/kozijnafwerking/afwerkprofielen", "/kozijnafwerking/afwerkprofielen/"]) {
    const row = lookupRedirect(path);
    assert.equal(row.status, "308", path);
    assert.equal(row.to, "/kozijnafwerking", path);
  }
  assert.equal(lookupRedirect("/kozijnafwerking").status, "200");
  const sitemap = readFileSync(new URL("../src/app/sitemap.ts", import.meta.url), "utf8");
  assert.equal(sitemap.includes("/kozijnafwerking/afwerkprofielen"), false);
  assert.match(sitemap, /categoryPath\("kozijnafwerking"\)/);
});
