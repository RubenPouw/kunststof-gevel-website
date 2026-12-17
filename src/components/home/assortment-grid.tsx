import Link from "next/link";

import { ProductPhoto } from "@/components/brand/product-photo";
import { SectionHead } from "@/components/brand/section-head";
import type { ProductImage } from "@/lib/catalog/types";

/**
 * Packshots from the live catalog (Shopify CDN) or /public.
 * Same 4:3 frame and contain crop on every card.
 */
const CARDS: readonly {
  href: string;
  name: string;
  detail: string;
  slug?: string;
  count?: string;
  image: ProductImage;
}[] = [
  {
    href: "/gevelbekleding",
    name: "Gevelbekleding",
    detail: "rabat · potdeksel · sponning",
    slug: "gevelbekleding",
    image: {
      url: "https://cdn.shopify.com/s/files/1/1091/6698/5554/files/FM6051BI12640_03201660_SZ1.jpg?v=1790596967",
      alt: "Kerrafront Trend gevelpaneel 320 mm structuur",
    },
  },
  {
    href: "/kunststof-kozijnen",
    name: "Kunststof kozijnen",
    detail: "op maat · vrijblijvende offerte",
    count: "configurator",
    image: {
      url: "/kozijnen/doorsnede.webp",
      alt: "Doorsnede van een kunststof kozijn",
    },
  },
  {
    href: "/boeidelen",
    name: "Dakranden",
    detail: "boeidelen · keralit",
    slug: "dakranden",
    image: {
      url: "https://cdn.shopify.com/s/files/1/1091/6698/5554/files/FM5938BI13031_01520160_SZ1.jpg?v=1790595251",
      alt: "Volschuim paneel haakse hoek 175x35 mm",
    },
  },
  {
    href: "/hpl-plaat",
    name: "HPL platen",
    detail: "HPL plaat · kleur",
    slug: "hpl-platen",
    image: {
      url: "https://cdn.shopify.com/s/files/1/1091/6698/5554/files/hpl-compact-exterieur-plaat-6-mm-zwartstaal-decor-1700-3050-x-1300-mm-1.jpg?v=1792562952",
      alt: "HPL Compact Exterieur plaat 6 mm Zwartstaal decor 1700",
    },
  },
  {
    href: "/plafondpanelen",
    name: "Plafondpanelen",
    detail: "binnen · badkamer",
    slug: "plafondpanelen",
    image: {
      url: "https://cdn.shopify.com/s/files/1/1091/6698/5554/files/FM295BI2805_06031306_SZ1.jpg?v=1790595455",
      alt: "Florence Startprofiel 2-dl buitenplafond",
    },
  },
];

export function AssortmentGrid({ counts, total }: { counts: Record<string, number>; total: number }) {
  return (
    <section className="container-kg section-kg">
      <SectionHead
        title="Waar gaat u mee aan de slag?"
        aside={
          <Link href="/gevelbekleding" className="font-mono text-[14px] text-kg-text-2 underline-offset-[3px]">
            {total} artikelen
          </Link>
        }
      />
      <div className="grid grid-cols-2 gap-5 min-[768px]:grid-cols-3 min-[1200px]:grid-cols-5 min-[1200px]:gap-5">
        {CARDS.map((app) => (
          <Link
            key={app.href}
            href={app.href}
            className="group flex min-w-0 flex-col gap-3 text-inherit no-underline hover:text-inherit hover:no-underline"
          >
            <ProductPhoto
              image={app.image}
              alt={app.name}
              sizes="(min-width: 1200px) 18vw, (min-width: 768px) 30vw, 45vw"
              fit="cover"
              className="aspect-[4/3] bg-[#D9D5CB]"
            />
            <div className="text-[17px] font-medium leading-[1.3]">{app.name}</div>
            <div className="flex w-full justify-between gap-2 font-mono text-[13px] text-kg-text-2">
              <span className="min-w-0">{app.detail}</span>
              <span>{app.count ?? counts[app.slug ?? ""] ?? 0}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
