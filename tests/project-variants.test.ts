import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const banned =
  /—|–|\bEko\b|085[\s-]?4010650|06[\s-]?46011057|Eén bedrag|hoekprofielen, startlatten|Geen meerwerk|Nog niet vastgelegd/i;

test("projecten is the indexable montage landing, without preview routes", () => {
  const page = readFileSync(new URL("../src/app/projecten/page.tsx", import.meta.url), "utf8");
  const carousel = readFileSync(new URL("../src/components/projects/project-carousel.tsx", import.meta.url), "utf8");
  const panel = readFileSync(new URL("../src/components/projects/montage-panel.tsx", import.meta.url), "utf8");
  const sitemap = readFileSync(new URL("../src/app/sitemap.ts", import.meta.url), "utf8");

  assert.match(page, /MontagePanel/);
  assert.match(page, /ProjectCarousel/);
  assert.match(page, /canonical: "\/projecten"/);
  assert.equal(page.includes("noindex"), false);
  assert.equal(page.includes("PreviewBar"), false);
  assert.equal(page.includes("ProjectQuoteForm"), false);
  assert.equal(page.includes("Jaren ervaring"), false);
  assert.equal(banned.test(page), false);
  assert.equal(banned.test(carousel), false);

  assert.match(panel, /MontageQuoteCard/);
  assert.match(panel, /id="offerte"/);
  assert.match(page, /ProjectThumbGrid/);
  assert.match(page, /h-36/);
  assert.match(carousel, /h-\[148px\]/);
  assert.match(carousel, /aria-roledescription="carousel"/);
  assert.match(carousel, /Vorige projectfoto/);
  assert.match(carousel, /Volgende projectfoto/);
  assert.match(carousel, /Pauze/);

  assert.equal(existsSync(new URL("../src/app/projecten/variant-a/page.tsx", import.meta.url)), false);
  assert.equal(existsSync(new URL("../src/app/projecten/variant-b/page.tsx", import.meta.url)), false);
  assert.equal(existsSync(new URL("../src/app/projecten/variant-c/page.tsx", import.meta.url)), false);
  assert.match(sitemap, /"\/projecten"/);
  assert.equal(sitemap.includes("variant-a"), false);
});
