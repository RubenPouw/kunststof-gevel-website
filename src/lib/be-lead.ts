/** Losse BE-test. Niet in de hoofdnavigatie. */

export const BE_LEAD_PATH = "/kunststof-gevelbekleding-belgie";

export const BE_LEAD_SOURCE = "BE-landingspagina (/kunststof-gevelbekleding-belgie)";

export const BE_LEAD_EVENT = {
  event: "generate_lead",
  lead_source: "be_landingspagina",
} as const;

export const BE_BRANDS = [
  "Keralit",
  "VinyPlus",
  "Zierer",
  "Kerrafront",
  "Profex",
  "Anders / weet ik nog niet",
] as const;

export const BE_CUSTOMER_TYPES = ["Particulier", "Zakelijk"] as const;

export type BelgiumBrand = (typeof BE_BRANDS)[number];
export type BelgiumCustomerType = (typeof BE_CUSTOMER_TYPES)[number];

export type BelgiumLeadInput = {
  name: string;
  email: string;
  phone: string;
  postcode: string;
  city: string;
  customerType: string;
  vat: string;
  brand: string;
  areaM2: string;
  message: string;
  companyWebsite: string;
};

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const buckets = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 5;

/** Alleen na een geslaagde verzending. Validatiefouten geven null, dus geen dataLayer-event. */
export function beLeadDataLayer(sent: boolean) {
  if (!sent) return null;
  return { ...BE_LEAD_EVENT };
}

export function formatBelgianPostcode(value: string) {
  const compact = value.replace(/\s/g, "");
  if (!/^[1-9]\d{3}$/.test(compact)) return "";
  return compact;
}

/** Lege invoer blijft leeg. Een geldig nummer wordt BE0123456789. */
export function formatBelgianVat(value: string) {
  const compact = value.replace(/[\s.]/g, "").toUpperCase();
  if (!compact) return "";
  const digits = compact.startsWith("BE") ? compact.slice(2) : compact;
  if (!/^\d{10}$/.test(digits)) return "";
  return `BE${digits}`;
}

function oneLine(value: string, max: number) {
  return value.replace(/[\r\n\0]/g, " ").trim().slice(0, max);
}

export function parseBelgiumArea(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const area = Number(trimmed.replace(",", "."));
  if (!Number.isFinite(area) || area < 1 || area > 5000) return Number.NaN;
  return area;
}

export function validateBelgiumLead(input: BelgiumLeadInput): string | null {
  if (input.name.trim().length < 2) return "Vul uw naam in.";
  if (input.name.trim().length > 120) return "Houd de naam kort.";
  if (!emailRe.test(input.email.trim()) || input.email.trim().length > 400) {
    return "Vul een geldig e-mailadres in.";
  }
  const phone = input.phone.replace(/\s/g, "");
  if (phone.length < 10 || phone.length > 20 || phone.replace(/[^\d]/g, "").length < 8) {
    return "Vul een geldig telefoonnummer in.";
  }
  if (!formatBelgianPostcode(input.postcode)) {
    return "Vul een Belgische postcode in, vier cijfers, bijvoorbeeld 2000.";
  }
  if (input.city.trim().length < 2 || input.city.trim().length > 80) return "Vul uw plaats of gemeente in.";
  if (!BE_CUSTOMER_TYPES.includes(input.customerType as BelgiumCustomerType)) {
    return "Kies particulier of zakelijk.";
  }
  if (input.customerType === "Zakelijk" && input.vat.trim() && !formatBelgianVat(input.vat)) {
    return "Vul het Belgische btw-nummer in als BE0123456789.";
  }
  if (!BE_BRANDS.includes(input.brand as BelgiumBrand)) return "Kies een merk.";
  const area = parseBelgiumArea(input.areaM2);
  if (Number.isNaN(area)) return "Vul het oppervlak in m² in (1 tot 5000), of laat het leeg.";
  if (input.message.trim().length > 2000) return "Houd de toelichting onder 2000 tekens.";
  if (area == null && input.message.trim().length < 8) {
    return "Vul een geschat oppervlak in, of beschrijf de gewenste lengtes in de toelichting.";
  }
  return null;
}

export function emptyBelgiumLead(raw: {
  name?: string;
  email?: string;
  phone?: string;
  postcode?: string;
  city?: string;
  customerType?: string;
  vat?: string;
  brand?: string;
  areaM2?: string;
  message?: string;
  companyWebsite?: string;
}): BelgiumLeadInput {
  const customerType = oneLine(raw.customerType ?? "", 20);
  const zakelijk = customerType === "Zakelijk";
  const postcodeRaw = oneLine(raw.postcode ?? "", 12);
  const vatRaw = zakelijk ? oneLine(raw.vat ?? "", 20) : "";
  return {
    name: oneLine(raw.name ?? "", 120),
    email: oneLine(raw.email ?? "", 400),
    phone: oneLine(raw.phone ?? "", 20),
    postcode: formatBelgianPostcode(postcodeRaw) || postcodeRaw,
    city: oneLine(raw.city ?? "", 80),
    customerType,
    vat: (zakelijk && formatBelgianVat(vatRaw)) || vatRaw,
    brand: oneLine(raw.brand ?? "", 40),
    areaM2: oneLine(raw.areaM2 ?? "", 12),
    message: (raw.message ?? "").replace(/\0/g, "").trim().slice(0, 2000),
    companyWebsite: raw.companyWebsite ?? "",
  };
}

export function belgiumLeadMail(input: BelgiumLeadInput, extras: { reference: string }) {
  const area = parseBelgiumArea(input.areaM2);
  const postcode = formatBelgianPostcode(input.postcode) || input.postcode.trim() || "-";
  const vat = input.customerType === "Zakelijk" ? formatBelgianVat(input.vat) || "-" : "-";
  return [
    `Bron: ${BE_LEAD_SOURCE}`,
    `Referentie: ${extras.reference}`,
    `Naam: ${input.name.trim()}`,
    `E-mail: ${input.email.trim()}`,
    `Telefoon: ${input.phone.trim()}`,
    `Postcode: ${postcode}`,
    `Plaats: ${input.city.trim()}`,
    `Klant: ${input.customerType.trim()}`,
    `BE btw-nummer: ${vat}`,
    `Merk: ${input.brand.trim()}`,
    `Oppervlak m2: ${area == null || Number.isNaN(area) ? "-" : String(area).replace(".", ",")}`,
    `Toelichting: ${input.message.trim() || "-"}`,
  ];
}

/** Per serverproces, zelfde venster als de andere aanvragen. */
export function rateLimitBelgiumLead(ip: string, now = Date.now()) {
  const key = ip.trim() || "onbekend";
  const recent = (buckets.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_HITS) {
    buckets.set(key, recent);
    return false;
  }
  recent.push(now);
  buckets.set(key, recent);
  return true;
}

export function resetBelgiumLeadRateLimit() {
  buckets.clear();
}
