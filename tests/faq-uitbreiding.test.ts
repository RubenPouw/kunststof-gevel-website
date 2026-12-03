import assert from "node:assert/strict";
import test from "node:test";

import { getBrandStory } from "../src/data/seo/brands.ts";
import { getCategoryStory } from "../src/data/seo/categories.ts";
import { getLandingStory } from "../src/data/seo/landings.ts";
import { faqJsonLd, faqPlainText } from "../src/lib/seo/schema.ts";
import { faqs } from "../src/lib/site.ts";

const BANNED = /\b(Duafort|Canexel|Linerio|Wonderboard|Eko4u|Eko|Unipanel)\b|085[-\s]?4010650|06[-\s]?46011057|—|–/;

function sentences(text: string) {
  return faqPlainText(text)
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function assertAnswer(label: string, answer: string) {
  assert.equal(BANNED.test(answer), false, label);
  const count = sentences(answer).length;
  assert.equal(count >= 3 && count <= 6, true, `${label} has ${count} sentences`);
}

test("homepage FAQ keeps the four sharpened questions and adds the general set", () => {
  assert.deepEqual(
    faqs.map((item) => item.q),
    [
      "Wat kost kunststof gevelbekleding per m², en wat zit in die prijs?",
      "Hoe lang gaat kunststof gevelbekleding mee, en welke garantie hoort erbij?",
      "Wat is het verschil tussen Keralit en VinyPlus?",
      "Wanneer kies je een overzet vensterbank en wanneer een vaste kunststof vensterbank?",
      "Is kunststof gevelbekleding onderhoudsvrij, en hoe maak ik het schoon?",
      "Kan ik kunststof gevelbekleding zelf monteren?",
      "Isoleert kunststof gevelbekleding?",
      "Heb ik een vergunning nodig voor kunststof gevelbekleding?",
      "Wat zijn de nadelen van kunststof gevelbekleding?",
    ],
  );
  for (const item of faqs) assertAnswer(item.q, item.a);
  const schema = faqJsonLd(faqs);
  assert.equal(schema?.["@type"], "FAQPage");
  assert.equal(schema?.mainEntity.length, faqs.length);
  schema?.mainEntity.forEach((entity, index) => {
    const item = faqs[index];
    assert.equal(entity.name, item?.q);
    assert.equal(entity.acceptedAnswer.text, faqPlainText(item?.a ?? ""));
  });
  const price = faqs[0]?.a ?? "";
  assert.match(price, /hele lengte, inclusief btw/);
  assert.match(price, /montage-offerte/);
  assert.equal(/€\s?\d/.test(price), false);
});

test("brand and category pages carry their own FAQ blocks", () => {
  const keralit = getLandingStory("keralit-gevelbekleding");
  const vinyplus = getBrandStory("vinyplus");
  const dakranden = getCategoryStory("dakranden");
  const plafonds = getCategoryStory("plafondpanelen");
  const bank = getLandingStory("kunststof-vensterbank");
  assert.ok(keralit && vinyplus && dakranden && plafonds && bank);

  const expected: [string, { q: string; a: string }[]][] = [
    [
      "keralit",
      [
        "Wat kost Keralit per m² of per meter?",
        "Welke Keralit kleuren zijn er?",
        "Hoe maak ik Keralit schoon?",
        "Hoeveel jaar garantie zit er op Keralit?",
        "Isoleert Keralit?",
      ].map((q) => {
        const item = keralit.faqs.find((faq) => faq.q === q);
        assert.ok(item, q);
        return item;
      }),
    ],
    [
      "vinyplus",
      ["Kan VinyPlus ook diagonaal gemonteerd worden?", "Hoe maak ik VinyPlus schoon?"].map((q) => {
        const item = vinyplus.faqs.find((faq) => faq.q === q);
        assert.ok(item, q);
        return item;
      }),
    ],
    [
      "dakranden",
      [
        "Wat zijn boeidelen?",
        "Wat kost het om boeidelen te vervangen?",
        "Kan ik kunststof boeidelen zelf monteren, of beter laten plaatsen?",
      ].map((q) => {
        const item = dakranden.faqs.find((faq) => faq.q === q);
        assert.ok(item, q);
        return item;
      }),
    ],
    [
      "plafonds",
      ["Zijn kunststof plafondpanelen geschikt voor de badkamer?"].map((q) => {
        const item = plafonds.faqs.find((faq) => faq.q === q);
        assert.ok(item, q);
        return item;
      }),
    ],
    [
      "vensterbank",
      [
        "Wanneer kies je een overzet vensterbank en wanneer een vaste kunststof vensterbank?",
        "Kan ik een overzet vensterbank zelf monteren, en hoe meet ik hem?",
      ].map((q) => {
        const item = bank.faqs.find((faq) => faq.q === q);
        assert.ok(item, q);
        return item;
      }),
    ],
  ];

  for (const [label, items] of expected) {
    for (const item of items) assertAnswer(`${label}: ${item.q}`, item.a);
    const schema = faqJsonLd(items);
    schema?.mainEntity.forEach((entity, index) => {
      assert.equal(entity.acceptedAnswer.text, faqPlainText(items[index]?.a ?? ""));
    });
  }

  assert.match(keralit.faqs.find((faq) => faq.q.startsWith("Wat kost Keralit"))?.a ?? "", /hele lengte, inclusief btw/);
  assert.match(dakranden.faqs.find((faq) => faq.q.startsWith("Wat kost het om boeidelen"))?.a ?? "", /montage-offerte/);
  assert.equal(/€\s?\d/.test(dakranden.faqs.map((faq) => faq.a).join(" ")), false);
  assert.match(keralit.faqs.find((faq) => faq.q.startsWith("Hoeveel jaar"))?.a ?? "", /volgens de fabrikant/i);
  assert.match(vinyplus.faqs.find((faq) => faq.q.startsWith("Kan VinyPlus"))?.a ?? "", /fabrikant/);
  const indoors = JSON.stringify(bank).replace(/niet als buitenbank/gi, "");
  assert.equal(/buiten/i.test(indoors), false);
  assert.equal(bank.faqs.some((faq) => faq.q === "Kan ik een overzet vensterbank buiten gebruiken?"), false);
});
