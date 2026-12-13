import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { staticProducts } from "../src/lib/catalog/static.ts";
import { shoppingMetaDescription } from "../src/data/seo/product-sprint.ts";
import { shippingBesidePriceCopy } from "../src/lib/format.ts";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

test("the cart page does not embed the catalog", () => {
  const page = read("../src/app/winkelwagen/page.tsx");
  assert.equal(page.includes("listProducts"), false);
  assert.equal(page.includes("catalog="), false);
  assert.match(read("../src/components/catalog/facade-complete.tsx"), /\/api\/winkelwagen\/gevel/);
});

test("shipping stays next to the price in one sentence", () => {
  assert.equal(shippingBesidePriceCopy(), "Verzending € 49,95, gratis vanaf € 499");
});

test("product meta is a sentence with a real price", () => {
  const product = staticProducts.find((item) => item.slug === "keralit-sponning-143");
  assert.ok(product);
  const meta = shoppingMetaDescription(product);
  assert.match(meta, /Vanaf € /);
  assert.match(meta, /incl\. btw/);
  assert.match(meta, /max\. 3 werkdagen/);
  assert.match(meta, /Nooit meer schilderen/);
  assert.equal(meta.includes("—"), false);
  assert.equal(meta.includes("–"), false);
  assert.ok(meta.length <= 160, meta);
});

test("the mobile hero line is one compact promise", () => {
  const hero = read("../src/components/home/home-hero-copy.tsx");
  assert.match(hero, /10 jaar garantie op kleur · Gratis stalen · Max\. 3 werkdagen/);
  assert.match(hero, /md:hidden/);
});
