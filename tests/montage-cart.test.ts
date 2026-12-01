import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { cartAssuranceLines, liveCheckoutPaymentMethods, safePaymentLine } from "../src/lib/checkout-payments.ts";
import { getStaticProduct } from "../src/lib/catalog/static.ts";
import {
  activeMontageLine,
  montageAttribute,
  montageNoteLine,
  montageOverviewLabel,
  parseMontageKeuze,
} from "../src/lib/montage-choice.ts";
import { montageEnabled } from "../src/lib/montage-flag.ts";
import { montagePostcodeResult } from "../src/data/montage-postcodes.ts";
import { aannemerGoogleReview, montageGoogleReview } from "../src/data/sourced-google-reviews.ts";
import { cartLinesFromCustomerOrder, parseCustomerOrders, type CustomerOrder } from "../src/lib/shopify/customer.ts";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

test("montage choice starts empty and keeps the two exact lines", () => {
  assert.equal(parseMontageKeuze(""), null);
  assert.equal(parseMontageKeuze("0"), null);
  assert.equal(parseMontageKeuze("1"), null);
  assert.equal(parseMontageKeuze("zelf"), "zelf");
  assert.equal(parseMontageKeuze("offerte"), "offerte");
  assert.equal(montageNoteLine(null), "");
  assert.equal(montageNoteLine("zelf"), "Montage: zelf");
  assert.equal(montageNoteLine("offerte"), "Montage: offerte aangevraagd");
  assert.equal(montageOverviewLabel(null), "Montage: nog geen keuze");
  assert.deepEqual(montageAttribute("Montage: zelf"), [{ key: "Montage", value: "Montage: zelf" }]);
  assert.deepEqual(montageAttribute("Montage: offerte aangevraagd"), [
    { key: "Montage", value: "Montage: offerte aangevraagd" },
  ]);
  assert.deepEqual(montageAttribute(""), []);
  assert.equal(montageNoteLine("zelf", true), "Montage: zelf");
});

test("cart shows the choice above the totals, with the live payment methods", () => {
  const cart = read("../src/app/winkelwagen/cart-view.tsx");
  const block = read("../src/components/cart/montage-choice.tsx");
  const aside = cart.slice(cart.indexOf("<aside"));
  const overviewAt = aside.indexOf(">Overzicht<");
  const checksAt = aside.indexOf("cartAssuranceLines");
  const reviewAt = aside.indexOf("<MontageReview");
  const choiceAt = aside.indexOf("<MontageChoice");
  assert.ok(overviewAt >= 0 && checksAt > overviewAt && reviewAt > checksAt && choiceAt > reviewAt);
  assert.match(cart, /variant: "signal"/);
  assert.match(block, /Laten monteren\?/);
  assert.match(block, /Check postcode/);
  assert.match(block, /Zelf monteren of laten doen\?/);
  assert.match(block, /Wij plaatsen uw gevelbekleding vakkundig\. U krijgt eerst een vrijblijvende prijs\. Uw bestelling gaat gewoon door\./);
  assert.match(block, /Ik monteer zelf/);
  assert.match(block, /Montageprijs aanvragen/);
  assert.equal(block.includes("bg-kg-signal"), false);
  assert.match(block, /In postcode \{postcode\} monteren wij niet/);
  assert.match(block, /Binnen 2 werkdagen een prijs\. U zit nergens aan vast\./);
  assert.match(block, /CavemenMark/);
  assert.equal(block.includes("afvoer"), false);
  assert.equal(block.includes("Eko"), false);
  assert.equal(block.includes("\u2014"), false);
  assert.equal(/\d{2,4}[\s-]?\d{3}[\s-]?\d{2,4}/.test(block), false);
  assert.equal(block.includes("aria-pressed={true}"), false);
  assert.match(cart, /montageOverviewLabel\(montageKeuze\)/);
  assert.match(cart, /Naar bestellen/);
  assert.equal(cart.includes("Offerte montage aanvragen"), false);
  assert.equal(cart.includes("Levertijd bevestigen we na bestelling"), false);
  assert.match(cart, /cartAssuranceLines\(montageEnabled\)/);
  assert.deepEqual(liveCheckoutPaymentMethods, [
    "iDEAL | Wero",
    "Belfius Pay Button",
    "PayPal",
    "KBC/CBC-Betaalknop",
    "Bancontact",
    "Kaart",
    "Zakelijk op rekening kopen - Billie",
    "Apple Pay",
  ]);
  const payment = safePaymentLine();
  assert.match(payment, /^Veilig betalen met /);
  assert.match(payment, /iDEAL \| Wero/);
  assert.match(payment, /Apple Pay$/);
  assert.deepEqual(cartAssuranceLines(), [
    "Binnen 1 werkdag mailen we u de levertijd",
    payment,
    "Montageprijs apart en vrijblijvend",
  ]);
});

test("checkout carries the montage line in the note and the cart attribute", () => {
  const checkout = read("../src/lib/shopify/checkout.ts");
  const form = read("../src/app/afrekenen/checkout-form.tsx");
  assert.match(checkout, /activeMontageLine\(input\.montageKeuze, input\.montage\)/);
  assert.equal(checkout.match(/montageAttribute\(input\.montageLine\)/g)?.length, 2);
  assert.equal(checkout.match(/montageAttribute\(montageLine\)/g)?.length, 1);
  assert.match(form, /name="montageKeuze"/);
  assert.match(form, /montageOverviewLabel\(montageKeuze\)/);
  assert.equal(form.includes("name=\"montage\""), false);
  assert.equal(form.includes("mountPrice"), false);
});

test("the business page names the reorder benefit and skips the unconfirmed promises", () => {
  const page = read("../src/app/zakelijk/page.tsx");
  assert.match(page, /Dezelfde materialen opnieuw bestellen, in één klik\./);
  assert.match(page, /Zo werkt het/);
  assert.match(page, /Bestel de materialen/);
  assert.match(page, /Binnen 1 werkdag de levertijd/);
  assert.match(page, /Volgende klus, één klik/);
  assert.match(page, /href="\/account"/);
  assert.match(page, /Naar uw bestellingen/);
  assert.match(page, /href="\/projecten"/);
  assert.match(page, /aannemerGoogleReview/);
  assert.equal(page.includes("TODO"), false);
  assert.equal(page.includes("logo van"), false);
  assert.equal(page.includes("prijsafspraak"), false);
  assert.equal(page.includes("staffelkorting"), false);
  assert.equal(page.includes("hoekprofielen"), false);
  assert.equal(page.includes("startlatten"), false);
  assert.equal(page.includes("zaagresten"), false);
  assert.equal(page.includes("één bedrag"), false);
  assert.equal(page.includes("Eko"), false);
  assert.equal(page.includes("\u2014"), false);
  assert.equal(page.includes(aannemerGoogleReview.text.slice(0, 40)), false);
  assert.match(page, /aannemerGoogleReview\.text/);
});

test("sourced reviews are the published Google texts, not invented copy", () => {
  const stored = JSON.parse(read("../src/data/reviews.json")) as {
    reviews: { author: string; rating: number; text: string }[];
  };
  const niaaz = stored.reviews.find((item) => item.author === "Niaaz Bholai");
  assert.ok(niaaz);
  assert.equal(montageGoogleReview.author, niaaz?.author);
  assert.equal(montageGoogleReview.rating, niaaz?.rating);
  assert.equal(montageGoogleReview.text, niaaz?.text);
  assert.equal(montageGoogleReview.author.includes(" "), true);
  assert.equal(montageGoogleReview.author === "S", false);
  assert.match(montageGoogleReview.sourceUrl, /prijsfijn\.nl/);
  assert.equal(aannemerGoogleReview.author, "Andrey de Jong");
  assert.equal(aannemerGoogleReview.company, "MaxRenvationNL B.V.");
  assert.match(aannemerGoogleReview.text, /MaxRenvationNL B\.V\./);
  assert.equal(montageGoogleReview.text.includes("\u2014"), false);
});

test("reorder copies a previous order's lines into cart lines", () => {
  const product = getStaticProduct("vinyplus-rondkantpaneel-150");
  assert.ok(product);
  if (!product) return;
  const variant = product.variants[0];
  assert.ok(variant);
  const order: CustomerOrder = {
    id: "gid://shopify/Order/1",
    name: "#1042",
    processedAt: "2026-06-01T10:00:00Z",
    lineItems: [
      {
        title: "oude titel",
        quantity: 4.2,
        sku: variant.sku,
        variantId: "gid://shopify/ProductVariant/9",
        productHandle: product.slug,
        price: 1,
      },
      {
        title: "zonder variant",
        quantity: 2,
        sku: null,
        variantId: null,
        productHandle: null,
        price: null,
      },
    ],
  };
  const lines = cartLinesFromCustomerOrder(order, [product]);
  assert.equal(lines.length, 1);
  assert.equal(lines[0]?.qty, 4);
  assert.equal(lines[0]?.variantSku, variant.sku);
  assert.equal(lines[0]?.productSlug, product.slug);
  assert.equal(lines[0]?.name, product.name);
  assert.equal(lines[0]?.price, variant.price);
  assert.equal(lines[0]?.shopifyVariantId, "gid://shopify/ProductVariant/9");

  const parsed = parseCustomerOrders({
    customer: {
      orders: {
        nodes: [
          {
            id: order.id,
            name: order.name,
            processedAt: order.processedAt,
            lineItems: {
              nodes: [
                {
                  title: variant.sku,
                  quantity: 2,
                  variant: {
                    id: "gid://shopify/ProductVariant/9",
                    sku: variant.sku,
                    price: { amount: "83.74" },
                    product: { handle: product.slug },
                  },
                },
              ],
            },
          },
        ],
      },
    },
  });
  assert.equal(parsed[0]?.lineItems[0]?.price, 83.74);
  assert.equal(parsed[0]?.lineItems[0]?.sku, variant.sku);
});

test("MONTAGE_ENABLED defaults on and removes the cart montage when false or 0", () => {
  assert.equal(montageEnabled({} as NodeJS.ProcessEnv), true);
  assert.equal(montageEnabled({ MONTAGE_ENABLED: "" } as NodeJS.ProcessEnv), true);
  assert.equal(montageEnabled({ MONTAGE_ENABLED: "true" } as NodeJS.ProcessEnv), true);
  assert.equal(montageEnabled({ MONTAGE_ENABLED: "FALSE" } as NodeJS.ProcessEnv), false);
  assert.equal(montageEnabled({ MONTAGE_ENABLED: "0" } as NodeJS.ProcessEnv), false);

  const on = { MONTAGE_ENABLED: "true" } as NodeJS.ProcessEnv;
  const off = { MONTAGE_ENABLED: "false" } as NodeJS.ProcessEnv;
  assert.equal(activeMontageLine("offerte", true, on), "Montage: offerte aangevraagd");
  assert.equal(activeMontageLine("zelf", false, on), "Montage: zelf");
  assert.equal(activeMontageLine("offerte", true, off), "");
  assert.equal(activeMontageLine("zelf", true, off), "");
  assert.deepEqual(montageAttribute(activeMontageLine("offerte", true, off)), []);
  assert.deepEqual(montageAttribute(activeMontageLine("zelf", false, on)), [
    { key: "Montage", value: "Montage: zelf" },
  ]);

  const payment = safePaymentLine();
  assert.deepEqual(cartAssuranceLines(true), [
    "Binnen 1 werkdag mailen we u de levertijd",
    payment,
    "Montageprijs apart en vrijblijvend",
  ]);
  assert.deepEqual(cartAssuranceLines(false), [
    "Binnen 1 werkdag mailen we u de levertijd",
    payment,
  ]);
  assert.equal(cartAssuranceLines(false).some((line) => line.includes("Montageprijs")), false);

  const cart = read("../src/app/winkelwagen/cart-view.tsx");
  const page = read("../src/app/winkelwagen/page.tsx");
  const form = read("../src/app/afrekenen/checkout-form.tsx");
  const actions = read("../src/app/afrekenen/actions.ts");
  assert.match(cart, /montageEnabled \? \(\s*<MontageChoice/);
  assert.match(cart, /montageEnabled \? <MontageReview/);
  assert.match(cart, /cartAssuranceLines\(montageEnabled\)/);
  assert.match(page, /montageEnabled=\{montageEnabled\(\)\}/);
  assert.match(form, /montageOpen \? \(montageKeuze/);
  assert.match(actions, /montageAan \? parseMontageKeuze/);
  assert.match(read("../.env.example"), /MONTAGE_ENABLED=/);
});

test("montage postcodes cover about an hour from Utrecht and stay out beyond that", () => {
  assert.equal(montagePostcodeResult(""), "unknown");
  assert.equal(montagePostcodeResult("12"), "invalid");
  assert.equal(montagePostcodeResult("3511 A"), "invalid");
  assert.equal(montagePostcodeResult("3511"), "inside");
  assert.equal(montagePostcodeResult("3511 AB"), "inside");
  assert.equal(montagePostcodeResult(" 3511ab "), "inside");
  for (const code of ["1012", "1217", "1315", "2011", "2511", "3011", "3311", "5211", "5321", "6511", "6811", "8232", "5042", "4904"]) {
    assert.equal(montagePostcodeResult(code), "inside", code);
  }
  for (const code of ["1811", "4811", "5022", "5111", "5611", "6211", "6591", "7311"]) {
    assert.equal(montagePostcodeResult(code), "outside", code);
  }
  const readme = read("../README.md");
  const data = read("../src/data/montage-postcodes.ts");
  assert.match(readme, /src\/data\/montage-postcodes\.ts/);
  assert.match(readme, /Alkmaar/);
  assert.equal(data.includes("\u2014"), false);
  assert.equal(data.includes("5111"), false);
});

test("account exposes the one-click reorder button", () => {
  const panel = read("../src/components/account/account-panel.tsx");
  const history = read("../src/components/account/order-history.tsx");
  const route = read("../src/app/api/account/bestellingen/route.ts");
  assert.match(panel, /OrderHistory/);
  assert.match(history, /Opnieuw bestellen/);
  assert.match(history, /add\(line\)/);
  assert.match(history, /\/winkelwagen/);
  assert.match(route, /customerAccessTokenCreate|createCustomerAccessToken/);
  assert.match(route, /fetchCustomerOrders/);
  assert.match(route, /withCartLines/);
  assert.equal(route.includes("console.log"), false);
  assert.equal(history.includes("Eko"), false);
});
