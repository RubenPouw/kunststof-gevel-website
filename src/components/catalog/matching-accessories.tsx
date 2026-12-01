"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { LengthPrice } from "@/components/catalog/length-price";
import { QtyStepper } from "@/components/catalog/qty-stepper";
import { ColourName } from "@/components/catalog/colour-name";
import { buttonVariants } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { cartLineFromVariant } from "@/lib/facade/cart-line";
import { lineIdForProduct } from "@/lib/facade/rules";
import {
  ROLE_LABEL,
  isCladdingPanel,
  matchAccessories,
  type MatchedAccessory,
} from "@/lib/facade/match";
import type { Product } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

export function MatchingAccessories({
  panel,
  companions,
  colorName,
}: {
  panel: Product;
  companions: Product[];
  colorName: string;
}) {
  const matches = useMemo(
    () => matchAccessories(panel, companions, colorName),
    [colorName, companions, panel],
  );
  const { add } = useCart();
  const [qty, setQty] = useState<Record<string, number>>({});
  const [added, setAdded] = useState<string | null>(null);

  if (!isCladdingPanel(panel)) return null;

  const line = lineIdForProduct(panel);

  return (
    <section className="mt-16 mb-8">
      <h2 className="text-[22px] font-bold tracking-[-0.03em]">Profielen in deze kleur</h2>
      <p className="mt-2 max-w-2xl text-[15px] leading-[1.5] text-kg-text-2">
        Begin, eind, hoek en sluiting, plus schroeven en reiniger. Zelfde merk en lijn als het paneel. De prijs is de
        variantprijs per lengte, incl. btw.
      </p>
      {matches.length === 0 ? (
        <p className="mt-4 border border-kg-navy px-3 py-2 text-[15px] text-kg-navy">
          Voor deze kleur staan geen hulpstukken van deze lijn in de shop.
        </p>
      ) : (
        <ul className="mt-5 divide-y divide-kg-lijn border border-kg-lijn bg-white">
          {matches.map((item) => (
            <AccessoryRow
              key={item.role}
              item={item}
              qty={qty[item.role] ?? 1}
              added={added === item.role}
              onQty={(next) => setQty((current) => ({ ...current, [item.role]: next }))}
              onAdd={() => {
                const count = qty[item.role] ?? 1;
                if (!(item.variant.price > 0)) return;
                add(cartLineFromVariant(item.product, item.variant, count));
                setAdded(item.role);
              }}
            />
          ))}
        </ul>
      )}
      <p className="mt-4 text-[15px]">
        <Link href={`/hulpstukken#${line}`}>Alle hulpstukken van deze lijn</Link>
      </p>
    </section>
  );
}

export function AccessoryRow({
  item,
  qty,
  added,
  onQty,
  onAdd,
}: {
  item: MatchedAccessory;
  qty: number;
  added: boolean;
  onQty: (next: number) => void;
  onAdd: () => void;
}) {
  const href = `/producten/${item.product.slug}?kleur=${encodeURIComponent(item.variant.colorName)}`;
  const canBuy = item.variant.price > 0;
  return (
    <li className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div>
        <p className="font-mono text-[13px] text-kg-text-2">{ROLE_LABEL[item.role]}</p>
        <p className="mt-1 text-[16px] font-medium">
          <Link href={href} className="text-inherit no-underline hover:underline">
            {item.product.name}
          </Link>
        </p>
        <p className="mt-1 text-[14px] text-kg-text-2">
          {item.sameColour ? (
            <ColourName value={item.variant.colorName} />
          ) : (
            <>
              {item.variant.colorName}, past bij elke kleur
            </>
          )}
        </p>
        <p className="mt-1">
          <LengthPrice price={item.variant.price} length={item.variant.length} />
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <QtyStepper value={qty} onChange={onQty} label={ROLE_LABEL[item.role]} />
        <button
          type="button"
          onClick={onAdd}
          disabled={!canBuy}
          className={cn(buttonVariants({ variant: "primary", size: "sm" }))}
        >
          Toevoegen
        </button>
        {added ? <p className="w-full font-mono text-[13px] text-kg-stock">Toegevoegd. Je past het aantal nog aan.</p> : null}
      </div>
    </li>
  );
}
