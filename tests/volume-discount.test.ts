import assert from "node:assert/strict";
import test from "node:test";

import { ORDER_DISCOUNT_TIERS, quoteOrderDiscount } from "../src/lib/catalog/volume-discount.ts";

test("€2.400 materiaal geeft geen korting", () => {
  const quote = quoteOrderDiscount(2400);
  assert.equal(quote.applied, false);
  assert.equal(quote.discountIncl, 0);
  assert.equal(quote.remainingIncl, 100);
});

test("€2.700 materiaal geeft €75 korting", () => {
  const quote = quoteOrderDiscount(2700);
  assert.equal(quote.applied, true);
  assert.equal(quote.discountIncl, 75);
  assert.equal(quote.remainingIncl, 0);
});

test("de drempel van €2.500 telt mee", () => {
  const quote = quoteOrderDiscount(2500);
  assert.equal(quote.applied, true);
  assert.equal(quote.discountIncl, 75);
});

test("popup50 en Bestelling100 vervangen de €75", () => {
  const quote = quoteOrderDiscount(2700, true);
  assert.equal(quote.applied, false);
  assert.equal(quote.discountIncl, 0);
  assert.equal(quote.remainingIncl, 0);
});

test("de staffel is een lijst, nu alleen €75 vanaf €2500", () => {
  assert.deepEqual([...ORDER_DISCOUNT_TIERS], [{ vanafBedrag: 2500, korting: 75 }]);
  const tiers = [
    { vanafBedrag: 2500, korting: 75 },
    { vanafBedrag: 5000, korting: 150 },
  ];
  const between = quoteOrderDiscount(3000, false, tiers);
  assert.equal(between.discountIncl, 75);
  assert.equal(between.nextKortingIncl, 150);
  assert.equal(between.remainingIncl, 2000);
  const top = quoteOrderDiscount(6000, false, tiers);
  assert.equal(top.applied, true);
  assert.equal(top.discountIncl, 150);
  assert.equal(top.remainingIncl, 0);
});
