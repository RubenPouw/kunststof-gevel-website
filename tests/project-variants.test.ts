import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const files = [
  "src/app/projecten/variant-a/page.tsx",
  "src/app/projecten/variant-b/page.tsx",
  "src/app/projecten/variant-c/page.tsx",
  "src/components/projects/variants/catalog.ts",
  "src/components/projects/variants/preview-bar.tsx",
  "src/components/projects/variants/montage-panel.tsx",
  "src/components/projects/variants/before-after.tsx",
  "src/components/projects/variants/project-archive.tsx",
];

const banned =
  /—|–|\bEko\b|085[\s-]?4010650|06[\s-]?46011057|Eén bedrag|hoekprofielen, startlatten|Geen meerwerk|z\.s\.m\./i;

test("project variants stay noindex and reuse the montage form", () => {
  const live = readFileSync(new URL("../src/app/projecten/page.tsx", import.meta.url), "utf8");
  assert.equal(live.includes("variant-a"), false);
  assert.equal(live.includes("MontageQuoteCard"), false);

  const sitemap = readFileSync(new URL("../src/app/sitemap.ts", import.meta.url), "utf8");
  assert.equal(sitemap.includes("variant-a"), false);

  for (const file of files) {
    const text = readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
    assert.equal(banned.test(text), false, file);
  }

  for (const route of ["variant-a", "variant-b", "variant-c"]) {
    const page = readFileSync(new URL(`../src/app/projecten/${route}/page.tsx`, import.meta.url), "utf8");
    assert.match(page, /variantMetadata/);
    assert.match(page, /MontagePanel/);
    assert.match(page, /PreviewBar/);
  }

  const meta = readFileSync(new URL("../src/components/projects/variants/catalog.ts", import.meta.url), "utf8");
  assert.match(meta, /index:\s*false/);
  assert.match(meta, /follow:\s*false/);

  const panel = readFileSync(new URL("../src/components/projects/variants/montage-panel.tsx", import.meta.url), "utf8");
  assert.match(panel, /MontageQuoteCard/);
  assert.match(panel, /id="offerte"/);

  const missing = readFileSync(new URL("../src/components/projects/variants/catalog.ts", import.meta.url), "utf8");
  assert.match(missing, /Nog niet vastgelegd/);
  assert.match(missing, /eurotexx/);
});
