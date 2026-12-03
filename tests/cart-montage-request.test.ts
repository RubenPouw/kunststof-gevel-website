import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  buildCartMontageQuote,
  CART_MONTAGE_INDICATION,
  cartMontageAreaLabel,
  cartMontageDescription,
  cartMontageMessage,
  cartMontageProductLine,
  type CartMontageItem,
} from "../src/lib/cart-montage-request.ts";
import { quoteDeliveryLines, validateQuote } from "../src/lib/quote.ts";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

const panel: CartMontageItem = {
  name: "Keralit sponningdeel 143",
  colorName: "Antraciet",
  length: "6000 mm",
  qty: 8,
  areaM2: 12.4,
  kind: "product",
};

const kozijn: CartMontageItem = {
  name: "Kunststof kozijn",
  colorName: "Wit",
  length: "",
  qty: 2,
  areaM2: 0,
  kind: "kozijn",
};

test("cart montage copy stays an indication and names product, colour, length and quantity", () => {
  assert.equal(
    CART_MONTAGE_INDICATION,
    "Montage door ons, indicatie circa €200 per m², altijd na een offerte op maat.",
  );
  assert.equal(
    cartMontageProductLine(panel),
    "Keralit sponningdeel 143, kleur Antraciet, lengte 6.000 mm, aantal 8",
  );
  assert.match(cartMontageProductLine({ ...kozijn, length: "" }), /lengte niet van toepassing, aantal 2/);
  assert.equal(cartMontageAreaLabel([panel, kozijn]), "12,4");
  assert.equal(cartMontageAreaLabel([kozijn]), "");

  const description = cartMontageDescription("3511 AB", [panel]);
  assert.match(description, /Postcode 3511 AB/);
  assert.match(description, /circa 12,4 m²/);
  assert.match(description, /Toelichting:/);
  assert.equal(description.includes("\u2014"), false);
  assert.equal(description.includes("meerwerk"), false);
  assert.equal(description.toLowerCase().includes("één bedrag"), false);
  assert.equal(description.toLowerCase().includes("een bedrag na opname"), false);

  const message = cartMontageMessage("Graag in week 20.", [panel, kozijn]);
  assert.match(message, /Graag in week 20\./);
  assert.match(message, /kleur Antraciet, lengte 6\.000 mm, aantal 8/);
  assert.match(message, /kleur Wit, lengte niet van toepassing, aantal 2/);
});

test("a cart montage request reuses the quote validator and the internal mail lines", () => {
  const body = buildCartMontageQuote({
    items: [panel, kozijn],
    postcode: "3511 AB",
    description: cartMontageDescription("3511 AB", [panel, kozijn]),
    address: "Binnenweg 4",
    city: "Utrecht",
    areaM2: "12,4",
    name: "Test Klant",
    email: "test@example.com",
    phone: "0302271397",
  });
  assert.equal(validateQuote(body), null);
  assert.equal(body.wantsMontage, true);
  assert.equal(body.profile, "Nog niet zeker");
  assert.deepEqual(body.parts, ["Gevel", "Kozijnen"]);
  assert.equal(body.frameCount, "2");
  assert.equal(body.removal, "vraag");
  assert.equal(body.montageForm, false);

  const lines = quoteDeliveryLines(body, { area: 12.4, reference: "KG-9", photoNames: [] });
  const text = lines.join("\n");
  assert.match(text, /Adres: Binnenweg 4/);
  assert.match(text, /Postcode: 3511 AB/);
  assert.match(text, /Plaats: Utrecht/);
  assert.match(text, /Montage: ja/);
  assert.match(text, /kleur Antraciet/);
  assert.equal(text.includes("\u2014"), false);
  assert.equal(text.includes("Inmeten:"), false);

  const broken = buildCartMontageQuote({
    ...{
      items: [{ ...kozijn, qty: 0.4 }],
      postcode: "3511",
      description: "Alleen de omschrijving.",
      address: "Straat 1",
      city: "Utrecht",
      areaM2: "10",
      name: "Test Klant",
      email: "test@example.com",
      phone: "0612345678",
    },
  });
  assert.equal(broken.parts.includes("Kozijnen"), false);
  assert.equal(validateQuote(broken), null);
});

test("the postcode field stays a postal code and ignores password managers", () => {
  const block = read("../src/components/cart/montage-choice.tsx");
  const form = read("../src/components/cart/montage-request-form.tsx");
  const cart = read("../src/app/winkelwagen/cart-view.tsx");
  assert.match(block, /autoComplete="postal-code"/);
  assert.match(block, /data-1p-ignore/);
  assert.match(block, /data-form-type="other"/);
  assert.match(form, /id="montage-naam"/);
  assert.match(form, /id="montage-omschrijving"/);
  assert.match(form, /Kleur /);
  assert.match(form, /Lengte /);
  assert.match(form, /Aantal /);
  assert.match(form, /\/api\/offerte/);
  assert.match(cart, /montageQuote \?/);
  assert.equal(cart.includes("Offerte aanvragen incl. montage"), false);
  assert.equal(cart.includes("#montage-aanvraag"), false);
  assert.match(block, /Offerte aanvragen incl\. montage/);
  assert.match(form, /Aanvraag versturen/);
  assert.match(block, /Bedankt, uw montage-aanvraag is verstuurd\. We nemen contact met u op\./);
  assert.match(cart, /montageOpen && montageItems\.length > 0 && !montageSent/);
  assert.match(form, /if \(sent\) return null/);
  assert.equal(form.includes("Geen spam"), false);
  assert.match(form, /We gebruiken uw gegevens alleen voor deze aanvraag\./);
  assert.equal(block.includes("\u2014"), false);
  assert.equal(form.includes("\u2014"), false);
  assert.equal(form.includes("meerwerk"), false);
  assert.equal(form.includes("één bedrag"), false);
  assert.equal(form.includes("Eén bedrag"), false);
  assert.equal(/\d{2,4}[\s-]?\d{3}[\s-]?\d{2,4}/.test(form), false);
});
