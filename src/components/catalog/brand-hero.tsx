import Link from "next/link";

import { Bevel } from "@/components/brand/section-head";
import { RichText } from "@/components/seo/article";
import { buttonVariants } from "@/components/ui/button";
import type { Brand } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

export function BrandHero({
  brand,
  intro,
  heading,
}: {
  brand: Brand;
  intro: string;
  heading?: string;
}) {
  return (
    <section className="container-kg pt-8 lg:pt-10">
      <div className="grid items-end gap-5 lg:grid-cols-[7fr_5fr]">
        <div>
          <p className="font-mono text-[13px] text-kg-text-2">
            <Link href="/" className="no-underline hover:underline">
              Home
            </Link>
            {" / "}
            <Link href="/merken" className="no-underline hover:underline">
              Merken
            </Link>
            {" / "}
            {brand.name}
          </p>
          <h1 className="display-plp mt-3">{heading || brand.name}</h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-[1.5] text-kg-text-2">
            <RichText text={intro} />
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href="/#stalen" className={cn(buttonVariants({ variant: "primary" }), "no-underline hover:no-underline")}>
              {brand.name} stalen aanvragen
            </Link>
            <Link href="/blog/montage-kunststof-gevelbekleding" className={cn(buttonVariants({ variant: "outline" }), "no-underline hover:no-underline")}>
              Montage-uitleg
            </Link>
            <Link href="/offerte" className="font-mono text-[13px] text-kg-text-2 underline">
              Groot project? Prijs op maat
            </Link>
          </div>
        </div>
        <Bevel size={24} className="relative h-[220px] lg:h-[300px]" style={{ background: "#3A3D41" }}>
          <div
            className="absolute inset-0"
            style={{
              background:
                "repeating-linear-gradient(90deg, #2f3236 0 10px, #3A3D41 10px 22px)",
            }}
          />
        </Bevel>
      </div>
    </section>
  );
}
