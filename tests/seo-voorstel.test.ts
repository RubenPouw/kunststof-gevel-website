import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { RichText } from "../src/components/seo/article.tsx";

import { getBrandStory } from "../src/data/seo/brands.ts";
import { getCategoryStory } from "../src/data/seo/categories.ts";
import { boeidelenIntro, categoryPageSeo, pageSeo, VINYPLUS_DAKRAND_CANONICAL } from "../src/data/seo/category-pages.ts";
import { getLandingStory } from "../src/data/seo/landings.ts";
import { readFileSync } from "node:fs";

import { withoutUnipanel } from "../src/lib/catalog/category-brands.ts";
import { keepsTrailingSlash, lookupRedirect, resolveNavigation } from "../src/lib/seo/redirects.ts";
import { homeCanonical, homeDescription, homeSeoText, homeTitle } from "../src/lib/site.ts";

const BANNED = /085[-\s]?4010650|06[-\s]?46011057|—|Eén bedrag na opname|Geen meerwerk|inclusief hoekprofielen, startlatten en afvoer van zaagresten|\b(Duafort|Canexel|Linerio|Wonderboard|Eko4u|Eko)\b/;

test("vinyplus brand page owns the term and dakranden stay a separate URL", () => {
  const story = getBrandStory("vinyplus");
  assert.ok(story);
  assert.equal(story.metaTitle, "VinyPlus gevelbekleding kopen | Panelen en profielen");
  assert.equal(story.absoluteTitle, true);
  assert.equal(story.heading, "VinyPlus gevelbekleding");
  assert.match(story.description, /rondkant, rabat, Quattro en Vario/);
  assert.match(story.lead, /\[VinyPlus boeidelen\]\(\/vinyplus-dakranden\/\)/);
  assert.match(story.sections.flatMap((section) => section.paragraphs).join(" "), /\[kunststof gevelbekleding\]\(\/\)/);
  assert.equal(lookupRedirect("/vinyplus").to, "/merken/vinyplus");
  assert.equal(lookupRedirect("/vinyplus").status, "301");
  assert.equal(lookupRedirect("/vinyplus-dakranden").status, "200");
  assert.equal(lookupRedirect("/vinyplus-dakranden").to, "/vinyplus-dakranden");
  assert.equal(lookupRedirect("/boeidelen/vinyplus").to, "/vinyplus-dakranden");
  assert.equal(lookupRedirect("/boeidelen/vinyplus").status, "301");
  assert.equal(lookupRedirect("/vinyplus-dakranden").to, "/vinyplus-dakranden");
  assert.equal(pageSeo.boeiVinyplus.title, "Vinyplus Dakranden | Kunststof-gevel.nl");
  assert.equal(pageSeo.boeiVinyplus.h1, "VinyPlus dakranden en boeidelen");
  assert.equal(VINYPLUS_DAKRAND_CANONICAL, "https://www.kunststof-gevel.nl/vinyplus-dakranden/");
  assert.equal(keepsTrailingSlash("/vinyplus-dakranden/"), true);
  for (const pathname of ["/vinyplus-dakranden", "/vinyplus-dakranden/"]) {
    const decision = resolveNavigation({ host: "www.kunststof-gevel.nl", pathname, search: "" });
    assert.equal(decision.action, "next", pathname);
  }
  const moved = resolveNavigation({ host: "www.kunststof-gevel.nl", pathname: "/boeidelen/vinyplus", search: "" });
  assert.equal(moved.action, "redirect");
  if (moved.action === "redirect") assert.equal(moved.pathname, "/vinyplus-dakranden");
  assert.equal(BANNED.test(story.lead), false);
});

test("zierer landing explains steenstrips on a caravan without invented specs", () => {
  const story = getLandingStory("zierer-steenstrips");
  assert.ok(story);
  const section = story.sections.find((item) => item.heading === "Steenstrips op een woonwagen");
  assert.ok(section);
  assert.equal(section.level ?? 2, 2);
  assert.equal(section.paragraphs.length, 1);
  const text = section.paragraphs.join(" ");
  assert.match(text, /stenen look zonder metselwerk/);
  assert.match(text, /licht van gewicht/);
  assert.equal(text.includes("€"), false);
  assert.equal(text.includes("—"), false);
  assert.equal(text.includes("–"), false);
});

test("the exact homepage anchor renders as a link to /", () => {
  const html = renderToStaticMarkup(
    createElement(RichText, { text: "staat bij [kunststof gevelbekleding](/) op de homepage." }),
  );
  assert.match(html, /href="\/"/);
  assert.match(html, />kunststof gevelbekleding</);
  assert.equal(html.includes("["), false);
});

test("homepage meta, canonical and category anchors use the head term", () => {
  assert.equal(homeTitle, "Kunststof gevelbekleding kopen | Kunststof-gevel.nl");
  assert.equal(homeCanonical, "https://www.kunststof-gevel.nl/");
  assert.equal(homeDescription, "Kunststof gevelbekleding van Keralit, VinyPlus en Eurotexx. Gratis kleurstaal, 10 jaar garantie, levering in max. 3 werkdagen. Bekijk alle gevelpanelen.");
  assert.match(homeSeoText, /circa €200 per m²/);
  assert.equal(BANNED.test(homeSeoText), false);

  const keralit = getLandingStory("keralit-gevelbekleding");
  const euro = getBrandStory("eurotexx");
  const viny = getBrandStory("vinyplus");
  const boei = getCategoryStory("dakranden");
  const gevel = getCategoryStory("gevelbekleding");
  const bank = getLandingStory("kunststof-vensterbank");
  assert.ok(keralit && euro && viny && boei && gevel && bank);
  const blobs = [keralit, euro, viny, boei, gevel, bank].map((item) => JSON.stringify(item));
  for (const blob of blobs) assert.match(blob, /\[kunststof gevelbekleding\]\(\/\)/);
  assert.equal(gevel.sections.some((section) => section.heading === "Kunststof gevelbekleding kopen"), false);
});

test("keralit landing keeps the head term and drops the november price list", () => {
  const story = getLandingStory("keralit-gevelbekleding");
  const brand = getBrandStory("keralit");
  assert.ok(story && brand);
  assert.equal(story.metaTitle, "Keralit gevelbekleding kopen | Planken, panelen, profielen");
  assert.equal(story.title, "Keralit gevelbekleding");
  assert.match(story.description, /kunststof Keralit/);
  assert.match(story.intro, /ook gezocht als kunststof Keralit/);
  assert.equal(/€\s?90/.test(JSON.stringify(story)), false);
  assert.equal(brand.metaTitle, "Keralit assortiment");
  assert.equal(brand.heading, "Keralit assortiment");
  assert.match(brand.lead, /\[Keralit gevelbekleding\]\(\/keralit-gevelbekleding\)/);
  assert.equal(brand.metaTitle.includes("Keralit gevelbekleding"), false);
  assert.equal(brand.heading.includes("gevelbekleding"), false);
});

test("vensterbank leads with the generic term and stays indoors", () => {
  const story = getLandingStory("kunststof-vensterbank");
  assert.ok(story);
  assert.equal(categoryPageSeo.vensterbanken.title, "Kunststof vensterbank | Overzet vensterbank voor binnen");
  assert.equal(story.title, "Kunststof vensterbank en overzet vensterbank voor binnen");
  assert.match(story.description, /overzet vensterbank kunststof/);
  assert.match(story.intro, /^Zoek je een kunststof vensterbank voor binnen/);
  assert.match(story.intro, /overzet vensterbank kunststof/);
  assert.match(story.intro, /niet als buitenbank/);
  const block = story.sections.find((section) => section.heading === "Kunststof vensterbank: overzet of vast");
  assert.match(block?.paragraphs[0] ?? "", /overzet vensterbank kunststof/);
  assert.equal(/\bbuiten\b/i.test(JSON.stringify(story).replace(/niet als buitenbank/gi, "")), false);
});

test("boeidelen intro and meta lead with the term and unipanel leaves the grid", () => {
  assert.equal(categoryPageSeo.dakranden.h1, "Kunststof boeidelen en dakranden");
  assert.match(categoryPageSeo.dakranden.description, /^Kunststof boeidelen/);
  assert.match(boeidelenIntro, /^Kunststof boeidelen zijn de planken/);
  assert.match(boeidelenIntro, /Montage door ons, indicatie circa €200 per m², altijd na een offerte op maat\./);
  assert.equal(/\bunipanel\b/i.test(boeidelenIntro), false);
  const products = [
    { brandSlug: "unipanel", name: "Unipanel bouwpaneel 610x16mm" },
    { brandSlug: "keralit", name: "Keralit dakrandpaneel" },
    { brandSlug: "milexx", name: "Milexx boeideel" },
  ];
  assert.deepEqual(
    withoutUnipanel(products).map((item) => item.brandSlug),
    ["keralit", "milexx"],
  );
  const boeidelenPage = readFileSync(new URL("../src/app/dakranden/page.tsx", import.meta.url), "utf8");
  const dakrandPage = readFileSync(new URL("../src/app/vinyplus-dakranden/page.tsx", import.meta.url), "utf8");
  const brandPage = readFileSync(new URL("../src/components/catalog/brand-listing.tsx", import.meta.url), "utf8");
  assert.match(boeidelenPage, /omitUnipanel/);
  assert.equal(dakrandPage.includes("omitUnipanel"), false);
  assert.equal(brandPage.includes("withoutUnipanel"), false);
  assert.equal(brandPage.includes("omitUnipanel"), false);
  const gevel = getCategoryStory("gevelbekleding");
  const price = gevel?.sections[0]?.paragraphs.join(" ") ?? "";
  assert.match(price, /circa €200 per m²/);
  assert.equal(/95 tot € 140/.test(price), false);
});
