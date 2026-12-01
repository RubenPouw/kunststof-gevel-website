import type { Metadata } from "next";
import Link from "next/link";

import { HulpstukkenBoard, type HulpstukGroup } from "@/components/catalog/hulpstukken-board";
import { getCatalog } from "@/lib/catalog";
import { accessoryRole, isCladdingPanel, ROLE_LABEL } from "@/lib/facade/match";
import { FACADE_LINE_RULES, lineIdForProduct, type FacadeLineId } from "@/lib/facade/rules";

export const metadata: Metadata = {
  title: "Hulpstukken per productlijn",
  description:
    "Begin-, eind-, hoek- en sluitprofielen, schroeven en reiniger. Per productlijn, met een kleurkiezer. Prijs per lengte incl. btw.",
  alternates: { canonical: "/hulpstukken" },
};

const LINE_ORDER = Object.keys(FACADE_LINE_RULES) as FacadeLineId[];

export default async function HulpstukkenPage() {
  const catalog = await getCatalog();
  const groups = new Map<FacadeLineId, HulpstukGroup>();

  for (const product of catalog.products) {
    if (isCladdingPanel(product)) continue;
    const role = accessoryRole(product.name);
    if (!role) continue;
    const line = lineIdForProduct(product);
    const current = groups.get(line) ?? {
      id: line,
      label: FACADE_LINE_RULES[line].label,
      items: [],
    };
    current.items.push({
      slug: product.slug,
      name: product.name,
      roleLabel: ROLE_LABEL[role],
      variants: product.variants.map((variant) => ({
        colorName: variant.colorName,
        hex: variant.hex,
        price: variant.price,
        length: variant.length,
      })),
    });
    groups.set(line, current);
  }

  const ordered = LINE_ORDER.flatMap((id) => {
    const group = groups.get(id);
    return group && group.items.length ? [group] : [];
  });

  return (
    <div className="container-kg py-12">
      <nav aria-label="Kruimelpad" className="font-mono text-[13px] text-kg-text-2">
        <Link href="/" className="no-underline hover:underline">
          Home
        </Link>
        {" / "}
        <Link href="/montage" className="no-underline hover:underline">
          Bevestiging
        </Link>
      </nav>
      <h1 className="mt-6 text-[34px] leading-[1.05] font-medium tracking-[-0.04em] sm:text-[44px]">
        Hulpstukken per productlijn
      </h1>
      <p className="mt-4 max-w-2xl text-[16px] leading-[1.6] text-kg-text-2">
        Kies de lijn en daarna de kleur. Schroeven en reiniger zonder folie blijven zichtbaar, die passen bij elke
        kleur. De prijs is de variantprijs per lengte, incl. btw.
      </p>
      <div className="mt-8">
        <HulpstukkenBoard groups={ordered} />
      </div>
    </div>
  );
}
