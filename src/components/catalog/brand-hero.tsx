import Link from "next/link";

import { HeroAside } from "@/components/catalog/hero-aside";
import { RichText } from "@/components/seo/article";
import { buttonVariants } from "@/components/ui/button";
import { officialBrandLogo, brandLogoSrc } from "@/lib/catalog/brand-logos";
import { panelPhotoForBrand } from "@/lib/catalog/hero-aside";
import type { Brand, Product } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

export function BrandHero({
  brand,
  intro,
  heading,
  products,
}: {
  brand: Brand;
  intro: string;
  heading?: string;
  products: Product[];
}) {
  const photo = panelPhotoForBrand(products, brand);
  const logo = officialBrandLogo(brand.slug) ?? brandLogoSrc(brand.slug);
  return (
    <section className="container-kg pt-4 lg:pt-3">
      <div className="grid items-start gap-4 lg:grid-cols-[7fr_5fr]">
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
          <h1 className="display-plp mt-1">{heading || brand.name}</h1>
          <p className="mt-1 max-w-2xl text-[16px] leading-[1.5] text-kg-text-2">
            <RichText text={intro} />
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2 lg:flex-nowrap">
            <Link href="/#stalen" className={cn(buttonVariants({ variant: "primary", size: "xs" }), "no-underline hover:no-underline")}>
              {brand.name} stalen aanvragen
            </Link>
            <Link href="/blog/montage-kunststof-gevelbekleding" className={cn(buttonVariants({ variant: "outline", size: "xs" }), "no-underline hover:no-underline")}>
              Montage-uitleg
            </Link>
            <Link href="/offerte" className="font-mono text-[13px] text-kg-text-2 underline">
              Groot project? Prijs op maat
            </Link>
          </div>
        </div>
        <HeroAside
          photo={photo}
          logoSrc={logo}
          label={brand.name}
          priority
          sizes="(min-width: 1024px) 40vw, 100vw"
          className="h-[140px] lg:h-[190px]"
        />
      </div>
    </section>
  );
}
