import Image from "next/image";
import Link from "next/link";

import { brandLogoSrc, officialBrandLogo } from "@/lib/catalog/brand-logos";
import { brandsForCategoryStrip, CATEGORY_BRAND_COPY } from "@/lib/catalog/category-brands";
import type { Brand } from "@/lib/catalog/types";

function logoSrc(slug: string) {
  return officialBrandLogo(slug) ?? brandLogoSrc(slug);
}

/** Compact brand chips. Each chip opens the brand page. */
export function CategoryBrandStrip({ brands }: { brands: Brand[] }) {
  const tiles = brandsForCategoryStrip(brands);
  if (!tiles.length) return null;

  return (
    <div className="flex min-w-0 flex-1 items-center gap-2 md:contents">
      <p id="kies-je-merk" className="shrink-0 font-mono text-[13px] leading-none text-kg-text-2">
        {CATEGORY_BRAND_COPY.title}
      </p>
      <ul
        aria-labelledby="kies-je-merk"
        className="m-0 flex min-w-0 list-none gap-1.5 overflow-x-auto p-0 [scrollbar-width:none] md:flex-wrap md:overflow-visible [&::-webkit-scrollbar]:hidden"
      >
        {tiles.map((brand) => {
          const logo = logoSrc(brand.slug);
          return (
            <li key={brand.slug} className="shrink-0">
              <Link
                href={`/merken/${brand.slug}`}
                aria-label={logo ? brand.name : undefined}
                className="inline-flex h-8 items-center border border-kg-lijn bg-white px-2 no-underline hover:border-kg-navy hover:no-underline"
              >
                {logo ? (
                  <Image
                    src={logo}
                    alt=""
                    width={88}
                    height={20}
                    unoptimized
                    style={{ width: "auto" }}
                    className="h-5 max-w-[5.5rem] object-contain"
                  />
                ) : (
                  <span className="text-[13px] leading-none font-medium text-kg-navy">{brand.name}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
