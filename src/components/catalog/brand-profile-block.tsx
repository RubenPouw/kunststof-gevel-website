import Image from "next/image";
import Link from "next/link";

import { ProductPhoto } from "@/components/brand/product-photo";
import { VatPrice } from "@/components/brand/vat-price";
import { SampleAddButton } from "@/components/samples/sample-add-button";
import { buttonVariants } from "@/components/ui/button";
import { officialBrandLogo, brandLogoSrc } from "@/lib/catalog/brand-logos";
import {
  BRAND_PROFILE_COPY,
  lengthCaption,
  lengthOffer,
  pickBrandProfiles,
  widthLabel,
} from "@/lib/catalog/brand-profiles";
import { profileSampleHref } from "@/lib/catalog/profile-sample-href";
import type { Brand, Product } from "@/lib/catalog/types";
import { productAlt } from "@/lib/seo/alt";
import { cn } from "@/lib/utils";

function logoSrc(slug: string) {
  return officialBrandLogo(slug) ?? brandLogoSrc(slug);
}

export function BrandProfileBlock({
  products,
  brand,
  showLogo = true,
}: {
  products: Product[];
  brand: Brand;
  /** Logo, then the title, then the cards. On by default. */
  showLogo?: boolean;
}) {
  const selection = pickBrandProfiles(products, brand);
  if (selection.products.length === 0) return null;
  const logo = showLogo ? logoSrc(brand.slug) : undefined;
  const columns = "grid-cols-2 lg:grid-cols-4";

  return (
    <section className="mt-2 mb-8" aria-labelledby="profielblok-titel">
      {showLogo ? (
        <div className="mb-2 flex h-8 items-center lg:hidden">
          {logo ? (
            <Image
              src={logo}
              alt={brand.name}
              width={180}
              height={48}
              unoptimized
              className="h-8 w-auto max-w-[10rem] object-contain object-left"
            />
          ) : (
            <p className="text-[18px] font-bold tracking-[-0.02em] text-kg-navy">{brand.name}</p>
          )}
        </div>
      ) : null}
      <h2 id="profielblok-titel" className="text-[22px] font-bold tracking-[-0.03em]">
        {BRAND_PROFILE_COPY.title}
      </h2>
      <p className="mt-1 max-w-2xl text-[15px] text-kg-text-2">
        {selection.sheets ? BRAND_PROFILE_COPY.sheetLead : BRAND_PROFILE_COPY.lead}
      </p>
      <div className={cn("mt-2 grid gap-2", columns)}>
        {selection.products.map((product) => {
          const offer = lengthOffer(product);
          const color = product.colors.find((item) => item.name === offer?.variant.colorName) ?? product.colors[0];
          const width = widthLabel(product);
          const image = offer?.variant.image ?? product.images[0];
          return (
            <article key={product.slug} className="kg-soft-card flex h-full flex-col">
              <Link href={`/producten/${product.slug}`} className="block px-1.5 pt-1.5 text-inherit no-underline hover:no-underline">
                <ProductPhoto
                  image={image}
                  alt={productAlt(product)}
                  sizes="(min-width: 1024px) 240px, 50vw"
                  fallback={color?.hex}
                  className="kg-card-photo kg-grid-photo"
                />
              </Link>
              <div className="flex flex-1 flex-col gap-0.5 px-2.5 pt-1.5 pb-2.5">
                {width ? <p className="font-mono text-[12px] text-kg-text-2">{width}</p> : null}
                <h3 className="text-[15px] leading-tight font-medium">
                  <Link href={`/producten/${product.slug}`} className="text-inherit no-underline hover:no-underline">
                    {product.name}
                  </Link>
                </h3>
                <div className="mt-0.5 font-mono text-[16px] font-medium">
                  {offer ? (
                    <>
                      <span className="mr-1 text-[13px] font-normal text-kg-text-2">Vanaf</span>
                      <VatPrice incl={offer.incl} labeled={false} />
                    </>
                  ) : (
                    BRAND_PROFILE_COPY.onRequest
                  )}
                </div>
                <p className="kg-vat font-mono text-[12px] text-kg-text-2">
                  <span className="kg-vat-incl">{lengthCaption(offer?.length ?? product.length, "incl")}</span>
                  <span className="kg-vat-excl">{lengthCaption(offer?.length ?? product.length, "excl")}</span>
                </p>
                <div className="mt-1.5 flex flex-col gap-1">
                  <Link
                    href={`/producten/${product.slug}`}
                    className={cn(buttonVariants({ variant: "primary", size: "xs" }), "h-9 min-h-9 w-full whitespace-normal text-center leading-tight no-underline hover:no-underline")}
                  >
                    {BRAND_PROFILE_COPY.view}
                  </Link>
                  {brand.slug === "eurotexx" ? (
                    <Link
                      href={profileSampleHref(product)}
                      className={cn(buttonVariants({ variant: "outline", size: "xs" }), "h-9 min-h-9 w-full whitespace-normal text-center leading-tight no-underline hover:no-underline")}
                    >
                      {BRAND_PROFILE_COPY.sample}
                    </Link>
                  ) : product.sampleable && color ? (
                    <SampleAddButton
                      sample={{
                        id: color.sampleId,
                        brandSlug: product.brandSlug,
                        brandName: product.brand,
                        colorName: color.name,
                        hex: color.hex,
                        ral: color.ral,
                      }}
                      label={BRAND_PROFILE_COPY.sample}
                      size="xs"
                      className="h-9 min-h-9 w-full whitespace-normal text-center leading-tight"
                    />
                  ) : (
                    <Link
                      href="/staalaanvraag"
                      className={cn(buttonVariants({ variant: "outline", size: "xs" }), "h-9 min-h-9 w-full whitespace-normal text-center leading-tight no-underline hover:no-underline")}
                    >
                      {BRAND_PROFILE_COPY.sample}
                    </Link>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {selection.hasMore ? (
        <p className="mt-4">
          <Link href="#producten" className="font-mono text-[13px] text-kg-navy underline">
            {BRAND_PROFILE_COPY.all}
          </Link>
        </p>
      ) : null}
    </section>
  );
}
