import "./dom-setup.ts";

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";

import { KozijnConfigurator } from "../src/components/kozijnen/configurator.tsx";
import { InfoTip } from "../src/components/kozijnen/info-tip.tsx";
import { CartProvider } from "../src/lib/cart.tsx";
import { getLayoutBySlug } from "../src/lib/kozijnen/layouts.ts";
import { KOZIJN_TOOLTIPS, placeTooltip, type TooltipId } from "../src/lib/kozijnen/tooltips.ts";

const BANNED = /duafort|canexel|linerio|wonderboard|eko4u|\beko\b/i;

function sentences(text: string) {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function layout() {
  const found = getLayoutBySlug("draaikiepraam");
  assert.ok(found);
  return found;
}

async function render(node: ReturnType<typeof createElement>) {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  await act(async () => {
    root.render(node);
  });
  return {
    host,
    async unmount() {
      await act(async () => root.unmount());
      host.remove();
    },
  };
}

async function settle(ms = 40) {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, ms));
  });
}

function click(button: Element) {
  button.dispatchEvent(new MouseEvent("click", { bubbles: true }));
}

function setHover(on: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: on && query.includes("hover"),
    media: query,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent() {
      return false;
    },
    onchange: null,
  })) as typeof window.matchMedia;
}

test("tooltip copy stays short, in u-form, and inside the repo facts", () => {
  const ids = Object.keys(KOZIJN_TOOLTIPS) as TooltipId[];
  assert.ok(ids.length >= 10);
  const source = readFileSync(new URL("../src/components/kozijnen/configurator.tsx", import.meta.url), "utf8");
  const copyFile = readFileSync(new URL("../src/lib/kozijnen/tooltips.ts", import.meta.url), "utf8");
  assert.equal(BANNED.test(copyFile), false);
  assert.equal(copyFile.includes("—"), false);
  assert.equal(copyFile.includes("–"), false);
  assert.equal(copyFile.includes("030"), false);
  assert.equal(copyFile.includes("€"), false);
  for (const id of ids) {
    const copy = KOZIJN_TOOLTIPS[id];
    const count = sentences(copy.text).length;
    assert.equal(count >= 1 && count <= 3, true, `${id} has ${count} sentences`);
    assert.match(copy.text, /\b([Uu]w?|u)\b/);
    assert.equal(/\b(je|jij|jou|jouw)\b/i.test(copy.text), false, id);
    assert.equal(copy.text.includes("—") || copy.text.includes("–"), false, id);
    assert.equal(BANNED.test(copy.text), false, id);
    assert.equal(/€|\b030\b|\b06\d/.test(copy.text), false, id);
    assert.match(source, new RegExp(`tip="${id}"`));
  }
  assert.match(KOZIJN_TOOLTIPS.glas.text, /HR\+\+/);
  assert.match(KOZIJN_TOOLTIPS.glas.text, /Triple/);
  assert.match(KOZIJN_TOOLTIPS.glas.text, /52 mm/);
  assert.match(KOZIJN_TOOLTIPS.glas.text, /Uw 1,3/);
  assert.match(KOZIJN_TOOLTIPS.kleur.text, /op aanvraag/);
  assert.match(KOZIJN_TOOLTIPS.kleur.text, /meerprijs volgt op de offerte/);
  assert.match(KOZIJN_TOOLTIPS.hoek.text, /verstek/i);
  assert.match(KOZIJN_TOOLTIPS.hoek.text, /HVL/);
  assert.match(KOZIJN_TOOLTIPS.aansluiting.text, /Stomp/);
  assert.match(KOZIJN_TOOLTIPS.beslag.text, /Hang- en sluitwerk/);
});

test("placeTooltip stays inside the viewport and flips above the trigger", () => {
  const viewport = { width: 400, height: 300 };
  const wide = placeTooltip({ top: 20, left: 360, width: 32, height: 32 }, { width: 280, height: 80 }, viewport);
  assert.ok(wide.left >= 8);
  assert.ok(wide.left + wide.width <= viewport.width - 8);
  const low = placeTooltip({ top: 240, left: 40, width: 32, height: 32 }, { width: 280, height: 80 }, viewport);
  assert.ok(low.top + low.height <= viewport.height - 8);
  assert.ok(low.top < 240);
  const high = placeTooltip({ top: 4, left: 4, width: 32, height: 32 }, { width: 280, height: 80 }, viewport);
  assert.ok(high.top >= 8);
  assert.ok(high.left >= 8);
});

test("info tip opens on click, describes itself, and closes on Escape and outside tap", async () => {
  setHover(false);
  const view = await render(createElement(InfoTip, { tip: "maat" }));
  const button = view.host.querySelector("button") as HTMLButtonElement;
  assert.equal(button.getAttribute("aria-label"), "Uitleg: Buitenwerkse maat");
  assert.equal(button.getAttribute("aria-expanded"), "false");
  assert.equal(button.tabIndex, 0);
  assert.equal(document.querySelector("[role='tooltip']"), null);
  await act(async () => {
    click(button);
  });
  const described = button.getAttribute("aria-describedby");
  assert.ok(described);
  const bubble = document.getElementById(described);
  assert.equal(bubble?.getAttribute("role"), "tooltip");
  assert.match(bubble?.textContent ?? "", /buitenkant van het nieuwe kader/);
  assert.equal(button.getAttribute("aria-expanded"), "true");
  await act(async () => {
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  });
  assert.equal(document.querySelector("[role='tooltip']"), null);
  await act(async () => {
    click(button);
  });
  assert.ok(document.querySelector("[role='tooltip']"));
  await act(async () => {
    document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
  });
  assert.equal(document.querySelector("[role='tooltip']"), null);
  await view.unmount();
});

test("info tip opens on keyboard focus and on hover, and hover does not stick", async () => {
  setHover(true);
  const view = await render(createElement(InfoTip, { tip: "kleur" }));
  const button = view.host.querySelector("button") as HTMLButtonElement;
  await act(async () => {
    button.focus();
  });
  assert.match(document.querySelector("[role='tooltip']")?.textContent ?? "", /meerprijs volgt op de offerte/);
  await act(async () => {
    button.blur();
  });
  assert.equal(document.querySelector("[role='tooltip']"), null);
  await act(async () => {
    button.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
  });
  assert.ok(document.querySelector("[data-tip-bubble='kleur']"));
  await act(async () => {
    button.dispatchEvent(new MouseEvent("mouseout", { bubbles: true }));
  });
  await settle(160);
  assert.equal(document.querySelector("[role='tooltip']"), null);
  await view.unmount();
});

test("the configurator shows the maat and kleur tips without putting closed copy in the step", async () => {
  setHover(false);
  window.history.replaceState(null, "", "/kunststof-kozijnen/ramen/draaikiepraam");
  window.localStorage.clear();
  const view = await render(
    createElement(CartProvider, null, createElement(KozijnConfigurator, { layout: layout(), pricesActive: false })),
  );
  await settle();
  const maat = view.host.querySelector("[data-tip='maat']") as HTMLButtonElement;
  assert.ok(maat);
  assert.equal((view.host.textContent ?? "").includes("buitenkant van het nieuwe kader"), false);
  await act(async () => {
    click(maat);
  });
  assert.match(document.querySelector("[data-tip-bubble='maat']")?.textContent ?? "", /kleinste aan/);
  for (const id of ["profiel", "vakvulling", "eigenschappen", "kleur"]) {
    const onward = [...view.host.querySelectorAll("button")].find((item) => item.textContent?.trim() === "Volgende");
    assert.ok(onward, id);
    await act(async () => {
      click(onward);
    });
    await settle();
    assert.equal(view.host.querySelector("[data-flow]")?.getAttribute("data-flow"), id);
  }
  const kleur = view.host.querySelector("[data-tip='kleur']") as HTMLButtonElement;
  assert.ok(kleur);
  assert.equal(document.querySelector("[data-tip-bubble='kleur']"), null);
  await act(async () => {
    click(kleur);
  });
  assert.match(document.querySelector("[data-tip-bubble='kleur']")?.textContent ?? "", /RAL kleur is op aanvraag/);
  assert.equal(document.querySelector("[data-tip-bubble='maat']"), null);
  await view.unmount();
});
