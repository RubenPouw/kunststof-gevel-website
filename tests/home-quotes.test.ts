import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { HomeQuotes } from "../src/components/reviews/home-quotes.tsx";
import type { PublicReview } from "../src/lib/reviews/read.ts";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

const longText =
  "Kon alles wat ik nodig had aan materiaal van het merk Keralit via de site vinden. Erg fijn dat ze bij kunststof-gevel aan stuks bestelling doen.";

function review(partial: Partial<PublicReview> & Pick<PublicReview, "id" | "text">): PublicReview {
  return {
    authorName: "Test",
    rating: 5,
    createdAt: "2026-10-17T10:00:00.000Z",
    replyText: null,
    verified: true,
    ...partial,
  };
}

test("compact review strip clamps each quote to four lines and keeps the full text", () => {
  const html = renderToStaticMarkup(
    createElement(HomeQuotes, {
      reviews: [
        review({ id: "long", authorName: "Thiërry Verplancke", text: longText }),
        review({ id: "short", authorName: "Julien Belfroy", text: "Netjes geleverd volgens afspraak.", createdAt: "2026-09-22T10:00:00.000Z" }),
      ],
    }),
  );

  const quotes = [...html.matchAll(/<blockquote\b([^>]*)>([\s\S]*?)<\/blockquote>/g)];
  assert.equal(quotes.length, 2);
  for (const quote of quotes) {
    assert.match(quote[1] ?? "", /line-clamp-4/);
  }
  assert.ok(html.includes(longText));
  assert.ok(html.includes("Netjes geleverd volgens afspraak."));
  assert.ok(html.includes("Alle reviews"));
  assert.match(html, /href="\/reviews"/);
  assert.equal(html.includes("—"), false);
});

test("full reviews page is not line-clamped", () => {
  const page = read("../src/app/reviews/page.tsx");
  assert.equal(page.includes("line-clamp"), false);
  assert.match(page, /\{review\.text\}/);
});

test("the compact review strip is only used on the homepage", () => {
  const root = fileURLToPath(new URL("../src", import.meta.url));
  const hits: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (/\.(tsx|ts)$/.test(entry.name) && readFileSync(path, "utf8").includes("HomeQuotes")) hits.push(path);
    }
  };
  walk(root);
  const relative = hits.map((path) => path.slice(root.length + 1)).sort();
  assert.deepEqual(relative, ["app/page.tsx", "components/reviews/home-quotes.tsx"]);
});
