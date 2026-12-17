import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import sitemap from "../src/app/sitemap.ts";
import { staticProducts } from "../src/lib/catalog/static.ts";
import { GEVEL_FAQ, GEVEL_PATH, GEVEL_TITLE } from "../src/lib/facade/copy.ts";
import { completeFacade } from "../src/lib/facade/complete.ts";
import { boxesForScrews } from "../src/lib/facade/complete.ts";
import { matchAccessories, piecesPerPack } from "../src/lib/facade/match.ts";
import { facadePhoto } from "../src/lib/facade/photo-lookup.ts";
import { facadeColourPhotos } from "../src/lib/facade/photos.ts";
import { isOwnStorePhoto } from "../src/lib/shopify/image.ts";
import { gableSlopeM, isCalculablePanel, orderPlane } from "../src/lib/facade/planes.ts";
import { buildFacadeQuote } from "../src/lib/facade/quote.ts";
import { gevelCompleetHref, showsGevelCompleetLink } from "../src/lib/facade/link.ts";
import { choiceFromCart, choiceFromQuery } from "../src/lib/facade/select.ts";
import { FACADE_LINE_RULES, ruleForProduct } from "../src/lib/facade/rules.ts";
import { resolvePublicCategory } from "../src/lib/shopify/map.ts";
import { site } from "../src/lib/site.ts";
import type { Product } from "../src/lib/catalog/types.ts";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

const keralit = ruleForProduct({ brandSlug: "keralit", name: "Keralit sponning 143 mm" });

test("a rectangle uses the existing complete-facade order", () => {
  const input = {
    rule: keralit,
    panelsPerM2: 7,
    widthM: 8,
    heightM: 2.6,
    openingsM2: 0,
    outsideCorners: 2,
    insideCorners: 0,
    panelLengthM: 6,
    workingWidthMm: 143,
  };
  const plane = orderPlane({ ...input, shape: "rechthoek" });
  const order = completeFacade({ ...input, mode: "sides" });
  assert.equal(plane.ok, true);
  assert.equal(order.ok, true);
  if (!plane.ok || !order.ok) return;
  assert.equal(plane.panels, order.panels);
  assert.equal(plane.panels, 161);
  assert.equal(plane.beginM, order.beginM);
  assert.equal(plane.eindM, order.eindM);
  assert.equal(plane.hoekM, order.hoekM);
  assert.equal(plane.joints, order.joints);
  assert.equal(plane.screwCount, order.screwCount);
  assert.equal(plane.grossM2, 20.8);
});

test("a puntgevel is half the rectangle and keeps the same waste rule", () => {
  const plane = orderPlane({
    rule: keralit,
    shape: "puntgevel",
    panelsPerM2: 7,
    widthM: 8,
    heightM: 2.6,
    openingsM2: 0,
    outsideCorners: 0,
    insideCorners: 0,
    panelLengthM: 6,
    workingWidthMm: 143,
  });
  assert.equal(plane.ok, true);
  if (!plane.ok) return;
  assert.equal(Math.round(plane.grossM2 * 10) / 10, 10.4);
  assert.equal(plane.panels, Math.ceil(10.4 * 1.1 * 7 - 1e-9));
  assert.equal(Math.round(plane.beginM * 10) / 10, 8.8);
  assert.ok(Math.abs(plane.eindM - gableSlopeM(8, 2.6) * 1.1) < 1e-9);
  assert.equal(plane.hoekM, 0);
  assert.ok(plane.joints < 21);
  assert.equal(plane.panels < 161, true);

  const tooOpen = orderPlane({
    rule: FACADE_LINE_RULES.default,
    shape: "puntgevel",
    panelsPerM2: 5,
    widthM: 4,
    heightM: 2,
    openingsM2: 5,
  });
  assert.equal(tooOpen.ok, false);
  const other = orderPlane({
    rule: FACADE_LINE_RULES.default,
    shape: "rechthoek",
    panelsPerM2: 1,
    widthM: 1,
    heightM: 1,
  });
  assert.equal(other.ok, true);
  if (!other.ok) return;
  assert.equal(other.waste, 0.12);
});

test("screws and cleaner round once across planes, panels round per plane", () => {
  const tiny = (id: string) => {
    const order = orderPlane({
      rule: keralit,
      shape: "rechthoek" as const,
      panelsPerM2: 1,
      widthM: 1,
      heightM: 1,
      outsideCorners: 0,
      insideCorners: 0,
      panelLengthM: 6,
      workingWidthMm: 143,
    });
    assert.equal(order.ok, true);
    if (!order.ok) throw new Error(id);
    return { id, label: id, shape: "rechthoek" as const, order };
  };
  const planes = [tiny("a"), tiny("b")];
  const panel = staticProducts.find((item) => item.slug === "keralit-sponning-143");
  assert.ok(panel);
  const variant = panel.variants.find((item) => item.colorName === "Antraciet" && item.length === "6 m");
  assert.ok(variant);
  const matches = matchAccessories(panel, staticProducts, "Antraciet");
  const quote = buildFacadeQuote(panel, variant, planes, matches, keralit);
  const screws = planes.reduce((sum, plane) => sum + plane.order.screwCount, 0);
  const screwLine = quote.lines.find((line) => line.key === "schroef");
  const cleaner = quote.lines.find((line) => line.key === "reiniger");
  const panels = quote.lines.find((line) => line.key === "paneel");
  assert.ok(screwLine && cleaner && panels);
  assert.equal(panels.qty, planes[0].order.panels + planes[1].order.panels);
  assert.equal(
    screwLine.qty,
    boxesForScrews(screws, piecesPerPack(screwLine.product ?? panel, keralit.screwsPerBox)),
  );
  assert.equal(screwLine.qty < planes.reduce((sum, plane) => sum + Math.ceil(plane.order.screwCount / 200), 0), true);
  const orderM2 = planes.reduce((sum, plane) => sum + plane.order.orderM2, 0);
  assert.equal(cleaner.qty, Math.max(1, Math.ceil(orderM2 / keralit.cleanerM2PerUnit - 1e-9)));
  assert.equal(cleaner.qty < planes[0].order.cleanerUnits + planes[1].order.cleanerUnits, true);
  for (const line of quote.lines) {
    if (!line.variant || !(line.variant.price > 0)) continue;
    assert.equal(line.variant.price, line.product?.variants.find((item) => item.sku === line.variant?.sku)?.price);
  }
  assert.equal(quote.lines.some((line) => line.key === "begin" && line.qty > 0), true);
});

test("the cart panel and the sku in the url prefill the same article", () => {
  const fromUrl = choiceFromQuery(staticProducts, { paneel: "keralit-sponning-143", kleur: "Antraciet" });
  assert.equal(fromUrl?.slug, "keralit-sponning-143");
  assert.equal(fromUrl?.colorName, "Antraciet");
  assert.equal(fromUrl?.length, "6 m");
  const fromSku = choiceFromQuery(staticProducts, { sku: "KER-SP143-ANTR-3M" });
  assert.equal(fromSku?.length, "3 m");
  const fromCart = choiceFromCart(staticProducts, [
    { productSlug: "keralit-schroeven-30", variantSku: "geen-paneel", colorName: "RVS" },
    { productSlug: "keralit-sponning-143", variantSku: "KER-SP143-ANTR", colorName: "Antraciet" },
  ]);
  assert.equal(fromCart?.slug, "keralit-sponning-143");
  assert.equal(fromCart?.length, "6 m");
});

test("each panel uses its own Shopify photo, and a missing photo stays empty", () => {
  const shop = "https://cdn.shopify.com/s/files/1/1091/6698/5554/files";
  const shared = `${shop}/gedeelde-tekening.jpg`;
  const keralitMain = `${shop}/keralit-143-hoofdfoto.jpg`;
  const keralitAntr = `${shop}/keralit-143-antraciet.jpg`;
  const viny = `${shop}/vinyplus-rondkant.jpg`;
  const otherShop = "https://cdn.shopify.com/s/files/1/0000/0001/files/vreemd.jpg";
  const keralit = {
    slug: "keralit-sponningdeel-143mm",
    name: "Keralit sponningdeel 143mm",
    brand: "Keralit",
    images: [{ url: keralitMain, alt: "Keralit sponningdeel 143mm" }],
    variants: [
      { colorName: "Antraciet classic nerf", image: { url: keralitAntr, alt: "Antraciet" }, popular: true },
      { colorName: "Wit", image: undefined, popular: false },
    ],
  };
  const vinyplus = {
    slug: "vinyplus-rondkantpaneel-150-mm",
    name: "VinyPlus rondkantpaneel 150 mm",
    brand: "VinyPlus",
    images: [{ url: viny, alt: "VinyPlus rondkant" }],
    variants: [],
  };
  const bare = {
    slug: "stootvoegverbinding-rabatdeel-150-mm",
    name: "Stootvoegverbinding rabatdeel 150 mm",
    brand: "VinyPlus",
    images: [{ url: "/staal/panelen/profex-gevel.svg", alt: "tekening" }],
    variants: [{ colorName: "Antraciet", image: { url: otherShop, alt: "ander" } }],
  };
  const stamped = {
    [keralit.slug + "::panel-photo"]: shared,
    [vinyplus.slug + "::panel-photo"]: shared,
    [keralit.slug + "::antraciet"]: shared,
  };
  assert.equal(facadePhoto(stamped, keralit)?.url, keralitMain);
  assert.equal(facadePhoto(stamped, vinyplus)?.url, viny);
  assert.equal(facadePhoto(stamped, keralit, "Antraciet", keralit.variants[0])?.url, keralitAntr);
  assert.equal(facadePhoto(stamped, keralit, "Wit")?.url, keralitMain);
  assert.equal(facadePhoto({}, bare, "Antraciet", bare.variants[0]), undefined);
  assert.equal(isOwnStorePhoto(otherShop), false);
  assert.equal(isOwnStorePhoto("/staal/panelen/profex-gevel.svg"), false);
  const fromStatic = facadeColourPhotos(staticProducts);
  assert.equal(fromStatic["keralit-sponning-143::panel-photo"], undefined);
  assert.equal(Object.values(fromStatic).some((url) => url.startsWith("/staal/")), false);
});

test("the product link is only for gevelbekleding and carries the chosen colour", () => {
  const gevel = staticProducts.find((item) => item.slug === "keralit-sponning-143");
  const dakrand = staticProducts.find((item) => item.slug === "keralit-dakrand-paneel-200");
  const plaat = staticProducts.find((item) => item.category === "hpl-platen");
  assert.ok(gevel && dakrand);
  assert.equal(showsGevelCompleetLink(gevel), true);
  assert.equal(showsGevelCompleetLink(dakrand), false);
  assert.equal(dakrand.category, "dakranden");
  if (plaat) assert.equal(showsGevelCompleetLink(plaat), false);
  const href = gevelCompleetHref("keralit-sponning-143", "Antraciet", "KER-SP143-ANTR");
  assert.equal(href.includes("paneel=keralit-sponning-143"), true);
  assert.equal(href.includes("kleur=Antraciet"), true);
  assert.equal(href.includes("sku=KER-SP143-ANTR"), true);
  const pdp = read("../src/components/catalog/complete-facade.tsx");
  const cart = read("../src/components/catalog/facade-complete.tsx");
  const detail = read("../src/app/producten/[slug]/product-detail.tsx");
  assert.equal(pdp.includes("Zet alles in bestelling"), false);
  assert.equal(pdp.includes("showsGevelCompleetLink"), true);
  assert.equal(cart.includes("AccessoryRow"), false);
  assert.equal(cart.includes("CART_COMPLETE_BUTTON"), true);
  assert.equal(read("../src/lib/facade/copy.ts").includes("Bereken uw complete gevel"), true);
  assert.equal(detail.includes("showsGevelCompleetLink"), true);
  assert.equal(`${pdp}\n${cart}`.includes("—"), false);
  assert.equal(/\bEko\b/.test(`${pdp}\n${cart}`), false);
});

test("the landing stays indexable and the copy keeps the house rules", async () => {
  const page = read("../src/app/gevel-compleet/page.tsx");
  const flow = read("../src/components/facade/gevel-compleet-flow.tsx");
  const copy = read("../src/lib/facade/copy.ts");
  assert.match(page, /GEVEL_TITLE/);
  assert.match(page, /canonical: GEVEL_PATH/);
  assert.match(flow, /Alles in winkelwagen/);
  assert.match(flow, /\+ Nog een vlak toevoegen/);
  assert.equal(GEVEL_TITLE, "Is uw gevel compleet?");
  assert.equal(GEVEL_PATH, "/gevel-compleet");
  const blob = `${page}\n${flow}\n${copy}\n${JSON.stringify(GEVEL_FAQ)}`;
  assert.equal(blob.includes("—"), false);
  assert.equal(blob.includes("–"), false);
  assert.equal(/\bEko\b/.test(blob), false);
  assert.equal(blob.includes(site.phone), true);
  assert.equal(blob.includes(`${site.phone} of ${site.mobileDisplay}`), false);
  assert.equal(blob.includes("085"), false);
  const entries = await sitemap();
  assert.equal(entries.some((entry) => entry.url === "https://www.kunststof-gevel.nl/gevel-compleet"), true);
});

test("step 1 only lists gevelbekleding and ignores a panel that is not one", () => {
  const offered = staticProducts.filter(showsGevelCompleetLink);
  const dropped = [
    "keralit-dakrand-paneel-200",
    "keralit-dakrand-paneel-250",
    "keralit-dakrand-paneel-300",
    "vinyplus-dakrandpaneel-200",
    "vinyplus-dakrandpaneel-295",
    "profex-boeideel-310",
  ];
  assert.equal(offered.length > 0, true);
  assert.equal(offered.every((product) => product.category === "gevelbekleding"), true);
  assert.equal(offered.some((product) => product.slug === "keralit-sponning-143"), true);
  for (const slug of dropped) {
    const product = staticProducts.find((item) => item.slug === slug);
    assert.ok(product);
    assert.equal(isCalculablePanel(product), true);
    assert.equal(showsGevelCompleetLink(product), false);
    assert.equal(offered.some((item) => item.slug === slug), false);
    assert.equal(choiceFromQuery(staticProducts, { paneel: slug }), null);
    assert.equal(choiceFromQuery(staticProducts, { sku: product.variants[0]?.sku }), null);
    assert.equal(
      choiceFromCart(staticProducts, [
        { productSlug: slug, variantSku: product.variants[0]?.sku ?? "", colorName: product.variants[0]?.colorName },
      ]),
      null,
    );
  }

  const dakrand = staticProducts.find((item) => item.slug === "keralit-dakrand-paneel-250");
  assert.ok(dakrand);
  const asOther = (patch: Partial<Product> & Pick<Product, "slug" | "name" | "category">): Product => ({
    ...dakrand,
    ...patch,
  });
  const extras = [
    asOther({
      slug: "unipanel-bouwpaneel-185x16mm",
      name: "Unipanel bouwpaneel 185x16mm",
      category: "dakranden",
      brandSlug: "unipanel",
      brand: "Unipanel",
    }),
    asOther({
      slug: "florence-buitenplafond-paneel-250",
      name: "Florence buitenplafond paneel 250x16,5 mm",
      category: "plafondpanelen",
      brandSlug: "florence",
      brand: "Florence",
    }),
    asOther({
      slug: "hpl-plaat-wit",
      name: "HPL plaat wit",
      category: "hpl-platen",
      saleUnit: "sheet",
      brandSlug: "hpl",
      brand: "HPL",
    }),
    asOther({
      slug: "afdichtingsprofiel-pvc-45",
      name: "Afdichtingsprofiel PVC 45 mm",
      category: "kozijnafwerking",
    }),
    asOther({
      slug: "keralit-startprofiel-los",
      name: "Keralit startprofiel horizontaal 22 mm",
      category: "montage",
    }),
  ];
  const catalog = [...staticProducts, ...extras];
  for (const extra of extras) {
    assert.equal(showsGevelCompleetLink(extra), false);
    assert.equal(choiceFromQuery(catalog, { paneel: extra.slug, sku: extra.variants[0]?.sku }), null);
    assert.equal(
      choiceFromCart(catalog, [
        { productSlug: extra.slug, variantSku: extra.variants[0]?.sku ?? "", colorName: extra.variants[0]?.colorName },
      ]),
      null,
    );
  }
  assert.equal(isCalculablePanel(extras[0]), true);
  assert.equal(isCalculablePanel(extras[1]), true);

  const afterDakrand = choiceFromCart(staticProducts, [
    { productSlug: "keralit-dakrand-paneel-200", variantSku: "KER-DR200-ANTR", colorName: "Antraciet" },
    { productSlug: "keralit-sponning-143", variantSku: "KER-SP143-ANTR", colorName: "Antraciet" },
  ]);
  assert.equal(afterDakrand?.slug, "keralit-sponning-143");
  assert.equal(choiceFromQuery(staticProducts, { paneel: "keralit-dakrand-paneel-250", sku: "KER-SP143-ANTR-3M" })?.slug, "keralit-sponning-143");

  const flow = read("../src/components/facade/gevel-compleet-flow.tsx");
  const select = read("../src/lib/facade/select.ts");
  assert.match(flow, /products\.filter\(showsGevelCompleetLink\)/);
  assert.equal(flow.includes("isCalculablePanel"), false);
  assert.equal(select.includes("isCalculablePanel"), false);
  assert.equal(select.includes("showsGevelCompleetLink"), true);
});

test("Heering ceiling and hygiene boards are not a gevel panel", () => {
  const base = staticProducts.find((item) => item.slug === "keralit-sponning-143");
  assert.ok(base);
  const offer = (name: string, slug: string, productType: string, brandSlug: string) => {
    const category = resolvePublicCategory({
      category: "gevelbekleding",
      productType,
      name,
      slug,
      brandSlug,
    });
    return showsGevelCompleetLink({ ...base, name, slug, category, brandSlug });
  };
  const removed = [
    ["Platpaneel 100x9mm", "platpaneel-100x9mm", "Wandpanelen"],
    ["Platpaneel 400x9mm", "platpaneel-400x9mm", "Wandpanelen"],
    ["Paneelvulling 125x24mm", "paneelvulling-125x24mm", "Wandpanelen"],
    ["Paneelplusvulling 100x20mm", "paneelplusvulling-100x20mm", "Wandpanelen"],
    ["Paneel afgerond 150x25x9mm", "paneel-afgerond-150x25x9mm", "Wandpanelen"],
    ["Sponningschroot 100x10mm", "sponningschroot-100x10mm", "Sponningdelen"],
    ["Sponningschroot 250x10mm", "sponningschroot-250x10mm", "Sponningdelen"],
    ["Foodcare paneel massief 200x8mm", "foodcare-paneel-massief-200x8mm", "Wandpanelen"],
    ["Rabatdeel hardschuim 150mm", "rabatdeel-hardschuim-150mm", "Rabatdelen"],
    ["Extra Stabil paneel 100x10mm", "extra-stabil-paneel-100x10mm", "Wandpanelen"],
  ] as const;
  for (const [name, slug, productType] of removed) {
    assert.equal(
      resolvePublicCategory({ category: "gevelbekleding", productType, name, slug, brandSlug: "heering" }),
      "plafondpanelen",
    );
    assert.equal(offer(name, slug, productType, "heering"), false);
    assert.equal(choiceFromQuery([{ ...base, name, slug, category: "plafondpanelen", brandSlug: "heering" }], { paneel: slug }), null);
  }
  assert.equal(offer("Novicell sponningdeel 167 mm fijne nerf", "novicell-sponningdeel-167-mm-fijne-nerf", "Sponningdelen", "novicell"), true);
  assert.equal(offer("Novicell rabat 167 mm fijne nerf (enkel)", "novicell-rabat-167-mm-fijne-nerf-enkel", "Rabatdelen", "novicell"), true);
  assert.equal(offer("Novicell potdeksel 167mm grove nerf", "novicell-potdeksel-167mm-grove-nerf", "Heering overig", "novicell"), true);
  assert.equal(offer("Multitexx gevelpaneel 250 mm structuur", "multitexx-gevelpaneel-250-mm-structuur", "Sponningdelen", "multitexx"), true);
  assert.equal(offer("Milexx Rabatdeel 150 mm", "milexx-rabatdeel-150-mm", "Milexx", "milexx"), true);
  assert.equal(offer("Keralit sponningdeel 143mm", "keralit-sponningdeel-143mm", "Sponningdelen", "keralit"), true);
  assert.equal(
    resolvePublicCategory({
      category: "dakranden",
      productType: "Dakrand",
      name: "Volschuim platpaneel 150x9 mm",
      slug: "volschuim-platpaneel-150x9-mm",
      brandSlug: "milin",
    }),
    "dakranden",
  );
});
