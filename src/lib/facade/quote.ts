import { parseLengthMeters } from "@/lib/catalog/text-rules";
import type { Product, ProductVariant } from "@/lib/catalog/types";
import { centsToEuros, lineFromUnitIncl, sumMoney } from "@/lib/format";

import { boxesForScrews, piecesFromMeters, type CompleteOrder } from "@/lib/facade/complete";
import { PANEL_PLACE, ROLE_PLACE } from "@/lib/facade/copy";
import {
  ACCESSORY_ROLES,
  ROLE_LABEL,
  piecesPerPack,
  type AccessoryRole,
  type MatchedAccessory,
} from "@/lib/facade/match";
import type { PlaneOrder, PlaneShape } from "@/lib/facade/planes";
import type { FacadeLineRule } from "@/lib/facade/rules";

export type QuotePlane = {
  id: string;
  label: string;
  shape: PlaneShape;
  order: PlaneOrder;
};

export type QuotePlaneShare = {
  id: string;
  label: string;
  qty: number;
  note: string;
};

export type FacadeQuoteLine = {
  key: string;
  label: string;
  detail: string;
  place: string;
  qty: number;
  product?: Product;
  variant?: ProductVariant;
  perPlane: QuotePlaneShare[];
};

export type FacadeQuote = {
  lines: FacadeQuoteLine[];
  netM2: number;
  orderM2: number;
  grossM2: number;
  waste: number;
  panels: number;
};

function metersNote(meters: number) {
  return `${meters.toLocaleString("nl-NL", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m`;
}

export function rolePieceCount(
  role: AccessoryRole,
  order: CompleteOrder,
  match: MatchedAccessory | undefined,
  screwsPerBox: number,
): number {
  if (!match) return 0;
  const pieceM = parseLengthMeters(match.variant.length);
  if (role === "begin") return piecesFromMeters(order.beginM, pieceM);
  if (role === "eind") return piecesFromMeters(order.eindM, pieceM);
  if (role === "hoek") return piecesFromMeters(order.hoekM, pieceM);
  if (role === "sluit") return pieceM ? piecesFromMeters(order.sluitM, pieceM) : order.joints;
  if (role === "schroef") return boxesForScrews(order.screwCount, piecesPerPack(match.product, screwsPerBox));
  return order.cleanerUnits;
}

function shareNote(role: AccessoryRole, plane: QuotePlane, match: MatchedAccessory | undefined): string {
  const order = plane.order;
  if (role === "begin") return `${metersNote(order.beginM)} langs de onderkant`;
  if (role === "eind") {
    return plane.shape === "puntgevel"
      ? `${metersNote(order.eindM)} langs de schuine kanten`
      : `${metersNote(order.eindM)} langs de bovenkant`;
  }
  if (role === "hoek") {
    return order.outsideCorners === 0
      ? "geen staande buitenhoek op dit vlak"
      : `${metersNote(order.hoekM)} over ${order.outsideCorners} uitwendige hoeken`;
  }
  if (role === "sluit") {
    const pieceM = match ? parseLengthMeters(match.variant.length) : undefined;
    if (!pieceM) return order.joints > 0 ? `${order.joints} naden` : "geen naad op dit vlak";
    return order.sluitM > 0 ? `${metersNote(order.sluitM)} rond hoeken en openingen` : "geen sluitlengte op dit vlak";
  }
  if (role === "schroef") return `${order.screwCount} schroeven op dit vlak`;
  return "telt mee over alle vlakken";
}

export function buildFacadeQuote(
  panel: Product,
  variant: ProductVariant,
  planes: QuotePlane[],
  matches: MatchedAccessory[],
  rule: FacadeLineRule,
): FacadeQuote {
  const byRole = new Map(matches.map((item) => [item.role, item]));
  const netM2 = planes.reduce((sum, plane) => sum + plane.order.netM2, 0);
  const orderM2 = planes.reduce((sum, plane) => sum + plane.order.orderM2, 0);
  const grossM2 = planes.reduce((sum, plane) => sum + plane.order.grossM2, 0);
  const panels = planes.reduce((sum, plane) => sum + plane.order.panels, 0);
  const screwCount = planes.reduce((sum, plane) => sum + plane.order.screwCount, 0);

  const panelLine: FacadeQuoteLine = {
    key: "paneel",
    label: "Panelen",
    detail: panel.name,
    place: PANEL_PLACE,
    qty: panels,
    product: panel,
    variant,
    perPlane: planes.map((plane) => ({
      id: plane.id,
      label: plane.label,
      qty: plane.order.panels,
      note: `${plane.order.panels} lengtes op ${plane.order.orderM2.toLocaleString("nl-NL", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m² besteld`,
    })),
  };

  const accessoryLines = ACCESSORY_ROLES.map((role) => {
    const match = byRole.get(role);
    const perPlane = planes.map((plane) => ({
      id: plane.id,
      label: plane.label,
      qty: role === "schroef" || role === "reiniger" ? 0 : rolePieceCount(role, plane.order, match, rule.screwsPerBox),
      note: shareNote(role, plane, match),
    }));
    let qty = perPlane.reduce((sum, share) => sum + share.qty, 0);
    if (role === "schroef" && match) {
      qty = boxesForScrews(screwCount, piecesPerPack(match.product, rule.screwsPerBox));
    }
    if (role === "reiniger" && match && planes.length) {
      qty = Math.max(1, Math.ceil(orderM2 / rule.cleanerM2PerUnit - 1e-9));
    }
    return {
      key: role,
      label: ROLE_LABEL[role],
      detail: match ? match.product.name : "Geen artikel in deze kleur.",
      place: ROLE_PLACE[role],
      qty,
      product: match?.product,
      variant: match?.variant,
      perPlane,
    } satisfies FacadeQuoteLine;
  });

  return {
    lines: [panelLine, ...accessoryLines],
    netM2,
    orderM2,
    grossM2,
    waste: planes[0]?.order.waste ?? rule.panelWaste,
    panels,
  };
}

/** Som van de regels. Zelfde centenregel als productpagina en winkelwagen. */
export function quoteMaterialMoney(lines: FacadeQuoteLine[], qtyOf: (line: FacadeQuoteLine) => number) {
  return sumMoney(
    lines.flatMap((line) => {
      const qty = qtyOf(line);
      if (!line.variant || !(line.variant.price > 0) || qty < 1) return [];
      return [lineFromUnitIncl(line.variant.price, qty)];
    }),
  );
}

export function quoteTotalIncl(lines: FacadeQuoteLine[], qtyOf: (line: FacadeQuoteLine) => number) {
  return centsToEuros(quoteMaterialMoney(lines, qtyOf).inclCents);
}
