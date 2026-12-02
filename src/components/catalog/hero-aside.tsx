"use client";

import Image from "next/image";

import { Bevel } from "@/components/brand/section-head";
import { HERO_ASIDE_MODE, type HeroAsideMode, type HeroAsidePhoto } from "@/lib/catalog/hero-aside";
import { isShopifyImage, shopifyImageLoader } from "@/lib/shopify/image";
import { cn } from "@/lib/utils";

/** Light frame in the spot of the old striped panel. Photo, or a small brand mark. */
export function HeroAside({
  mode = HERO_ASIDE_MODE,
  photo,
  logoSrc,
  label,
  bevel = 24,
  priority = false,
  sizes = "(min-width: 1024px) 40vw, 100vw",
  className,
}: {
  mode?: HeroAsideMode;
  photo?: HeroAsidePhoto | null;
  logoSrc?: string;
  label: string;
  bevel?: 8 | 16 | 24 | null;
  priority?: boolean;
  sizes?: string;
  className?: string;
}) {
  const showPhoto = mode === "photo" && Boolean(photo);
  const source = showPhoto ? photo?.productSlug : mode === "logo" ? "logo" : "neutral";
  const frame = cn("relative border border-kg-lijn bg-white", className);
  const mark = (
    <div className="absolute inset-0 grid place-items-center bg-white px-8">
      {logoSrc ? (
        <Image
          src={logoSrc}
          alt=""
          width={240}
          height={72}
          unoptimized
          className="h-12 w-auto max-w-[55%] object-contain lg:h-14"
        />
      ) : (
        <p className="text-center text-[18px] font-bold tracking-[-0.03em] text-kg-navy">{label}</p>
      )}
    </div>
  );
  const content = showPhoto && photo ? (
    <Image
      src={photo.url}
      alt={photo.alt}
      fill
      sizes={sizes}
      priority={priority}
      loader={isShopifyImage(photo.url) ? shopifyImageLoader : undefined}
      className="object-contain p-4"
    />
  ) : (
    mark
  );

  if (bevel === null) {
    return (
      <div className={frame} data-hero-aside={mode} data-hero-source={source}>
        {content}
      </div>
    );
  }

  return (
    <Bevel size={bevel} className={frame} data-hero-aside={mode} data-hero-source={source}>
      {content}
    </Bevel>
  );
}
