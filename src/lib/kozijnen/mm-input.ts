/**
 * Millimeterveld in de kozijnconfigurator.
 * Leeg is geen getal. Een 0 als lege stand toont anders een voorloopnul (0111).
 */
export function commitMmInput(raw: string): { text: string; value: number | null } {
  const digits = raw.replace(/\D/g, "").replace(/^0+/, "");
  if (!digits) return { text: "", value: null };
  const value = Number(digits);
  if (!Number.isSafeInteger(value) || value <= 0) return { text: "", value: null };
  return { text: String(value), value };
}

/** Wat het veld toont. 0 en ontbrekende maten blijven leeg. */
export function mmFieldText(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value) || value <= 0) return "";
  return String(Math.trunc(value));
}
