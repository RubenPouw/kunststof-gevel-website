export const VAT_RATE = 1.21;
export const VAT_PERCENT = 21;

/**
 * Bedragen zoals de klant ze ziet, inclusief btw.
 * Excl. btw is dit bedrag gedeeld door 1,21. Niet nog eens vermenigvuldigen.
 * Alle afronding loopt via hele centen, half-up.
 */
export const FREE_SHIPPING_FROM = 499;
export const SHIPPING_FLAT = 49.95;
export const GEVEL_MOUNT_PER_M2 = 38;

export type MoneyCents = {
  inclCents: number;
  exclCents: number;
  vatCents: number;
};

/** Euro's naar hele centen, half-up (0,5 gaat van nul af). */
export function eurosToCents(euros: number): number {
  if (!Number.isFinite(euros)) return 0;
  const sign = euros < 0 ? -1 : 1;
  const [whole, frac] = Math.abs(euros).toFixed(2).split(".");
  return sign * (Number(whole) * 100 + Number(frac));
}

/** Shopify-bedrag (string of getal) naar hele centen, half-up. */
export function parseMoneyToCents(amount: string | number): number {
  if (typeof amount === "number") return eurosToCents(amount);
  const trimmed = amount.trim().replace(/\s/g, "").replace(",", ".");
  if (!trimmed) return 0;
  const negative = trimmed.startsWith("-");
  const body = negative ? trimmed.slice(1) : trimmed;
  if (!/^\d+(\.\d+)?$/.test(body)) return 0;
  const [whole, frac = ""] = body.split(".");
  const digits = (frac + "000").slice(0, 3);
  let cents = Number(whole) * 100 + Number(digits.slice(0, 2));
  if (Number(digits[2]) >= 5) cents += 1;
  return negative ? -cents : cents;
}

export function centsToEuros(cents: number) {
  return cents / 100;
}

export function formatCents(cents: number) {
  const negative = cents < 0;
  const abs = Math.abs(Math.trunc(cents));
  const whole = Math.trunc(abs / 100);
  const frac = String(abs % 100).padStart(2, "0");
  return `${negative ? "-" : ""}€ ${whole.toLocaleString("nl-NL")},${frac}`;
}

export function formatPrice(value: number) {
  return formatCents(eurosToCents(value));
}

export function formatMoneyLabel(value: number) {
  return formatPrice(value);
}

export function roundMoney(value: number) {
  return centsToEuros(eurosToCents(value));
}

/** Btw-deel van een incl.-bedrag in centen. 21/121, half-up. */
export function vatCentsFromIncl(inclCents: number): number {
  const sign = inclCents < 0 ? -1 : 1;
  const abs = Math.abs(Math.trunc(inclCents));
  return sign * Math.round((abs * VAT_PERCENT) / 121);
}

/** Btw-deel van een excl.-bedrag in centen. 21%, half-up. */
export function vatCentsFromExcl(exclCents: number): number {
  const sign = exclCents < 0 ? -1 : 1;
  const abs = Math.abs(Math.trunc(exclCents));
  return sign * Math.round((abs * VAT_PERCENT) / 100);
}

export function moneyFromInclCents(inclCents: number): MoneyCents {
  const vatCents = vatCentsFromIncl(inclCents);
  return { inclCents, vatCents, exclCents: inclCents - vatCents };
}

export function moneyFromExclCents(exclCents: number): MoneyCents {
  const vatCents = vatCentsFromExcl(exclCents);
  return { exclCents, vatCents, inclCents: exclCents + vatCents };
}

export function exclVat(incl: number) {
  return centsToEuros(moneyFromInclCents(eurosToCents(incl)).exclCents);
}

export function inclVat(excl: number) {
  return centsToEuros(moneyFromExclCents(eurosToCents(excl)).inclCents);
}

export type LineMoney = MoneyCents & {
  qty: number;
  unitInclCents: number;
};

/**
 * Eén orderregel vanuit de Shopify-stukprijs incl. btw, in centen.
 * De getoonde stukprijs (incl. en excl., afgerond op centen) maal het aantal
 * is het regeltotaal. Btw van de regel is het verschil tussen die twee,
 * niet een nieuwe 21%-afronding over het regeltotaal of over de bestelling.
 * PDP, snelbestellen, calculator, winkelwagen en afrekenen gebruiken deze functie.
 */
export function lineFromUnitInclCents(unitInclCents: number, qty: number): LineMoney {
  const safeQty = Number.isFinite(qty) ? Math.max(0, Math.round(qty)) : 0;
  const unit = moneyFromInclCents(Math.trunc(unitInclCents));
  const inclCents = unit.inclCents * safeQty;
  const exclCents = unit.exclCents * safeQty;
  return {
    inclCents,
    exclCents,
    vatCents: inclCents - exclCents,
    qty: safeQty,
    unitInclCents: unit.inclCents,
  };
}

export function lineFromUnitIncl(unitInclEuros: number, qty: number): LineMoney {
  return lineFromUnitInclCents(eurosToCents(unitInclEuros), qty);
}

/** Zelfde regel als `lineFromUnitIncl`, voor een bron die excl. btw is (kozijn). */
export function lineFromUnitExcl(unitExclEuros: number, qty: number): LineMoney {
  const safeQty = Number.isFinite(qty) ? Math.max(0, Math.round(qty)) : 0;
  const unit = moneyFromExclCents(eurosToCents(unitExclEuros));
  const exclCents = unit.exclCents * safeQty;
  const inclCents = unit.inclCents * safeQty;
  return {
    inclCents,
    exclCents,
    vatCents: inclCents - exclCents,
    qty: safeQty,
    unitInclCents: unit.inclCents,
  };
}

export function pdpAmounts(shopifyIncl: number) {
  return lineFromUnitIncl(shopifyIncl, 1);
}

export function calculatorAmounts(shopifyIncl: number, qty: number) {
  return lineFromUnitIncl(shopifyIncl, qty);
}

export function cartLineAmounts(shopifyIncl: number, qty: number) {
  return lineFromUnitIncl(shopifyIncl, qty);
}

export function sumMoney(parts: MoneyCents[]): MoneyCents {
  return parts.reduce(
    (sum, part) => ({
      inclCents: sum.inclCents + part.inclCents,
      exclCents: sum.exclCents + part.exclCents,
      vatCents: sum.vatCents + part.vatCents,
    }),
    { inclCents: 0, exclCents: 0, vatCents: 0 },
  );
}

export function subtractMoney(total: MoneyCents, part: MoneyCents): MoneyCents {
  return {
    inclCents: total.inclCents - part.inclCents,
    exclCents: total.exclCents - part.exclCents,
    vatCents: total.vatCents - part.vatCents,
  };
}

/** Totaal = som van materiaalregels, min de kortingsregel, plus de verzendregel. */
export function orderFromParts(material: MoneyCents, discountInclEuros: number, shippingInclEuros: number) {
  const discount = moneyFromInclCents(eurosToCents(discountInclEuros));
  const shipping = moneyFromInclCents(eurosToCents(shippingInclEuros));
  const total = subtractMoney(sumMoney([material, shipping]), discount);
  return { material, discount, shipping, total };
}

/** Hele euro's zonder decimalen, zoals in de USP-balk: €499. */
export function euroPlain(value: number) {
  if (Number.isInteger(value)) return `€${value.toLocaleString("nl-NL")}`;
  return formatPrice(value);
}

export type ShippingQuote = {
  /** Excl. btw, op te tellen bij het excl.-subtotaal. 0 als de zending gratis is. */
  shippingExcl: number;
  /** Incl. btw, het bedrag dat de klant ziet. */
  shippingIncl: number;
  remainingExcl: number;
  remainingIncl: number;
};

/**
 * Drempel en transport op het incl.-bedrag. Excl. volgt uit delen door 1,21.
 * Geef `materialIncl` mee als dat al de som van de regels is, zodat de drempel
 * niet opnieuw btw over het excl.-totaal rekent.
 */
export function quoteShipping(subtotalExcl: number, hasLines: boolean, materialIncl?: number): ShippingQuote {
  const materialInclAmount = roundMoney(Math.max(0, materialIncl ?? inclVat(Math.max(0, subtotalExcl))));
  const free = !hasLines || materialInclAmount >= FREE_SHIPPING_FROM;
  const remainingIncl = free ? 0 : roundMoney(FREE_SHIPPING_FROM - materialInclAmount);
  return {
    shippingExcl: free ? 0 : exclVat(SHIPPING_FLAT),
    shippingIncl: free ? 0 : SHIPPING_FLAT,
    remainingExcl: remainingIncl ? exclVat(remainingIncl) : 0,
    remainingIncl,
  };
}

export function shippingEstimateCopy() {
  return `Verzending ${formatPrice(exclVat(SHIPPING_FLAT))} excl. btw. Gratis vanaf ${formatPrice(exclVat(FREE_SHIPPING_FROM))} excl. btw. Het bedrag in de checkout is leidend.`;
}

export function shippingEstimateInclCopy() {
  return `Verzending ${formatPrice(SHIPPING_FLAT)} incl. btw. Gratis vanaf ${formatPrice(FREE_SHIPPING_FROM)} incl. btw. Het bedrag in de checkout is leidend.`;
}

/** Korte regel direct bij de prijs. Zelfde bedragen als de incl.-indicatie, altijd zichtbaar. */
export function shippingBesidePriceCopy() {
  return `Verzending ${formatPrice(SHIPPING_FLAT)}, gratis vanaf € ${FREE_SHIPPING_FROM}`;
}

export function shippingEstimateBothCopy() {
  return `Verzending ${formatPrice(exclVat(SHIPPING_FLAT))} excl. btw (${formatPrice(SHIPPING_FLAT)} incl. 21% btw). Gratis vanaf ${formatPrice(exclVat(FREE_SHIPPING_FROM))} excl. btw (${formatPrice(FREE_SHIPPING_FROM)} incl. 21% btw). Het bedrag in de checkout is leidend.`;
}

export function shippingPolicyCopy() {
  return `We leveren in Nederland. Levering in België kan alleen op aanvraag. Onder ${formatPrice(FREE_SHIPPING_FROM)} incl. btw betaalt u ${formatPrice(SHIPPING_FLAT)} incl. btw verzending (${formatPrice(exclVat(SHIPPING_FLAT))} excl. btw). Vanaf ${formatPrice(FREE_SHIPPING_FROM)} incl. btw is de verzending gratis. Het bedrag in de checkout is het bedrag dat u betaalt.`;
}

export function formatLengthMm(length: string) {
  const meters = length.trim().toLowerCase().match(/^(\d+(?:[.,]\d+)?)\s*(m|meter|mtr)\b/);
  if (meters) {
    const mm = Math.round(Number(meters[1].replace(",", ".")) * 1000);
    return `${mm.toLocaleString("nl-NL")} mm`;
  }
  const mm = length.trim().match(/^(\d+(?:[.,]\d+)?)\s*mm$/i);
  if (mm) {
    const n = Number(mm[1].replace(",", "."));
    if (!Number.isInteger(n)) return `${mm[1].replace(".", ",")} mm`;
    return `${n.toLocaleString("nl-NL")} mm`;
  }
  if (/^\d+$/.test(length.trim())) {
    return `${Number(length).toLocaleString("nl-NL")} mm`;
  }
  return length;
}

export function formatNlNumber(value: number, digits = 1) {
  return value.toLocaleString("nl-NL", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}
