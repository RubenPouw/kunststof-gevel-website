import { montageEnabled } from "@/lib/montage-flag";

/** Keuze in de winkelwagen. Niets is voorgeselecteerd: een oude `1` telt niet mee. */
export type MontageKeuze = "zelf" | "offerte";

export function parseMontageKeuze(value: string | null | undefined): MontageKeuze | null {
  if (value === "zelf" || value === "offerte") return value;
  return null;
}

/** Exacte regel voor de cart-note, het attribuut en het besteloverzicht. */
export function montageNoteLine(keuze: string | null | undefined, legacy = false) {
  const parsed = parseMontageKeuze(keuze);
  if (parsed === "zelf") return "Montage: zelf";
  if (parsed === "offerte") return "Montage: offerte aangevraagd";
  if (legacy) {
    return "Klant wil montage meerekenen. Montage zit niet in deze betaling en loopt via de offerte.";
  }
  return "";
}

export function montageOverviewLabel(keuze: string | null | undefined) {
  return montageNoteLine(keuze) || "Montage: nog geen keuze";
}

/** Lege regel als de schakelaar uit staat, ook bij een meegestuurde keuze. */
export function activeMontageLine(
  keuze: string | null | undefined,
  legacy = false,
  env: NodeJS.ProcessEnv = process.env,
) {
  if (!montageEnabled(env)) return "";
  return montageNoteLine(keuze, legacy);
}

export function montageAttribute(line: string): { key: string; value: string }[] {
  if (line === "Montage: zelf" || line === "Montage: offerte aangevraagd") {
    return [{ key: "Montage", value: line }];
  }
  return [];
}
