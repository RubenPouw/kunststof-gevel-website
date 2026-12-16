import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { publicProductSlug } from "../src/lib/catalog/dedupe.ts";
import { lookupRedirect, redirectRows, resolveNavigation } from "../src/lib/seo/redirects.ts";
import duplicatePublicSlugs from "../data/seo/duplicate-public-slugs.json" with { type: "json" };

test("every crawled URL is a one-hop redirect or the same canonical URL", () => {
  const csv = readFileSync(new URL("../data/seo/redirects.csv", import.meta.url), "utf8");
  const lines = csv.trim().split("\n").slice(1);
  assert.equal(lines.length, redirectRows.length);

  const targets = new Map(redirectRows.map((row) => [row.from, row.to.split("?")[0]]));
  for (const row of redirectRows) {
    const found = lookupRedirect(row.from);
    if (/\/producten\/[^/]*(linerio|wonderboard)/i.test(row.from)) {
      assert.equal(found.status, "301", row.from);
      assert.equal(found.to, "/gevelbekleding", row.from);
      assert.equal(lookupRedirect("/gevelbekleding").status, "200", row.from);
      continue;
    }
    assert.equal(found.to, row.to, row.from);
    assert.equal(found.status, row.status);
    const destination = row.to.split("?")[0];
    if (destination !== row.from && targets.has(destination)) {
      assert.equal(targets.get(destination), destination, `chain via ${row.from}`);
    }
    if (destination === "/") assert.ok(row.from === "/" || row.from === "/kunststof-gevelbekleding", row.from);
  }
});

test("old nested and woonwagen urls 301 in one hop", () => {
  const pairs = [
    ["/steenstrips-woonwagen", "/zierer-steenstrips"],
    ["/steenstrips-woonwagen/", "/zierer-steenstrips"],
    ["/gevelbekleding/kunststof-gevelbekleding", "/gevelbekleding"],
    ["/gevelbekleding/kunststof-gevelbekleding/", "/gevelbekleding"],
    ["/kunststof-gevelbekleding/keralit-gevelbekleding", "/keralit-gevelbekleding"],
    ["/kunststof-gevelbekleding/keralit-gevelbekleding/", "/keralit-gevelbekleding"],
  ];
  for (const [from, to] of pairs) {
    const row = lookupRedirect(from);
    assert.equal(row.status, "301", from);
    assert.equal(row.to, to, from);
    const again = lookupRedirect(to);
    assert.equal(again.status, "200", to);
    assert.equal(again.to, to, to);
    const decision = resolveNavigation({
      host: "www.kunststof-gevel.nl",
      pathname: from,
      search: "",
    });
    assert.equal(decision.action, "redirect", from);
    if (decision.action !== "redirect") continue;
    assert.equal(decision.pathname, to, from);
    assert.equal(decision.host, null, from);
  }
});

test("dakkapel renovatie redirects to the blog in one hop", () => {
  for (const path of ["/dakkapel-renovatie", "/dakkapel-renovatie/"]) {
    const row = lookupRedirect(path);
    assert.equal(row.status, "308", path);
    assert.equal(row.to, "/blog/dakkapel-renovatie", path);
    const decision = resolveNavigation({
      host: "www.kunststof-gevel.nl",
      pathname: path,
      search: "",
    });
    assert.equal(decision.action, "redirect", path);
    if (decision.action !== "redirect") continue;
    assert.equal(decision.pathname, "/blog/dakkapel-renovatie", path);
    assert.equal(decision.host, null, path);
  }

  const apex = resolveNavigation({
    host: "kunststof-gevel.nl",
    pathname: "/dakkapel-renovatie/",
    search: "",
  });
  assert.equal(apex.action, "redirect");
  if (apex.action !== "redirect") return;
  assert.equal(apex.pathname, "/blog/dakkapel-renovatie");
  assert.equal(apex.host, "www.kunststof-gevel.nl");
  assert.equal(lookupRedirect("/blog/dakkapel-renovatie").status, "200");
});

test("trailing slash and apex host collapse in one redirect", () => {
  const decision = resolveNavigation({
    host: "kunststof-gevel.nl",
    pathname: "/webshop/",
    search: "",
  });
  assert.equal(decision.action, "redirect");
  if (decision.action !== "redirect") return;
  assert.equal(decision.pathname, "/gevelbekleding");
  assert.equal(decision.host, "www.kunststof-gevel.nl");
  assert.equal(decision.noindex, false);
});

test("preview host stays on that host and is noindex", () => {
  const decision = resolveNavigation({
    host: "kunststofgevel-website.onrender.com",
    pathname: "/contact",
    search: "",
  });
  assert.equal(decision.action, "next");
  if (decision.action !== "next") return;
  assert.equal(decision.noindex, true);
});

test("unknown old product paths fall back to a brand or category, not the homepage", () => {
  const decision = resolveNavigation({
    host: "www.kunststof-gevel.nl",
    pathname: "/product/keralit-iets-nieuws/",
    search: "",
  });
  assert.equal(decision.action, "redirect");
  if (decision.action !== "redirect") return;
  assert.equal(decision.pathname, "/merken/keralit");
  assert.equal(decision.host, null);
});

test("active -1 product urls redirect to the public slug in one hop", () => {
  const pairs = duplicatePublicSlugs as Record<string, string>;
  const targets = new Map(redirectRows.map((row) => [row.from, row.to.split("?")[0]]));
  for (const [duplicate, clean] of Object.entries(pairs)) {
    const from = `/producten/${duplicate}`;
    const published = publicProductSlug(duplicate);
    const to = `/producten/${published}`;
    if (/linerio|wonderboard/i.test(duplicate)) {
      assert.equal(targets.get(from), "/gevelbekleding", from);
    } else {
      assert.equal(targets.get(from), to, from);
    }
    const decision = resolveNavigation({
      host: "www.kunststof-gevel.nl",
      pathname: from,
      search: "",
    });
    assert.equal(decision.action, "redirect");
    if (decision.action !== "redirect") return;
    if (/linerio|wonderboard/i.test(duplicate)) {
      assert.equal(decision.pathname, "/gevelbekleding", from);
      assert.equal(lookupRedirect(`/producten/${clean}`).to, "/gevelbekleding", from);
      assert.equal(lookupRedirect(`/producten/${clean}`).status, "301", from);
      continue;
    }
    assert.equal(targets.has(to), false, `${to} must stay a 200`);
    assert.equal(decision.pathname, to);
    if (published !== clean) {
      const legacy = lookupRedirect(`/producten/${clean}`);
      assert.equal(legacy.status, "308", clean);
      assert.equal(legacy.to, to, clean);
    }
  }
  const kept = lookupRedirect("/producten/h-verbindingprofiel-4mm-1");
  assert.equal(kept.status, "200");
  assert.equal(kept.to, "/producten/h-verbindingprofiel-4mm-1");
});

test("linerio and wonderboard urls land on gevelbekleding in one hop", () => {
  for (const path of [
    "/merken/linerio",
    "/merken/linerio/",
    "/merken/wonderboard",
    "/producten/linerio-wandpaneel-s-115mm",
    "/producten/wonderboard-2500x1200x2-3-mm-structuur",
  ]) {
    const row = lookupRedirect(path);
    assert.equal(row.status, "301", path);
    assert.equal(row.to, "/gevelbekleding", path);
    const decision = resolveNavigation({
      host: "www.kunststof-gevel.nl",
      pathname: path,
      search: "",
    });
    assert.equal(decision.action, "redirect", path);
    if (decision.action !== "redirect") return;
    assert.equal(decision.pathname, "/gevelbekleding", path);
  }
  assert.equal(lookupRedirect("/gevelbekleding").status, "200");
});

test("the montage product category redirects to hulpstukken and the offerte page stays", () => {
  for (const path of ["/montage", "/montage/", "/montage/extra", "/weergave/categorie/montage"]) {
    const row = lookupRedirect(path);
    assert.equal(row.status, "301", path);
    assert.equal(row.to, "/hulpstukken", path);
    const decision = resolveNavigation({
      host: "www.kunststof-gevel.nl",
      pathname: path,
      search: "?merk=keralit&gclid=abcdefghij",
    });
    assert.equal(decision.action, "redirect", path);
    if (decision.action !== "redirect") return;
    assert.equal(decision.pathname, "/hulpstukken", path);
    assert.equal(decision.search, "?gclid=abcdefghij", path);
  }
  assert.equal(lookupRedirect("/weergave/categorie/montage/p/2").status, "200");
  assert.equal(lookupRedirect("/hulpstukken?pagina=2").status, "200");
  assert.equal(lookupRedirect("/hulpstukken").status, "200");
  assert.equal(lookupRedirect("/offerte-montage").status, "200");
  assert.equal(lookupRedirect("/offerte-montage").to, "/offerte-montage");
  assert.equal(lookupRedirect("/blog/montage-kunststof-gevelbekleding").status, "200");
  assert.equal(lookupRedirect("/kunststof-kozijnen/kennisbank/montage").status, "200");
});
