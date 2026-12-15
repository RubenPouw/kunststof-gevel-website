import assert from "node:assert/strict";
import test from "node:test";

import { moneyForCartLine } from "../src/lib/cart.tsx";
import {
  calculatorAmounts,
  cartLineAmounts,
  centsToEuros,
  eurosToCents,
  exclVat,
  lineFromUnitIncl,
  orderFromParts,
  parseMoneyToCents,
  pdpAmounts,
  sumMoney,
} from "../src/lib/format.ts";

const SAMPLES = [
  { name: "Keralit 143 Shopify 106,72", incl: 106.72, qty: 27 },
  { name: "Keralit sponning 143 catalogus 87,30", incl: 87.3, qty: 8 },
  { name: "Zierer steenstrip 305,99", incl: 305.99, qty: 3 },
] as const;

test("Shopify-prijs wordt hele centen, half-up", () => {
  assert.equal(parseMoneyToCents("106.72"), 10672);
  assert.equal(parseMoneyToCents("87,30"), 8730);
  assert.equal(parseMoneyToCents("10.005"), 1001);
  assert.equal(parseMoneyToCents("10.004"), 1000);
  assert.equal(eurosToCents(106.72), 10672);
  assert.equal(eurosToCents(87.3), 8730);
});

test("regeltotaal is de getoonde stukprijs in centen maal het aantal", () => {
  const pdp = pdpAmounts(106.72);
  const line = lineFromUnitIncl(106.72, 27);
  assert.equal(line.inclCents, pdp.inclCents * 27);
  assert.equal(line.exclCents, pdp.exclCents * 27);
  assert.equal(line.vatCents, line.inclCents - line.exclCents);
  assert.equal(centsToEuros(pdp.exclCents), exclVat(106.72));
  assert.equal(centsToEuros(line.exclCents), 2381.4);
});

test("Keralit sponning 143: 8 × € 72,15 excl. is € 577,20", () => {
  const incl = 87.3;
  const qty = 8;
  const pdp = pdpAmounts(incl);
  const snel = lineFromUnitIncl(incl, qty);
  const cart = cartLineAmounts(incl, qty);
  const calculator = calculatorAmounts(incl, qty);
  const fromCart = moneyForCartLine({
    productSlug: "keralit-sponning-143",
    variantSku: "KER-SP143-ANTR",
    qty,
    name: "Keralit sponning 143",
    price: incl,
  });

  assert.equal(centsToEuros(pdp.inclCents), 87.3);
  assert.equal(centsToEuros(pdp.exclCents), 72.15);
  assert.equal(snel.exclCents, pdp.exclCents * qty);
  assert.equal(centsToEuros(snel.exclCents), 577.2);
  assert.equal(snel.inclCents, pdp.inclCents * qty);
  assert.equal(centsToEuros(snel.inclCents), 698.4);
  assert.equal(snel.vatCents, snel.inclCents - snel.exclCents);
  assert.equal(centsToEuros(snel.vatCents), 121.2);
  assert.deepEqual(cart, snel);
  assert.deepEqual(calculator, snel);
  assert.ok(fromCart);
  assert.equal(fromCart.money.exclCents, snel.exclCents);
  assert.equal(fromCart.money.inclCents, snel.inclCents);
  assert.equal(fromCart.money.vatCents, snel.vatCents);
});

test("calculator, productpagina en winkelwagen zijn exact gelijk, incl. en excl.", () => {
  for (const sample of SAMPLES) {
    const pdp = pdpAmounts(sample.incl);
    const calculator = calculatorAmounts(sample.incl, sample.qty);
    const cart = cartLineAmounts(sample.incl, sample.qty);
    const fromCart = moneyForCartLine({
      productSlug: "ontbreekt",
      variantSku: sample.name,
      qty: sample.qty,
      name: sample.name,
      price: sample.incl,
    });

    assert.equal(pdp.inclCents, eurosToCents(sample.incl), sample.name);
    assert.equal(pdp.exclCents + pdp.vatCents, pdp.inclCents, sample.name);
    assert.deepEqual(calculator, cart, sample.name);
    assert.equal(calculator.inclCents, pdp.inclCents * sample.qty, sample.name);
    assert.equal(calculator.exclCents, pdp.exclCents * sample.qty, sample.name);
    assert.equal(calculator.vatCents, calculator.inclCents - calculator.exclCents, sample.name);
    assert.ok(fromCart, sample.name);
    assert.equal(fromCart.money.inclCents, cart.inclCents, sample.name);
    assert.equal(fromCart.money.exclCents, cart.exclCents, sample.name);
    assert.equal(fromCart.resolved.basis, "incl", sample.name);
  }
});

test("ordertotaal is de som van de regels, plus verzending, min korting", () => {
  const lines = SAMPLES.map((sample) => cartLineAmounts(sample.incl, sample.qty));
  const material = sumMoney(lines);
  assert.equal(
    material.inclCents,
    lines.reduce((sum, line) => sum + line.inclCents, 0),
  );
  assert.equal(
    material.exclCents,
    lines.reduce((sum, line) => sum + line.exclCents, 0),
  );
  assert.equal(material.vatCents, material.inclCents - material.exclCents);

  const order = orderFromParts(material, 75, 49.95);
  assert.equal(order.total.inclCents, material.inclCents - order.discount.inclCents + order.shipping.inclCents);
  assert.equal(order.total.exclCents, material.exclCents - order.discount.exclCents + order.shipping.exclCents);
  assert.equal(order.total.vatCents, order.total.inclCents - order.total.exclCents);
  assert.equal(order.discount.inclCents, 7500);
  assert.equal(order.shipping.inclCents, 4995);
});
