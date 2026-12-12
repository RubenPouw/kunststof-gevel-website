import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { RichText } from "../src/components/seo/article.tsx";

import { getBlogPost } from "../src/data/blog/posts.ts";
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
  assert.match(homeSeoText, /^Kunststof gevelbekleding hoef je nooit meer te schilderen\./);
  assert.match(homeSeoText, /max\. 3 werkdagen/);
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
  assert.equal(story.metaTitle, "Keralit gevelbekleding kopen | Sponning en potdeksel");
  assert.equal(story.title, "Keralit gevelbekleding kopen");
  assert.match(story.description, /kunststof Keralit/);
  assert.match(story.intro, /^Keralit gevelbekleding geeft je gevel de uitstraling van hout/);
  assert.match(story.intro, /max\. 3 werkdagen/);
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
  assert.equal(categoryPageSeo.vensterbanken.title, "Kunststof vensterbank binnen | Overzet vensterbank");
  assert.equal(story.title, "Kunststof vensterbank voor binnen, ook als overzet vensterbank");
  assert.match(story.description, /overzet vensterbank kunststof/);
  assert.match(story.intro, /^Een kunststof vensterbank voor binnen is onderhoudsarm/);
  assert.match(story.intro, /overzet vensterbank/);
  assert.match(story.intro, /380 mm/);
  assert.match(story.intro, /bedoeld voor binnen/);
  assert.equal(/milin/i.test(story.intro), false);
  const zelf = story.faqs.find((faq) => faq.q.includes("zelf monteren"));
  assert.ok(zelf);
  assert.match(zelf.a, /montage door ons/);
  assert.equal(/€/.test(zelf.a), false);
  assert.equal(/cavemen/i.test(zelf.a), false);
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

test("competing blogs keep one homepage anchor and the new focus titles", () => {
  const homeAnchors = (blob: string) => blob.match(/\[kunststof gevelbekleding\]\(\/\)/g)?.length ?? 0;
  const cases: Array<{ slug: string; title: string; h1: string }> = [
    {
      slug: "wat-kost-kunststof-gevelbekleding",
      title: "Gevelbekleding kosten per m²: waar hangt de prijs van af?",
      h1: "Kunststof gevelbekleding prijzen: waar hangt de prijs van af?",
    },
    {
      slug: "kunststof-gevelbekleding-kiezen",
      title: "Gevelbekleding kiezen: 7 punten checklist",
      h1: "Gevelbekleding kiezen: 7 punten checklist",
    },
    {
      slug: "keralit-of-vinyplus",
      title: "Keralit of een ander merk? Zo kies je goed",
      h1: "Keralit of VinyPlus: zo kies je goed",
    },
    {
      slug: "vinyplus-quattro",
      title: "VinyPlus Quattro",
      h1: "VinyPlus Quattro",
    },
    {
      slug: "vinyplus-turners-eiken",
      title: "VinyPlus Turners eiken",
      h1: "VinyPlus Turners eiken",
    },
    {
      slug: "keralit-sponningdeel-167",
      title: "Keralit sponningdeel 167 mm",
      h1: "Keralit sponningdeel 167 mm",
    },
  ];
  for (const item of cases) {
    const post = getBlogPost(item.slug);
    assert.ok(post, item.slug);
    if (!post) continue;
    assert.equal(post.documentTitle ?? post.title, item.title, item.slug);
    assert.equal(post.h1 ?? post.title, item.h1, item.slug);
    const blob = JSON.stringify(post);
    assert.equal(homeAnchors(blob), 1, item.slug);
    assert.equal(blob.includes("—"), false, item.slug);
    assert.equal(/085[-\s]?4010650|06[-\s]?46011057/.test(blob), false, item.slug);
  }
  const euro = getBrandStory("eurotexx");
  const kerra = getBrandStory("kerrafront");
  assert.equal(homeAnchors(JSON.stringify(euro)), 1);
  assert.equal(homeAnchors(JSON.stringify(kerra)), 1);
  assert.match(euro?.sections[0]?.paragraphs[0] ?? "", /Eurotexx is een van de merken binnen onze \[kunststof gevelbekleding\]\(\/\)/);
  assert.match(kerra?.sections[0]?.paragraphs[0] ?? "", /Kerrafront is een van de merken binnen onze \[kunststof gevelbekleding\]\(\/\)/);
});
