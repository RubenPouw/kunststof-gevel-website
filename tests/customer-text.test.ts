import assert from "node:assert/strict";
import test from "node:test";

import {
  customerDescription,
  customerProductName,
  hiddenBrandTarget,
  isHiddenCustomerBrand,
  mentionsHiddenSupplier,
  presentCustomerProduct,
} from "../src/lib/catalog/customer-text.ts";
import { lookupRedirect } from "../src/lib/seo/redirects.ts";

test("product names drop Milinboard and leave other names as they are", () => {
  assert.equal(customerProductName("Milinboard Overzetvensterbank 380 mm"), "Overzetvensterbank 380 mm");
  assert.equal(customerProductName("Kerrafront Multi Sponningdeel 332"), "Kerrafront Multi Sponningdeel 332");
  assert.equal(customerProductName("Eindkap 400 mm voor de Milinboard overzetvensterbank"), "Eindkap 400 mm voor de overzetvensterbank");
  assert.equal(mentionsHiddenSupplier("milinboard-overzetvensterbank-380"), true);
});

test("descriptions drop supplier sentences and keep the rest", () => {
  assert.equal(
    customerDescription("Kerrafront is een lijn van Milin. De gevel is houtlook."),
    "De gevel is houtlook.",
  );
  assert.equal(customerDescription("Merk: Milin\nKunststof vensterbank voor binnen."), "Kunststof vensterbank voor binnen.");
  assert.equal(
    customerDescription("Montage door Cavemen kan in dezelfde opdracht."),
    "Montage door ons kan in dezelfde opdracht.",
  );
  assert.equal(customerDescription("De levertijd volgt op aanvraag."), "De levertijd volgt op aanvraag.");
});

test("the shop view blanks the supplier brand and keeps slug and sku", () => {
  const shown = presentCustomerProduct({
    name: "Milinboard Overzetvensterbank 380 mm",
    slug: "milinboard-overzetvensterbank-380",
    sku: "0755-380",
    description: "Merk: Milinboard. Past over de oude bank.",
    brand: "Milinboard",
    brandSlug: "milinboard",
    vendor: "Milin",
    specs: [{ label: "Merk", value: "Milinboard" }, { label: "Diepte", value: "380 mm" }],
    images: [{ alt: "Milinboard Overzetvensterbank 380 mm antraciet" }],
    variants: [{ colorName: "Antraciet", image: { alt: "Milin overzetvensterbank" } }],
  });
  assert.equal(shown.name, "Overzetvensterbank 380 mm");
  assert.equal(shown.slug, "milinboard-overzetvensterbank-380");
  assert.equal(shown.sku, "0755-380");
  assert.equal(shown.brand, "");
  assert.equal(shown.brandSlug, "bank");
  assert.equal(shown.vendor, "");
  assert.equal(shown.description, "Past over de oude bank.");
  assert.deepEqual(shown.specs, [{ label: "Diepte", value: "380 mm" }]);
  assert.equal(mentionsHiddenSupplier(shown.name), false);
  assert.equal(mentionsHiddenSupplier(shown.images[0]?.alt ?? ""), false);
  assert.equal(isHiddenCustomerBrand("kerrafront", "Kerrafront"), false);
});

test("serialized shop data keeps colour order and drops the supplier id", () => {
  const shown = presentCustomerProduct({
    name: "Hoekprofiel 20 mm",
    slug: "hoekprofiel-20-mm",
    description: "Aluminium hoek.",
    brand: "Milin",
    brandSlug: "milin",
    vendor: "Milin",
    sku: "MILIN-LOOD-1",
    specs: [],
    images: [{ alt: "Hoekprofiel wit" }],
    tags: ["milin", "import-prijslijst"],
    relatedSlugs: ["milin-loodvervanger-bitumen-300-mm-5-mtr", "hoekprofiel-30x20x2-mm"],
    colors: [
      { name: "Wit", sampleId: "milin:wit-f03" },
      { name: "Creme", sampleId: "milin:creme-b35" },
    ],
    variants: [
      { colorName: "Wit", sku: "MILIN-WIT-F03", sampleId: "milin:wit-f03" },
      { colorName: "Creme", sku: "MILINBOARD-CREME", sampleId: "milinboard:creme-b23" },
    ],
  });
  assert.equal(shown.slug, "hoekprofiel-20-mm");
  assert.equal(shown.brandSlug, "profiel");
  assert.equal(shown.sku, "profiel-LOOD-1");
  assert.deepEqual(shown.tags, ["import-prijslijst"]);
  assert.deepEqual(shown.relatedSlugs, ["hoekprofiel-30x20x2-mm"]);
  assert.deepEqual(
    shown.colors?.map((color) => color.sampleId),
    ["profiel:wit-f03", "profiel:creme-b35"],
  );
  assert.deepEqual(
    shown.variants.map((variant) => variant.sampleId),
    ["profiel:wit-f03", "bank:creme-b23"],
  );
  assert.equal(/milin/i.test(JSON.stringify(shown)), false);
});

test("an unknown brand is not labelled Overig", () => {
  const shown = presentCustomerProduct({
    name: "Hoekprofiel 100x20x3 mm afgerond",
    description: "Aluminium hoek.",
    brand: "Overig",
    brandSlug: "overig",
    vendor: "Overig",
    specs: [
      { label: "Merk", value: "Overig" },
      { label: "Lengte", value: "6 m" },
    ],
    images: [{ alt: "Hoekprofiel" }],
    variants: [{ colorName: "Blank" }],
  });
  assert.equal(shown.brand, "");
  assert.equal(shown.vendor, "");
  assert.deepEqual(shown.specs, [{ label: "Lengte", value: "6 m" }]);
});

test("hidden brand pages go to the category, other brands stay", () => {
  assert.equal(hiddenBrandTarget("milin"), "/kozijnafwerking");
  assert.equal(hiddenBrandTarget("milinboard"), "/kunststof-vensterbank");
  assert.equal(hiddenBrandTarget("cavemen"), "/gevelbekleding");
  assert.equal(hiddenBrandTarget("keralit"), null);
  assert.equal(lookupRedirect("/merken/milin").to, "/kozijnafwerking");
  assert.equal(lookupRedirect("/merken/milin").status, "301");
  assert.equal(lookupRedirect("/merken/milinboard").to, "/kunststof-vensterbank");
  assert.equal(lookupRedirect("/merken/milinboard/").reason, "merk-verborgen");
  assert.equal(lookupRedirect("/product/milinboard-overzetvensterbank-380").to, "/kunststof-vensterbank");
  assert.equal(lookupRedirect("/merken/keralit").status, "200");
});
