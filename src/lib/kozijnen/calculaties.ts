/** Weergave van de sociale-bewijsregel. Geen env, geen database, geen persoonsgegevens. */

export const CALCULATIE_DREMPEL = 5;
export const CALCULATIE_VENSTER_MS = 7 * 24 * 60 * 60 * 1000;
export const CALCULATIE_COOKIE = "kg_calc";
export const CALCULATIE_COOKIE_MAX_AGE = 7 * 24 * 60 * 60;

const TOKEN = /^[a-f0-9]{32}$/;

/**
 * Lege user-agent telt als bot: die komt van scripts, niet van de configurator.
 * `bot` aan het eind van een token pakt Googlebot en bingbot, niet het woord robot.
 */
const BOT_UA =
  /bot\b|crawler|spider|slurp|headless|phantom|wget|curl\/|python-requests|scrapy|lighthouse|pagespeed|pingdom|http-client|externalhit/i;

export function calculatieTekst(count: number): string | null {
  if (!Number.isInteger(count) || count < CALCULATIE_DREMPEL) return null;
  return `Deze week ${count} calculaties gemaakt`;
}

export function isCalculatieBot(userAgent: string | null | undefined): boolean {
  const value = userAgent?.trim() ?? "";
  if (!value) return true;
  return BOT_UA.test(value);
}

export function leesCalcToken(cookieHeader: string | null | undefined): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const trimmed = part.trim();
    const split = trimmed.indexOf("=");
    if (split <= 0) continue;
    const name = trimmed.slice(0, split);
    if (name !== CALCULATIE_COOKIE) continue;
    const value = trimmed.slice(split + 1).trim();
    return TOKEN.test(value) ? value : null;
  }
  return null;
}

export function calcCookieHeader(token: string, secure: boolean): string {
  const bits = [
    `${CALCULATIE_COOKIE}=${token}`,
    "Path=/",
    `Max-Age=${CALCULATIE_COOKIE_MAX_AGE}`,
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (secure) bits.push("Secure");
  return bits.join("; ");
}

export function vensterStart(nu: Date, vensterMs = CALCULATIE_VENSTER_MS): Date {
  return new Date(nu.getTime() - vensterMs);
}
