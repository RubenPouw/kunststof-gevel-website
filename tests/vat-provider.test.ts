import "./dom-setup.ts";

import assert from "node:assert/strict";
import test from "node:test";
import { act, createElement, type ReactNode } from "react";
import { createRoot } from "react-dom/client";

import { VatProvider, useVatMode } from "../src/components/brand/vat-provider.tsx";
import { VatPrice } from "../src/components/brand/vat-price.tsx";
import { VAT_COOKIE, VAT_STORAGE } from "../src/lib/vat-mode.ts";

function Mode() {
  return createElement("p", { "data-testid": "mode" }, useVatMode());
}

function resetStore() {
  document.cookie = `${VAT_COOKIE}=; Path=/; Max-Age=0`;
  window.localStorage.clear();
  Object.defineProperty(globalThis, "localStorage", {
    value: window.localStorage,
    configurable: true,
    writable: true,
  });
  delete document.documentElement.dataset.btw;
}

async function render(node: ReactNode) {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  await act(async () => {
    root.render(node);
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

test("VatProvider defaults to particulier when cookie and storage are empty", async () => {
  resetStore();
  const view = await render(createElement(VatProvider, null, createElement(Mode)));
  assert.equal(view.host.querySelector("[data-testid=mode]")?.textContent, "incl");
  assert.equal(document.documentElement.dataset.btw, "incl");
  await view.unmount();
});

test("VatProvider lets the cookie win over localStorage", async () => {
  resetStore();
  document.cookie = `${VAT_COOKIE}=excl; Path=/`;
  window.localStorage.setItem(VAT_STORAGE, "incl");
  const view = await render(createElement(VatProvider, null, createElement(Mode)));
  assert.equal(view.host.querySelector("[data-testid=mode]")?.textContent, "excl");
  assert.equal(document.documentElement.dataset.btw, "excl");
  await view.unmount();
});

test("VatProvider fills a missing cookie from localStorage", async () => {
  resetStore();
  window.localStorage.setItem(VAT_STORAGE, "excl");
  const view = await render(createElement(VatProvider, null, createElement(Mode)));
  assert.equal(view.host.querySelector("[data-testid=mode]")?.textContent, "excl");
  assert.match(document.cookie, new RegExp(`${VAT_COOKIE}=excl`));
  assert.equal(document.documentElement.dataset.btw, "excl");
  await view.unmount();
});

test("VatPrice renders both amounts for the CSS switch", async () => {
  const view = await render(createElement(VatPrice, { incl: 121, excl: 100, labeled: true }));
  const html = view.host.innerHTML;
  assert.match(html, /class="kg-vat-incl"/);
  assert.match(html, /class="kg-vat-excl"/);
  assert.match(html, /€ 121,00 incl\. btw/);
  assert.match(html, /€ 100,00 excl\. btw/);
  await view.unmount();
});
