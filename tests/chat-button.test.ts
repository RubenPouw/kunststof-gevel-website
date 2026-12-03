import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { CHAT_SIZE_DESKTOP, CHAT_SIZE_MOBILE, chatClearance } from "../src/lib/chat-clearance.ts";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

test("chat launcher is 64 px on mobile and 72 px on desktop", () => {
  const source = read("../src/components/brand/chat-button.tsx");
  assert.equal(CHAT_SIZE_MOBILE, 64);
  assert.equal(CHAT_SIZE_DESKTOP, 72);
  assert.ok(CHAT_SIZE_DESKTOP / 52 >= 1.3 && CHAT_SIZE_DESKTOP / 52 <= 1.5);
  assert.match(
    source,
    /kg-chat-fab grid size-\[64px\] place-items-center bg-kg-signal font-mono text-\[15px\] font-medium leading-none text-kg-navy transition-colors duration-150 lg:size-\[72px\] lg:text-\[16px\]/,
  );
  assert.match(source, /"Chat"/);
  assert.equal(source.includes("bg-kg-navy"), false);
  assert.equal(source.includes("text-kg-kalk"), false);
  assert.equal(source.includes("outline-none"), false);
  assert.equal(source.includes("—"), false);
});

function channel(hex, index) {
  const value = parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16) / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function contrast(foreground, background) {
  const lum = (hex) => 0.2126 * channel(hex, 0) + 0.7152 * channel(hex, 1) + 0.0722 * channel(hex, 2);
  const lighter = Math.max(lum(foreground), lum(background));
  const darker = Math.min(lum(foreground), lum(background));
  return (lighter + 0.05) / (darker + 0.05);
}

test("chat launcher signaalgeel meets WCAG AA against navy text, hover and focus", () => {
  const source = read("../src/components/brand/chat-button.tsx");
  const css = read("../src/app/globals.css");
  const tokens = read("../src/styles/tokens/colors.css");
  const token = (name) => {
    const match = tokens.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
    assert.ok(match, name);
    return match[1].toLowerCase();
  };
  const navy = token("--kg-navy");
  const signal = token("--kg-signal");
  const hover = token("--kg-orange-hover");
  const kalk = token("--kg-kalk");
  const white = token("--kg-white");

  assert.equal(navy, "#1b2838");
  assert.equal(signal, "#ffd400");
  assert.equal(hover, "#f5b800");
  assert.ok(contrast(navy, signal) >= 4.5);
  assert.ok(contrast(navy, hover) >= 4.5);
  assert.ok(contrast(navy, white) >= 3);
  assert.ok(contrast(kalk, navy) >= 3);
  assert.match(source, /kg-chat-fab/);
  assert.match(css, /\.kg-chat-fab\s*\{[^}]*box-shadow:\s*0 2px 8px rgb\(27 40 56 \/ 0\.22\)/);
  assert.match(css, /\.kg-chat-fab:hover\s*\{[^}]*background-color:\s*var\(--kg-orange-hover\)/);
  assert.match(css, /\.kg-chat-fab:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--kg-navy\)/);
  assert.match(css, /outline-offset:\s*2px/);
  assert.match(css, /0 0 0 2px var\(--kg-kalk\)/);
});

test("bottom bars are marked so the launcher can clear them", () => {
  const files = [
    "../src/components/seo/consent.tsx",
    "../src/app/producten/[slug]/product-detail.tsx",
    "../src/components/catalog/product-listing.tsx",
    "../src/components/kozijnen/configurator.tsx",
    "../src/components/projects/project-quote-dock.tsx",
    "../src/components/facade/gevel-compleet-flow.tsx",
    "../src/components/staal/picker.tsx",
  ];
  for (const file of files) {
    assert.match(read(file), /data-kg-dock/, file);
  }
});

test("launcher stays at 24 px when nothing sits under it", () => {
  assert.equal(
    chatClearance({ viewportWidth: 1440, viewportHeight: 900, launcherSize: 72, docks: [] }),
    24,
  );
});

test("launcher rises above a bestel bar and a cookie banner", () => {
  const aboveBar = chatClearance({
    viewportWidth: 390,
    viewportHeight: 844,
    launcherSize: 64,
    docks: [{ top: 771, right: 390, bottom: 844, left: 0 }],
  });
  assert.equal(aboveBar, 844 - 771 + 12);

  const aboveBanner = chatClearance({
    viewportWidth: 390,
    viewportHeight: 844,
    launcherSize: 64,
    docks: [{ top: 680, right: 390, bottom: 844, left: 0 }],
  });
  assert.equal(aboveBanner, 844 - 680 + 12);
});

test("launcher clears a bar that itself sits above the cookie banner", () => {
  const bottom = chatClearance({
    viewportWidth: 390,
    viewportHeight: 800,
    launcherSize: 64,
    docks: [
      { top: 660, right: 390, bottom: 800, left: 0 },
      { top: 560, right: 390, bottom: 640, left: 0 },
    ],
  });
  assert.equal(bottom, 800 - 560 + 12);
});

test("a control outside the launcher column does not move it", () => {
  assert.equal(
    chatClearance({
      viewportWidth: 390,
      viewportHeight: 844,
      launcherSize: 64,
      docks: [{ top: 760, right: 120, bottom: 844, left: 0 }],
    }),
    24,
  );
});

test("a tall sheet is not treated as a bottom bar", () => {
  assert.equal(
    chatClearance({
      viewportWidth: 390,
      viewportHeight: 844,
      launcherSize: 64,
      docks: [{ top: 80, right: 390, bottom: 844, left: 0 }],
    }),
    24,
  );
});
