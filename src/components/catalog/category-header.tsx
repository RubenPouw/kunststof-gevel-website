import Link from "next/link";
import type { ReactNode } from "react";

import { CategoryBrandStrip } from "@/components/catalog/category-brand-strip";
import { CategoryIntro } from "@/components/catalog/category-intro";
import type { Brand } from "@/lib/catalog/types";

export function CategoryHeader({
  kicker,
  title,
  intro,
  brands = [],
  sampleHref,
  trail,
  belowIntro,
}: {
  kicker: string;
  title: string;
  intro?: string;
  brands?: Brand[];
  sampleHref?: string;
  trail?: ReactNode;
  belowIntro?: ReactNode;
}) {
  return (
    <div className="container-kg pt-3 sm:pt-4">
      <p className="font-mono text-[13px] leading-none text-kg-text-2">{kicker}</p>
      <h1 className="category-title mt-1">{title}</h1>
      {intro ? <CategoryIntro text={intro} /> : null}
      {belowIntro}
      {brands.length > 0 || sampleHref || trail ? (
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <CategoryBrandStrip brands={brands} />
          {sampleHref ? (
            <Link href={sampleHref} className="text-[14px] leading-none font-medium">
              Gratis kleurstalen aanvragen
            </Link>
          ) : null}
          {trail}
        </div>
      ) : null}
    </div>
  );
}
