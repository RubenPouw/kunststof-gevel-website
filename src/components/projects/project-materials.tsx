import Link from "next/link";

import { LengthPrice } from "@/components/catalog/length-price";
import { buttonVariants } from "@/components/ui/button";
import { shopForProject } from "@/data/project-shop";
import type { Project } from "@/data/projects";
import { getDefaultVariant } from "@/lib/catalog/helpers";
import type { Product, ProductVariant } from "@/lib/catalog/types";
import { coloursEqual, companionsByRole, matchAccessories, ROLE_LABEL } from "@/lib/facade/match";
import { findProjectProduct, projectStaalHref } from "@/lib/projects";
import { cn } from "@/lib/utils";

export function ProjectMaterials({ project, products }: { project: Project; products: Product[] }) {
  const shop = shopForProject(project);
  const panel = findProjectProduct(products, project.product);
  const linked = panel && shop?.colorName ? panel.variants.find((variant) => coloursEqual(variant.colorName, shop.colorName ?? "")) : undefined;
  const priced = linked && linked.price > 0 ? linked : undefined;

  return (
    <section className="mt-14 max-w-2xl border border-kg-lijn bg-white p-5">
      <h2 className="text-[22px] font-medium tracking-[-0.03em]">Materiaallijst</h2>
      <p className="mt-2 text-[15px] leading-[1.5] text-kg-text-2">
        Het paneel en de hulpstukken van dezelfde lijn. Een kleur krijgt alleen een link als die naam op het artikel staat.
      </p>
      {!panel ? (
        <p className="mt-4 text-[15px]">Het exacte paneel van dit project is nog niet gekoppeld.</p>
      ) : (
        <ul className="mt-4 divide-y divide-kg-lijn border-y border-kg-lijn">
          <MaterialRow
            label="Paneel"
            product={panel}
            variant={priced}
            colourLinked={Boolean(priced)}
          />
          {priced
            ? matchAccessories(panel, products, priced.colorName).map((item) => (
                <MaterialRow
                  key={item.role}
                  label={ROLE_LABEL[item.role]}
                  product={item.product}
                  variant={item.variant.price > 0 ? item.variant : undefined}
                  colourLinked={item.sameColour}
                />
              ))
            : companionsByRole(panel, products).map((item) => (
                <MaterialRow key={item.role} label={ROLE_LABEL[item.role]} product={item.product} colourLinked={false} />
              ))}
        </ul>
      )}
      {!priced ? (
        <p className="mt-4 text-[15px] text-kg-text-2">Kleur nog niet gekoppeld. Kies de kleur op de productpagina.</p>
      ) : (
        <p className="mt-4">
          <Link
            href={projectStaalHref(panel)}
            className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "no-underline hover:no-underline")}
          >
            Staal van deze kleur
          </Link>
        </p>
      )}
    </section>
  );
}

function MaterialRow({
  label,
  product,
  variant,
  colourLinked,
}: {
  label: string;
  product: Product;
  variant?: ProductVariant;
  colourLinked: boolean;
}) {
  const priced = variant ?? getDefaultVariant(product);
  const href = colourLinked
    ? `/producten/${product.slug}?kleur=${encodeURIComponent(priced.colorName)}`
    : `/producten/${product.slug}`;
  return (
    <li className="flex flex-wrap items-start justify-between gap-3 py-3">
      <div>
        <p className="font-mono text-[13px] text-kg-text-2">{label}</p>
        <p className="text-[16px] font-medium">
          <Link href={href}>{product.name}</Link>
        </p>
      </div>
      <LengthPrice price={priced.price} length={priced.length} />
    </li>
  );
}
