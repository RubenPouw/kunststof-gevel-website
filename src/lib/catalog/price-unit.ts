/** Unit that belongs on a customer price. Nothing is guessed from a missing length. */
export function priceUnitSuffix(input: {
  saleUnit?: string;
  length?: string;
  category?: string;
  name?: string;
}): string {
  const length = input.length?.trim() ?? "";
  if (input.saleUnit === "sheet" || /\d\s*[x×]\s*\d/.test(length)) return "/plaat";
  const blob = `${input.name ?? ""} ${input.category ?? ""}`.toLowerCase();
  const bare = length.toLowerCase();
  if (!bare || bare === "stuk" || bare === "per stuk") return "/stuk";
  const profile = /profiel|schroef|hoek|clip|\bkap\b|eindlat|\blat\b/.test(blob);
  const panel = /paneel|rabat|sponning|potdeksel|gevelbekleding|dakrand|plafond/.test(blob);
  if (profile && !panel) return "/stuk";
  if (/\d/.test(bare)) return "/paneel";
  return "/stuk";
}
