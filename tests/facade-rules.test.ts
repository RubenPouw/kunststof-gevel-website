import assert from "node:assert/strict";
import test from "node:test";

import { boxesForScrews, completeFacade, openingPerimeterM, piecesFromMeters } from "../src/lib/facade/complete.ts";
import { perLengthLabel } from "../src/lib/facade/price-label.ts";
import { FACADE_LINE_RULES, FACADE_RULES_STATUS, lineIdForProduct, ruleForProduct } from "../src/lib/facade/rules.ts";
import { deliveryIndication } from "../src/lib/lead-time.ts";

test("rules stay a proposal and differ per product line", () => {
  assert.equal(FACADE_RULES_STATUS, "voorstel");
  assert.equal(lineIdForProduct({ brandSlug: "keralit", name: "Keralit sponning 143 mm" }), "keralit");
  assert.equal(lineIdForProduct({ brandSlug: "keralit", name: "Keralit dakrand paneel 200 mm", category: "dakranden" }), "keralit-dakrand");
  assert.equal(lineIdForProduct({ brandSlug: "vinyplus", name: "Vinyplus Quattro" }), "vinyplus");
  assert.equal(lineIdForProduct({ brandSlug: "vinyplus", name: "Vinyplus Dakrandpaneel" }), "vinyplus-dakrand");
  assert.equal(lineIdForProduct({ brandSlug: "kerrafront", name: "Kerrafront" }), "kerrafront");
  assert.equal(lineIdForProduct({ brandSlug: "milexx", name: "Milexx hoek" }), "milexx");
  assert.equal(lineIdForProduct({ brandSlug: "profex", name: "Profex rabat" }), "profex");
  assert.equal(lineIdForProduct({ brandSlug: "eurotexx", name: "Eurotexx" }), "eurotexx");
  assert.equal(lineIdForProduct({ brandSlug: "onbekend", name: "Paneel" }), "default");
  assert.equal(FACADE_LINE_RULES.keralit.screwsPerM2, 16);
  assert.equal(FACADE_LINE_RULES.vinyplus.screwsPerM2, 12);
  assert.equal(FACADE_LINE_RULES.profex.screwsPerM2, 14);
  assert.equal(FACADE_LINE_RULES.default.panelWaste, 0.12);
  assert.equal(FACADE_LINE_RULES["keralit-dakrand"].assumedAspect, 4);
});

test("a measured wall adds panels, profiles, screws and cleaner", () => {
  const order = completeFacade({
    rule: ruleForProduct({ brandSlug: "keralit", name: "Keralit sponning 143 mm" }),
    mode: "sides",
    panelsPerM2: 7,
    widthM: 8,
    heightM: 2.6,
    openingsM2: 0,
    outsideCorners: 2,
    insideCorners: 0,
    panelLengthM: 6,
    workingWidthMm: 143,
  });
  assert.equal(order.ok, true);
  if (!order.ok) return;
  assert.equal(order.assumedWall, false);
  assert.equal(Math.round(order.netM2 * 10) / 10, 20.8);
  assert.equal(Math.round(order.orderM2 * 100) / 100, 22.88);
  assert.equal(order.panels, 161);
  assert.equal(Math.round(order.beginM * 10) / 10, 8.8);
  assert.equal(Math.round(order.hoekM * 100) / 100, 5.72);
  assert.equal(order.sluitM, 0);
  assert.equal(order.joints, 21);
  assert.equal(order.screwCount, 367);
  assert.equal(order.cleanerUnits, 2);
  assert.equal(piecesFromMeters(order.beginM, 6), 2);
  assert.equal(piecesFromMeters(order.hoekM, 6), 1);
  assert.equal(boxesForScrews(order.screwCount, 200), 2);
});

test("square metres assume a wall and openings add perimeter", () => {
  const area = completeFacade({
    rule: FACADE_LINE_RULES.keralit,
    mode: "area",
    panelsPerM2: 7,
    areaM2: 20,
    panelLengthM: 6,
    workingWidthMm: 143,
  });
  assert.equal(area.ok, true);
  if (!area.ok) return;
  assert.equal(area.assumedWall, true);
  assert.equal(area.panels, 154);
  assert.ok(Math.abs(area.widthM - Math.sqrt(20)) < 1e-9);

  const perimeter = openingPerimeterM(1.5);
  assert.ok(Math.abs(perimeter - 8 * Math.sqrt(0.75)) < 1e-9);
  const withWindow = completeFacade({
    rule: FACADE_LINE_RULES.vinyplus,
    mode: "sides",
    panelsPerM2: 4,
    widthM: 6,
    heightM: 3,
    openingsM2: 1.5,
    outsideCorners: 0,
    insideCorners: 1,
    panelLengthM: 6,
  });
  assert.equal(withWindow.ok, true);
  if (!withWindow.ok) return;
  assert.equal(withWindow.screwCount, Math.ceil((6 * 3 - 1.5) * 1.1 * 12 - 1e-9));
  assert.ok(withWindow.eindM > withWindow.beginM);
  assert.ok(withWindow.sluitM > 0);
});

test("bad measures are refused", () => {
  const missing = completeFacade({
    rule: FACADE_LINE_RULES.default,
    mode: "sides",
    panelsPerM2: 5,
    widthM: 0,
    heightM: 2,
  });
  assert.equal(missing.ok, false);
  const holes = completeFacade({
    rule: FACADE_LINE_RULES.default,
    mode: "sides",
    panelsPerM2: 5,
    widthM: 4,
    heightM: 2,
    openingsM2: 9,
  });
  assert.equal(holes.ok, false);
});

test("the variant caption is per length incl. btw, never per metre", () => {
  assert.equal(perLengthLabel("6 m"), "per lengte van 600 cm incl. btw");
  assert.equal(perLengthLabel("3 m", "excl"), "per lengte van 300 cm excl. btw");
  assert.equal(perLengthLabel("stuk"), "per stuk incl. btw");
  assert.equal(perLengthLabel("6 m").includes("/m"), false);
  assert.equal(deliveryIndication({ inStock: true }), "Op voorraad: levering binnen 3 werkdagen");
  assert.equal(deliveryIndication({ inStock: false }), "Levertijd in overleg");
  assert.equal(deliveryIndication({ inStock: true, kozijn: true }), "Levering binnen 4 weken");
});
