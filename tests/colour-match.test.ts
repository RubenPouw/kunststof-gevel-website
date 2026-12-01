import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { projects } from "../src/data/projects.ts";
import { projectShop } from "../src/data/project-shop.ts";
import { toepassingen } from "../src/data/toepassingen.ts";
import { staticProducts } from "../src/lib/catalog/static.ts";
import {
  accessoryRole,
  coloursEqual,
  companionsByRole,
  isUniversalColour,
  matchAccessories,
  piecesPerPack,
} from "../src/lib/facade/match.ts";
import { site } from "../src/lib/site.ts";

const product = (slug: string) => {
  const found = staticProducts.find((item) => item.slug === slug);
  assert.ok(found, slug);
  return found;
};

test("colour equality does not guess a nearby decor", () => {
  assert.equal(coloursEqual("Antraciet", "Antraciet"), true);
  assert.equal(coloursEqual("Antraciet", "Antraciet RAL 7016"), true);
  assert.equal(coloursEqual("Crème", "Creme"), true);
  assert.equal(coloursEqual("Houtlook", "Vergrijsd eiken"), false);
  assert.equal(coloursEqual("Turner eiken", "Vergrijsd eiken"), false);
  assert.equal(coloursEqual("Turners eiken shadow", "Antraciet"), false);
  assert.equal(isUniversalColour("RVS"), true);
  assert.equal(isUniversalColour("Standaard"), true);
  assert.equal(isUniversalColour("Transparant"), true);
  assert.equal(isUniversalColour("Antraciet"), false);
});

test("a Keralit panel pulls same-colour profiles and skips the wrong width", () => {
  const panel = product("keralit-sponning-143");
  const matched = matchAccessories(panel, staticProducts, "Antraciet");
  const byRole = Object.fromEntries(matched.map((item) => [item.role, item.product.slug]));
  assert.equal(byRole.begin, "keralit-startprofiel-horizontaal-22");
  assert.equal(byRole.eind, "keralit-eindprofiel-17");
  assert.equal(byRole.hoek, "keralit-basis-uitwendig-hoekprofiel");
  assert.equal(byRole.sluit, "keralit-verbindstuk-143");
  assert.equal(byRole.schroef, "keralit-schroeven-30");
  assert.equal(byRole.reiniger, "keralit-reiniger");
  assert.equal(matched.every((item) => item.product.brandSlug === "keralit"), true);
  assert.equal(matched.some((item) => item.product.slug.includes("dakrand")), false);
  assert.equal(matched.some((item) => item.product.slug.includes("eindkap")), false);
  for (const item of matched) {
    if (item.role === "schroef" || item.role === "reiniger") continue;
    assert.equal(item.sameColour, true, item.role);
    assert.equal(coloursEqual(item.variant.colorName, "Antraciet"), true);
  }

  const wrongWidth = matchAccessories(product("keralit-sponning-190"), staticProducts, "Antraciet");
  assert.equal(wrongWidth.some((item) => item.product.slug === "keralit-verbindstuk-143"), false);

  const unknown = matchAccessories(panel, staticProducts, "Houtlook");
  assert.equal(unknown.some((item) => item.role === "begin"), false);
  assert.equal(unknown.some((item) => item.role === "schroef"), true);
  assert.equal(piecesPerPack(product("keralit-schroeven-30"), 200), 200);
});

test("dakrand, Profex and other brands stay on their own line and colour", () => {
  const dakrand = matchAccessories(product("keralit-dakrand-paneel-200"), staticProducts, "Antraciet");
  const dakRoles = Object.fromEntries(dakrand.map((item) => [item.role, item.product.slug]));
  assert.equal(dakRoles.eind, "keralit-dakrand-eindprofiel-10mm");
  assert.equal(dakRoles.begin, "keralit-dakrand-montage-profiel-10mm");
  assert.equal(dakRoles.sluit, "keralit-h-verbindingprofiel-10mm");
  assert.equal(dakrand.some((item) => item.product.slug === "keralit-eindprofiel-17"), false);

  const profex = matchAccessories(product("profex-dubbel-rabat-300"), staticProducts, "Wit");
  const profexRoles = Object.fromEntries(profex.map((item) => [item.role, item]));
  assert.equal(profexRoles.begin?.product.slug, "profex-startprofiel-3m");
  assert.equal(profexRoles.begin?.sameColour, false);
  assert.equal(isUniversalColour(profexRoles.begin?.variant.colorName ?? ""), true);
  assert.equal(profexRoles.sluit?.product.slug, "profex-stootvoeg-dubbel-rabat");
  assert.equal(profex.some((item) => item.product.slug.includes("velling")), false);

  const viny = matchAccessories(product("vinyplus-quattro-299"), staticProducts, "Antraciet");
  assert.equal(viny.every((item) => item.product.brandSlug === "vinyplus"), true);
  assert.equal(viny.some((item) => item.product.brandSlug === "keralit"), false);

  const roles = companionsByRole(product("vinyplus-quattro-299"), staticProducts).map((item) => item.role);
  assert.equal(roles.includes("eind"), true);
  assert.equal(accessoryRole("Keralit eindkap voor uitwendig hoekprofiel"), null);
});

test("project colours stay empty until a catalog name exists", () => {
  assert.deepEqual(Object.keys(projectShop).sort(), projects.map((project) => project.slug).sort());
  for (const project of projects) {
    const shop = projectShop[project.slug];
    assert.ok(shop, project.slug);
    assert.equal(shop.colorName, null, project.slug);
    assert.match(shop.colourTodo, /^TODO:/);
  }
});

test("visible upsell copy keeps the house phone and skips retired brands", () => {
  const advice = readFileSync(new URL("../src/components/catalog/advice-block.tsx", import.meta.url), "utf8");
  assert.match(advice, /WhatsApp \$\{site\.whatsapp\.replace\("https:\/\/wa\.me\/", "\+"\)\}/);
  assert.equal(site.whatsapp, "https://wa.me/31613639368");
  assert.equal(site.phone, "030 227 1397");
  const files = [
    "../src/components/catalog/advice-block.tsx",
    "../src/components/catalog/complete-facade.tsx",
    "../src/components/facade/gevel-compleet-flow.tsx",
    "../src/components/facade/plane-sketch.tsx",
    "../src/lib/facade/copy.ts",
    "../src/app/gevel-compleet/page.tsx",
    "../src/components/catalog/forget-drawer.tsx",
    "../src/components/catalog/matching-accessories.tsx",
    "../src/data/toepassingen.ts",
    "../src/app/hulpstukken/page.tsx",
    "../src/app/toepassingen/[slug]/page.tsx",
  ];
  const banned = /duafort|canexel|linerio|wonderboard|\beko\b|085[\s-]?4010650|06[\s-]?46011057|—|–/i;
  for (const file of files) {
    const source = readFileSync(new URL(file, import.meta.url), "utf8");
    assert.equal(banned.test(source), false, file);
  }
  const copy = JSON.stringify(toepassingen);
  assert.equal(copy.includes("—"), false);
  assert.match(copy, /profex/i);
});
