export const VAT_COOKIE = "kg_btw";
export const VAT_STORAGE = "kg-btw";
export const ACCOUNT_KIND_STORAGE = "kg-account-kind";
export const VAT_MAX_AGE = 60 * 60 * 24 * 365;

export type VatMode = "incl" | "excl";

const VAT_COOKIE_RE = /(?:^|;\s*)kg_btw=(incl|excl)(?:;|$)/;

export function readVatMode(cookieHeader: string | null | undefined): VatMode {
  const match = (cookieHeader ?? "").match(VAT_COOKIE_RE);
  return match?.[1] === "excl" ? "excl" : "incl";
}

/** Cookie wins. A saved choice is next. A zakelijk account without a choice starts on excl. */
export function resolveVatMode(
  cookieHeader: string | null | undefined,
  stored: string | null | undefined,
  accountKind?: string | null,
): VatMode {
  const match = (cookieHeader ?? "").match(VAT_COOKIE_RE);
  if (match?.[1] === "incl" || match?.[1] === "excl") return match[1];
  if (stored === "incl" || stored === "excl") return stored;
  if (accountKind === "zakelijk") return "excl";
  return "incl";
}

/** Runs in the document head, before the first paint. Cookie wins. localStorage fills a missing cookie. */
export const VAT_BOOT_SCRIPT = `(function(){try{var m=document.cookie.match(/(?:^|;\\s*)kg_btw=(incl|excl)(?:;|$)/);var mode=m?m[1]:null;if(!mode){var stored=localStorage.getItem("${VAT_STORAGE}");if(stored==="incl"||stored==="excl"){mode=stored;document.cookie="${VAT_COOKIE}="+mode+"; Path=/; Max-Age=${VAT_MAX_AGE}; SameSite=Lax";}}if(!mode&&localStorage.getItem("${ACCOUNT_KIND_STORAGE}")==="zakelijk"){mode="excl";document.cookie="${VAT_COOKIE}=excl; Path=/; Max-Age=${VAT_MAX_AGE}; SameSite=Lax";localStorage.setItem("${VAT_STORAGE}","excl");}document.documentElement.dataset.btw=mode==="excl"?"excl":"incl";}catch(e){document.documentElement.dataset.btw="incl";}})();`;

export function setVatMode(mode: VatMode) {
  document.documentElement.dataset.btw = mode;
  document.cookie = `${VAT_COOKIE}=${mode}; Path=/; Max-Age=${VAT_MAX_AGE}; SameSite=Lax`;
  try {
    globalThis.localStorage.setItem(VAT_STORAGE, mode);
  } catch {
    /* private mode */
  }
}
