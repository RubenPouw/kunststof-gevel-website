"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { LengthPrice } from "@/components/catalog/length-price";
import { ColourName } from "@/components/catalog/colour-name";
import { coloursEqual, isUniversalColour } from "@/lib/facade/match";
import { cn } from "@/lib/utils";

export type HulpstukItem = {
  slug: string;
  name: string;
  roleLabel: string;
  variants: { colorName: string; hex: string; price: number; length: string }[];
};

export type HulpstukGroup = {
  id: string;
  label: string;
  items: HulpstukItem[];
};

export function HulpstukkenBoard({ groups }: { groups: HulpstukGroup[] }) {
  const [line, setLine] = useState(groups[0]?.id ?? "");
  const [color, setColor] = useState("");
  const group = groups.find((item) => item.id === line) ?? groups[0];
  const colors = useMemo(() => {
    const seen = new Map<string, string>();
    for (const item of group?.items ?? []) {
      for (const variant of item.variants) {
        if (isUniversalColour(variant.colorName)) continue;
        if (!seen.has(variant.colorName)) seen.set(variant.colorName, variant.hex);
      }
    }
    return [...seen.entries()].map(([name, hex]) => ({ name, hex }));
  }, [group]);

  const visible = (group?.items ?? []).filter((item) => {
    if (!color) return true;
    return item.variants.some(
      (variant) => coloursEqual(variant.colorName, color) || isUniversalColour(variant.colorName),
    );
  });

  if (!group) {
    return <p>Er staan nog geen hulpstukken in de catalogus.</p>;
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Productlijn">
        {groups.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === group.id}
            onClick={() => {
              setLine(item.id);
              setColor("");
            }}
            className={cn(
              "h-10 border px-3 text-[14px] font-medium",
              item.id === group.id ? "border-kg-navy bg-kg-navy text-kg-kalk" : "border-kg-lijn bg-white",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <fieldset className="mt-6">
        <legend className="text-[15px] font-medium">Kies je kleur</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setColor("")}
            className={cn(
              "h-10 border px-3 text-[14px]",
              color === "" ? "border-kg-navy bg-kg-navy text-kg-kalk" : "border-kg-lijn bg-white",
            )}
          >
            Alle kleuren
          </button>
          {colors.map((swatch) => (
            <button
              key={swatch.name}
              type="button"
              onClick={() => setColor(swatch.name)}
              aria-pressed={color === swatch.name}
              className={cn(
                "flex h-10 items-center gap-2 border px-2 text-[14px]",
                color === swatch.name ? "border-kg-navy" : "border-kg-lijn",
              )}
            >
              <span className="size-5 border border-kg-lijn" style={{ background: swatch.hex }} />
              <ColourName value={swatch.name} />
            </button>
          ))}
        </div>
      </fieldset>

      <ul id={group.id} className="mt-8 divide-y divide-kg-lijn border-y border-kg-lijn">
        {visible.length === 0 ? (
          <li className="py-4 text-[15px]">In deze kleur staan geen hulpstukken voor deze lijn.</li>
        ) : (
          visible.map((item) => {
            const variant =
              item.variants.find((entry) => color && coloursEqual(entry.colorName, color)) ??
              item.variants.find((entry) => !isUniversalColour(entry.colorName)) ??
              item.variants[0];
            if (!variant) return null;
            const href = `/producten/${item.slug}?kleur=${encodeURIComponent(variant.colorName)}`;
            return (
              <li key={item.slug} className="flex flex-wrap items-start justify-between gap-3 py-3">
                <div>
                  <p className="font-mono text-[13px] text-kg-text-2">{item.roleLabel}</p>
                  <p className="text-[16px] font-medium">
                    <Link href={href}>{item.name}</Link>
                  </p>
                  <p className="text-[14px] text-kg-text-2">
                    {isUniversalColour(variant.colorName) ? (
                      <>{variant.colorName}, past bij elke kleur</>
                    ) : (
                      <ColourName value={variant.colorName} />
                    )}
                  </p>
                </div>
                <LengthPrice price={variant.price} length={variant.length} />
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}
