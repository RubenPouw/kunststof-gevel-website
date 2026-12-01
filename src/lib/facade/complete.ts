import type { FacadeLineRule } from "@/lib/facade/rules";

export type CompleteMode = "sides" | "area";

export type CompleteInput = {
  rule: FacadeLineRule;
  mode: CompleteMode;
  panelsPerM2: number;
  widthM?: number;
  heightM?: number;
  openingsM2?: number;
  areaM2?: number;
  outsideCorners?: number;
  insideCorners?: number;
  panelLengthM?: number;
  workingWidthMm?: number;
};

export type CompleteOrder = {
  ok: true;
  netM2: number;
  orderM2: number;
  widthM: number;
  heightM: number;
  assumedWall: boolean;
  panels: number;
  waste: number;
  profileWaste: number;
  outsideCorners: number;
  insideCorners: number;
  openingPerimeterM: number;
  beginM: number;
  eindM: number;
  hoekM: number;
  sluitM: number;
  joints: number;
  screwCount: number;
  cleanerUnits: number;
};

export type CompleteResult = CompleteOrder | { ok: false; error: string };

/** Openings split into windows of at most 1.2 m². Perimeter of those squares. */
export function openingPerimeterM(openingsM2: number): number {
  if (!Number.isFinite(openingsM2) || openingsM2 <= 0) return 0;
  const count = Math.max(1, Math.ceil(openingsM2 / 1.2 - 1e-9));
  const each = openingsM2 / count;
  return count * 4 * Math.sqrt(each);
}

export function assumedWall(netM2: number, aspect: number): { widthM: number; heightM: number } {
  const ratio = Number.isFinite(aspect) && aspect > 0 ? aspect : 1;
  const widthM = Math.sqrt(netM2 * ratio);
  return { widthM, heightM: netM2 / widthM };
}

export function piecesFromMeters(meters: number, pieceLengthM: number | undefined): number {
  if (!Number.isFinite(meters) || meters <= 0) return 0;
  if (!pieceLengthM || !Number.isFinite(pieceLengthM) || pieceLengthM <= 0) return 0;
  return Math.ceil(meters / pieceLengthM - 1e-9);
}

/** Joints where a panel length does not cover the full width, plus profile waste. */
export function jointCount(
  widthM: number,
  heightM: number,
  panelLengthM: number | undefined,
  workingWidthMm: number | undefined,
  profileWaste: number,
  rowWidth?: (index: number, rows: number, widthM: number) => number,
): number {
  if (!panelLengthM || panelLengthM <= 0 || widthM <= 0 || heightM <= 0) return 0;
  const rowM = workingWidthMm && workingWidthMm > 0 ? workingWidthMm / 1000 : 0.15;
  const rows = Math.ceil(heightM / rowM - 1e-9);
  let raw = 0;
  for (let index = 0; index < rows; index += 1) {
    const width = rowWidth ? rowWidth(index, rows, widthM) : widthM;
    if (!Number.isFinite(width) || width <= 0) continue;
    raw += Math.max(0, Math.ceil(width / panelLengthM - 1e-9) - 1);
  }
  if (raw <= 0) return 0;
  return Math.ceil(raw * (1 + profileWaste) - 1e-9);
}

export function boxesForScrews(screwCount: number, perBox: number): number {
  if (screwCount <= 0) return 0;
  const size = perBox > 0 ? perBox : 200;
  return Math.ceil(screwCount / size - 1e-9);
}

function cornerCount(value: number | undefined, fallback: number): number | null {
  const chosen = value ?? fallback;
  if (!Number.isFinite(chosen) || chosen < 0 || chosen > 40 || !Number.isInteger(chosen)) return null;
  return chosen;
}

export function completeFacade(input: CompleteInput): CompleteResult {
  if (!Number.isFinite(input.panelsPerM2) || input.panelsPerM2 <= 0) {
    return { ok: false, error: "Voor dit artikel is geen m²-dekking bekend." };
  }
  const outside = cornerCount(input.outsideCorners, input.rule.defaultOutsideCorners);
  const inside = cornerCount(input.insideCorners, input.rule.defaultInsideCorners);
  if (outside == null || inside == null) {
    return { ok: false, error: "Vul hoeken in als een heel getal van 0 tot 40." };
  }

  let netM2 = 0;
  let widthM = 0;
  let heightM = 0;
  let assumed = false;
  let perimeter = 0;

  if (input.mode === "area") {
    const area = input.areaM2 ?? Number.NaN;
    if (!Number.isFinite(area) || area <= 0) {
      return { ok: false, error: "Vul het aantal vierkante meters in." };
    }
    if (area > 8000) {
      return { ok: false, error: "Controleer de m². Tot 8000 m² per berekening." };
    }
    netM2 = area;
    const wall = assumedWall(netM2, input.rule.assumedAspect);
    widthM = wall.widthM;
    heightM = wall.heightM;
    assumed = true;
  } else {
    const width = input.widthM ?? Number.NaN;
    const height = input.heightM ?? Number.NaN;
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
      return { ok: false, error: "Vul breedte en hoogte in meters in." };
    }
    if (width > 200 || height > 40) {
      return { ok: false, error: "Controleer de maten. Breedte tot 200 m, hoogte tot 40 m." };
    }
    const openings = input.openingsM2 ?? 0;
    if (!Number.isFinite(openings) || openings < 0) {
      return { ok: false, error: "Vul openingen in als m², of laat 0 staan." };
    }
    const gross = width * height;
    if (openings > gross) {
      return { ok: false, error: "Openingen zijn groter dan het gevelvlak." };
    }
    netM2 = gross - openings;
    if (netM2 <= 0) {
      return { ok: false, error: "Na aftrek van openingen blijft er geen gevel over." };
    }
    widthM = width;
    heightM = height;
    perimeter = openingPerimeterM(openings);
  }

  const waste = input.rule.panelWaste;
  const profileWaste = input.rule.profileWaste;
  const orderM2 = netM2 * (1 + waste);
  const factor = 1 + profileWaste;

  return {
    ok: true,
    netM2,
    orderM2,
    widthM,
    heightM,
    assumedWall: assumed,
    panels: Math.ceil(orderM2 * input.panelsPerM2 - 1e-9),
    waste,
    profileWaste,
    outsideCorners: outside,
    insideCorners: inside,
    openingPerimeterM: perimeter,
    beginM: widthM * factor,
    eindM: (widthM + 0.5 * perimeter) * factor,
    hoekM: outside * heightM * factor,
    sluitM: (inside * heightM + 0.5 * perimeter) * factor,
    joints: jointCount(widthM, heightM, input.panelLengthM, input.workingWidthMm, profileWaste),
    screwCount: Math.ceil(orderM2 * input.rule.screwsPerM2 - 1e-9),
    cleanerUnits: Math.max(1, Math.ceil(orderM2 / input.rule.cleanerM2PerUnit - 1e-9)),
  };
}
