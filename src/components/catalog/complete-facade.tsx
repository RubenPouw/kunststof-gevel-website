"use client";

import { useMemo, useState } from "react";

import { LengthPrice } from "@/components/catalog/length-price";
import { ColourName } from "@/components/catalog/colour-name";
import { buttonVariants } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { parseMeters } from "@/lib/area";
import { parseLengthMeters } from "@/lib/catalog/text-rules";
import { cartLineFromVariant } from "@/lib/facade/cart-line";
import { boxesForScrews, completeFacade, piecesFromMeters, type CompleteMode } from "@/lib/facade/complete";
import {
  ACCESSORY_ROLES,
  ROLE_LABEL,
  matchAccessories,
  piecesPerPack,
  type AccessoryRole,
  type MatchedAccessory,
} from "@/lib/facade/match";
import { ruleForProduct } from "@/lib/facade/rules";
import { formatPrice } from "@/lib/format";
import type { Product, ProductVariant } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

const fieldClass =
  "mt-1 h-10 w-full border border-transparent bg-kg-kalk px-3 font-mono text-[14px] text-kg-navy outline-none focus:border-kg-navy";

export function CompleteFacade({
  panel,
  variant,
  companions,
  onOrdered,
}: {
  panel: Product;
  variant: ProductVariant;
  companions: Product[];
  onOrdered: () => void;
}) {
  const rule = ruleForProduct(panel);
  const { add } = useCart();
  const [mode, setMode] = useState<CompleteMode>("sides");
  const [width, setWidth] = useState("8");
  const [height, setHeight] = useState("2.6");
  const [openings, setOpenings] = useState("0");
  const [area, setArea] = useState("20");
  const [outside, setOutside] = useState(String(rule.defaultOutsideCorners));
  const [inside, setInside] = useState(String(rule.defaultInsideCorners));

  const matches = useMemo(
    () => matchAccessories(panel, companions, variant.colorName),
    [companions, panel, variant.colorName],
  );

  const order = useMemo(() => {
    const outsideCount = Number(outside);
    const insideCount = Number(inside);
    return completeFacade({
      rule,
      mode,
      panelsPerM2: variant.panelsPerM2 ?? panel.panelsPerM2 ?? 0,
      widthM: parseMeters(width),
      heightM: parseMeters(height),
      openingsM2: openings.trim() === "" ? 0 : parseMeters(openings),
      areaM2: parseMeters(area),
      outsideCorners: Number.isFinite(outsideCount) ? outsideCount : Number.NaN,
      insideCorners: Number.isFinite(insideCount) ? insideCount : Number.NaN,
      panelLengthM: parseLengthMeters(variant.length),
      workingWidthMm: panel.workingWidthMm,
    });
  }, [area, height, inside, mode, openings, outside, panel, rule, variant, width]);

  const rows = order.ok ? billRows(order, matches, panel, variant, rule.screwsPerBox) : [];
  const buyable = rows.filter((row) => row.qty > 0 && row.variant && row.variant.price > 0);
  const total = buyable.reduce((sum, row) => sum + row.variant!.price * row.qty, 0);

  return (
    <div className="border border-kg-lijn bg-white p-4">
      <p className="font-medium">Complete gevel</p>
      <p className="mt-1 text-[14px] text-kg-navy">
        Kleur: <ColourName value={variant.colorName} />. Lijn: {rule.label}.
      </p>
      <div className="mt-3 flex gap-2">
        <ModeButton active={mode === "sides"} onClick={() => setMode("sides")}>
          Breedte × hoogte
        </ModeButton>
        <ModeButton active={mode === "area"} onClick={() => setMode("area")}>
          Vierkante meters
        </ModeButton>
      </div>
      {mode === "sides" ? (
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <Field label="Breedte (m)" value={width} onChange={setWidth} />
          <Field label="Hoogte (m)" value={height} onChange={setHeight} />
          <Field label="Openingen (m²)" value={openings} onChange={setOpenings} />
        </div>
      ) : (
        <div className="mt-3">
          <Field label="Netto m²" value={area} onChange={setArea} />
        </div>
      )}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Field label="Uitwendige hoeken" value={outside} onChange={setOutside} />
        <Field label="Inwendige hoeken" value={inside} onChange={setInside} />
      </div>

      {order.ok ? (
        <>
          <ul className="mt-4 divide-y divide-kg-lijn border-y border-kg-lijn">
            {rows.map((row) => (
              <li key={row.key} className="flex items-start justify-between gap-3 py-2 text-[14px]">
                <span>
                  <span className="font-medium">{row.label}</span>
                  {row.detail ? <span className="mt-0.5 block text-kg-text-2">{row.detail}</span> : null}
                </span>
                <span className="text-right">
                  {row.qty > 0 && row.variant ? (
                    <>
                      <span className="font-mono">{row.qty}×</span>
                      <span className="mt-0.5 block">
                        <LengthPrice price={row.variant.price} length={row.variant.length} />
                      </span>
                    </>
                  ) : row.product ? (
                    <span className="font-mono text-[13px] text-kg-text-2">niet nodig</span>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 font-mono text-[16px] font-bold">
            {formatPrice(total)} <span className="text-[13px] font-normal text-kg-text-2">incl. btw</span>
          </p>
          <button
            type="button"
            disabled={buyable.length === 0}
            onClick={() => {
              for (const row of buyable) {
                if (!row.product || !row.variant) continue;
                add(cartLineFromVariant(row.product, row.variant, row.qty));
              }
              onOrdered();
            }}
            className={cn(buttonVariants({ variant: "primary", size: "sm" }), "mt-3")}
          >
            Zet alles in bestelling
          </button>
          <p className="mt-2 text-[13px] text-kg-text-2">Je controleert het aantal nog in de winkelwagen.</p>
          <p className="mt-2 font-mono text-[13px] text-kg-text-2">
            Voorstel voor {rule.label}.{" "}
            {order.assumedWall
              ? "Alleen m²: we rekenen een denkbeeldig vlak. Vul breedte en hoogte in voor een strakkere lijst."
              : "Ramen zitten in de openingen. Hoeken staan op de standaard tot u ze wijzigt."}
          </p>
        </>
      ) : (
        <p className="mt-3 border border-kg-navy px-3 py-2 text-[14px] text-kg-navy" role="alert">
          {order.error}
        </p>
      )}
    </div>
  );
}

type BillRow = {
  key: string;
  label: string;
  detail: string;
  qty: number;
  product?: Product;
  variant?: ProductVariant;
};

function billRows(
  order: Extract<ReturnType<typeof completeFacade>, { ok: true }>,
  matches: MatchedAccessory[],
  panel: Product,
  variant: ProductVariant,
  screwsPerBox: number,
): BillRow[] {
  const byRole = new Map(matches.map((item) => [item.role, item]));
  const panelRow: BillRow = {
    key: "paneel",
    label: "Panelen",
    detail: panel.name,
    qty: order.panels,
    product: panel,
    variant,
  };
  const accessoryRows = ACCESSORY_ROLES.map((role) => rowForRole(role, order, byRole.get(role), screwsPerBox));
  return [panelRow, ...accessoryRows];
}

function rowForRole(
  role: AccessoryRole,
  order: Extract<ReturnType<typeof completeFacade>, { ok: true }>,
  match: MatchedAccessory | undefined,
  screwsPerBox: number,
): BillRow {
  const label = ROLE_LABEL[role];
  if (!match) {
    return { key: role, label, detail: "Geen artikel in deze kleur.", qty: 0 };
  }
  const pieceM = parseLengthMeters(match.variant.length);
  let qty = 0;
  if (role === "begin") qty = piecesFromMeters(order.beginM, pieceM);
  if (role === "eind") qty = piecesFromMeters(order.eindM, pieceM);
  if (role === "hoek") qty = piecesFromMeters(order.hoekM, pieceM);
  if (role === "sluit") qty = pieceM ? piecesFromMeters(order.sluitM, pieceM) : order.joints;
  if (role === "schroef") qty = boxesForScrews(order.screwCount, piecesPerPack(match.product, screwsPerBox));
  if (role === "reiniger") qty = order.cleanerUnits;
  return {
    key: role,
    label,
    detail: match.product.name,
    qty,
    product: match.product,
    variant: match.variant,
  };
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="font-mono text-[13px] text-kg-text-2">
      {label}
      <input value={value} onChange={(event) => onChange(event.target.value)} inputMode="decimal" className={fieldClass} />
    </label>
  );
}

function ModeButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "h-10 border px-3 text-[14px] font-medium",
        active ? "border-kg-navy bg-kg-navy text-kg-kalk" : "border-kg-lijn bg-transparent",
      )}
    >
      {children}
    </button>
  );
}
