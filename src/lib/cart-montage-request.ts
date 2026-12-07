import { formatLengthMm, formatNlNumber } from "@/lib/format";
import { montagePartForLine, montagePartsForLines, type MontagePart } from "@/lib/montage-quote";

/** Zelfde zin als op de categoriepagina's. Geen vaste prijs. */
export const MONTAGE_INDICATION_PHRASE = "indicatie circa €200 per m², altijd na een offerte op maat";

export const CART_MONTAGE_INDICATION = `Montage door ons, ${MONTAGE_INDICATION_PHRASE}.`;

export type CartMontageItem = {
  name: string;
  colorName: string;
  length: string;
  qty: number;
  areaM2: number;
  kind?: "product" | "kozijn";
};

export function cartMontageAreaM2(items: readonly CartMontageItem[]) {
  const sum = items.reduce((total, item) => {
    if (!Number.isFinite(item.areaM2) || item.areaM2 <= 0) return total;
    return total + item.areaM2;
  }, 0);
  const rounded = Math.round(sum * 10) / 10;
  if (rounded < 1 || rounded > 2000) return 0;
  return rounded;
}

export function cartMontageAreaLabel(items: readonly CartMontageItem[]) {
  const area = cartMontageAreaM2(items);
  return area >= 1 ? formatNlNumber(area, 1) : "";
}

/** Eén regel: product, kleur, lengte, aantal. */
export function cartMontageProductLine(item: CartMontageItem) {
  const color = item.colorName.trim() || "niet gekozen";
  const length = item.length.trim() ? formatLengthMm(item.length) : "niet van toepassing";
  const qty = Number.isFinite(item.qty) ? item.qty : 0;
  return `${item.name.trim()}, kleur ${color}, lengte ${length}, aantal ${qty}`;
}

export function cartMontageDescription(postcode: string, items: readonly CartMontageItem[]) {
  const lines = [
    "Montage-aanvraag bij de producten in deze winkelwagen.",
    `Postcode ${postcode.trim()}.`,
    CART_MONTAGE_INDICATION,
  ];
  const area = cartMontageAreaLabel(items);
  if (area) lines.push(`Geveloppervlak uit de winkelwagen: circa ${area} m².`);
  lines.push("", "Toelichting:");
  return lines.join("\n");
}

export function cartMontageMessage(description: string, items: readonly CartMontageItem[]) {
  const products = items.map((item) => `- ${cartMontageProductLine(item)}`);
  return [description.trim(), "", "Producten:", ...(products.length ? products : ["- geen regels"])].join("\n").trim();
}

/**
 * Kozijnen in `parts` eisen een heel aantal in de bestaande offertecontrole.
 * Lukt dat niet, dan blijven de kozijnen in de omschrijving en vallen ze uit parts.
 */
export function cartMontageSubmissionParts(items: readonly CartMontageItem[]): {
  parts: MontagePart[];
  frameCount: string;
} {
  const parts = montagePartsForLines([...items]);
  const frames = Math.round(
    items.reduce((sum, item) => (montagePartForLine(item) === "Kozijnen" ? sum + item.qty : sum), 0),
  );
  if (!parts.includes("Kozijnen")) return { parts, frameCount: "" };
  if (!Number.isInteger(frames) || frames < 1 || frames > 200) {
    return { parts: parts.filter((part) => part !== "Kozijnen"), frameCount: "" };
  }
  return { parts, frameCount: String(frames) };
}

export function buildCartMontageQuote(input: {
  items: readonly CartMontageItem[];
  postcode: string;
  description: string;
  address: string;
  city: string;
  areaM2: string;
  name: string;
  email: string;
  phone: string;
  companyWebsite?: string;
}) {
  const { parts, frameCount } = cartMontageSubmissionParts(input.items);
  return {
    name: input.name,
    email: input.email,
    phone: input.phone,
    city: input.city,
    address: input.address,
    postcode: input.postcode,
    areaM2: input.areaM2,
    profile: "Nog niet zeker" as const,
    message: cartMontageMessage(input.description, input.items),
    wantsMontage: true as const,
    companyWebsite: input.companyWebsite ?? "",
    parts,
    montageForm: false as const,
    frameCount,
    removal: frameCount ? "vraag" : "",
  };
}
