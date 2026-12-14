import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), "utf8");

function pagesAndLayouts(dir: string): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...pagesAndLayouts(full));
    else if (entry.name === "page.tsx" || entry.name === "layout.tsx" || entry.name === "sitemap.ts") {
      found.push(full);
    }
  }
  return found;
}

test("root layout does not read the btw cookie during render", () => {
  const layout = read("../src/app/layout.tsx");
  assert.equal(layout.includes("cookies("), false);
  assert.equal(layout.includes("next/headers"), false);
  assert.match(layout, /VAT_BOOT_SCRIPT/);
  assert.match(layout, /<VatProvider>/);
  assert.equal(layout.includes("initial="), false);
});

test("product pages stay ISR and reject dynamic server APIs at build time", () => {
  const page = read("../src/app/producten/[slug]/page.tsx");
  assert.match(page, /export const revalidate = 3600/);
  assert.match(page, /export const dynamicParams = true/);
  assert.match(page, /export const dynamic = "error"/);
});

test("pages, layouts and the sitemap do not call cookies or headers", () => {
  const root = fileURLToPath(new URL("../src/app", import.meta.url));
  const files = pagesAndLayouts(root);
  const required = [
    "src/app/layout.tsx",
    "src/app/sitemap.ts",
    "src/app/blog/page.tsx",
    "src/app/blog/[slug]/page.tsx",
    "src/app/merken/page.tsx",
    "src/app/merken/[slug]/page.tsx",
    "src/app/gevelbekleding/page.tsx",
    "src/app/producten/[slug]/page.tsx",
  ];
  for (const rel of required) {
    assert.ok(
      files.some((file) => file.endsWith(rel)),
      rel,
    );
  }
  for (const file of files) {
    const source = readFileSync(file, "utf8");
    assert.equal(source.includes("cookies("), false, file);
    assert.equal(source.includes("headers("), false, file);
  }
});

test("prices keep both amounts so data-btw can switch without a layout jump", () => {
  const price = read("../src/components/brand/vat-price.tsx");
  const css = read("../src/app/globals.css");
  const provider = read("../src/components/brand/vat-provider.tsx");
  assert.match(price, /kg-vat-incl/);
  assert.match(price, /kg-vat-excl/);
  assert.equal(price.includes("useVatMode"), false);
  assert.match(css, /html\[data-btw="excl"\] \.kg-vat-incl/);
  assert.match(css, /html:not\(\[data-btw="excl"\]\) \.kg-vat-excl/);
  assert.match(provider, /useLayoutEffect/);
  assert.match(provider, /resolveVatMode/);
  assert.match(provider, /localStorage/);
  assert.equal(provider.includes("initial"), false);
});
