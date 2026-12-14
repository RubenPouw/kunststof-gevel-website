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
  vatCentsFromIncl,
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

test("btw 21% per regel in centen, half-up, niet per stuk daarna vermenigvuldigen", () => {
  const line = lineFromUnitIncl(106.72, 27);
  assert.equal(line.inclCents, 10672 * 27);
  assert.equal(line.vatCents, vatCentsFromIncl(line.inclCents));
  assert.equal(line.exclCents, line.inclCents - line.vatCents);
  assert.equal(centsToEuros(line.exclCents), 2381.36);
  assert.notEqual(centsToEuros(line.exclCents), Math.round(27 * exclVat(106.72) * 100) / 100);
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
    assert.equal(calculator.inclCents, pdp.unitInclCents * sample.qty, sample.name);
    assert.equal(calculator.exclCents + calculator.vatCents, calculator.inclCents, sample.name);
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
