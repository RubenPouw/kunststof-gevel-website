import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { hubCopy } from "../src/lib/kozijnen/content.ts";
import { articles, getArticle } from "../src/lib/kozijnen/kennis.ts";
import { STEPS } from "../src/lib/kozijnen/model.ts";
import { isKozijnSection, uspBySection, uspForMobile, uspForPath, uspMobileValue } from "../src/lib/usp.ts";

const KOZIJN_PATHS = [
  "/kunststof-kozijnen",
  "/kunststof-kozijnen/",
  "/kunststof-kozijnen/ramen",
  "/kunststof-kozijnen/ramen/draaikiepraam",
  "/kunststof-kozijnen/schuifpuien/schuifpui-2-delig",
  "/kunststof-kozijnen/deuren/tuindeur",
  "/kunststof-kozijnen/kennisbank",
  "/kunststof-kozijnen/kennisbank/montage",
  "/kunststof-kozijnen/kennisbank/hoe-moet-je-meten/formulier",
  "/ramen/draaikiepraam",
  "/schuifpuien/schuifpui-2-delig",
  "/deuren/tuindeur",
  "/kennisbank/montage",
  "/kozijnen",
];

function line(items: readonly { k: string; v: string }[]) {
  return items.map((item) => `${item.k} ${item.v}`).join(" | ");
}

test("kozijn routes get the kozijn bar, the shop bar keeps shipping and colour guarantee", () => {
  for (const path of KOZIJN_PATHS) {
    assert.equal(isKozijnSection(path), true, path);
    const text = line(uspForPath(path));
    assert.equal(text, line(uspBySection.kozijnen));
    assert.equal(/montage/i.test(text), false, text);
    assert.equal(/garantie/i.test(text), false, text);
    assert.equal(/voorraad/i.test(text), false, text);
  }
  const shop = line(uspForPath("/gevelbekleding"));
  assert.equal(
    shop,
    "Gratis verzending vanaf €499 binnen Nederland | Afhalen uit voorraad mogelijk | 10 jaar garantie op kleur | Showroom op afspraak in Hedel",
  );
  assert.equal(/Montage via offerte/.test(shop), false);
  assert.equal(line(uspForPath("/")), line(uspBySection.site));
  assert.equal(line(uspForPath("/offerte")), line(uspBySection.site));
  assert.equal(
    line(uspForPath("/kunststof-gevelbekleding-belgie")),
    "Levering in België op aanvraag | Afhalen uit voorraad mogelijk | 10 jaar garantie op kleur | Showroom op afspraak in Hedel",
  );
  assert.equal(line(uspForPath("/kunststof-gevelbekleding-belgie")).includes("499"), false);
  assert.equal(line(uspForPath("/kunststof-gevelbekleding-belgie/")).includes("Gratis verzending"), false);
  assert.match(line(uspBySection.kozijnen), /Aluplast kozijnen op maat/);
  assert.match(line(uspBySection.kozijnen), /Werktekening met maten/);
  assert.match(line(uspBySection.kozijnen), /Meerdere kozijnen in één offertemand/);
  assert.match(line(uspBySection.kozijnen), /Duidelijke meetinstructie/);
});

test("mobile USP bar shows only the shipping line and keeps it on one line", () => {
  assert.equal(
    line(uspForMobile(uspForPath("/"))),
    "Gratis verzending vanaf €499 binnen Nederland",
  );
  const shipping = uspBySection.site[0];
  assert.ok(shipping);
  assert.equal(uspMobileValue(shipping), "vanaf €499");
  assert.equal(
    uspMobileValue({ k: "Gratis verzending", v: "vanaf €412 excl. btw" }),
    "vanaf €412 excl. btw",
  );
  assert.equal(
    uspMobileValue({ k: "Gratis verzending", v: "vanaf €412 excl. btw binnen Nederland" }),
    "vanaf €412 excl. btw",
  );
  assert.equal(
    line(uspForMobile(uspForPath("/kunststof-gevelbekleding-belgie"))),
    "Levering in België op aanvraag | 10 jaar garantie op kleur",
  );
  assert.equal(line(uspForMobile(uspForPath("/kunststof-gevelbekleding-belgie/"))).includes("Gratis verzending"), false);
  assert.equal(/afhalen uit voorraad/i.test(line(uspForMobile(uspBySection.site))), false);
  assert.equal(/afhalen uit voorraad/i.test(line(uspForMobile(uspBySection.belgie))), false);
  assert.equal(/10 jaar/i.test(line(uspForMobile(uspBySection.site))), false);
  assert.equal(/showroom/i.test(line(uspForMobile(uspBySection.site))), false);
  assert.equal(uspForMobile(uspForPath("/")).length, 1);
  assert.equal(uspForMobile(uspForPath("/kunststof-gevelbekleding-belgie")).length, 2);
  assert.equal(uspForPath("/").length, 4);
  assert.equal(uspForPath("/kunststof-gevelbekleding-belgie").length, 4);
  assert.equal(
    line(uspForMobile(uspForPath("/kunststof-kozijnen"))),
    "Aluplast kozijnen op maat | Werktekening met maten",
  );

  const strip = readFileSync(new URL("../src/components/brand/facts-strip.tsx", import.meta.url), "utf8");
  assert.match(strip, /uspMobileValue/);
  assert.match(strip, /md:hidden/);
  assert.match(strip, /h-10/);
  assert.match(strip, /4000/);
  assert.match(strip, /prefers-reduced-motion/);
  assert.match(strip, /font-bold/);
  assert.equal(strip.includes('pathname === "/"'), false);
  assert.equal(strip.includes("\u2014") || strip.includes("\u2013"), false);
});

test("kozijn copy offers montage without promising a survey or removal", () => {
  const article = getArticle("montage");
  assert.ok(article);
  assert.equal(article.title, "Kozijnen plaatsen: zelf of laten monteren");
  assert.match(article.description, /Vraag een offerte aan\.$/);
  const montage = JSON.stringify(article);
  assert.match(montage, /Montage door ons/);
  assert.equal(/\bCavemen\b/.test(montage), false);
  assert.match(montage, /U meet zelf/);
  assert.match(montage, /geen standaardbelofte/);
  assert.equal(/monteren niet|plaatsen het niet|nemen het oude kozijn niet mee|wij komen inmeten/i.test(montage), false);

  const measure = hubCopy.faqs.find((item) => item.q === "Meten jullie kunststof kozijnen in?");
  assert.ok(measure);
  assert.match(measure.a, /U meet zelf/);
  assert.match(measure.a, /Montage door ons/);
  assert.equal(/monteren kozijnen niet|opname/i.test(measure.a), false);

  const extra = STEPS.find((step) => step.id === "extra");
  assert.ok(extra);
  assert.equal(/Montage vraagt u apart/i.test(extra.hint), false);
  assert.match(extra.hint, /leveren/);
  assert.match(extra.hint, /montage door ons/);
  assert.equal(extra.article, "montage");

  const place = articles.flatMap((item) => item.faqs).find((item) => item.q === "Plaatsen jullie ook?");
  assert.ok(place);
  assert.match(place.a, /^Ja, montage door ons/);
  assert.match(place.a, /offerte/);

  const blob = [
    JSON.stringify(hubCopy),
    JSON.stringify(articles),
    readFileSync(new URL("../src/app/kunststof-kozijnen/kennisbank/page.tsx", import.meta.url), "utf8"),
  ].join("\n");
  assert.equal(/uit voorraad|kleurgarantie|garantie op kleur|10 jaar garantie/i.test(blob), false);
  assert.equal(/\d+\s*(werk)?dag/i.test(blob), false);
});
