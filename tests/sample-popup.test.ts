import "./dom-setup.ts";

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { act, createElement, useState } from "react";
import { createRoot } from "react-dom/client";

import { SamplePopupDialog, SamplePopupGate, type SamplePopupClock } from "../src/components/samples/sample-popup.tsx";
import {
  SAMPLE_POPUP_DELAY_MS,
  SAMPLE_POPUP_SCROLL_FRACTION,
  SAMPLE_POPUP_SEEN_KEY,
  SAMPLE_POPUP_STARTED_KEY,
  isHomePath,
  isSamplePopupExcluded,
  markSamplePopupSeen,
  planSamplePopup,
  readOrStartSessionClock,
  readSamplePopupSeen,
  scrollFraction,
  type SamplePopupPlanInput,
} from "../src/lib/sample-popup.ts";

function read(path: string) {
  return readFileSync(new URL(path, import.meta.url), "utf8");
}

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem(key: string) {
      return data.has(key) ? (data.get(key) ?? null) : null;
    },
    setItem(key: string, value: string) {
      data.set(key, value);
    },
  };
}

function plan(overrides: Partial<SamplePopupPlanInput> = {}) {
  return planSamplePopup({
    pathname: "/",
    seen: false,
    now: 0,
    startedAt: 0,
    scrollTop: 0,
    scrollHeight: 2_000,
    viewportHeight: 800,
    ...overrides,
  });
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
      await act(async () => {
        root.unmount();
      });
      host.remove();
    },
  };
}

async function settle() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 30));
  });
}

function resetBrowserStorage() {
  window.localStorage.clear();
  window.sessionStorage.clear();
}

function manualClock(start = 0) {
  let now = start;
  const queued: { fn: () => void; at: number }[] = [];
  const clock: SamplePopupClock = {
    now: () => now,
    schedule(fn, delayMs) {
      const item = { fn, at: now + delayMs };
      queued.push(item);
      return () => {
        const index = queued.indexOf(item);
        if (index >= 0) queued.splice(index, 1);
      };
    },
  };
  return {
    clock,
    queued,
    at(next: number) {
      now = next;
    },
    async runDue() {
      const due = queued.filter((item) => item.at <= now);
      for (const item of due) {
        const index = queued.indexOf(item);
        if (index >= 0) queued.splice(index, 1);
      }
      await act(async () => {
        for (const item of due) item.fn();
      });
    },
  };
}

test("uitgesloten paden zijn staalaanvraag, winkelwagen en afrekenen", () => {
  for (const path of [
    "/staalaanvraag",
    "/staalaanvraag/",
    "/staalaanvraag?stap=1",
    "/winkelwagen",
    "/winkelwagen/",
    "/afrekenen",
    "/afrekenen/bedankt",
    "/Afrekenen/bedankt",
  ]) {
    assert.equal(isSamplePopupExcluded(path), true, path);
    assert.equal(plan({ pathname: path, now: 120_000, scrollTop: 2_000 }).show, false, path);
  }
  assert.equal(isSamplePopupExcluded("/"), false);
  assert.equal(isSamplePopupExcluded("/gevelbekleding"), false);
  assert.equal(isSamplePopupExcluded("/blog/staalaanvraag-tips"), false);
  assert.equal(isHomePath("/"), true);
  assert.equal(isHomePath("/gevelbekleding"), false);
});

test("de homepage opent bij 70 procent scroll en andere pagina's niet", () => {
  assert.equal(SAMPLE_POPUP_SCROLL_FRACTION, 0.7);
  const scrollHeight = 1_734;
  const viewportHeight = 500;
  assert.ok(scrollFraction(863, scrollHeight, viewportHeight) < 0.7);
  assert.ok(scrollFraction(864, scrollHeight, viewportHeight) >= 0.7);
  assert.equal(scrollFraction(100, 800, 800), 0);

  const shared = { now: 1_000, startedAt: 0, scrollHeight, viewportHeight };
  assert.equal(plan({ ...shared, pathname: "/", scrollTop: 863 }).show, false);
  assert.equal(plan({ ...shared, pathname: "/", scrollTop: 864 }).show, true);
  assert.equal(plan({ ...shared, pathname: "/keralit-gevelbekleding", scrollTop: 864 }).show, false);
  assert.equal(plan({ ...shared, pathname: "/", scrollTop: 0 }).listenScroll, true);
});

test("60 seconden op de site telt vanaf de starttijd, ook op de homepage", () => {
  assert.equal(SAMPLE_POPUP_DELAY_MS, 60_000);
  const storage = memoryStorage();
  assert.equal(readOrStartSessionClock(storage, 1_700_000_000_000), 1_700_000_000_000);
  assert.equal(readOrStartSessionClock(storage, 1_700_000_040_000), 1_700_000_000_000);
  assert.equal(storage.getItem(SAMPLE_POPUP_STARTED_KEY), "1700000000000");

  const startedAt = 1_700_000_000_000;
  assert.equal(plan({ pathname: "/blog", now: startedAt + 59_999, startedAt, scrollTop: 9_000 }).show, false);
  assert.equal(plan({ pathname: "/blog", now: startedAt + 59_999, startedAt }).waitMs, 1);
  assert.equal(plan({ pathname: "/blog", now: startedAt + 60_000, startedAt, scrollTop: 0 }).show, true);
  assert.equal(plan({ pathname: "/", now: startedAt + 60_000, startedAt, scrollTop: 0 }).show, true);

  const fresh = memoryStorage({ [SAMPLE_POPUP_STARTED_KEY]: "later" });
  assert.equal(readOrStartSessionClock(fresh, 80), 80);
  const future = memoryStorage({ [SAMPLE_POPUP_STARTED_KEY]: "5000" });
  assert.equal(readOrStartSessionClock(future, 1_000), 1_000);
});

test("de vlag blokkeert een tweede keer, ook als de trigger weer waar is", () => {
  const storage = memoryStorage();
  assert.equal(readSamplePopupSeen(storage), false);
  assert.equal(plan({ seen: false, now: 60_000 }).show, true);
  markSamplePopupSeen(storage);
  assert.equal(storage.getItem(SAMPLE_POPUP_SEEN_KEY), "1");
  assert.equal(readSamplePopupSeen(storage), true);
  assert.equal(plan({ seen: true, now: 120_000, scrollTop: 2_000, pathname: "/" }).show, false);
  assert.equal(plan({ seen: true, pathname: "/afrekenen", now: 120_000 }).listenScroll, false);
  assert.equal(plan({ seen: true, now: 120_000 }).waitMs, null);
});

test("de popup gaat open na 60 seconden, zet de vlag en komt niet terug", async () => {
  resetBrowserStorage();
  const time = manualClock(0);
  const first = await render(createElement(SamplePopupGate, { pathname: "/gevelbekleding", clock: time.clock }));
  assert.equal(window.sessionStorage.getItem(SAMPLE_POPUP_STARTED_KEY), "0");
  assert.equal(document.querySelector("[data-sample-popup]"), null);
  assert.equal(time.queued[0]?.at, 60_000);

  time.at(59_999);
  await time.runDue();
  assert.equal(document.querySelector("[data-sample-popup]"), null);
  assert.equal(window.localStorage.getItem(SAMPLE_POPUP_SEEN_KEY), null);

  time.at(60_000);
  await time.runDue();
  await settle();
  const dialog = document.querySelector("[data-sample-popup]");
  assert.ok(dialog);
  assert.equal(dialog?.getAttribute("role"), "dialog");
  assert.equal(dialog?.getAttribute("aria-modal"), "true");
  assert.equal(window.localStorage.getItem(SAMPLE_POPUP_SEEN_KEY), "1");
  assert.match(dialog?.textContent ?? "", /Gratis/);
  assert.match(dialog?.textContent ?? "", /kleurstalen/);
  assert.match(dialog?.textContent ?? "", /Twijfelt u over de kleur/);
  assert.match(dialog?.textContent ?? "", /bij u thuis/);
  const link = dialog?.querySelector("a");
  assert.equal(link?.getAttribute("href"), "/staalaanvraag");
  assert.match(link?.textContent ?? "", /Vraag gratis stalen aan/);
  assert.equal((dialog?.textContent ?? "").includes("—"), false);
  assert.equal((dialog?.textContent ?? "").includes("Eko"), false);
  assert.equal(/\d{2,4}[\s-]?\d{6,}/.test(dialog?.textContent ?? ""), false);
  assert.ok(dialog?.contains(document.activeElement));

  await act(async () => {
    link?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
  assert.equal(window.localStorage.getItem(SAMPLE_POPUP_SEEN_KEY), "1");

  await first.unmount();
  const second = await render(createElement(SamplePopupGate, { pathname: "/blog", clock: time.clock }));
  await settle();
  assert.equal(document.querySelector("[data-sample-popup]"), null);
  await second.unmount();
});

function DialogHarness({ onClose }: { onClose?: () => void }) {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return createElement(SamplePopupDialog, {
    onClose() {
      setOpen(false);
      onClose?.();
    },
  });
}

test("sluiten, escape en de achtergrond houden de eenmalige vlag", async () => {
  resetBrowserStorage();
  const time = manualClock(0);
  const view = await render(createElement(SamplePopupGate, { pathname: "/", clock: time.clock }));
  time.at(60_000);
  await time.runDue();
  await settle();
  assert.equal(window.localStorage.getItem(SAMPLE_POPUP_SEEN_KEY), "1");

  const closer = document.querySelector("[data-sample-popup] button[aria-label='Sluiten']");
  assert.ok(closer);
  await act(async () => {
    closer?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
  await settle();
  assert.equal(document.querySelector("[data-sample-popup]"), null);
  assert.equal(window.localStorage.getItem(SAMPLE_POPUP_SEEN_KEY), "1");
  await view.unmount();

  const dialog = await render(createElement(DialogHarness));
  await settle();
  assert.equal(document.querySelector("[data-sample-popup]")?.getAttribute("role"), "dialog");
  assert.equal(document.querySelector("[data-sample-popup]")?.getAttribute("aria-modal"), "true");
  await act(async () => {
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  });
  await settle();
  assert.equal(document.querySelector("[data-sample-popup]"), null);
  await dialog.unmount();
});

test("een klik op de achtergrond sluit de dialoog", async () => {
  let closed = false;
  const tracked = await render(
    createElement(DialogHarness, {
      onClose() {
        closed = true;
      },
    }),
  );
  await settle();
  const overlay = document.querySelector("[data-sample-popup-backdrop]");
  assert.ok(overlay);
  await act(async () => {
    overlay?.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    overlay?.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    overlay?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
  await settle();
  assert.equal(closed, true);
  assert.equal(document.querySelector("[data-sample-popup]"), null);
  await tracked.unmount();
});

test("de homepage opent bij 70 procent en een uitgesloten pagina niet", async () => {
  resetBrowserStorage();
  const time = manualClock(5_000);
  defineScroll({ scrollTop: 100, scrollHeight: 2_000, viewportHeight: 500 });
  const home = await render(createElement(SamplePopupGate, { pathname: "/", clock: time.clock }));
  await settle();
  assert.equal(document.querySelector("[data-sample-popup]"), null);

  defineScroll({ scrollTop: 1_050, scrollHeight: 2_000, viewportHeight: 500 });
  await act(async () => {
    window.dispatchEvent(new Event("scroll"));
  });
  await settle();
  assert.ok(document.querySelector("[data-sample-popup]"));
  assert.equal(window.localStorage.getItem(SAMPLE_POPUP_SEEN_KEY), "1");
  await home.unmount();

  resetBrowserStorage();
  defineScroll({ scrollTop: 1_050, scrollHeight: 2_000, viewportHeight: 500 });
  const checkout = await render(createElement(SamplePopupGate, { pathname: "/afrekenen/bedankt", clock: time.clock }));
  await act(async () => {
    window.dispatchEvent(new Event("scroll"));
  });
  time.at(90_000);
  await time.runDue();
  await settle();
  assert.equal(document.querySelector("[data-sample-popup]"), null);
  assert.equal(window.localStorage.getItem(SAMPLE_POPUP_SEEN_KEY), null);
  assert.equal(window.sessionStorage.getItem(SAMPLE_POPUP_STARTED_KEY), "5000");
  await checkout.unmount();

  const later = await render(createElement(SamplePopupGate, { pathname: "/producten/keralit", clock: time.clock }));
  await settle();
  assert.ok(document.querySelector("[data-sample-popup]"));
  assert.equal(window.localStorage.getItem(SAMPLE_POPUP_SEEN_KEY), "1");
  await later.unmount();
});

test("de klok loopt door na een paginawissel en een verborgen tab verbruikt de vlag niet", async () => {
  resetBrowserStorage();
  const time = manualClock(1_000);
  const first = await render(createElement(SamplePopupGate, { pathname: "/contact", clock: time.clock }));
  assert.equal(time.queued[0]?.at, 61_000);
  await first.unmount();

  time.at(25_000);
  const second = await render(createElement(SamplePopupGate, { pathname: "/merken", clock: time.clock }));
  assert.equal(window.sessionStorage.getItem(SAMPLE_POPUP_STARTED_KEY), "1000");
  assert.equal(time.queued[0]?.at, 61_000);
  await second.unmount();

  const hidden = visibility("hidden");
  time.at(61_000);
  const third = await render(createElement(SamplePopupGate, { pathname: "/blog", clock: time.clock }));
  await time.runDue();
  await settle();
  assert.equal(document.querySelector("[data-sample-popup]"), null);
  assert.equal(window.localStorage.getItem(SAMPLE_POPUP_SEEN_KEY), null);
  hidden.restore();
  await act(async () => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await settle();
  assert.ok(document.querySelector("[data-sample-popup]"));
  assert.equal(window.localStorage.getItem(SAMPLE_POPUP_SEEN_KEY), "1");
  await third.unmount();
});

test("de popup gebruikt de dialoog, de huisstijl en geen oude kleuren", () => {
  const source = read("../src/components/samples/sample-popup.tsx");
  const layout = read("../src/app/layout.tsx");
  assert.match(source, /modal/);
  assert.match(source, /@base-ui\/react\/dialog/);
  assert.match(source, /bg-kg-signal/);
  assert.match(source, /bg-kg-navy/);
  assert.match(source, /variant: "signal"/);
  assert.equal(source.includes("#E69138"), false);
  assert.equal(source.includes("Ubuntu"), false);
  assert.equal(source.includes("Eko"), false);
  assert.equal(source.includes("—"), false);
  assert.match(layout, /<SamplePopup\s*\/>/);
  assert.equal(layout.includes("<h1"), false);
});

function defineScroll(metrics: { scrollTop: number; scrollHeight: number; viewportHeight: number }) {
  Object.defineProperty(window, "scrollY", { configurable: true, value: metrics.scrollTop });
  Object.defineProperty(document.documentElement, "scrollHeight", { configurable: true, value: metrics.scrollHeight });
  Object.defineProperty(window, "innerHeight", { configurable: true, value: metrics.viewportHeight });
}

function visibility(state: DocumentVisibilityState) {
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => state });
  return {
    restore() {
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" });
    },
  };
}
