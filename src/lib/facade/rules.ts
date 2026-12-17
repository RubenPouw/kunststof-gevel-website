/**
 * Rekenregels per productlijn. Status: VOORSTEL, ter goedkeuring.
 *
 * Het paneelaantal volgt het netto vlak plus snijverlies, maal panelen per m².
 * Profielen volgen de omtrek van dat vlak, niet een meterprijs.
 * De prijs van een regel is altijd de Shopify-variantprijs van één lengte of één stuk.
 *
 * Formules, conservatief (liever een lengte te veel dan een gevel die stilvalt):
 * - Netto m² = breedte × hoogte − openingen, of de ingevulde m² (dan al netto).
 * - Bestel-m² = netto × (1 + panelWaste).
 * - Panelen = naar boven afgerond (bestel-m² × panelen per m²).
 * - Alleen m²: een denkbeeldig vlak met verhouding breedte/hoogte = assumedAspect.
 *   1 is vierkant. 4 is een lange, lage dakrand.
 * - Openingen: verdeeld in ramen van max. 1,2 m². Omtrek = aantal × 4 × √(m² per raam).
 *   De helft van die omtrek gaat naar het eindprofiel, de helft naar het sluitprofiel.
 * - Beginprofiel = breedte × (1 + profileWaste).
 * - Eindprofiel = (breedte + halve openingsomtrek) × (1 + profileWaste).
 * - Hoekprofiel = uitwendige hoeken × hoogte × (1 + profileWaste). Standaard 2 hoeken.
 * - Sluitprofiel in lengte = (inwendige hoeken × hoogte + halve openingsomtrek) × (1 + profileWaste).
 * - Sluitstuk per stuk = naden × (1 + profileWaste), naar boven.
 *   Naden = rijen × max(0, lengtes per rij − 1).
 * - Schroeven = bestel-m² × screwsPerM2, gedeeld door het aantal in de doos (naam of 200).
 * - Reiniger = minstens 1, daarna bestel-m² / cleanerM2PerUnit, naar boven.
 */

export const FACADE_RULES_STATUS = "voorstel" as const;

export type FacadeLineId =
  | "keralit"
  | "keralit-dakrand"
  | "vinyplus"
  | "vinyplus-dakrand"
  | "kerrafront"
  | "milexx"
  | "profex"
  | "eurotexx"
  | "default";

export type FacadeLineRule = {
  id: FacadeLineId;
  label: string;
  panelWaste: number;
  profileWaste: number;
  defaultOutsideCorners: number;
  defaultInsideCorners: number;
  screwsPerM2: number;
  screwsPerBox: number;
  cleanerM2PerUnit: number;
  assumedAspect: number;
};

export const FACADE_LINE_RULES: Record<FacadeLineId, FacadeLineRule> = {
  keralit: {
    id: "keralit",
    label: "Keralit",
    panelWaste: 0.1,
    profileWaste: 0.1,
    defaultOutsideCorners: 2,
    defaultInsideCorners: 0,
    screwsPerM2: 16,
    screwsPerBox: 200,
    cleanerM2PerUnit: 20,
    assumedAspect: 1,
  },
  "keralit-dakrand": {
    id: "keralit-dakrand",
    label: "Keralit dakrand",
    panelWaste: 0.1,
    profileWaste: 0.1,
    defaultOutsideCorners: 2,
    defaultInsideCorners: 0,
    screwsPerM2: 10,
    screwsPerBox: 200,
    cleanerM2PerUnit: 25,
    assumedAspect: 4,
  },
  vinyplus: {
    id: "vinyplus",
    label: "VinyPlus",
    panelWaste: 0.1,
    profileWaste: 0.1,
    defaultOutsideCorners: 2,
    defaultInsideCorners: 0,
    screwsPerM2: 12,
    screwsPerBox: 200,
    cleanerM2PerUnit: 20,
    assumedAspect: 1,
  },
  "vinyplus-dakrand": {
    id: "vinyplus-dakrand",
    label: "VinyPlus dakrand",
    panelWaste: 0.1,
    profileWaste: 0.1,
    defaultOutsideCorners: 2,
    defaultInsideCorners: 0,
    screwsPerM2: 10,
    screwsPerBox: 200,
    cleanerM2PerUnit: 25,
    assumedAspect: 4,
  },
  kerrafront: {
    id: "kerrafront",
    label: "Kerrafront",
    panelWaste: 0.1,
    profileWaste: 0.1,
    defaultOutsideCorners: 2,
    defaultInsideCorners: 0,
    screwsPerM2: 12,
    screwsPerBox: 200,
    cleanerM2PerUnit: 20,
    assumedAspect: 1,
  },
  milexx: {
    id: "milexx",
    label: "Milexx",
    panelWaste: 0.1,
    profileWaste: 0.1,
    defaultOutsideCorners: 2,
    defaultInsideCorners: 0,
    screwsPerM2: 10,
    screwsPerBox: 200,
    cleanerM2PerUnit: 25,
    assumedAspect: 4,
  },
  profex: {
    id: "profex",
    label: "Profex",
    panelWaste: 0.1,
    profileWaste: 0.1,
    defaultOutsideCorners: 2,
    defaultInsideCorners: 0,
    screwsPerM2: 14,
    screwsPerBox: 200,
    cleanerM2PerUnit: 20,
    assumedAspect: 1,
  },
  eurotexx: {
    id: "eurotexx",
    label: "Eurotexx",
    panelWaste: 0.1,
    profileWaste: 0.1,
    defaultOutsideCorners: 2,
    defaultInsideCorners: 0,
    screwsPerM2: 14,
    screwsPerBox: 200,
    cleanerM2PerUnit: 20,
    assumedAspect: 1,
  },
  default: {
    id: "default",
    label: "Overige lijn",
    panelWaste: 0.12,
    profileWaste: 0.12,
    defaultOutsideCorners: 2,
    defaultInsideCorners: 0,
    screwsPerM2: 16,
    screwsPerBox: 200,
    cleanerM2PerUnit: 15,
    assumedAspect: 1,
  },
};

export function lineIdForProduct(product: { brandSlug: string; name: string; category?: string }): FacadeLineId {
  const name = product.name.toLowerCase();
  const dakrand = /dakrand|boeideel/.test(name) || product.category === "dakranden";
  const brand = product.brandSlug;
  if (brand === "keralit") return dakrand ? "keralit-dakrand" : "keralit";
  if (brand === "vinyplus") return dakrand ? "vinyplus-dakrand" : "vinyplus";
  if (brand === "kerrafront") return "kerrafront";
  if (brand === "milexx") return "milexx";
  if (brand === "profex") return "profex";
  if (brand === "eurotexx") return "eurotexx";
  return "default";
}

export function ruleForProduct(product: { brandSlug: string; name: string; category?: string }): FacadeLineRule {
  return FACADE_LINE_RULES[lineIdForProduct(product)];
}

/** Merkfilter op /hulpstukken. Een lijn zonder merk gaat naar de hele lijst. */
export function hulpstukkenLineHref(product: { brandSlug: string; name: string; category?: string }) {
  const line = lineIdForProduct(product);
  if (line === "default") return "/hulpstukken";
  const brand = line.endsWith("-dakrand") ? line.slice(0, -"-dakrand".length) : line;
  return `/hulpstukken?merk=${brand}`;
}
