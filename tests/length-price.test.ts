import assert from "node:assert/strict";
import test from "node:test";

import { lengthCaption } from "../src/lib/catalog/brand-profiles.ts";
import { facadeOrder, FACADE_WASTE } from "../src/lib/area.ts";
import { applySellingPrices, shopifyVariantPriceIncl } from "../src/lib/catalog/length-price.ts";
import { pricePerSquareMetre } from "../src/lib/catalog/square-metre.ts";
import type { Product, ProductVariant } from "../src/lib/catalog/types.ts";
import { exclVat, quoteShipping, roundMoney } from "../src/lib/format.ts";
import { productJsonLd } from "../src/lib/seo/schema.ts";
import { mapShopifyProduct } from "../src/lib/shopify/map.ts";
import type { ShopifyProduct } from "../src/lib/shopify/types.ts";

const KERALIT_INCL = 106.72;
const KERALIT_METRE_EXCL = 14.7;
const WIDTH_MM = 143;

function variant(length: string, price: number): ProductVariant {
  return {
    sku: `KER-${length}`,
    ean: "",
    colorName: "Wit",
    hex: "#F4F1EA",
    length,
    price,
    inStock: true,
    colorFamily: "licht",
    sampleId: "keralit:wit",
  };
}

function product(partial: Partial<Product> & Pick<Product, "slug" | "name">): Product {
  const variants = partial.variants ?? [variant("6 m", partial.price ?? KERALIT_METRE_EXCL)];
  return {
    slug: partial.slug,
    name: partial.name,
    vendor: "Keralit",
    brand: "Keralit",
    brandSlug: "keralit",
    category: "gevelbekleding",
    description: "",
    specs: [],
    relatedSlugs: [],
    variants,
    price: partial.price ?? variants[0]?.price ?? 0,
    inStock: true,
    meta: "",
    palette: [],
    colors: [],
    length: variants[0]?.length ?? "",
    images: [],
    profileType: "sponning",
    sampleable: true,
    workingWidthMm: WIDTH_MM,
    source: "shopify",
    ...partial,
    variants: partial.variants ?? variants,
  };
}

function shopifyKeralit(amount: string): ShopifyProduct {
  return {
    id: "gid://shopify/Product/143",
    handle: "keralit-sponningdeel-143mm",
    title: "Keralit sponningdeel 143 mm",
    description: "Sponningdeel van 143 mm, lengte 600 cm.",
    productType: "Gevelbekleding",
    vendor: "Keralit",
    tags: ["keralit"],
    availableForSale: true,
    options: [{ name: "Lengte" }],
    featuredImage: null,
    images: { nodes: [] },
    variants: {
      nodes: [
        {
          id: "gid://shopify/ProductVariant/143600",
          title: "Wit / 600 cm",
          sku: "28140160",
          availableForSale: true,
          price: { amount, currencyCode: "EUR" },
          selectedOptions: [
            { name: "Kleur", value: "Wit" },
            { name: "Lengte", value: "600 cm" },
          ],
          image: null,
        },
      ],
    },
  };
}

test("Shopify variant price is the shown length price, Keralit 143 / 600 cm = 106,72", () => {
  assert.equal(shopifyVariantPriceIncl("106.72"), KERALIT_INCL);
  const mapped = mapShopifyProduct(shopifyKeralit("106.72"));
  assert.ok(mapped);
  assert.equal(mapped.priceBasis, "length-incl");
  assert.equal(mapped.variants[0]?.price, KERALIT_INCL);
  assert.equal(mapped.price, KERALIT_INCL);
  assert.equal(lengthCaption(mapped.variants[0]?.length, "incl"), "per lengte van 600 cm incl. btw");

  const again = applySellingPrices(mapped);
  assert.equal(again.variants[0]?.price, KERALIT_INCL);
  assert.notEqual(again.variants[0]?.price, roundMoney(KERALIT_INCL * 6 * 1.21));

  const offers = productJsonLd(again, "Gevelbekleding").offers as {
    price: string;
    priceSpecification: { price: string; valueAddedTaxIncluded: boolean };
  };
  assert.equal(offers.price, "106.72");
  assert.equal(offers.priceSpecification.price, "106.72");
  assert.equal(offers.priceSpecification.valueAddedTaxIncluded, true);
});

test("a stored metre rate excl. btw becomes the length price incl. btw", () => {
  const legacy = product({
    slug: "keralit-sponningdeel-143mm",
    name: "Keralit sponningdeel 143 mm",
    price: KERALIT_METRE_EXCL,
    variants: [variant("6 m", KERALIT_METRE_EXCL)],
  });
  const fixed = applySellingPrices(legacy);
  assert.equal(fixed.variants[0]?.price, KERALIT_INCL);
  assert.equal(fixed.price, KERALIT_INCL);
  assert.equal(fixed.priceBasis, "length-incl");
  assert.equal(applySellingPrices(fixed).variants[0]?.price, KERALIT_INCL);
});

test("m2 price is the length price divided by length times working width", () => {
  const perM2 = pricePerSquareMetre({
    priceIncl: KERALIT_INCL,
    workingWidthMm: WIDTH_MM,
    length: "6 m",
  });
  assert.equal(perM2, roundMoney(KERALIT_INCL / (6 * (WIDTH_MM / 1000))));
  assert.equal(perM2, 124.38);
});

test("27 panels of Keralit 143 cost 27 times the length price", () => {
  const panelsPerM2 = Number((1 / (0.143 * 6)).toFixed(2));
  const order = facadeOrder({
    widthM: 8,
    heightM: 2.6,
    openingsM2: 0,
    panelsPerM2,
    waste: FACADE_WASTE,
  });
  assert.equal(order.ok, true);
  if (!order.ok) return;
  assert.equal(order.panels, 27);
  assert.equal(roundMoney(order.panels * KERALIT_INCL), 2881.44);
  assert.equal(roundMoney(order.panels * KERALIT_METRE_EXCL), 396.9);
});

test("free shipping uses the length price incl. btw, not the metre rate", () => {
  const one = quoteShipping(exclVat(KERALIT_INCL), true);
  assert.equal(one.shippingIncl, 49.95);
  assert.equal(one.remainingIncl, roundMoney(499 - KERALIT_INCL));
  const five = quoteShipping(exclVat(KERALIT_INCL) * 5, true);
  assert.equal(five.shippingIncl, 0);
});

test("a piece price and the static catalog are not scaled by length", () => {
  const strip = applySellingPrices(
    product({
      slug: "zierer-steenstrip",
      name: "Zierer steenstrip 1096 x 359 mm",
      price: 305.99,
      workingWidthMm: undefined,
      variants: [variant("1096 mm", 305.99)],
    }),
  );
  assert.equal(strip.variants[0]?.price, 305.99);

  const seeded = applySellingPrices(
    product({
      slug: "keralit-sponning-143",
      name: "Keralit sponning 143 mm",
      source: "static",
      priceBasis: undefined,
      price: 87.3,
      variants: [variant("6 m", 87.3)],
    }),
  );
  assert.equal(seeded.variants[0]?.price, 87.3);
});

test("an assumed 6 m length is converted once, Milexx 150 mm is 8,35 to 60,62", () => {
  const milexx = product({
    slug: "milexx-rabatdeel-150-mm",
    name: "Milexx Rabatdeel 150 mm",
    brand: "Milexx",
    brandSlug: "milexx",
    price: 8.35,
    lengthAssumed: true,
    variants: [{ ...variant("6 m", 8.35), lengthAssumed: true, sku: "MILEXX-150" }],
  });
  const once = applySellingPrices(milexx);
  assert.equal(once.variants[0]?.price, 60.62);
  assert.equal(once.price, 60.62);
  assert.equal(once.priceBasis, "length-incl");
  assert.equal(lengthCaption(once.variants[0]?.length, "incl"), "per lengte van 600 cm incl. btw");

  const twice = applySellingPrices(once);
  assert.equal(twice.variants[0]?.price, 60.62);
  assert.equal(twice.price, 60.62);
});

test("a length price that is already incl. btw is not multiplied again", () => {
  const already = product({
    slug: "milexx-rabatdeel-150-mm",
    name: "Milexx Rabatdeel 150 mm",
    price: 60.62,
    priceBasis: "length-incl",
    lengthAssumed: true,
    variants: [{ ...variant("6 m", 60.62), lengthAssumed: true }],
  });
  const again = applySellingPrices(already);
  assert.equal(again.variants[0]?.price, 60.62);

  const highAssumed = applySellingPrices(
    product({
      slug: "paneel-al-per-lengte",
      name: "Paneel al per lengte",
      price: 96.5,
      lengthAssumed: true,
      variants: [{ ...variant("6 m", 96.5), lengthAssumed: true }],
    }),
  );
  assert.equal(highAssumed.variants[0]?.price, 96.5);
});

test("a piece without a length stays at its own price", () => {
  const piece = applySellingPrices(
    product({
      slug: "volschuim-afwerkprofiel-40x5-5-mm",
      name: "Volschuim afwerkprofiel 40x5,5 mm",
      price: 2.58,
      variants: [variant("stuk", 2.58)],
    }),
  );
  assert.equal(piece.variants[0]?.price, 2.58);
  assert.equal(piece.price, 2.58);
  assert.equal(lengthCaption(piece.variants[0]?.length, "incl"), "per stuk incl. btw");
});
