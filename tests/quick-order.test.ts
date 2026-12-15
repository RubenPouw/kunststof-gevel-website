import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { findQuickVariant, parseSkuQtyList, quickOrderCatalog, searchQuickOrder } from "../src/lib/catalog/quick-order.ts";
import type { Product } from "../src/lib/catalog/types.ts";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

function product(): Product {
  return {
    slug: "keralit-sponning-143",
    name: "Keralit sponning 143 mm",
    vendor: "Keralit",
    brand: "Keralit",
    brandSlug: "keralit",
    category: "gevelbekleding",
    description: "geheim",
    specs: [],
    relatedSlugs: [],
    variants: [
      {
        sku: "KER-SP143-ANTR",
        ean: "8710000000001",
        colorName: "Antraciet",
        hex: "#333333",
        length: "6 m",
        price: 87.3,
        inStock: true,
        colorFamily: "donker",
        sampleId: "keralit:antraciet",
        shopifyVariantId: "gid://shopify/ProductVariant/1",
      },
      {
        sku: "KER-SP143-WIT",
        ean: "",
        colorName: "Wit",
        hex: "#ffffff",
        length: "6 m",
        price: 0,
        inStock: true,
        colorFamily: "licht",
        sampleId: "keralit:wit",
      },
    ],
    price: 87.3,
    inStock: true,
    meta: "",
    palette: [],
    colors: [],
    length: "6 m",
    images: [{ url: "/paneel.jpg", alt: "Paneel" }],
    profileType: "sponning",
    sampleable: true,
  };
}

test("snelbestellen zoekt op sku en naam en plakt SKU;aantal", () => {
  const items = quickOrderCatalog([product()]);
  assert.equal(items.length, 1);
  assert.equal(items[0]?.variants.length, 1);
  assert.equal(items[0]?.variants[0]?.priceIncl, 87.3);
  assert.deepEqual(searchQuickOrder(items, "antraciet").map((item) => item.slug), ["keralit-sponning-143"]);
  assert.deepEqual(searchQuickOrder(items, "KER-SP143").map((item) => item.slug), ["keralit-sponning-143"]);
  assert.equal(searchQuickOrder(items, "z").length, 0);

  const parsed = parseSkuQtyList("KER-SP143-ANTR;12\n\nfoo\nKER-SP143-ANTR;0\n");
  assert.deepEqual(parsed.ok, [{ sku: "KER-SP143-ANTR", qty: 12 }]);
  assert.deepEqual(parsed.bad, ["foo", "KER-SP143-ANTR;0"]);
  assert.equal(findQuickVariant(items, "ker-sp143-antr")?.variant.sku, "KER-SP143-ANTR");
  assert.equal(findQuickVariant(items, "KER-SP143-WIT"), undefined);
});

test("de snelbestelpayload heeft geen inkoop en de pagina blijft één zin", () => {
  const items = quickOrderCatalog([product()]);
  const blob = JSON.stringify(items);
  assert.equal(/inkoop|purchase|costPrice|margin/i.test(blob), false);
  assert.equal(blob.includes("geheim"), false);
  const keys = Object.keys(items[0] ?? {}).sort();
  assert.deepEqual(keys, ["brand", "name", "slug", "variants"]);
  const variantKeys = Object.keys(items[0]?.variants[0] ?? {}).sort();
  assert.deepEqual(variantKeys, ["colorName", "hex", "image", "length", "priceIncl", "shopifyVariantId", "sku"]);

  const page = read("../src/app/zakelijk/snelbestellen/page.tsx");
  const form = read("../src/components/zakelijk/quick-order-form.tsx");
  const lib = read("../src/lib/catalog/quick-order.ts");
  assert.equal(page.includes("—"), false);
  assert.equal(form.includes("—"), false);
  assert.equal(lib.includes("kozijnen/prices"), false);
  assert.equal(form.includes("kozijnen/prices"), false);
  assert.match(page, /Zoek op artikelnummer of naam, of plak regels als SKU;aantal\./);
  assert.equal(page.split("<p").length - 1, 1);
});
