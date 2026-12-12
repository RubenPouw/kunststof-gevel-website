import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { parseBrandHeroVariant } from "../src/lib/catalog/brand-hero-variant.ts";

test("the brand hero query defaults to A and accepts B and C", () => {
  assert.equal(parseBrandHeroVariant(undefined), "a");
  assert.equal(parseBrandHeroVariant(""), "a");
  assert.equal(parseBrandHeroVariant("a"), "a");
  assert.equal(parseBrandHeroVariant("A"), "a");
  assert.equal(parseBrandHeroVariant("b"), "b");
  assert.equal(parseBrandHeroVariant("B"), "b");
  assert.equal(parseBrandHeroVariant("c"), "c");
  assert.equal(parseBrandHeroVariant(["c", "a"]), "c");
  assert.equal(parseBrandHeroVariant("photo"), "a");
});

test("the brand hero keeps one real h1, three layouts, and the existing lines", () => {
  const hero = readFileSync(new URL("../src/components/catalog/brand-hero.tsx", import.meta.url), "utf8");
  const page = readFileSync(new URL("../src/app/merken/[slug]/page.tsx", import.meta.url), "utf8");
  assert.match(hero, /<h1/);
  assert.match(hero, /sr-only/);
  assert.match(hero, /variant === "b"/);
  assert.match(hero, /variant === "c"/);
  assert.match(hero, /stalen aanvragen/);
  assert.match(hero, /Montage-uitleg/);
  assert.match(hero, /Groot project\? Prijs op maat/);
  assert.equal(hero.includes("HeroAside"), false);
  assert.equal(hero.includes("—"), false);
  assert.equal(hero.includes("–"), false);
  assert.match(page, /parseBrandHeroVariant/);
  assert.match(page, /searchParams/);
});
