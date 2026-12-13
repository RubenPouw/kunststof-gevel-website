/** Obvious crawlers and headless clients. A normal browser is not in this list. */
const BOT_UA =
  /googlebot|bingbot|duckduckbot|baiduspider|yandexbot|slurp|facebookexternalhit|petalbot|ahrefsbot|semrushbot|dotbot|bytespider|gptbot|claudebot|amazonbot|headlesschrome|phantomjs|selenium|python-requests|wget\/|curl\//i;

export function isObviousBotUa(userAgent: string) {
  return BOT_UA.test(userAgent);
}

/** Browser only. webdriver covers headless Chrome that spoofs a normal UA. */
export function isObviousBrowserBot() {
  if (typeof navigator === "undefined") return false;
  if (navigator.webdriver) return true;
  return isObviousBotUa(navigator.userAgent);
}
