import Image from "next/image";

import { ListingRow } from "@/components/catalog/listing-row";
import { officialBrandLogo, brandLogoSrc } from "@/lib/catalog/brand-logos";
import { BRAND_SECTION_COPY } from "@/lib/catalog/brand-page";
import { isHplSheetCard } from "@/lib/catalog/brand-profiles";
import { toListingCard } from "@/lib/catalog/listing";
import type { Brand, Product } from "@/lib/catalog/types";
import { site } from "@/lib/site";

function logoSrc(slug: string) {
  return officialBrandLogo(slug) ?? brandLogoSrc(slug);
}

function Section({
  id,
  title,
  lead,
  products,
}: {
  id: string;
  title: string;
  lead: string;
  products: Product[];
}) {
  if (!products.length) return null;
  return (
    <section className="mt-10" aria-labelledby={id}>
      <h2 id={id} className="text-[22px] font-bold tracking-[-0.03em]">
        {title}
      </h2>
      <p className="mt-1 max-w-2xl text-[15px] text-kg-text-2">{lead}</p>
      <div className="mt-4 flex flex-col gap-3">
        {products.map((product) => (
          <ListingRow key={product.slug} card={toListingCard(product)} />
        ))}
      </div>
    </section>
  );
}

export function BrandSections({
  brand,
  panels,
  profiles,
  showLogo = true,
}: {
  brand: Brand;
  panels: Product[];
  profiles: Product[];
  showLogo?: boolean;
}) {
  const logo = showLogo ? logoSrc(brand.slug) : undefined;
  const sheetLead = panels.length > 0 && panels.every((product) => isHplSheetCard(product));
  if (!panels.length && !profiles.length) {
    return (
      <p className="kg-soft-card mt-8 px-6 py-12 text-center text-kg-text-2">
        {brand.name} staat nu niet in de webshopvoorraad. Bel <a href={site.phoneHref}>{site.phone}</a> of vraag een
        offerte, dan kijken we of we het kunnen leveren.
      </p>
    );
  }
  return (
    <div id="producten" className="scroll-mt-[calc(var(--kg-chrome)+16px)]">
      {showLogo ? (
        <div className="mt-8 flex h-12 items-center">
          {logo ? (
            <Image
              src={logo}
              alt={brand.name}
              width={180}
              height={48}
              unoptimized
              className="h-10 w-auto max-w-[12rem] object-contain object-left"
            />
          ) : (
            <p className="text-[18px] font-bold tracking-[-0.02em] text-kg-navy">{brand.name}</p>
          )}
        </div>
      ) : null}
      <Section
        id="merk-panelen"
        title={BRAND_SECTION_COPY.panels}
        lead={sheetLead ? BRAND_SECTION_COPY.sheetLead : BRAND_SECTION_COPY.lead}
        products={panels}
      />
      <Section
        id="merk-profielen"
        title={BRAND_SECTION_COPY.profiles}
        lead={BRAND_SECTION_COPY.lead}
        products={profiles}
      />
    </div>
  );
}
