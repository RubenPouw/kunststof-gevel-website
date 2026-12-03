import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { CalculatieRegel } from "../src/components/kozijnen/calculatie-regel.tsx";
import { calculatieTekst, isCalculatieBot } from "../src/lib/kozijnen/calculaties.ts";
import {
  devCalculatieAantal,
  hashSessie,
  insertCalculatie,
  leesCalculatieAantal,
  registreerKozijnCalculatie,
  resetCalculatieGeheugen,
} from "../src/lib/kozijnen/calculaties-opslag.ts";
import type { Sql } from "../src/lib/db/client.ts";

const NU = new Date("2026-12-03T10:00:00.000Z");
const DAG = 24 * 60 * 60 * 1000;
const CHROME =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

type Rij = { hash: string; at: Date };

function memorySql() {
  const rows: Rij[] = [];
  const queries: string[] = [];
  const sql = (async (strings: TemplateStringsArray, ...values: unknown[]) => {
    const text = strings.join("?");
    queries.push(text);
    if (text.includes("insert into kozijn_calculatie")) {
      const hash = String(values[0]);
      const at = values[1] as Date;
      if (!rows.some((row) => row.hash === hash)) rows.push({ hash, at });
      return [];
    }
    if (text.includes("delete from kozijn_calculatie")) {
      const before = values[0] as Date;
      for (let index = rows.length - 1; index >= 0; index -= 1) {
        if (rows[index].at.getTime() < before.getTime()) rows.splice(index, 1);
      }
      return [];
    }
    if (text.includes("select count")) {
      const since = values[0] as Date;
      return [{ n: rows.filter((row) => row.at.getTime() >= since.getTime()).length }];
    }
    throw new Error(`onverwachte query: ${text}`);
  }) as unknown as Sql;
  return { sql, rows, queries };
}

function hashVan(index: number) {
  return String(index).padStart(64, "0");
}

test("vier calculaties blijven verborgen en vijf worden getoond", async () => {
  const verborgen = renderToStaticMarkup(createElement(CalculatieRegel, { count: 4 }));
  const zichtbaar = renderToStaticMarkup(createElement(CalculatieRegel, { count: 5 }));
  assert.equal(verborgen, "");
  assert.equal(calculatieTekst(4), null);
  assert.equal(calculatieTekst(0), null);
  assert.match(zichtbaar, /Deze week 5 calculaties gemaakt/);
  assert.match(zichtbaar, /text-kg-text-2/);
  assert.equal(zichtbaar.includes("—"), false);
  assert.equal(zichtbaar.includes("–"), false);
  assert.doesNotMatch(zichtbaar, /animate-/);

  const { sql } = memorySql();
  for (let index = 0; index < 4; index += 1) {
    await insertCalculatie(sql, hashVan(index), NU);
  }
  const vier = await leesCalculatieAantal(NU, { NODE_ENV: "production" }, sql);
  assert.equal(vier, 4);
  assert.equal(calculatieTekst(vier), null);
  assert.equal(renderToStaticMarkup(createElement(CalculatieRegel, { count: vier })), "");

  await insertCalculatie(sql, hashVan(4), NU);
  const vijf = await leesCalculatieAantal(NU, { NODE_ENV: "production" }, sql);
  assert.equal(vijf, 5);
  assert.equal(calculatieTekst(vijf), "Deze week 5 calculaties gemaakt");
  assert.match(renderToStaticMarkup(createElement(CalculatieRegel, { count: vijf })), /Deze week 5 calculaties gemaakt/);
});

test("dezelfde sessie telt één keer, een bot telt niet, ouder dan zeven dagen valt weg", async () => {
  resetCalculatieGeheugen();
  const { sql, rows, queries } = memorySql();
  const eerste = new Request("http://local/api/kozijnen/prijs", {
    headers: { "user-agent": CHROME },
  });
  const cookie = await registreerKozijnCalculatie(eerste, NU, sql);
  assert.ok(cookie);
  const token = cookie.split(";", 1)[0]?.split("=")[1] ?? "";
  assert.match(token, /^[a-f0-9]{32}$/);
  assert.equal(rows.length, 1);
  assert.equal(rows[0]?.hash, hashSessie(token));
  assert.notEqual(rows[0]?.hash, token);
  assert.ok(queries.some((query) => query.includes("on conflict (session_hash) do nothing")));

  resetCalculatieGeheugen();
  const opnieuw = new Request("http://local/api/kozijnen/prijs", {
    headers: { "user-agent": CHROME, cookie: `kg_calc=${token}` },
  });
  const tweede = await registreerKozijnCalculatie(opnieuw, new Date(NU.getTime() + 1000), sql);
  assert.equal(tweede, null);
  assert.equal(rows.length, 1);

  const andere = new Request("http://local/api/kozijnen/prijs", {
    headers: { "user-agent": CHROME },
  });
  const andereCookie = await registreerKozijnCalculatie(andere, new Date(NU.getTime() + 2000), sql);
  assert.ok(andereCookie);
  assert.equal(rows.length, 2);

  const bot = new Request("http://local/api/kozijnen/prijs", {
    headers: { "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" },
  });
  assert.equal(await registreerKozijnCalculatie(bot, NU, sql), null);
  assert.equal(rows.length, 2);

  const leeg = new Request("http://local/api/kozijnen/prijs");
  assert.equal(await registreerKozijnCalculatie(leeg, NU, sql), null);
  assert.equal(rows.length, 2);

  await insertCalculatie(sql, hashVan(9), new Date(NU.getTime() - 8 * DAG));
  const aantal = await leesCalculatieAantal(NU, { NODE_ENV: "production" }, sql);
  assert.equal(aantal, 2);
  assert.equal(rows.some((row) => row.hash === hashVan(9)), false);
});

test("een dev-override telt niet in productie", async () => {
  const { sql } = memorySql();
  await insertCalculatie(sql, hashVan(1), NU);
  assert.equal(devCalculatieAantal({ NODE_ENV: "production", KOZIJN_CALCULATIES_DEV: "14" }), null);
  assert.equal(devCalculatieAantal({ NODE_ENV: "test", KOZIJN_CALCULATIES_DEV: "14" }), null);
  assert.equal(devCalculatieAantal({ NODE_ENV: "development", KOZIJN_CALCULATIES_DEV: "14" }), 14);
  assert.equal(devCalculatieAantal({ NODE_ENV: "development", KOZIJN_CALCULATIES_DEV: "14abc" }), null);

  const productie = await leesCalculatieAantal(NU, { NODE_ENV: "production", KOZIJN_CALCULATIES_DEV: "14" }, sql);
  assert.equal(productie, 1);
  assert.equal(calculatieTekst(productie), null);

  const development = await leesCalculatieAantal(NU, { NODE_ENV: "development", KOZIJN_CALCULATIES_DEV: "14" }, sql);
  assert.equal(development, 14);
  assert.equal(calculatieTekst(development), "Deze week 14 calculaties gemaakt");
});

test("bots en een gewone browser worden onderscheiden", () => {
  assert.equal(isCalculatieBot(null), true);
  assert.equal(isCalculatieBot("   "), true);
  assert.equal(isCalculatieBot(CHROME), false);
  assert.equal(isCalculatieBot("Mozilla/5.0 HeadlessChrome/131.0.0.0"), true);
  assert.equal(isCalculatieBot("curl/8.7.1"), true);
  assert.equal(isCalculatieBot("Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)"), true);
});
