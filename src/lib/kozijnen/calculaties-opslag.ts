import { createHash, randomBytes } from "node:crypto";

import type { Sql } from "@/lib/db/client";
import { getSql } from "@/lib/db/client";
import {
  calcCookieHeader,
  isCalculatieBot,
  leesCalcToken,
  vensterStart,
} from "@/lib/kozijnen/calculaties";

/**
 * Calculatie voltooid: POST /api/kozijnen/prijs geeft een bedrag terug voor een
 * samenstelling binnen de maatgrenzen. Dat is het moment waarop de configurator
 * de prijs van een volledige configuratie toont. Elke keuze heeft al een waarde,
 * dus zo'n prijs is een afgeronde calculatie. Een maat buiten de grenzen, een
 * uitgeschakeld prijsboek of een fout telt niet. Offerte en winkelwagen tellen
 * niet apart: dat zou dezelfde calculatie verdubbelen.
 *
 * Opslag: tabel kozijn_calculatie in de bestaande Postgres (DATABASE_URL).
 * Alleen een sha256 van een willekeurige cookie, plus het tijdstip. Geen ip,
 * naam of user-agent. Zonder database blijft de telling 0 en rendert de regel
 * niet. Rolling venster: 7 dagen. Dezelfde cookie telt één keer.
 * KOZIJN_CALCULATIES_DEV geldt alleen bij NODE_ENV=development.
 */

export type CalculatieEnv = {
  NODE_ENV?: string;
  KOZIJN_CALCULATIES_DEV?: string;
};

const gezien = new Set<string>();
let opslaanGemeld = false;
let tellenGemeld = false;

export function resetCalculatieGeheugen() {
  gezien.clear();
  opslaanGemeld = false;
  tellenGemeld = false;
}

export function hashSessie(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

/** Alleen next dev. Productie, test en een ontbrekende of ongeldige waarde geven null. */
export function devCalculatieAantal(env: CalculatieEnv): number | null {
  if (env.NODE_ENV !== "development") return null;
  const raw = env.KOZIJN_CALCULATIES_DEV?.trim() ?? "";
  if (!/^\d+$/.test(raw)) return null;
  const value = Number(raw);
  if (!Number.isSafeInteger(value)) return null;
  return value;
}

export async function insertCalculatie(sql: Sql, hash: string, at: Date) {
  await sql`
    insert into kozijn_calculatie (session_hash, counted_at)
    values (${hash}, ${at})
    on conflict (session_hash) do nothing
  `;
}

export async function countCalculatiesSince(sql: Sql, since: Date) {
  const [row] = await sql<{ n: number }[]>`
    select count(*)::int as n
    from kozijn_calculatie
    where counted_at >= ${since}
  `;
  return Number(row?.n ?? 0);
}

export async function pruneCalculaties(sql: Sql, before: Date) {
  await sql`
    delete from kozijn_calculatie
    where counted_at < ${before}
  `;
}

function missingTable(error: unknown) {
  return Boolean(error && typeof error === "object" && "code" in error && (error as { code?: string }).code === "42P01");
}

/**
 * Telt deze browser één keer. Geeft een Set-Cookie terug als het kenmerk nieuw is.
 * null: bot, geen database, bestaand kenmerk, of opslaan mislukt.
 */
export async function registreerKozijnCalculatie(
  request: Request,
  nu = new Date(),
  sql: Sql | null = getSql(),
): Promise<string | null> {
  if (isCalculatieBot(request.headers.get("user-agent"))) return null;
  if (!sql) return null;
  const bestaand = leesCalcToken(request.headers.get("cookie"));
  const token = bestaand ?? randomBytes(16).toString("hex");
  const hash = hashSessie(token);
  if (!gezien.has(hash)) {
    try {
      await pruneCalculaties(sql, vensterStart(nu));
      await insertCalculatie(sql, hash, nu);
      gezien.add(hash);
    } catch (error) {
      if (!missingTable(error) && !opslaanGemeld) {
        opslaanGemeld = true;
        console.error("[calculaties] opslaan mislukt");
      }
      return null;
    }
  }
  if (bestaand) return null;
  return calcCookieHeader(token, process.env.NODE_ENV === "production");
}

/** Echte telling, of in development de dev-override. Nooit een minimum. */
export async function leesCalculatieAantal(
  nu = new Date(),
  env: CalculatieEnv = process.env,
  sql: Sql | null = getSql(),
): Promise<number> {
  const override = devCalculatieAantal(env);
  if (override != null) return override;
  if (!sql) return 0;
  try {
    await pruneCalculaties(sql, vensterStart(nu));
    const count = await countCalculatiesSince(sql, vensterStart(nu));
    if (!Number.isInteger(count) || count < 0) return 0;
    return count;
  } catch (error) {
    if (!missingTable(error) && !tellenGemeld) {
      tellenGemeld = true;
      console.error("[calculaties] tellen mislukt");
    }
    return 0;
  }
}
