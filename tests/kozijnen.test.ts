import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { pageSeo } from "../src/data/seo/category-pages.ts";
import { kozijnCartLine, kozijnProperties } from "../src/lib/kozijnen/cart-line.ts";
import { createKozijnDraftOrder } from "../src/lib/kozijnen/checkout.ts";
import { PROFILE, SIZE_LIMITS, SLIDING_NAME, publicProfileName } from "../src/lib/kozijnen/config.ts";
import { hubCopy, hubProfileImage } from "../src/lib/kozijnen/content.ts";
import { getLayoutBySlug } from "../src/lib/kozijnen/layouts.ts";
import { FLOW, RAL_CODE_MAX, STEPS, colorLabel, configFromUnknown, defaultConfig, defaultLaminated, flowForStep, parseConfig, ralTextOf, resumeVisible, serializeConfig, sizeInRange } from "../src/lib/kozijnen/model.ts";
import { buildPdf, quotePdfLines } from "../src/lib/kozijnen/pdf.ts";
import { calculatePrice, internalPrice, optionIdsFor, optionNet, priceBook, pricesFlagActive, publicPrice, saleBlocks, type PriceBook, type PriceInput } from "../src/lib/kozijnen/prices.ts";
import { shopPriceNote } from "../src/lib/kozijnen/quote.ts";
import { CLAIMS, SUPPLIER } from "../src/lib/kozijnen/supplier.ts";
import { lookupRedirect } from "../src/lib/seo/redirects.ts";
import { absoluteUrl, faqJsonLd, faqPlainText, webPageJsonLd } from "../src/lib/seo/schema.ts";
import { site } from "../src/lib/site.ts";
import { summaryText } from "../src/lib/kozijnen/text.ts";

test("Aluplast profile publishes confirmed specs and keeps certificates empty", () => {
  assert.equal(PROFILE.name, "Aluplast Ideal 7000 NL");
  assert.equal(PROFILE.systemName, "Aluplast Ideal 7000 NL 84 mm");
  assert.equal(PROFILE.leadTimeWeeks, 4);
  assert.equal(PROFILE.frameChambers, 3);
  assert.equal(PROFILE.sashChambers, 5);
  assert.equal(PROFILE.gaskets, 2);
  assert.equal(PROFILE.glassMaxMm, 52);
  assert.equal(PROFILE.depthMm, 120);
  assert.equal(PROFILE.uwDouble, 1.3);
  assert.equal(PROFILE.uwTriple, 1.1);
  assert.equal(PROFILE.uwWithVent, 1.4);
  assert.equal(PROFILE.leadTimeWorkdays, null);
  assert.equal(PROFILE.warranty, null);
  assert.deepEqual(PROFILE.certificates, []);
  assert.deepEqual(PROFILE.cornerVariants, ["verstek", "hvl"]);
  assert.equal(publicProfileName("schuifpui-2-delig"), SLIDING_NAME);
  assert.equal(publicProfileName("schuifpui-4-delig"), "Kunststof schuifpui");
  assert.equal(publicProfileName("draaikiepraam"), PROFILE.systemName);
  assert.equal(CLAIMS.rc2, false);
  assert.equal(CLAIMS.pkvw, false);
  assert.equal(CLAIMS.skg, false);
  assert.equal(CLAIMS.komo, false);
  assert.equal(SUPPLIER.name, "EKO");
  const source = readFileSync(new URL("../src/lib/kozijnen/config.ts", import.meta.url), "utf8");
  assert.equal(/EKO|eko4u/i.test(source), false);
  assert.equal(/garantie|levertijd|certificaat/i.test(source), true);
});

test("published maxima come from the per-type limit files", () => {
  const dk = SIZE_LIMITS.draaikiepraam;
  assert.equal(dk.maxWidth, 1230);
  assert.equal(dk.maxHeight, 1480);
  assert.equal(dk.minWidth, undefined);
  assert.equal(SIZE_LIMITS.draairaam.maxWidth, 1230);
  assert.equal(SIZE_LIMITS["vast-raam"].maxWidth, 1500);
  assert.equal(SIZE_LIMITS["vast-raam"].maxHeight, 1500);
  assert.equal(SIZE_LIMITS.stolpraam.maxWidth, 2092);
  assert.equal(SIZE_LIMITS.stolpraam.maxHeight, 2495);
  assert.equal(SIZE_LIMITS["draaikiepraam-met-vast-raam"].maxWidth, 1634);
  assert.equal(SIZE_LIMITS["schuifpui-2-delig"].maxWidth, 3100);
  assert.equal(SIZE_LIMITS["schuifpui-2-delig"].maxHeight, 2400);
  assert.equal(SIZE_LIMITS["schuifpui-4-delig"].maxSashWidth, 1500);
  assert.equal(SIZE_LIMITS["schuifpui-4-delig"].maxHeight, 2500);
  assert.equal(SIZE_LIMITS["schuifpui-4-delig"].maxWidth, undefined);
  assert.equal(SIZE_LIMITS.achterdeur.maxWidth, undefined);
  assert.equal(SIZE_LIMITS["openslaande-tuindeuren"].minHeight, undefined);
  const layout = getLayoutBySlug("draaikiepraam");
  const vast = getLayoutBySlug("vast-raam");
  assert.ok(layout && vast);
  assert.equal(sizeInRange(layout, 1000, 1200), true);
  assert.equal(sizeInRange(layout, 1230, 1480), true);
  assert.equal(sizeInRange(layout, 1231, 1200), false);
  assert.equal(sizeInRange(layout, 1000, 1481), false);
  assert.equal(sizeInRange(vast, 1500, 1500), true);
  assert.equal(sizeInRange(vast, 1501, 1500), false);
  assert.equal(layout.defaultWidth <= 1230 && layout.defaultHeight <= 1480, true);
});

test("laminated glass follows doors and low sills", () => {
  const door = getLayoutBySlug("tuindeur");
  const raam = getLayoutBySlug("draaikiepraam");
  assert.ok(door && raam);
  assert.equal(defaultLaminated(door, "nee"), "beide");
  assert.equal(defaultLaminated(raam, "ja"), "binnen");
  assert.equal(defaultLaminated(raam, "nee"), "geen");
  const config = parseConfig(new URLSearchParams("b=1000&h=1200&onder=ja"), raam);
  assert.equal(config.laminated, "binnen");
  const kept = parseConfig(new URLSearchParams("onder=ja&gel=geen&gelvast=1"), raam);
  assert.equal(kept.laminated, "geen");
  assert.equal(kept.laminatedTouched, true);
});

test("a shared url roundtrips without a price", () => {
  const layout = getLayoutBySlug("stolpraam");
  assert.ok(layout);
  const start = defaultConfig(layout);
  start.frameOut = "7016";
  start.active = "links";
  start.step = "kleur";
  const again = parseConfig(new URLSearchParams(serializeConfig(start)), layout);
  assert.equal(again.frameOut, "7016");
  assert.equal(again.active, "links");
  assert.equal(again.step, "kleur");
  assert.equal(summaryText(again).includes("€"), false);
});

function plain(layout: string, widthMm: number, heightMm: number, panes: PriceInput["panes"]): PriceInput {
  return { layout, widthMm, heightMm, panes, optionIds: [] };
}

test("selling price is purchase times the markup and the flag stays off", () => {
  assert.equal(priceBook.marginPercent, 70);
  assert.equal(pricesFlagActive({}), false);
  assert.equal(pricesFlagActive({ KOZIJNEN_PRIJZEN_ACTIEF: "true" }), true);
  assert.equal(priceBook.options.find((option) => option.id === "ventilatie.rooster")?.marginPercent, 50);
  assert.equal(priceBook.options.find((option) => option.id === "ventilatie.rooster")?.amount, 211);
  assert.equal(priceBook.options.find((option) => option.id === "ventilatie.duco")?.marginPercent, 50);
  assert.equal(priceBook.options.find((option) => option.id === "ventilatie.duco")?.amount, 188.81);
  assert.equal(priceBook.options.find((option) => option.id === "kleur.ral")?.withheld, true);
  assert.equal(priceBook.options.find((option) => option.id === "kleur.ral")?.mode, "percent");
  assert.equal(priceBook.options.some((option) => option.id === "roeden.met"), false);
  const quiet = calculatePrice(plain("draaikiepraam", 1000, 1200, [{ kind: "draaikiep", flex: 1 }]), priceBook, false);
  assert.deepEqual(quiet, { pricesActive: false });
  const quoteOnly = calculatePrice(plain("schuifpui-4-delig", 4000, 2100, []), priceBook, true);
  assert.equal(quoteOnly.pricesActive, false);
  const missing = calculatePrice(
    { ...plain("draaikiepraam", 1000, 1200, [{ kind: "draaikiep", flex: 1 }]), optionIds: ["hor.inzet"] },
    priceBook,
    true,
  );
  assert.equal(missing.pricesActive, false);

  const dk = publicPrice(calculatePrice(plain("draaikiepraam", 1000, 1200, [{ kind: "draaikiep", flex: 1 }]), priceBook, true));
  const vast = publicPrice(calculatePrice(plain("vast-raam", 1000, 1200, [{ kind: "vast", flex: 1 }]), priceBook, true));
  const door = publicPrice(calculatePrice(plain("tuindeur", 1000, 2100, [{ kind: "deur", flex: 1 }]), priceBook, true));
  const slide = publicPrice(calculatePrice(plain("schuifpui-2-delig", 2000, 2100, []), priceBook, true));
  assert.deepEqual(dk, { pricesActive: true, totalExcl: 433.17, totalIncl: 524.14 });
  assert.deepEqual(vast, { pricesActive: true, totalExcl: 316.2, totalIncl: 382.6 });
  assert.deepEqual(door, { pricesActive: true, totalExcl: 1414.05, totalIncl: 1711 });
  assert.deepEqual(slide, { pricesActive: true, totalExcl: 2610.13, totalIncl: 3158.26 });
  for (const row of [dk, vast, door, slide]) {
    assert.equal("lines" in row, false);
  }

  const combo = getLayoutBySlug("draaikiepraam-met-vast-raam");
  assert.ok(combo);
  const summed = calculatePrice(
    plain("draaikiepraam-met-vast-raam", 2000, 1200, combo.panes),
    priceBook,
    true,
  );
  assert.equal(summed.pricesActive, true);
  if (!summed.pricesActive) return;
  assert.equal(summed.totalExcl, 749.37);

  const corner = calculatePrice(
    { ...plain("draaikiepraam", 1000, 1200, [{ kind: "draaikiep", flex: 1 }]), optionIds: ["hoek.hvl"] },
    priceBook,
    true,
  );
  assert.equal(corner.pricesActive, true);
  if (!corner.pricesActive) return;
  assert.equal(corner.totalExcl, 516.54);

  const book: PriceBook = {
    marginPercent: 80,
    paneVast: { base: 0, perMeter: 0, perM2: 0 },
    paneTurnTilt: { base: 0, perMeter: 0, perM2: 0 },
    layouts: { draaikiepraam: { mode: "rect", curve: { base: 100, perMeter: 0, perM2: 50 } } },
    options: [
      { id: "kleur.buiten", label: "Folie buiten", mode: "percent", amount: 20 },
      { id: "ventilatie.rooster", label: "Ventilatierooster", mode: "fixed", amount: 100, marginPercent: 50 },
    ],
  };
  const priced = calculatePrice(
    { ...plain("draaikiepraam", 1000, 2000, [{ kind: "draaikiep", flex: 1 }]), optionIds: ["kleur.buiten", "ventilatie.rooster"] },
    book,
    true,
  );
  assert.equal(priced.pricesActive, true);
  if (!priced.pricesActive) return;
  assert.equal(priced.lines.find((line) => line.id === "basis")?.amountExcl, 360);
  assert.equal(priced.lines.find((line) => line.id === "kleur.buiten")?.amountExcl, 72);
  assert.equal(priced.lines.find((line) => line.id === "ventilatie.rooster")?.amountExcl, 150);
  assert.equal(priced.totalExcl, 582);
  assert.equal(priced.totalIncl, 704.22);
  assert.equal(priced.lines.some((line) => line.id === "marge"), false);
});

test("84 mm white tilt-turn checkpoints match incl and excl", () => {
  const rows = [
    { w: 800, h: 1000, eko: 207, excl: 352.8, incl: 426.89 },
    { w: 1000, h: 1200, eko: 255, excl: 433.17, incl: 524.14 },
    { w: 1500, h: 1200, eko: 322, excl: 546.26, incl: 660.97 },
    { w: 1000, h: 2000, eko: 349, excl: 593.91, incl: 718.63 },
  ];
  for (const row of rows) {
    const purchase = 69.08 + 21.95 * 2 * ((row.w + row.h) / 1000) + 74.29 * (row.w / 1000) * (row.h / 1000);
    assert.ok(Math.abs(purchase - row.eko) <= 1.4, `${row.w}x${row.h} ${purchase}`);
    const priced = publicPrice(
      calculatePrice(plain("draaikiepraam", row.w, row.h, [{ kind: "draaikiep", flex: 1 }]), priceBook, true),
    );
    assert.deepEqual(priced, { pricesActive: true, totalExcl: row.excl, totalIncl: row.incl });
    const shown = JSON.stringify(priced);
    assert.equal(shown.includes("69.08"), false);
    assert.equal(shown.includes(String(row.eko)), false);
    assert.equal("lines" in priced, false);
  }
  const ref = plain("draaikiepraam", 1000, 1200, [{ kind: "draaikiep", flex: 1 }]);
  const white = publicPrice(calculatePrice(ref, priceBook, true));
  const hr = publicPrice(calculatePrice({ ...ref, optionIds: [] }, priceBook, true));
  assert.deepEqual(white, hr);
  assert.equal(optionNet("glas.triple", ref), 54);
  assert.equal(optionNet("kleur.antraciet.buiten", ref), 45);
  assert.equal(optionNet("kleur.antraciet.beide", ref), 79);
  const wide = plain("draaikiepraam", 1500, 1200, [{ kind: "draaikiep", flex: 1 }]);
  assert.equal(optionNet("kleur.antraciet.buiten", wide), 45 * ((2 * (1500 + 1200)) / (2 * (1000 + 1200))));
  const vast = publicPrice(calculatePrice(plain("vast-raam", 1000, 1200, [{ kind: "vast", flex: 1 }]), priceBook, true));
  assert.deepEqual(vast, { pricesActive: true, totalExcl: 316.2, totalIncl: 382.6 });
  assert.equal(Math.round(255 * 1.7), 434);
  assert.equal(Math.round(Math.round(255 * 1.7) * 1.21), 525);
});

test("a RAL code stays within twenty characters and the colour name does not repeat op aanvraag", () => {
  assert.equal(RAL_CODE_MAX, 20);
  assert.equal(ralTextOf(`RAL 7016 ${"x".repeat(40)}`).length, 20);
  assert.equal(colorLabel("ral"), "RAL naar keuze, op aanvraag");
  assert.equal(colorLabel("9016"), "Glad wit (RAL 9016)");
});

test("RAL keeps the window a quote while the other Fillout options round-trip", () => {
  const layout = getLayoutBySlug("draaikiepraam");
  assert.ok(layout);
  const config = defaultConfig(layout);
  config.vent = "duco";
  config.spacer = "zwart";
  config.handleColor = "zwart";
  config.frameOut = "ral";
  config.sashIn = "ral";
  config.ralCodes = { ...config.ralCodes, kb: "RAL 7016", vi: "NCS S 0500-N" };
  const ids = optionIdsFor({ ...config, hasSash: true });
  for (const id of ["ventilatie.duco", "afstandhouder.zwart", "kruk.zwart", "kleur.ral"]) {
    assert.equal(ids.includes(id), true, id);
  }
  assert.equal(ids.includes("roeden.met"), false);
  assert.equal(ids.includes("ventilatie.rooster"), false);
  assert.equal(ids.includes("kleur.antraciet.buiten"), false);
  const priced = calculatePrice(
    {
      layout: layout.slug,
      widthMm: config.width,
      heightMm: config.height,
      panes: layout.panes,
      optionIds: ids,
    },
    priceBook,
    true,
  );
  assert.equal(priced.pricesActive, false);
  const text = summaryText(config);
  assert.match(text, /Duco-klep/);
  assert.match(text, /zwart, warm edge/);
  assert.equal(/roede/i.test(text), false);
  assert.match(text, /Kozijn buiten: RAL naar keuze, op aanvraag \(RAL 7016\)/);
  assert.match(text, /Vleugel binnen: RAL naar keuze, op aanvraag \(NCS S 0500-N\)/);
  assert.match(text, /RAL kleur: op aanvraag, de meerprijs volgt op de offerte/);
  assert.equal(text.includes("€"), false);
  const again = parseConfig(new URLSearchParams(serializeConfig(config)), layout);
  assert.equal(again.vent, "duco");
  assert.equal(again.spacer, "zwart");
  assert.equal(again.handleColor, "zwart");
  assert.equal(again.ralCodes.kb, "RAL 7016");
  assert.equal(again.ralCodes.vi, "NCS S 0500-N");
  assert.match(kozijnProperties(config).find((item) => item.name === "Kozijn buiten")?.value ?? "", /RAL 7016/);
  const line = kozijnCartLine(config, 100);
  assert.match(line.colorName, /RAL 7016/);
  assert.match(line.kozijnQuery, /ralkb=/);
  assert.match(decodeURIComponent(line.kozijnQuery.replace(/\+/g, " ")), /RAL 7016/);
  assert.equal(text.includes("op aanvraag op aanvraag"), false);
  assert.equal(serializeConfig(again).includes("ralcode"), false);
  assert.equal(serializeConfig(again).includes("roede"), false);
  const layoutForNote = getLayoutBySlug("draaikiepraam");
  assert.ok(layoutForNote);
  const noted = defaultConfig(layoutForNote);
  noted.frameOut = "ral";
  noted.hardware = "basis";
  const note = shopPriceNote(noted);
  assert.match(note, /Interne regel RAL naar keuze: € 119,75 excl\. btw/);
  assert.match(note, /Intern totaal: € 552,92 excl\. btw/);
  assert.match(note, /Onder 5 stuks bicolor/);
  assert.match(note, /blijft op aanvraag/);
  assert.equal(note.includes("70.44"), false);
  assert.equal(shopPriceNote(defaultConfig(layoutForNote)), "");
  const twoSides = defaultConfig(layoutForNote);
  twoSides.frameOut = "ral";
  twoSides.frameIn = "ral";
  twoSides.hardware = "basis";
  assert.match(shopPriceNote(twoSides), /Meer dan één zijde RAL is niet apart gemeten/);
});

test("an old share link with roede still opens and drops the parameter", () => {
  const layout = getLayoutBySlug("draaikiepraam");
  assert.ok(layout);
  const parsed = parseConfig(new URLSearchParams("b=1000&h=1200&roede=met&afstand=zwart"), layout);
  assert.equal(parsed.width, 1000);
  assert.equal(parsed.height, 1200);
  assert.equal(parsed.spacer, "zwart");
  assert.equal(/roede/i.test(summaryText(parsed)), false);
  assert.equal(serializeConfig(parsed).includes("roede"), false);
  const stored = configFromUnknown({
    layout: "draaikiepraam",
    width: 1000,
    height: 1200,
    afstand: "zwart",
    roede: "met",
    bars: "met",
  });
  assert.ok(stored);
  assert.equal(stored.width, 1000);
  assert.equal(stored.spacer, "zwart");
  assert.equal(/roede/i.test(summaryText(stored)), false);
  assert.equal(serializeConfig(stored).includes("roede"), false);
});

test("reference option surcharges sell at the measured extra times the markup", () => {
  const ref = plain("draaikiepraam", 1000, 1200, [{ kind: "draaikiep", flex: 1 }]);
  const sell = (net: number, margin = 70) => Math.round(net * (1 + margin / 100) * 100) / 100;
  const cases: { id: string; net: number; margin?: number }[] = [
    { id: "glas.triple", net: 54 },
    { id: "afstandhouder.zwart", net: 6.04 },
    { id: "hoek.hvl", net: 49.04 },
    { id: "ventilatie.duco", net: 188.81, margin: 50 },
    { id: "ventilatie.rooster", net: 211, margin: 50 },
    { id: "kruk.aluminium", net: 0.51 },
    { id: "kruk.zwart", net: 0.04 },
    { id: "kruk.afsluitbaar", net: 4.24 },
    { id: "kleur.creme", net: 22.56 },
    { id: "kleur.antraciet.buiten", net: 45 },
    { id: "kleur.antraciet.binnen", net: 45 },
    { id: "kleur.antraciet.beide", net: 79 },
  ];
  for (const row of cases) {
    assert.equal(optionNet(row.id, ref), row.net, row.id);
    const priced = calculatePrice({ ...ref, optionIds: [row.id] }, priceBook, true);
    assert.equal(priced.pricesActive, true, row.id);
    if (!priced.pricesActive) continue;
    const line = priced.lines.find((item) => item.id === row.id)?.amountExcl;
    assert.equal(line, sell(row.net, row.margin), row.id);
    const shown = publicPrice(priced);
    assert.equal("lines" in shown, false, row.id);
    assert.equal(JSON.stringify(shown).includes(String(row.net)), false, row.id);
  }

  const ral = calculatePrice({ ...ref, optionIds: ["kleur.ral"] }, priceBook, true);
  assert.equal(ral.pricesActive, false);
  assert.equal(ral.pricesActive === false && ral.ralOnRequest, true);
  assert.deepEqual(publicPrice(ral), { pricesActive: false, ralOnRequest: true });
  assert.equal(optionNet("kleur.ral", ref), 70.44);
  const ralPercent = priceBook.options.find((option) => option.id === "kleur.ral")?.amount ?? 0;
  assert.ok(Math.abs(ralPercent - 27.6) < 0.2);
  const internal = internalPrice({ ...ref, optionIds: ["kleur.ral"] });
  assert.equal(internal.pricesActive, true);
  if (internal.pricesActive) {
    assert.equal(internal.lines.find((line) => line.id === "kleur.ral")?.amountExcl, sell(70.44));
    assert.equal(internal.totalExcl, 552.92);
    assert.equal(JSON.stringify(publicPrice(internal)).includes("70.44"), false);
  }
  const curve = priceBook.layouts.draaikiepraam;
  assert.equal(curve.mode, "rect");
  if (curve.mode === "rect") {
    const baseNet = (width: number, height: number) => {
      const w = width / 1000;
      const h = height / 1000;
      return curve.curve.base + curve.curve.perMeter * 2 * (w + h) + curve.curve.perM2 * w * h;
    };
    const tall = plain("draaikiepraam", 1000, 2400, [{ kind: "draaikiep", flex: 1 }]);
    const ralTall = optionNet("kleur.ral", tall) ?? 0;
    assert.ok(Math.abs(ralTall - 70.44 * (baseNet(1000, 2400) / baseNet(1000, 1200))) < 1e-9);
  }
  const plainWindow = calculatePrice(ref, priceBook, true);
  assert.equal(plainWindow.pricesActive && plainWindow.totalExcl, 433.17);

  const wide = plain("draaikiepraam", 2000, 1200, [{ kind: "draaikiep", flex: 1 }]);
  const two = plain("stolpraam", 1400, 1400, [
    { kind: "draaikiep", flex: 1 },
    { kind: "draaikiep", flex: 1 },
  ]);
  assert.equal(optionNet("ventilatie.duco", wide), 188.81 * 2);
  assert.equal(optionNet("ventilatie.rooster", wide), 211);
  assert.equal(optionNet("hoek.hvl", two), 49.04 * 2);
  assert.equal(optionNet("kruk.aluminium", two), 0.51 * 2);
  const foilWide = optionNet("kleur.antraciet.buiten", wide) ?? 0;
  assert.ok(Math.abs(foilWide - 45 * ((2 * (2000 + 1200)) / (2 * (1000 + 1200)))) < 1e-9);
  const opening = (width: number, height: number) => (width - 168) * (height - 168);
  const tall = plain("draaikiepraam", 1000, 2400, [{ kind: "draaikiep", flex: 1 }]);
  const near = (actual: number | null, expected: number) => Math.abs((actual ?? 0) - expected) < 1e-9;
  assert.ok(near(optionNet("glas.triple", tall), 54 * (opening(1000, 2400) / opening(1000, 1200))));
  assert.ok(near(optionNet("afstandhouder.zwart", tall), 6.04 * ((2 * (832 + 2232)) / (2 * (832 + 1032)))));

  const layout = getLayoutBySlug("draaikiepraam");
  assert.ok(layout);
  const base = defaultConfig(layout);
  const colour = (patch: Partial<typeof base>) => optionIdsFor({ ...base, ...patch, hasSash: true });
  assert.equal(colour({ frameOut: "7016", sashOut: "7016" }).includes("kleur.antraciet.buiten"), true);
  assert.equal(colour({ frameOut: "7016", sashOut: "7016" }).includes("kleur.vleugel"), false);
  assert.equal(colour({ frameIn: "7016", sashIn: "7016" }).includes("kleur.antraciet.binnen"), true);
  assert.deepEqual(
    colour({ frameOut: "7016", frameIn: "7016", sashOut: "7016", sashIn: "7016" }).filter((id) => id.startsWith("kleur.")),
    ["kleur.antraciet.beide"],
  );
  assert.equal(colour({ frameOut: "7016-nerf", sashOut: "7016-nerf" }).includes("kleur.antraciet.buiten"), true);
  assert.equal(colour({ frameOut: "9001", frameIn: "9001", sashOut: "9001", sashIn: "9001" }).includes("kleur.creme"), true);
  assert.equal(colour({ frameOut: "9001" }).includes("kleur.ontbreekt"), true);
  assert.equal(colour({ frameOut: "9005", sashOut: "9005" }).includes("kleur.ontbreekt"), true);
  assert.equal(colour({ sashOut: "7016" }).includes("kleur.vleugel"), true);
  assert.equal(colour({ frameOut: "ral" }).includes("kleur.ral"), true);
  assert.equal(colour({ handleColor: "wit" }).some((id) => id.startsWith("kruk.")), false);
  assert.equal(colour({ handleColor: "aluminium" }).includes("kruk.aluminium"), true);
  assert.equal(colour({ handleColor: "zwart" }).includes("kruk.zwart"), true);
  assert.equal(colour({ handle: "afsluitbaar" }).includes("kruk.afsluitbaar"), true);
  assert.equal((optionNet("kleur.antraciet.buiten", ref) ?? 0) + (optionNet("kleur.antraciet.binnen", ref) ?? 0), 90);
  assert.equal(optionNet("beslag.zwaar", ref), 0);

  assert.deepEqual(saleBlocks(ref), []);
  assert.deepEqual(saleBlocks({ ...ref, optionIds: ["kleur.ral", "beslag.zwaar"] }), []);
  assert.deepEqual(
    saleBlocks({ ...ref, optionIds: ["dorpel.laag", "aanslag", "hor.inzet"] }).map((block) => block.id),
    ["dorpel.laag", "aanslag", "hor.inzet"],
  );
  assert.equal(saleBlocks(plain("achterdeur", 1000, 2200, [{ kind: "deur", flex: 1 }])).some((block) => block.id === "indeling"), true);
  const withheld = JSON.stringify(saleBlocks({ ...ref, optionIds: ["kleur.ral"] }));
  assert.equal(withheld.includes("70"), false);
  assert.equal(/€|amount|totalExcl/i.test(withheld), false);
});

test("draft order checkout does not call Shopify while the flags are off", async () => {
  let called = false;
  const result = await createKozijnDraftOrder(
    {
      title: "Draaikiepraam",
      properties: [],
      price: { pricesActive: false },
      email: "a@b.nl",
    },
    {},
    async () => {
      called = true;
      return new Response("{}");
    },
  );
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.equal(result.reason, "uit");
  assert.equal(called, false);
});

test("windows open inward and doors keep a direction choice", () => {
  const raam = getLayoutBySlug("draaikiepraam");
  const deur = getLayoutBySlug("tuindeur");
  assert.ok(raam && deur);
  assert.equal(raam.chooseDirection, false);
  assert.equal(raam.defaultDirection, "binnen");
  assert.equal(deur.chooseDirection, true);
  const forced = parseConfig(new URLSearchParams("draai=buiten"), raam);
  assert.equal(forced.direction, "binnen");
  const chosen = parseConfig(new URLSearchParams("draai=binnen&hoek=hvl"), deur);
  assert.equal(chosen.direction, "binnen");
  assert.equal(chosen.corner, "hvl");
  const seen = FLOW.flatMap((item) => item.steps);
  assert.equal(new Set(seen).size, seen.length);
  for (const step of STEPS) assert.ok(seen.includes(step.id));
  assert.equal(FLOW.map((item) => item.label).join(","), "Afmetingen,Profiel,Vakvulling,Eigenschappen,Kleur,Glas,Ventilatie,Overzicht");
  assert.equal(flowForStep("dorpel").id, "eigenschappen");
  assert.equal(flowForStep("extra").id, "eigenschappen");
  assert.equal(flowForStep("hoek").id, "eigenschappen");
  assert.equal(flowForStep("profiel").id, "profiel");
  assert.equal(defaultConfig(raam).step, "maten");
  assert.equal(resumeVisible("maten", true), true);
  assert.equal(resumeVisible("indeling", true), false);
  assert.equal(resumeVisible("hoek", true), false);
  assert.equal(resumeVisible("overzicht", true), false);
});

test("quote pdf has no amount and names the public profile", () => {
  const bytes = buildPdf(quotePdfLines({ title: "Draaikiepraam", lines: [{ label: "Profiel", value: PROFILE.name }] }));
  const text = Buffer.from(bytes).toString("latin1");
  assert.match(text, /Vrijblijvende offerteaanvraag/);
  assert.match(text, /Aluplast Ideal 7000 NL/);
  assert.equal(text.includes("€"), false);
  assert.equal(/EKO/i.test(text), false);
  assert.match(text, /Er staat geen prijs op/);
  assert.ok(text.includes(`${site.company}, ${site.address}`));
  assert.ok(text.includes("Binnenkamp 7a, 5321 KA Hedel"));
  assert.ok(text.includes(site.phone));
});

test("/kozijnen redirects in one hop to the new hub", () => {
  const row = lookupRedirect("/kozijnen");
  assert.equal(row.status, "301");
  assert.equal(row.to, "/kunststof-kozijnen");
  const legacy = lookupRedirect("/kunststof-kozijnen-op-maat-prijs-berekenen-snel-geleverd");
  assert.equal(legacy.to, "/kunststof-kozijnen");
});

test("kozijn pages do not ship review markup, the price module, or hidden supplier names", () => {
  const files = [
    "../src/components/kozijnen/configurator.tsx",
    "../src/app/kunststof-kozijnen/page.tsx",
    "../src/app/kunststof-kozijnen/[group]/[slug]/page.tsx",
    "../src/lib/kozijnen/schema.ts",
  ];
  for (const file of files) {
    const source = readFileSync(new URL(file, import.meta.url), "utf8");
    assert.equal(source.includes("AggregateRating"), false, file);
    assert.equal(source.includes("kozijnen/prices"), false, file);
    assert.equal(source.includes("kozijnen/supplier"), false, file);
    assert.equal(source.includes("Kömmerling"), false, file);
  }

  const banned = /\bEKO\b|eko4u|eko-okna|eko-nl|\bRC2\b|\bPKVW\b|\bKOMO\b|\bSKG\b|hefschuif|brievenbus|bovenlicht|\bvoordeur\b|Politiekeurmerk|1,80|1,70|marginPercent|V-Super|\bHFL\b|75\.67|22\.97|66\.27|38\.54|14\.52|67\.64|69\.08|21\.95|74\.29|39\.04|14\.71|68\.53|139\.81|111\.61|967\.83|283\.77|43\.02|34\.31|50\.78|61\.49|211\.01|19\.37|6\.04|49\.04|188\.81|22\.56|53\.95|77\.97|4\.24|0\.51|70\.44/i;
  const roots = ["../src/components/kozijnen", "../src/app/kunststof-kozijnen", "../src/lib/kozijnen"];
  const skip = new Set(["supplier.ts", "prices.ts", "checkout.ts"]);
  for (const root of roots) {
    for (const file of walk(fileURLToPath(new URL(root, import.meta.url)))) {
      if (skip.has(file.split("/").pop() ?? "")) continue;
      const source = readFileSync(file, "utf8");
      assert.equal(banned.test(source), false, file);
    }
  }
});

test("kunststof kozijnen hub keeps the phrase in the approved places", () => {
  assert.equal(pageSeo.kozijnen.title, "Kunststof kozijnen op maat | Prijs direct berekenen");
  assert.equal(pageSeo.kozijnen.h1, "Kunststof kozijnen op maat");
  assert.equal(pageSeo.kozijnen.path, "/kunststof-kozijnen");
  assert.equal(
    hubCopy.description,
    "Kunststof kozijnen op maat: ramen, deuren en schuifpuien. U ziet de prijs incl. btw in de configurator en vraagt een vrijblijvende offerte aan.",
  );
  assert.equal(
    hubCopy.lead,
    "Kunststof kozijnen stelt u zelf samen op buitenwerkse maat. Ramen en deuren zitten in één profiel. De prijs ziet u bij de samenstelling, inclusief btw.",
  );
  assert.deepEqual(
    [hubCopy.priceHeading, hubCopy.layoutsHeading, ...hubCopy.sections.map((section) => section.heading)],
    [
      "Prijs van kunststof kozijnen",
      "Indelingen voor kunststof kozijnen",
      "Profiel van onze kunststof kozijnen",
      "Kunststof kozijnen samen met de gevel",
      "Kunststof kozijnen samenstellen: van maat tot offerte",
    ],
  );
  assert.equal(hubProfileImage.alt, "Doorsnede van het profiel van onze kunststof kozijnen");
  assert.deepEqual(
    hubCopy.faqs.map((item) => item.q),
    [
      "Kan ik kunststof kozijnen direct betalen?",
      "Welke indelingen hebben jullie kunststof kozijnen?",
      "Meten jullie kunststof kozijnen in?",
      "Zit er hang- en sluitwerk op de kunststof kozijnen?",
      "Wat kosten kunststof kozijnen?",
      "Kan ik kunststof kozijnen online bestellen?",
      "Krijg ik subsidie op kunststof kozijnen?",
    ],
  );

  const body = [
    pageSeo.kozijnen.h1,
    hubCopy.lead,
    hubCopy.priceHeading,
    hubCopy.price,
    hubCopy.layoutsHeading,
    ...hubCopy.sections.flatMap((section) => [section.heading, ...section.paragraphs]),
  ].join("\n");
  const phrase = body.toLowerCase().match(/kunststof kozijnen/g) ?? [];
  assert.ok(phrase.length >= 8 && phrase.length <= 12, `body+headings ${phrase.length}`);
  const profile = hubCopy.sections[0]?.paragraphs[0] ?? "";
  assert.match(profile, /^Kunststof kozijnen/);
  assert.match(profile, /Aluplast Ideal 7000 NL/);
  assert.match(profile, /Uw 1,3/);
  assert.match(profile, /Uw 1,1/);
  assert.match(profile, /Smart-Slide/);
  assert.match(profile, /4 weken/);
  assert.match(hubCopy.price, /maat/);
  assert.match(hubCopy.price, /indeling/);
  assert.match(hubCopy.price, /glas/);
  assert.match(hubCopy.price, /kleur/);
  assert.match(hubCopy.price, /opties/);
  assert.match(hubCopy.price, /configurator/);
  assert.match(hubCopy.price, /inclusief btw/);
  assert.match(hubCopy.price, /prijs per m²/);
  assert.match(hubCopy.price, /vrijblijvende offerte/);
  assert.equal(/direct afrekenen|nog niet/i.test(hubCopy.price), false);
  assert.match(hubCopy.price, /4 weken/);
  assert.equal(body.includes("€"), false);
  assert.equal(body.includes("—"), false);
  assert.equal(/Shopify|conceptbestelling/i.test(JSON.stringify(hubCopy)), false);

  const subsidie = hubCopy.faqs.find((item) => item.q.startsWith("Krijg ik subsidie"));
  assert.ok(subsidie);
  assert.match(subsidie.a, /zelf aan/);
  assert.match(subsidie.a, /\[Subsidie en isolatie\]\(\/kunststof-kozijnen\/kennisbank\/subsidie-en-isolatie\)/);
  assert.equal(/€|\d+\s*euro/i.test(subsidie.a), false);

  const faq = faqJsonLd(hubCopy.faqs);
  assert.ok(faq);
  assert.equal(faq["@type"], "FAQPage");
  assert.equal(faq.mainEntity.length, hubCopy.faqs.length);
  hubCopy.faqs.forEach((item, index) => {
    const row = faq.mainEntity[index];
    assert.equal(row?.name, item.q);
    assert.equal(row?.acceptedAnswer.text, faqPlainText(item.a));
  });

  const page = webPageJsonLd({ name: pageSeo.kozijnen.h1, description: hubCopy.description, path: pageSeo.kozijnen.path });
  assert.equal(page["@type"], "WebPage");
  assert.equal(page.name, "Kunststof kozijnen op maat");
  assert.equal(page.url, absoluteUrl("/kunststof-kozijnen"));
  assert.equal("offers" in page, false);

  const source = readFileSync(new URL("../src/app/kunststof-kozijnen/page.tsx", import.meta.url), "utf8");
  assert.match(source, /hubCopy\.lead/);
  assert.match(source, /\/ Kunststof kozijnen/);
  assert.match(source, /openGraph/);
  assert.match(source, /twitter/);
  assert.match(source, /webPageJsonLd/);
  assert.equal(source.includes('"Offer"'), false);
  assert.equal(source.includes("offers:"), false);
  assert.equal(source.includes("AggregateRating"), false);
});

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return walk(path);
    return path.endsWith(".ts") || path.endsWith(".tsx") ? [path] : [];
  });
}
