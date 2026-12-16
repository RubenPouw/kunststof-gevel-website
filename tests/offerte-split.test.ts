import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { getBlogPost } from "../src/data/blog/posts.ts";
import { categoryStories } from "../src/data/seo/categories.ts";
import { MATERIAL_QUOTE_PATH, MONTAGE_REQUEST_PATH } from "../src/lib/montage-quote.ts";
import { materialIndicationPerM2, montageIndicationCopy } from "../src/lib/quote.ts";
import { homeSeoText } from "../src/lib/site.ts";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const banned = [
  "Eén bedrag na opname",
  "inclusief hoekprofielen, startlatten en afvoer van zaagresten",
  "Geen meerwerk",
  "\u2014",
];

test("de materiaalpagina noemt geen montageband en linkt naar de montage-aanvraag", () => {
  const page = read("src/app/offerte/page.tsx");
  const form = read("src/components/quote-form.tsx");
  assert.match(page, /Offerte voor materiaal/);
  assert.equal(page.includes("inclusief montage"), false);
  assert.equal(page.includes("95"), false);
  assert.equal(page.includes("140"), false);
  assert.match(page, /Liever met montage/);
  assert.match(page, /Vraag een montage-offerte aan/);
  assert.match(page, /MONTAGE_REQUEST_PATH/);
  assert.equal(MONTAGE_REQUEST_PATH, "/projecten#offerte");
  assert.match(page, new RegExp(`€ \\{materialIndicationPerM2\\.low\\}`));
  assert.equal(form.includes("Inclusief montage in de offerte"), false);
  assert.equal(form.includes("Uitvinken"), false);
  assert.equal(form.includes("Geen spam"), false);
  assert.match(form, /MaterialRequestNotice/);
  assert.match(form, /Liever bellen\?/);
  assert.match(form, /wantsMontage/);
  assert.match(form, /Liever met montage\? Vraag een montage-offerte aan/);
  for (const phrase of banned) {
    assert.equal(page.includes(phrase), false, phrase);
    assert.equal(form.includes(phrase), false, phrase);
  }
});

test("het montageformulier gebruikt de bestaande indicatie en linkt terug", () => {
  const card = read("src/components/montage-quote-card.tsx");
  const projecten = read("src/app/projecten/page.tsx");
  assert.equal(homeSeoText.includes(montageIndicationCopy), true);
  assert.match(card, /montageIndicationCopy/);
  assert.match(card, /Liever alleen materiaal/);
  assert.match(card, /Naar de materiaal-offerte/);
  assert.match(card, /MATERIAL_QUOTE_PATH/);
  assert.equal(MATERIAL_QUOTE_PATH, "/offerte");
  assert.equal(MONTAGE_REQUEST_PATH, "/projecten#offerte");
  assert.equal(card.includes("vinkje"), false);
  assert.equal(card.includes("95"), false);
  assert.equal(projecten.includes("vinkje"), false);
  assert.match(card, /Onze vakmensen monteren gevelbekleding en kozijnen\./);
  assert.equal(card.includes("(Cavemen)"), false);
  assert.match(projecten, /Zelf monteren of laten doen\?/);
  assert.match(projecten, /Montage door ons/);
  assert.equal(projecten.includes("Cavemen"), false);
  assert.match(projecten, /vrijblijvende prijs/);
  for (const phrase of banned) {
    assert.equal(card.includes(phrase), false, phrase);
    assert.equal(projecten.includes(phrase), false, phrase);
  }
});

test("de materiaalband komt uit de bestaande tekst, de 95-140 niet meer op de site", () => {
  const story = categoryStories.gevelbekleding.sections
    .flatMap((section) => section.paragraphs)
    .join("\n");
  assert.match(
    story,
    new RegExp(`€ ${materialIndicationPerM2.low} en € ${materialIndicationPerM2.high} per m² excl\\. btw`),
  );
  assert.match(story, /€ 78,65 en € 145,20 per m² incl\. btw/);
  const post = getBlogPost("wat-kost-kunststof-gevelbekleding");
  assert.ok(post);
  const text = JSON.stringify(post);
  assert.match(text, new RegExp(montageIndicationCopy.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.equal(text.includes("95"), false);
  assert.equal(text.includes("140"), false);
  const ui = [
    "src/app/offerte/page.tsx",
    "src/app/offerte/bedankt/page.tsx",
    "src/components/quote-form.tsx",
    "src/components/montage-quote-card.tsx",
    "src/app/projecten/page.tsx",
  ]
    .map(read)
    .join("\n");
  assert.equal(/95\s*[–-]\s*140|95 tot € 140|inclusief montage/.test(ui), false);
});
