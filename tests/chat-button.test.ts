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
    /size-\[64px\] place-items-center bg-kg-navy font-mono text-\[15px\] font-medium leading-none text-kg-kalk lg:size-\[72px\] lg:text-\[16px\]/,
  );
  assert.match(source, /"Chat"/);
  assert.equal(source.includes("—"), false);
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
