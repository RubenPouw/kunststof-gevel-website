/** Eenmalige popup "Gratis kleurstalen". De klok loopt over pagina's heen. */

export const SAMPLE_POPUP_SEEN_KEY = "kg-stalen-popup-gezien";
export const SAMPLE_POPUP_STARTED_KEY = "kg-stalen-popup-start";
export const SAMPLE_POPUP_DELAY_MS = 60_000;
export const SAMPLE_POPUP_SCROLL_FRACTION = 0.7;

const EXCLUDED_PREFIXES = ["/staalaanvraag", "/winkelwagen", "/afrekenen"] as const;

export type SamplePopupScroll = {
  scrollTop: number;
  scrollHeight: number;
  viewportHeight: number;
};

export type SamplePopupPlanInput = SamplePopupScroll & {
  pathname: string;
  seen: boolean;
  now: number;
  startedAt: number;
  delayMs?: number;
  scrollThreshold?: number;
};

export type SamplePopupPlan = {
  show: boolean;
  listenScroll: boolean;
  waitMs: number | null;
};

export function normalizePath(pathname: string): string {
  const cut = pathname.split(/[?#]/, 1)[0] ?? "/";
  const withSlash = cut.startsWith("/") ? cut : `/${cut}`;
  if (withSlash.length > 1 && withSlash.endsWith("/")) return withSlash.slice(0, -1);
  return withSlash || "/";
}

export function isHomePath(pathname: string): boolean {
  return normalizePath(pathname) === "/";
}

export function isSamplePopupExcluded(pathname: string): boolean {
  const path = normalizePath(pathname).toLowerCase();
  return EXCLUDED_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

export function readSamplePopupSeen(storage: Pick<Storage, "getItem">): boolean {
  return storage.getItem(SAMPLE_POPUP_SEEN_KEY) === "1";
}

export function markSamplePopupSeen(storage: Pick<Storage, "setItem">): void {
  storage.setItem(SAMPLE_POPUP_SEEN_KEY, "1");
}

/** Eerste tijdstip in dit tabblad. Een latere pagina leest dezelfde starttijd. */
export function readOrStartSessionClock(storage: Pick<Storage, "getItem" | "setItem">, now: number): number {
  const raw = storage.getItem(SAMPLE_POPUP_STARTED_KEY);
  const parsed = raw == null || raw.trim() === "" ? Number.NaN : Number(raw);
  if (Number.isFinite(parsed) && parsed >= 0 && parsed <= now) return parsed;
  storage.setItem(SAMPLE_POPUP_STARTED_KEY, String(now));
  return now;
}

/** Deel van de scrollbare hoogte. 0 als de pagina niet scrollt. */
export function scrollFraction(scrollTop: number, scrollHeight: number, viewportHeight: number): number {
  const max = scrollHeight - viewportHeight;
  if (!(max > 0)) return 0;
  const top = Number.isFinite(scrollTop) ? scrollTop : 0;
  return Math.min(1, Math.max(0, top / max));
}

export function planSamplePopup(input: SamplePopupPlanInput): SamplePopupPlan {
  if (input.seen || isSamplePopupExcluded(input.pathname)) {
    return { show: false, listenScroll: false, waitMs: null };
  }

  const delay = input.delayMs ?? SAMPLE_POPUP_DELAY_MS;
  const threshold = input.scrollThreshold ?? SAMPLE_POPUP_SCROLL_FRACTION;
  const elapsed = input.now - input.startedAt;
  const home = isHomePath(input.pathname);
  const scrolled = home && scrollFraction(input.scrollTop, input.scrollHeight, input.viewportHeight) >= threshold;

  if (elapsed >= delay || scrolled) {
    return { show: true, listenScroll: false, waitMs: null };
  }

  return {
    show: false,
    listenScroll: home,
    waitMs: Math.max(0, delay - elapsed),
  };
}
