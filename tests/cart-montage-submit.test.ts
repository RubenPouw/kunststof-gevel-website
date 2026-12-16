import "./dom-setup.ts";

import assert from "node:assert/strict";
import test from "node:test";
import { act, createElement, type ReactNode } from "react";
import { createRoot } from "react-dom/client";

import { CartView } from "../src/app/winkelwagen/cart-view.tsx";
import { MONTAGE_REQUEST_SENT } from "../src/components/cart/montage-choice.tsx";
import { AccountProvider } from "../src/lib/account.tsx";
import { CartProvider } from "../src/lib/cart.tsx";

if (typeof window.FormData === "function") {
  globalThis.FormData = window.FormData;
}

const LINE = {
  productSlug: "kozijn-test",
  variantSku: "kozijn-test-1",
  qty: 2,
  name: "Kunststof kozijn test",
  colorName: "Wit",
  price: 400,
  kind: "kozijn" as const,
  skuLabel: "Kozijn test",
};

function seedCart() {
  window.localStorage.setItem("kg-cart-v2", JSON.stringify([LINE]));
  window.localStorage.setItem("kg-montage-postcode-v1", "3511 AB");
  window.localStorage.removeItem("kg-cart-montage-v2");
}

function Providers({ children }: { children: ReactNode }) {
  return createElement(AccountProvider, null, createElement(CartProvider, null, children));
}

async function renderCart() {
  seedCart();
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  await act(async () => {
    root.render(createElement(Providers, null, createElement(CartView, { catalog: [], montageEnabled: true })));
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

function setField(id: string, value: string) {
  const field = document.getElementById(id);
  assert.ok(field, id);
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), "value")?.set;
  assert.ok(setter, id);
  setter.call(field, value);
  field.dispatchEvent(new Event("input", { bubbles: true }));
  field.dispatchEvent(new Event("change", { bubbles: true }));
}

async function fillRequest() {
  await act(async () => {
    setField("montage-naam", "Jan Test");
    setField("montage-email", "jan@example.com");
    setField("montage-telefoon", "0612345678");
    setField("montage-adres", "Binnenweg 4");
    setField("montage-plaats", "Utrecht");
    setField("montage-oppervlak", "12,4");
    setField("montage-omschrijving", "Graag in week 20.");
  });
}

async function submitRequest() {
  const form = document.querySelector("#montage-aanvraag form");
  assert.ok(form);
  await act(async () => {
    if ("requestSubmit" in form && typeof form.requestSubmit === "function") form.requestSubmit();
    else form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  });
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 30));
  });
}

function aside() {
  const node = document.querySelector("aside");
  assert.ok(node);
  return node;
}

test("een geslaagde montage-aanvraag leegt het formulier en zet de bestelknoppen terug", async () => {
  const calls: { url: string; method: string; body: { email?: string; wantsMontage?: boolean } }[] = [];
  const original = globalThis.fetch;
  globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({
      url: String(url),
      method: init?.method ?? "GET",
      body: init?.body ? JSON.parse(String(init.body)) : {},
    });
    return Response.json({ ok: true, reference: "KG-TEST" });
  }) as typeof fetch;

  const view = await renderCart();
  try {
    const before = aside();
    assert.match(before.textContent ?? "", /Offerte aanvragen incl\. montage/);
    assert.equal(before.querySelector("#naar-bestellen"), null);
    assert.match(before.textContent ?? "", /Alleen materialen bestellen/);
    assert.match(before.textContent ?? "", /Kunststof kozijn test/);
    await fillRequest();
    assert.equal((document.getElementById("montage-email") as HTMLInputElement).value, "jan@example.com");

    await submitRequest();

    const after = aside();
    const posts = calls.filter((call) => call.url === "/api/offerte");
    assert.equal(posts.length, 1);
    assert.equal(posts[0]?.method, "POST");
    assert.equal(posts[0]?.body.email, "jan@example.com");
    assert.equal(posts[0]?.body.wantsMontage, true);
    assert.equal(document.getElementById("montage-email"), null);
    assert.equal(document.getElementById("montage-naam"), null);
    assert.equal(after.textContent?.includes("Offerte aanvragen incl. montage"), false);
    assert.equal(after.textContent?.includes("Aanvraag versturen"), false);
    assert.match(after.textContent ?? "", new RegExp(MONTAGE_REQUEST_SENT.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.equal(MONTAGE_REQUEST_SENT.includes("\u2014"), false);

    const blocked = after.querySelector("#naar-bestellen");
    assert.ok(blocked);
    assert.equal(blocked?.getAttribute("href"), null);
    const terms = after.querySelector<HTMLInputElement>('input[name="terms"]');
    assert.ok(terms);
    assert.equal(terms?.checked, false);
    await act(async () => {
      terms?.click();
    });
    const order = after.querySelector("#naar-bestellen");
    const status = after.querySelector("[role='status']");
    assert.ok(order);
    assert.equal(order?.textContent?.trim(), "Bestelling met betalingsverplichting");
    assert.equal(order?.getAttribute("href"), "/afrekenen");
    const orderClass = order?.className.split(/\s+/) ?? [];
    assert.equal(orderClass.includes("pointer-events-none"), false);
    assert.equal(orderClass.includes("opacity-45"), false);
    assert.ok(status);
    assert.equal(status?.textContent?.includes(MONTAGE_REQUEST_SENT), true);
    assert.equal(status?.contains(order), false);
    assert.equal(
      (order?.compareDocumentPosition(status as Node) & Node.DOCUMENT_POSITION_FOLLOWING) ===
        Node.DOCUMENT_POSITION_FOLLOWING,
      true,
    );
    const save = [...after.querySelectorAll("a")].find((link) => link.textContent?.trim() === "Bewaar als offerte");
    assert.ok(save);
    assert.equal(
      (order?.compareDocumentPosition(save) & Node.DOCUMENT_POSITION_FOLLOWING) === Node.DOCUMENT_POSITION_FOLLOWING,
      true,
    );
    assert.equal(after.textContent?.includes("Alleen materialen bestellen"), false);
    assert.match(after.textContent ?? "", /Montage: offerte aangevraagd/);
    assert.equal(after.textContent?.includes("offerte op maat"), false);

    assert.match(document.body.textContent ?? "", /Kunststof kozijn test/);
    assert.match(document.body.textContent ?? "", /Winkelwagen · 1 regels/);
    const qty = document.querySelector("input[aria-label='Aantal Kunststof kozijn test']");
    assert.ok(qty instanceof HTMLInputElement);
    assert.equal(qty.value, "2");
    const stored = JSON.parse(window.localStorage.getItem("kg-cart-v2") ?? "[]") as { variantSku?: string; qty?: number }[];
    assert.equal(stored.length, 1);
    assert.equal(stored[0]?.variantSku, "kozijn-test-1");
    assert.equal(stored[0]?.qty, 2);
    assert.equal(window.localStorage.getItem("kg-cart-montage-v2"), "offerte");
  } finally {
    globalThis.fetch = original;
    await view.unmount();
    window.localStorage.clear();
  }
});

test("een mislukte montage-aanvraag laat het formulier en de ingevulde gegevens staan", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = (async () =>
    Response.json({ ok: false, error: "De postcode klopt niet." }, { status: 422 })) as typeof fetch;

  const view = await renderCart();
  try {
    await fillRequest();
    await submitRequest();

    const panel = aside();
    assert.match(panel.textContent ?? "", /Offerte aanvragen incl\. montage/);
    assert.match(panel.textContent ?? "", /Aanvraag versturen/);
    assert.match(panel.textContent ?? "", /De postcode klopt niet\./);
    assert.equal(panel.textContent?.includes(MONTAGE_REQUEST_SENT), false);
    assert.equal(panel.querySelector("#naar-bestellen"), null);
    assert.match(panel.textContent ?? "", /Alleen materialen bestellen/);
    assert.equal((document.getElementById("montage-naam") as HTMLInputElement).value, "Jan Test");
    assert.equal((document.getElementById("montage-email") as HTMLInputElement).value, "jan@example.com");
    assert.equal((document.getElementById("montage-telefoon") as HTMLInputElement).value, "0612345678");
    assert.equal((document.getElementById("montage-adres") as HTMLInputElement).value, "Binnenweg 4");
    assert.equal((document.getElementById("montage-plaats") as HTMLInputElement).value, "Utrecht");
    assert.equal((document.getElementById("montage-oppervlak") as HTMLInputElement).value, "12,4");
    assert.equal((document.getElementById("montage-omschrijving") as HTMLInputElement).value, "Graag in week 20.");
    const qty = document.querySelector("input[aria-label='Aantal Kunststof kozijn test']");
    assert.ok(qty instanceof HTMLInputElement);
    assert.equal(qty.value, "2");
    assert.equal(window.localStorage.getItem("kg-cart-montage-v2"), null);
  } finally {
    globalThis.fetch = original;
    await view.unmount();
    window.localStorage.clear();
  }
});

test("een netwerkfout bij de montage-aanvraag laat het formulier staan", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = (async () => {
    throw new Error("offline");
  }) as typeof fetch;

  const view = await renderCart();
  try {
    await fillRequest();
    await submitRequest();

    const panel = aside();
    assert.match(panel.textContent ?? "", /De aanvraag is niet aangekomen\. Probeer het opnieuw\./);
    assert.equal(panel.textContent?.includes(MONTAGE_REQUEST_SENT), false);
    assert.equal(panel.querySelector("#naar-bestellen"), null);
    assert.equal((document.getElementById("montage-email") as HTMLInputElement).value, "jan@example.com");
    assert.equal((document.getElementById("montage-adres") as HTMLInputElement).value, "Binnenweg 4");
    assert.match(document.body.textContent ?? "", /Kunststof kozijn test/);
    const stored = JSON.parse(window.localStorage.getItem("kg-cart-v2") ?? "[]") as unknown[];
    assert.equal(stored.length, 1);
  } finally {
    globalThis.fetch = original;
    await view.unmount();
    window.localStorage.clear();
  }
});
