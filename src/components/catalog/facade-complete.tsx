"use client";

import { useMemo, useState } from "react";

import { AccessoryRow } from "@/components/catalog/matching-accessories";
import { ColourName } from "@/components/catalog/colour-name";
import type { CartLine } from "@/lib/cart";
import { useCart } from "@/lib/cart";
import { cartLineFromVariant } from "@/lib/facade/cart-line";
import { ACCESSORY_ROLES, ROLE_LABEL, isCladdingPanel, matchAccessories } from "@/lib/facade/match";
import type { Product } from "@/lib/catalog/types";

export function FacadeComplete({ lines, catalog }: { lines: CartLine[]; catalog: Product[] }) {
  const { add } = useCart();
  const [qty, setQty] = useState<Record<string, number>>({});
  const [added, setAdded] = useState<Record<string, boolean>>({});

  const groups = useMemo(() => {
    const seen = new Set<string>();
    return lines.flatMap((line) => {
      const product = catalog.find((item) => item.slug === line.productSlug);
      if (!product || !isCladdingPanel(product)) return [];
      const colorName = line.colorName ?? "";
      const key = `${product.slug}:${colorName}`;
      if (seen.has(key)) return [];
      seen.add(key);
      return [{ key, product, colorName }];
    });
  }, [catalog, lines]);

  if (!groups.length) return null;

  return (
    <section className="mt-10 border border-kg-lijn bg-white p-5">
      <h2 className="text-[22px] font-medium tracking-[-0.03em]">Is uw gevel compleet?</h2>
      <p className="mt-2 text-[15px] text-kg-text-2">
        Hulpstukken in de kleur van het paneel. Ontbreekt er een profiel, dan zet u het hier bij.
      </p>
      <div className="mt-5 space-y-8">
        {groups.map((group) => {
          const matches = matchAccessories(group.product, catalog, group.colorName);
          const inCart = new Set(lines.map((line) => line.variantSku));
          const missing = matches.filter((item) => !inCart.has(item.variant.sku));
          const absent = ACCESSORY_ROLES.filter((role) => !matches.some((item) => item.role === role));
          return (
            <div key={group.key}>
              <p className="font-medium">
                {group.product.name}
                {group.colorName ? (
                  <>
                    {" · "}
                    <ColourName value={group.colorName} />
                  </>
                ) : null}
              </p>
              {missing.length === 0 && absent.length === 0 ? (
                <p className="mt-2 text-[14px] text-kg-text-2">De hulpstukken van deze kleur staan in de winkelwagen.</p>
              ) : null}
              {missing.length ? (
                <ul className="mt-3 divide-y divide-kg-lijn border border-kg-lijn">
                  {missing.map((item) => {
                    const id = `${group.key}:${item.role}`;
                    return (
                      <AccessoryRow
                        key={id}
                        item={item}
                        qty={qty[id] ?? 1}
                        added={Boolean(added[id])}
                        onQty={(next) => setQty((current) => ({ ...current, [id]: next }))}
                        onAdd={() => {
                          const count = qty[id] ?? 1;
                          if (!(item.variant.price > 0)) return;
                          add(cartLineFromVariant(item.product, item.variant, count));
                          setAdded((current) => ({ ...current, [id]: true }));
                        }}
                      />
                    );
                  })}
                </ul>
              ) : null}
              {absent.length ? (
                <ul className="mt-3 space-y-1 text-[14px] text-kg-text-2">
                  {absent.map((role) => (
                    <li key={role}>Geen {ROLE_LABEL[role].toLowerCase()} in deze kleur.</li>
                  ))}
                </ul>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
