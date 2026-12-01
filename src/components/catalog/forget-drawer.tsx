"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { AccessoryRow } from "@/components/catalog/matching-accessories";
import { buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useCart } from "@/lib/cart";
import { cartLineFromVariant } from "@/lib/facade/cart-line";
import { matchAccessories, type MatchedAccessory } from "@/lib/facade/match";
import type { Product } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

export function ForgetDrawer({
  open,
  onOpenChange,
  panel,
  companions,
  colorName,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  panel: Product;
  companions: Product[];
  colorName: string;
}) {
  const { lines, add } = useCart();
  const [qty, setQty] = useState<Record<string, number>>({});
  const [added, setAdded] = useState<Record<string, boolean>>({});
  const inCart = useMemo(() => new Set(lines.map((line) => line.variantSku)), [lines]);
  const suggestions = useMemo(
    () => matchAccessories(panel, companions, colorName).filter((item) => !inCart.has(item.variant.sku)),
    [colorName, companions, inCart, panel],
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full gap-0 overflow-y-auto border-kg-lijn bg-white p-0 shadow-none sm:max-w-md"
      >
        <SheetHeader className="border-b border-kg-lijn p-5 pr-12">
          <SheetTitle className="text-[22px] font-medium tracking-[-0.03em] text-kg-navy">Vergeet niet</SheetTitle>
          <SheetDescription className="text-[15px] text-kg-text-2">
            Het paneel staat in de winkelwagen. Deze hulpstukken horen bij dezelfde kleur.
          </SheetDescription>
        </SheetHeader>
        {suggestions.length === 0 ? (
          <p className="p-5 text-[15px] text-kg-text-2">De bijpassende hulpstukken staan al in de winkelwagen, of deze lijn heeft er geen in deze kleur.</p>
        ) : (
          <ul className="divide-y divide-kg-lijn">
            {suggestions.map((item) => (
              <AccessoryRow
                key={item.role}
                item={item}
                qty={qty[item.role] ?? 1}
                added={Boolean(added[item.role])}
                onQty={(next) => setQty((current) => ({ ...current, [item.role]: next }))}
                onAdd={() => addSuggestion(item, qty[item.role] ?? 1, add, setAdded)}
              />
            ))}
          </ul>
        )}
        <div className="mt-auto border-t border-kg-lijn p-5">
          <Link
            href="/winkelwagen"
            className={cn(buttonVariants({ variant: "primary", block: true }), "no-underline hover:no-underline")}
          >
            Naar winkelwagen
          </Link>
          <p className="mt-2 text-[13px] text-kg-text-2">Je controleert het aantal daar nog.</p>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function addSuggestion(
  item: MatchedAccessory,
  qty: number,
  add: ReturnType<typeof useCart>["add"],
  setAdded: (value: Record<string, boolean> | ((current: Record<string, boolean>) => Record<string, boolean>)) => void,
) {
  if (!(item.variant.price > 0)) return;
  add(cartLineFromVariant(item.product, item.variant, qty));
  setAdded((current) => ({ ...current, [item.role]: true }));
}
