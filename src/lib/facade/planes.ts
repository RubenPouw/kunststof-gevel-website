import type { Product } from "@/lib/catalog/types";

import { completeFacade, jointCount, openingPerimeterM, type CompleteOrder } from "@/lib/facade/complete";
import { isCladdingPanel } from "@/lib/facade/match";
import type { FacadeLineRule } from "@/lib/facade/rules";

export type PlaneShape = "rechthoek" | "puntgevel";

export type PlaneCalcInput = {
  rule: FacadeLineRule;
  shape: PlaneShape;
  panelsPerM2: number;
  widthM: number;
  heightM: number;
  openingsM2?: number;
  outsideCorners?: number;
  insideCorners?: number;
  panelLengthM?: number;
  workingWidthMm?: number;
};

export type PlaneOrder = CompleteOrder & {
  shape: PlaneShape;
  grossM2: number;
  openingsM2: number;
};

export type PlaneResult = PlaneOrder | { ok: false; error: string };

/** Panels the gevel calculator can cover: cladding with a working width and m² coverage. */
export function isCalculablePanel(product: Pick<Product, "name" | "category" | "workingWidthMm" | "saleUnit" | "panelsPerM2" | "variants">) {
  if (!isCladdingPanel(product) || product.saleUnit === "sheet" || !product.workingWidthMm) return false;
  return product.variants.some((variant) => (variant.panelsPerM2 ?? product.panelsPerM2 ?? 0) > 0);
}

function wholeCorners(value: number | undefined, fallback: number): number | null {
  const chosen = value ?? fallback;
  if (!Number.isFinite(chosen) || chosen < 0 || chosen > 40 || !Number.isInteger(chosen)) return null;
  return chosen;
}

/** Two sloping edges of a symmetric gable. The base stays `widthM`. */
export function gableSlopeM(widthM: number, heightM: number) {
  return 2 * Math.hypot(widthM / 2, heightM);
}

/**
 * One facade plane.
 * A rectangle is `completeFacade` unchanged.
 * A puntgevel uses the same waste, screws, openings and joint rule.
 * The surface is width × height / 2. The eindprofiel follows the two slopes
 * instead of a horizontal top. Rows get shorter toward the peak.
 */
export function orderPlane(input: PlaneCalcInput): PlaneResult {
  if (input.shape === "rechthoek") {
    const order = completeFacade({
      rule: input.rule,
      mode: "sides",
      panelsPerM2: input.panelsPerM2,
      widthM: input.widthM,
      heightM: input.heightM,
      openingsM2: input.openingsM2,
      outsideCorners: input.outsideCorners,
      insideCorners: input.insideCorners,
      panelLengthM: input.panelLengthM,
      workingWidthMm: input.workingWidthMm,
    });
    if (!order.ok) return order;
    return {
      ...order,
      shape: "rechthoek",
      grossM2: input.widthM * input.heightM,
      openingsM2: input.openingsM2 ?? 0,
    };
  }
  return orderGable(input);
}

function orderGable(input: PlaneCalcInput): PlaneResult {
  if (!Number.isFinite(input.panelsPerM2) || input.panelsPerM2 <= 0) {
    return { ok: false, error: "Voor dit artikel is geen m²-dekking bekend." };
  }
  const outside = wholeCorners(input.outsideCorners, 0);
  const inside = wholeCorners(input.insideCorners, 0);
  if (outside == null || inside == null) {
    return { ok: false, error: "Vul hoeken in als een heel getal van 0 tot 40." };
  }
  const width = input.widthM;
  const height = input.heightM;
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
  const grossM2 = (width * height) / 2;
  if (openings > grossM2) {
    return { ok: false, error: "Openingen zijn groter dan het gevelvlak." };
  }
  const netM2 = grossM2 - openings;
  if (netM2 <= 0) {
    return { ok: false, error: "Na aftrek van openingen blijft er geen gevel over." };
  }

  const waste = input.rule.panelWaste;
  const profileWaste = input.rule.profileWaste;
  const orderM2 = netM2 * (1 + waste);
  const factor = 1 + profileWaste;
  const perimeter = openingPerimeterM(openings);
  const slopes = gableSlopeM(width, height);

  const order: PlaneOrder = {
    ok: true,
    shape: "puntgevel",
    grossM2,
    openingsM2: openings,
    netM2,
    orderM2,
    widthM: width,
    heightM: height,
    assumedWall: false,
    panels: Math.ceil(orderM2 * input.panelsPerM2 - 1e-9),
    waste,
    profileWaste,
    outsideCorners: outside,
    insideCorners: inside,
    openingPerimeterM: perimeter,
    beginM: width * factor,
    eindM: (slopes + 0.5 * perimeter) * factor,
    hoekM: outside * height * factor,
    sluitM: (inside * height + 0.5 * perimeter) * factor,
    joints: jointCount(
      width,
      height,
      input.panelLengthM,
      input.workingWidthMm,
      profileWaste,
      (index, rows, span) => span * (1 - index / rows),
    ),
    screwCount: Math.ceil(orderM2 * input.rule.screwsPerM2 - 1e-9),
    cleanerUnits: Math.max(1, Math.ceil(orderM2 / input.rule.cleanerM2PerUnit - 1e-9)),
  };
  return order;
}

export function planeShapeLabel(shape: PlaneShape) {
  return shape === "puntgevel" ? "Puntgevel" : "Rechthoek";
}
