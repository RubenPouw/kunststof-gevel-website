import "./dom-setup.ts";

import assert from "node:assert/strict";
import test from "node:test";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";

import { ListingRow } from "../src/components/catalog/listing-row.tsx";
import { CartProvider } from "../src/lib/cart.tsx";
import type { ListingCardModel, ListingLengthOption, ListingSwatch } from "../src/lib/catalog/listing.ts";
import {
  lowestLengthPrice,
  realListingLengths,
  rowAddsToCart,
  rowCanBuy,
  rowCartButtonLabel,
  rowColourMode,
  rowLengthChosen,
  rowLengthMode,
  rowVariant,
} from "../src/lib/catalog/listing-row-choice.ts";

function lengthOption(length: string, price: number, sku: string): ListingLengthOption {
  return { length, price, sku, inStock: true };
}

function swatch(name: string, lengths: ListingLengthOption[], hex = "#F4F1EA"): ListingSwatch {
  const first = lengths[0];
  return {
    name,
    hex,
    family: "licht",
    sampleId: name,
    sku: first?.sku ?? name,
    price: first?.price ?? 0,
    inStock: true,
    length: first?.length ?? "",
    lengths,
  };
}

function card(swatches: ListingSwatch[], patch: Partial<ListingCardModel> = {}): ListingCardModel {
  return {
    slug: "milexx-rabatdeel-150-mm",
    name: "Milexx Rabatdeel 150 mm",
    brand: "Milexx",
    brandSlug: "milexx",
    workingWidthMm: 150,
    sampleable: true,
    category: "gevelbekleding",
    hasPrice: true,
    swatches,
    activeIndex: 0,
    ...patch,
  };
}

const wit = swatch("Wit (F20)", [lengthOption("6 m", 60.62, "02410150")]);
const creme = swatch("Creme (B34)", [lengthOption("6 m", 60.62, "02410250")], "#E8DCC8");
const verkeerswit = swatch("Verkeerswit", [
  lengthOption("2,7 m", 9.25, "05809627"),
  lengthOption("4 m", 13.7, "05809640"),
  lengthOption("6 m", 20.55, "05809660"),
]);

async function renderRow(model: ListingCardModel) {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  await act(async () => {
    root.render(createElement(CartProvider, null, createElement(ListingRow, { card: model })));
  });
  return {
    host,
    async unmount() {
      await act(async () => {
        root.unmount();
      });
      host.remove();
    },
  };
}

function buttonText(host: HTMLElement) {
  const button = host.querySelector("button[class*='bg-kg-navy']");
  return button?.textContent?.trim() ?? "";
}

test("één kleur is tekst, twee of meer kleuren zijn een select", () => {
  assert.equal(rowColourMode(0), "none");
  assert.equal(rowColourMode(1), "text");
  assert.equal(rowColourMode(2), "select");
  assert.equal(rowColourMode(24), "select");
});

test("één lengte is tekst, meerdere lengtes zijn een select zonder voorkeuze", () => {
  assert.equal(rowLengthMode(0), "measure");
  assert.equal(rowLengthMode(1), "text");
  assert.equal(rowLengthMode(3), "select");
  assert.equal(rowLengthChosen("text", "", [wit.lengths[0]]), true);
  assert.equal(rowLengthChosen("select", "", verkeerswit.lengths), false);
  assert.equal(rowLengthChosen("select", "6 m", verkeerswit.lengths), true);
  assert.equal(rowVariant(verkeerswit, verkeerswit.lengths, ""), undefined);
  assert.equal(rowVariant(verkeerswit, verkeerswit.lengths, "4 m")?.sku, "05809640");
  assert.equal(rowVariant(wit, wit.lengths, "")?.sku, "02410150");
  assert.equal(realListingLengths(swatch("Stuk", [lengthOption("stuk", 2.58, "STUK")])).length, 0);
});

test("de knop zegt Kies lengte tot er een lengte gekozen is", () => {
  const open = {
    canBuy: true,
    lengthMode: "select" as const,
    lengthChosen: false,
    added: false,
  };
  assert.equal(rowCartButtonLabel(open), "Kies lengte");
  assert.equal(rowAddsToCart("Kies lengte"), false);
  assert.equal(rowCartButtonLabel({ ...open, lengthChosen: true }), "In winkelwagen");
  assert.equal(rowCartButtonLabel({ ...open, lengthMode: "text", lengthChosen: true }), "In winkelwagen");
  assert.equal(rowCartButtonLabel({ ...open, lengthChosen: true, added: true }), "Toegevoegd");
  assert.equal(rowCartButtonLabel({ ...open, canBuy: false, lengthChosen: true }), "Bekijk");
  assert.equal(
    rowCanBuy({
      hasPrice: true,
      lengthMode: "select",
      lengthChosen: false,
      choices: verkeerswit.lengths,
      selectedPrice: 0,
    }),
    true,
  );
  assert.equal(
    rowCanBuy({
      hasPrice: false,
      lengthMode: "text",
      lengthChosen: true,
      choices: wit.lengths,
      selectedPrice: 60.62,
    }),
    false,
  );
});

test("een rij met één lengte en twee kleuren toont een kleurselect en de lengte als tekst", async () => {
  const view = await renderRow(card([wit, creme]));
  try {
    const colour = view.host.querySelector("select[aria-label='Kleur']");
    assert.ok(colour instanceof HTMLSelectElement);
    assert.deepEqual(
      [...colour.options].map((option) => option.textContent),
      ["Wit (F20)", "Creme (B34)"],
    );
    assert.equal(view.host.querySelector("select[aria-label='Lengte']"), null);
    assert.match(view.host.textContent ?? "", /150 mm werkend/);
    assert.match(view.host.textContent ?? "", /6\.000 mm/);
    assert.equal(buttonText(view.host), "In winkelwagen");
    assert.equal(view.host.querySelector("button[aria-pressed]"), null);
    const addButton = [...view.host.querySelectorAll("button")].find((item) => item.textContent?.trim() === "In winkelwagen");
    assert.ok(addButton);
    await act(async () => {
      addButton.click();
    });
    const stored = JSON.parse(window.localStorage.getItem("kg-cart-v2") ?? "[]") as { variantSku: string; price: number }[];
    assert.equal(stored[0]?.variantSku, "02410150");
    assert.equal(stored[0]?.price, 60.62);
  } finally {
    window.localStorage.removeItem("kg-cart-v2");
    await view.unmount();
  }
});

test("één kleur blijft tekst en meerdere lengtes starten op Kies lengte", async () => {
  const view = await renderRow(
    card([verkeerswit], { slug: "sponningschroot-100x10mm", name: "Sponningschroot 100x10mm", workingWidthMm: 100 }),
  );
  try {
    assert.equal(view.host.querySelector("select[aria-label='Kleur']"), null);
    assert.match(view.host.textContent ?? "", /Verkeerswit/);
    const length = view.host.querySelector("select[aria-label='Lengte']");
    assert.ok(length instanceof HTMLSelectElement);
    assert.equal(length.value, "");
    assert.deepEqual(
      [...length.options].map((option) => option.textContent),
      ["Kies lengte", "2.700 mm", "4.000 mm", "6.000 mm"],
    );
    assert.equal(buttonText(view.host), "Kies lengte");
    assert.equal(lowestLengthPrice(verkeerswit.lengths), 9.25);
    assert.match(view.host.textContent ?? "", /vanaf € 9,25/);
    const fromPrice = [...view.host.querySelectorAll("span")].find((node) => node.className.includes("text-[18px]"));
    assert.match(fromPrice?.querySelector(".kg-vat-incl")?.textContent ?? "", /€ 9,25/);
    assert.match(fromPrice?.querySelector(".kg-vat-excl")?.textContent ?? "", /€ 7,64/);

    const cartButton = [...view.host.querySelectorAll("button")].find((item) => item.textContent?.trim() === "Kies lengte");
    assert.ok(cartButton);
    await act(async () => {
      cartButton.click();
    });
    assert.equal(document.activeElement, length);
    assert.equal(window.localStorage.getItem("kg-cart-v2") ?? "[]", "[]");

    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")?.set;
    assert.ok(setter);
    await act(async () => {
      setter.call(length, "6 m");
      length.dispatchEvent(new Event("change", { bubbles: true }));
    });
    assert.equal(buttonText(view.host), "In winkelwagen");
    const price = [...view.host.querySelectorAll(".min-w-0.text-right span")].find((node) =>
      node.className.includes("text-[18px]"),
    );
    assert.equal(price?.textContent?.includes("vanaf"), false);
    assert.match(price?.textContent ?? "", /€ 20,55/);
    const addButton = [...view.host.querySelectorAll("button")].find((item) => item.textContent?.trim() === "In winkelwagen");
    assert.ok(addButton);
    await act(async () => {
      addButton.click();
    });
    const stored = JSON.parse(window.localStorage.getItem("kg-cart-v2") ?? "[]") as { variantSku: string; length: string; price: number }[];
    assert.equal(stored.length, 1);
    assert.equal(stored[0]?.variantSku, "05809660");
    assert.equal(stored[0]?.length, "6 m");
    assert.equal(stored[0]?.price, 20.55);
  } finally {
    window.localStorage.removeItem("kg-cart-v2");
    await view.unmount();
  }
});
