import { frameRemovalLabel, FRAME_REMOVAL_OPTIONS } from "@/lib/montage-quote";

export const quoteProfiles = [
  "Nog niet zeker",
  "Rabat",
  "Sponningdeel",
  "Potdeksel",
  "Zweeds rabat",
] as const;

export type QuoteInput = {
  name: string;
  email: string;
  phone: string;
  city: string;
  areaM2: string;
  profile: string;
  message: string;
  wantsMontage: boolean;
  companyWebsite: string;
  /** Straat en huisnummer. De korte offerte laat dit veld weg. */
  address?: string;
  /** Nederlandse postcode als de aanvraag uit de winkelwagen komt. */
  postcode?: string;
  /** Leeg of afwezig als het formulier de keuze niet toont. */
  parts?: string[];
  /** Alleen de montage-offerte. De korte offerte laat deze velden weg. */
  montageForm?: boolean;
  colour?: string;
  frameCount?: string;
  /** zelf of vraag. Afvoer is een vraag, geen belofte. */
  removal?: string;
  /** Toestemming voor de nieuwsbrief. Niet voorgevinkt. */
  newsletter?: boolean;
};

export type QuoteEstimate = {
  low: number;
  high: number;
  area: number;
  montage: boolean;
};

/** Zelfde materiaalband als de categorie- en blogtekst, excl. btw. */
export const materialIndicationPerM2 = { low: 65, high: 120 } as const;

/**
 * Montage-indicatie zoals de site die sinds de prijstekst voert.
 * De oude band 95-140 per m² inclusief montage wordt niet meer getoond.
 */
export const montageIndicationCopy =
  "Montage door ons, indicatie circa €200 per m², altijd na een offerte op maat.";

export type QuoteResult =
  | { ok: true; reference: string; estimate: QuoteEstimate }
  | { ok: false; error: string };

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateQuote(input: QuoteInput): string | null {
  if (input.name.trim().length < 2) return "Vul uw naam in.";
  if (!emailRe.test(input.email.trim())) return "Vul een geldig e-mailadres in.";
  if (input.phone.replace(/\s/g, "").length < 10) return "Vul een geldig telefoonnummer in.";
  if (input.city.trim().length < 2) return "Vul uw plaats in.";
  const area = Number(input.areaM2.replace(",", "."));
  if (!Number.isFinite(area) || area < 1 || area > 2000) {
    return "Vul het geveloppervlak in m² in (1 tot 2000).";
  }
  if (!(quoteProfiles as readonly string[]).includes(input.profile)) {
    return "Kies een profiel.";
  }
  if ((input.colour ?? "").trim().length > 160) return "Houd de kleur kort.";
  const kozijnen = (input.parts ?? []).includes("Kozijnen");
  if (kozijnen) {
    const count = Number(String(input.frameCount ?? "").replace(",", "."));
    if (!Number.isInteger(count) || count < 1 || count > 200) return "Vul het aantal kozijnen in.";
    if (input.removal && !FRAME_REMOVAL_OPTIONS.some((item) => item.value === input.removal)) {
      return "Kies of afvoer een vraag op de offerte is.";
    }
  }
  return null;
}

export function estimateRange(areaM2: number, montage = true): QuoteEstimate {
  // 95 en 140 blijven alleen in deze berekening. De pagina's tonen ze niet.
  const lowRate = montage ? 95 : materialIndicationPerM2.low;
  const highRate = montage ? 140 : materialIndicationPerM2.high;
  return {
    area: areaM2,
    montage,
    low: Math.round(areaM2 * lowRate),
    high: Math.round(areaM2 * highRate),
  };
}

export function parseQuoteBody(raw: unknown): QuoteInput | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const str = (k: string) => (typeof o[k] === "string" ? (o[k] as string) : "");
  const montageRaw = o.wantsMontage;
  const wantsMontage =
    montageRaw === false || montageRaw === "nee" || montageRaw === "0" ? false : true;
  const partsRaw = o.parts;
  const parts = Array.isArray(partsRaw)
    ? partsRaw.filter((part): part is string => typeof part === "string")
    : str("parts")
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean);
  return {
    name: str("name"),
    email: str("email"),
    phone: str("phone"),
    city: str("city"),
    areaM2: str("areaM2"),
    profile: str("profile") || "Nog niet zeker",
    message: str("message"),
    wantsMontage,
    companyWebsite: str("companyWebsite"),
    address: str("address"),
    postcode: str("postcode"),
    parts,
    montageForm: o.montageForm === true,
    colour: str("colour"),
    frameCount: str("frameCount"),
    removal: str("removal"),
    newsletter: o.newsletter === true || o.newsletter === "ja",
  };
}

export function quoteDeliveryLines(
  input: QuoteInput,
  extras: { area: number; reference: string; photoNames: string[] },
) {
  const parts = (input.parts ?? []).filter(Boolean);
  const kozijnen = parts.includes("Kozijnen");
  const lines = [
    `Nieuwe offerteaanvraag ${extras.reference}`,
    `Naam: ${input.name.trim()}`,
    `E-mail: ${input.email.trim()}`,
    `Telefoon: ${input.phone.trim()}`,
    `Plaats: ${input.city.trim()}`,
    ...(input.address?.trim() ? [`Adres: ${input.address.trim()}`] : []),
    ...(input.postcode?.trim() ? [`Postcode: ${input.postcode.trim()}`] : []),
    `Oppervlak: ${extras.area} m2`,
    `Profiel: ${input.profile}`,
    `${input.montageForm ? "Montage door ons" : "Montage"}: ${input.wantsMontage ? "ja" : "nee"}`,
    `Waar gaat het om: ${parts.length ? parts.join(", ") : "-"}`,
  ];
  if (input.montageForm) {
    lines.push(`Kleur: ${input.colour?.trim() || "-"}`);
    lines.push(`Aantal kozijnen: ${kozijnen ? input.frameCount?.trim() || "-" : "-"}`);
    if (kozijnen) {
      lines.push("Inmeten: klant meet zelf");
      lines.push(`Afvoer oud kozijn: ${frameRemovalLabel(input.removal) || "-"}`);
    }
  }
  lines.push(`Foto's: ${extras.photoNames.length ? extras.photoNames.join(", ") : "-"}`);
  lines.push(`Bericht: ${input.message.trim() || "-"}`);
  if (input.newsletter) lines.push("Nieuwsbrief: ja, toestemming bij de aanvraag");
  return lines;
}
