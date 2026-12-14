import { customerProductName, isHiddenCustomerBrand } from "@/lib/catalog/customer-text";
import { matchProductLine } from "@/lib/catalog/text-rules";

const LINE_LABEL: Record<string, string> = {
  novicell: "Novicell",
  milinboard: "Milinboard",
  vinytherm: "VinyTherm",
  vinyplus: "VinyPlus",
  kerrafront: "Kerrafront",
  keralit: "Keralit",
  eurotexx: "Eurotexx",
  zierer: "Zierer",
  milexx: "Milexx",
  profex: "Profex",
  unipanel: "Unipanel",
  florence: "Florence",
  fronto: "Fronto",
  werzalit: "Werzalit",
  thomdeck: "ThomDeck",
  multitexx: "Multitexx",
  heering: "Heering",
  milin: "Milin",
};

/** Display name for a known sample line. Unknown slugs stay unnamed. */
export function sampleBrandLabel(slug: string) {
  const label = LINE_LABEL[slug];
  if (!label || isHiddenCustomerBrand(slug, label)) return undefined;
  return label;
}

/** Drop the Shopify placeholder and a stray millimetre token from a sample name. */
export function tidySampleName(value: string) {
  return value
    .replace(/\bdefault\s+title\b/gi, " ")
    .replace(/\bmm\b/gi, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** A name that is only the sheet line, with no colour left after tidying. */
export function isBlankSampleName(value: string) {
  const tidy = tidySampleName(value);
  return !tidy || /^(milyt|flexinplex|hpl|hpl plaat|standaard)$/i.test(tidy);
}

/**
 * Line under a swatch. Folie colours on a Milyt or Flexinplex sheet are that line,
 * not the generic shop brand HPL.
 */
export function sampleLineLabel(colorName: string, source: string, brand = "") {
  const haystack = `${brand} ${source}`;
  if (/folie/i.test(colorName)) {
    if (/\bflexinplex\b/i.test(haystack)) return "Flexinplex";
    if (/\bmilyt\b/i.test(haystack)) return "Milyt";
    return "Folie";
  }
  const named = tidySampleName(brand);
  if (named && !/^hpl$/i.test(named) && !isHiddenCustomerBrand("", named)) return named;
  if (/\bflexinplex\b/i.test(haystack)) return "Flexinplex";
  if (/\bmilyt\b/i.test(haystack)) return "Milyt";
  const branded = matchProductLine(haystack);
  const line = branded ? sampleBrandLabel(branded) : undefined;
  if (line) return line;
  return customerProductName(tidySampleName(source)) || "";
}
