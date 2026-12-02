/** Ruststand: 24 px van de onderrand, gelijk aan de oude `bottom-6`. */
export const CHAT_REST_BOTTOM = 24;

/** Zelfde marge rechts als `right-6`. */
export const CHAT_EDGE = 24;

/** Lucht tussen de knop en een balk eronder. */
export const CHAT_GAP = 12;

/** Mobiel tiktref: 64 px. Desktop is 72 px, 1,38 keer de oude 52 px. */
export const CHAT_SIZE_MOBILE = 64;
export const CHAT_SIZE_DESKTOP = 72;

export type DockBox = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

/**
 * Hoe hoog de chatknop van de onderrand moet staan zodat hij een
 * bestelbalk, andere onderbalk of de cookiemelding niet afdekt.
 * Zonder zo'n balk blijft het 24 px.
 */
export function chatClearance(input: {
  viewportWidth: number;
  viewportHeight: number;
  launcherSize: number;
  docks: DockBox[];
}): number {
  const { viewportWidth: vw, viewportHeight: vh, launcherSize: size, docks } = input;
  if (vw <= 0 || vh <= 0 || size <= 0) return CHAT_REST_BOTTOM;

  const chatLeft = vw - CHAT_EDGE - size;
  const chatRight = vw - CHAT_EDGE;
  let bottom = CHAT_REST_BOTTOM;

  for (let pass = 0; pass < 8; pass++) {
    let next = bottom;
    const chatTop = vh - bottom - size;
    const chatBottomY = vh - bottom;
    for (const dock of docks) {
      const height = dock.bottom - dock.top;
      const width = dock.right - dock.left;
      if (width < 1 || height < 1 || height > vh * 0.72) continue;
      const vertical = dock.top < chatBottomY && dock.bottom > chatTop;
      const horizontal = dock.right > chatLeft && dock.left < chatRight;
      if (!vertical || !horizontal) continue;
      const needed = vh - dock.top + CHAT_GAP;
      if (needed > next) next = needed;
    }
    if (next === bottom) break;
    bottom = next;
  }

  const maxBottom = Math.max(CHAT_REST_BOTTOM, vh - size - 16);
  return Math.min(Math.ceil(bottom), maxBottom);
}
