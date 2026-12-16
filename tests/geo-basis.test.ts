import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { AntwoordArticle } from "../src/components/antwoord/antwoord-article.tsx";
import { voorbeeldAntwoord } from "../src/data/antwoord/voorbeeld.ts";
import { getPublishedAntwoordPage, listPublishedAntwoordPages } from "../src/data/antwoord/pages.ts";
import { getBlogPost } from "../src/data/blog/posts.ts";
import { getCategoryStory } from "../src/data/seo/categories.ts";
import { getDefaultVariant } from "../src/lib/catalog/helpers.ts";
import { staticProducts } from "../src/lib/catalog/static.ts";
import type { Product } from "../src/lib/catalog/types.ts";
import { MONTAGE_INDICATION_PHRASE } from "../src/lib/cart-montage-request.ts";
import { llmsTxt } from "../src/lib/seo/llms.ts";
import { AI_CRAWLERS, ROBOTS_DISALLOW, robotsPolicy } from "../src/lib/seo/robots-policy.ts";
import {
  catalogSku,
  faqJsonLd,
  faqPlainText,
  organizationJsonLd,
  productJsonLd,
  productSchemaErrors,
} from "../src/lib/seo/schema.ts";
import { site } from "../src/lib/site.ts";

const BANNED = [/eko4u/i, /\beko\b/i, /duafort/i, /canexel/i, /linerio/i, /wonderboard/i, /cavemen/i, /—/, /085-4010650/, /06-46011057/];

function parseJsonLd(data: unknown) {
  const text = JSON.stringify(data);
  const parsed = JSON.parse(text) as Record<string, unknown>;
  assert.equal(parsed["@context"], "https://schema.org");
  assert.ok(parsed["@type"]);
  assert.equal(text.includes("undefined"), false);
  return parsed;
}

test("organization schema names the company, the site, the logo and the registry ids", () => {
  const data = parseJsonLd(organizationJsonLd());
  const types = data["@type"];
  assert.ok(Array.isArray(types) && types.includes("Organization"));
  assert.equal(data.name, "kunststof-gevel.nl");
  assert.equal(data.legalName, "Pouw Online Group B.V.");
  assert.equal(data.alternateName, "Pouw Online Group");
  assert.equal(data.url, "https://www.kunststof-gevel.nl/");
  assert.equal(data.telephone, "+31302271397");
  assert.equal(data.vatID, "NL856594842B01");
  assert.equal(data.taxID, "66527376");
  const identifier = data.identifier as { name?: string; value?: string };
  assert.equal(identifier.name, "KvK");
  assert.equal(identifier.value, "66527376");
  const logo = data.logo as { url?: string };
  assert.equal(logo.url, "https://www.kunststof-gevel.nl/brand/logo-primary.svg");
  assert.equal(JSON.stringify(data).includes("—"), false);
});

test("product schema uses a Shopify price in EUR, the same stock signal as the feed, and skips invented skus", () => {
  const base = staticProducts.find((item) => item.slug === "keralit-sponning-143");
  assert.ok(base);
  const shopify = {
    ...base,
    source: "shopify" as const,
    priceBasis: "length-incl" as const,
    variants: base.variants.map((variant, index) => ({
      ...variant,
      sku: index === 0 ? "" : variant.sku,
      skuFromCatalog: index === 0 ? false : true,
    })),
  } satisfies Product;
  const data = productJsonLd(shopify, "Gevelbekleding", { includeBrand: true });
  parseJsonLd(data);
  assert.deepEqual(productSchemaErrors(data, `/producten/${shopify.slug}`), []);
  const chosen = getDefaultVariant(shopify);
  const offers = data.offers as { price: string; priceCurrency: string; availability?: string };
  assert.equal(offers.priceCurrency, "EUR");
  assert.equal(offers.price, chosen.price.toFixed(2));
  assert.equal(
    offers.availability,
    chosen.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
  );
  assert.equal(data.sku, undefined);
  const brand = data.brand as { name: string };
  assert.equal(brand.name, shopify.brand);

  const hiddenBrand = productJsonLd(shopify, "Gevelbekleding", { includeBrand: false });
  assert.equal("brand" in hiddenBrand, false);

  const fallback = productJsonLd(base, "Gevelbekleding");
  assert.equal(fallback.offers, undefined);
  assert.equal(JSON.stringify(fallback).includes("availability"), false);
  assert.equal(catalogSku(base, { sku: `${base.slug.toUpperCase()}-1` }), undefined);
  assert.equal(catalogSku(base, { sku: "28140160", skuFromCatalog: true }), "28140160");
});

test("category FAQ schema matches the visible questions and plain answers", () => {
  const story = getCategoryStory("dakranden");
  assert.ok(story);
  assert.ok(story.faqs.length > 0);
  const schema = faqJsonLd(story.faqs);
  assert.ok(schema);
  parseJsonLd(schema);
  assert.equal(schema.mainEntity.length, story.faqs.length);
  story.faqs.forEach((faq, index) => {
    const entity = schema.mainEntity[index];
    assert.equal(entity?.name, faq.q);
    assert.equal(entity?.acceptedAnswer.text, faqPlainText(faq.a));
    assert.equal(entity?.acceptedAnswer.text.includes("]("), false);
  });
  const article = readFileSync(new URL("../src/components/seo/article.tsx", import.meta.url), "utf8");
  assert.match(article, /faqJsonLd\(faqs\)/);
  assert.match(article, /<RichText text=\{faq\.a\} \/>/);
});

test("production robots allow the AI crawlers and keep the private paths, preview does not change", () => {
  const production = robotsPolicy("www.kunststof-gevel.nl");
  assert.equal(production.sitemap, "https://www.kunststof-gevel.nl/sitemap.xml");
  assert.ok(Array.isArray(production.rules));
  const rules = production.rules as { userAgent: string; allow?: string; disallow?: string[] }[];
  assert.deepEqual(
    rules.map((rule) => rule.userAgent),
    ["*", ...AI_CRAWLERS],
  );
  for (const rule of rules) {
    assert.equal(rule.allow, "/");
    assert.deepEqual(rule.disallow, [...ROBOTS_DISALLOW]);
  }
  assert.ok(ROBOTS_DISALLOW.includes("/afrekenen"));
  assert.ok(ROBOTS_DISALLOW.includes("/account"));
  assert.ok(ROBOTS_DISALLOW.includes("/api/"));

  const preview = robotsPolicy("kunststofgevel-website.onrender.com");
  const previewRule = preview.rules as { userAgent: string; allow?: string; disallow?: string[] };
  assert.equal(Array.isArray(preview.rules), false);
  assert.equal(previewRule.userAgent, "*");
  assert.equal(previewRule.allow, "/");
  assert.deepEqual(previewRule.disallow, [...ROBOTS_DISALLOW]);
  assert.equal(preview.sitemap, production.sitemap);

  const proxy = readFileSync(new URL("../src/proxy.ts", import.meta.url), "utf8");
  assert.match(proxy, /X-Robots-Tag", "noindex, nofollow"/);
});

test("llms.txt links existing canonical pages and the montage sentence", () => {
  const text = llmsTxt();
  assert.match(text, /^# kunststof-gevel\.nl\n\n> /);
  assert.match(text, new RegExp(MONTAGE_INDICATION_PHRASE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  const links = [
    "https://www.kunststof-gevel.nl/gevelbekleding",
    "https://www.kunststof-gevel.nl/plafondpanelen",
    "https://www.kunststof-gevel.nl/boeidelen",
    "https://www.kunststof-gevel.nl/hpl-plaat",
    "https://www.kunststof-gevel.nl/sandwichpanelen",
    "https://www.kunststof-gevel.nl/kunststof-kozijnen",
    "https://www.kunststof-gevel.nl/blog/wat-kost-kunststof-gevelbekleding",
    "https://www.kunststof-gevel.nl/blog/montage-kunststof-gevelbekleding",
    "https://www.kunststof-gevel.nl/offerte-montage",
    "https://www.kunststof-gevel.nl/staalaanvraag",
    "https://www.kunststof-gevel.nl/contact",
  ];
  for (const link of links) assert.match(text, new RegExp(link.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.equal(text.includes("onrender.com"), false);
  assert.ok(getBlogPost("wat-kost-kunststof-gevelbekleding"));
  assert.ok(getBlogPost("montage-kunststof-gevelbekleding"));
  assert.equal(site.origin, "https://www.kunststof-gevel.nl");
  for (const banned of BANNED) assert.equal(banned.test(text), false, String(banned));
});

test("the answer placeholder is not published and its FAQ matches the visible copy", () => {
  assert.equal(voorbeeldAntwoord.published, false);
  assert.equal(voorbeeldAntwoord.answer.length >= 2 && voorbeeldAntwoord.answer.length <= 3, true);
  assert.equal(getPublishedAntwoordPage(voorbeeldAntwoord.slug), null);
  assert.equal(listPublishedAntwoordPages().length, 0);
  assert.equal(/€\s*\d/.test(JSON.stringify(voorbeeldAntwoord)), false);

  const html = renderToStaticMarkup(createElement(AntwoordArticle, { page: voorbeeldAntwoord }));
  const schema = faqJsonLd(voorbeeldAntwoord.faqs);
  assert.ok(schema);
  parseJsonLd(schema);
  for (const faq of voorbeeldAntwoord.faqs) {
    assert.match(html, new RegExp(faq.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.equal(schema.mainEntity.find((item) => item.name === faq.q)?.acceptedAnswer.text, faqPlainText(faq.a));
  }
  assert.match(html, /"@type":"FAQPage"/);

  const route = readFileSync(new URL("../src/app/antwoord/[slug]/page.tsx", import.meta.url), "utf8");
  assert.match(route, /notFound\(\)/);
  assert.match(route, /index: false/);
  const sitemap = readFileSync(new URL("../src/app/sitemap.ts", import.meta.url), "utf8");
  assert.match(sitemap, /listPublishedAntwoordPages\(\)/);
  assert.equal(sitemap.includes(voorbeeldAntwoord.slug), false);

  const blob = JSON.stringify(voorbeeldAntwoord) + readFileSync(new URL("../src/data/antwoord/README.md", import.meta.url), "utf8");
  for (const banned of BANNED) assert.equal(banned.test(blob), false, String(banned));
});
