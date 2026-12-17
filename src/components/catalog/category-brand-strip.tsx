"use client";

import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";

import { brandLogoSrc, officialBrandLogo } from "@/lib/catalog/brand-logos";
import { brandsForCategoryStrip, CATEGORY_BRAND_COPY } from "@/lib/catalog/category-brands";
import type { Brand } from "@/lib/catalog/types";

function logoSrc(slug: string) {
  return officialBrandLogo(slug) ?? brandLogoSrc(slug);
}

/** Below md the chips are one swipeable row. From md they wrap in the header line. */
export function CategoryBrandStrip({ brands }: { brands: Brand[] }) {
  const tiles = brandsForCategoryStrip(brands);
  const scroller = useRef<HTMLUListElement>(null);
  const [more, setMore] = useState(false);

  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const update = () => {
      const overflow = el.scrollWidth - el.clientWidth > 2;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
      setMore(overflow && !atEnd);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [tiles.length]);

  if (!tiles.length) return null;

  return (
    <div className="flex min-w-0 w-full flex-1 flex-col items-stretch gap-2 md:contents">
      <p id="kies-je-merk" className="shrink-0 font-mono text-[13px] leading-none text-kg-text-2">
        {CATEGORY_BRAND_COPY.title}
      </p>
      <div className="relative min-w-0 w-full md:contents">
        <ul
          ref={scroller}
          aria-labelledby="kies-je-merk"
          className="m-0 flex w-full min-w-0 snap-x snap-mandatory list-none flex-nowrap gap-1.5 overflow-x-auto overscroll-x-contain p-0 [scrollbar-width:none] md:w-auto md:snap-none md:flex-wrap md:overflow-visible [&::-webkit-scrollbar]:hidden"
        >
          {tiles.map((brand) => {
            const logo = logoSrc(brand.slug);
            return (
              <li key={brand.slug} className="max-w-full shrink-0 snap-start md:max-w-none md:snap-align-none">
                <Link
                  href={`/merken/${brand.slug}`}
                  aria-label={logo ? brand.name : undefined}
                  className="inline-flex h-10 snap-start items-center border border-kg-navy bg-white px-2 no-underline hover:border-kg-navy hover:no-underline md:h-8 md:min-h-0 md:snap-align-none md:border-kg-lijn md:px-2"
                >
                  {logo ? (
                    <Image
                      src={logo}
                      alt=""
                      width={88}
                      height={20}
                      unoptimized
                      loading="eager"
                      sizes="88px"
                      className="h-5 w-[88px] object-contain"
                    />
                  ) : (
                    <span className="text-[13px] leading-none font-medium text-kg-navy">{brand.name}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
        {more ? (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-kg-kalk to-transparent md:hidden"
          />
        ) : null}
      </div>
    </div>
  );
}
