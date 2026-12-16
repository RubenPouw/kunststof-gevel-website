import Image from "next/image";
import Link from "next/link";

import { brandLogoSrc, officialBrandLogo } from "@/lib/catalog/brand-logos";
import { brandsForCategoryStrip, CATEGORY_BRAND_COPY } from "@/lib/catalog/category-brands";
import type { Brand } from "@/lib/catalog/types";

function logoSrc(slug: string) {
  return officialBrandLogo(slug) ?? brandLogoSrc(slug);
}

/** Brand chips. Each chip opens the brand page. Below md the label is its own line and the chips wrap at 44px. */
export function CategoryBrandStrip({ brands }: { brands: Brand[] }) {
  const tiles = brandsForCategoryStrip(brands);
  if (!tiles.length) return null;

  return (
    <div className="flex min-w-0 w-full flex-1 flex-col items-stretch gap-2 md:contents">
      <p id="kies-je-merk" className="shrink-0 font-mono text-[13px] leading-none text-kg-text-2">
        {CATEGORY_BRAND_COPY.title}
      </p>
      <ul
        aria-labelledby="kies-je-merk"
        className="m-0 flex w-full min-w-0 list-none flex-wrap gap-2 overflow-visible p-0 md:w-auto md:gap-1.5 md:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {tiles.map((brand) => {
          const logo = logoSrc(brand.slug);
          return (
            <li key={brand.slug} className="max-w-full shrink-0 md:max-w-none">
              <Link
                href={`/merken/${brand.slug}`}
                aria-label={logo ? brand.name : undefined}
                className="inline-flex min-h-11 max-w-full items-center border border-kg-navy bg-white px-3 no-underline hover:border-kg-navy hover:no-underline md:h-8 md:min-h-0 md:border-kg-lijn md:px-2"
              >
                {logo ? (
                  <Image
                    src={logo}
                    alt=""
                    width={88}
                    height={20}
                    unoptimized
                    style={{ width: "auto" }}
                    className="h-6 max-w-[5.5rem] object-contain md:h-5"
                  />
                ) : (
                  <span className="text-[15px] leading-none font-medium text-kg-navy md:text-[13px]">{brand.name}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
