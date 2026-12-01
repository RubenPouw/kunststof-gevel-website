import Link from "next/link";

import { ProductPhoto } from "@/components/brand/product-photo";
import { VatPrice } from "@/components/brand/vat-price";
import { SectionHead } from "@/components/brand/section-head";
import { SampleAddButton } from "@/components/samples/sample-add-button";
import { buttonVariants } from "@/components/ui/button";
import { lengthCaption } from "@/lib/catalog/brand-profiles";
import type { Product } from "@/lib/catalog/types";
import { productAlt } from "@/lib/seo/alt";
import { stockLabel } from "@/lib/week";
import { cn } from "@/lib/utils";

export function Bestsellers({ products }: { products: Product[] }) {
  return (
    <section className="container-kg section-kg">
      <SectionHead
        title="Veel gekozen"
        aside={
          <span className="kg-vat">
            <span className="kg-vat-incl">Prijzen incl. btw</span>
            <span className="kg-vat-excl">Prijzen excl. btw</span>
          </span>
        }
      />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {products.slice(0, 4).map((product) => {
          const variant = product.variants[0];
          const status = stockLabel(product.inStock, product.stockText);
          const color = product.colors[0];
          return (
            <article key={product.slug} className="flex flex-col border border-kg-lijn bg-white">
              <Link href={`/producten/${product.slug}`} className="block p-3 no-underline hover:no-underline">
                <ProductPhoto
                  image={product.images[0]}
                  alt={productAlt(product)}
                  sizes="(min-width: 1024px) 280px, (min-width: 640px) 50vw, 100vw"
                  fallback={color?.hex}
                  className="aspect-[4/3]"
                  imageClassName="p-1"
                />
              </Link>
              <div className="flex flex-1 flex-col gap-2 px-3.5 pb-3.5">
                <div className="font-mono text-[13px] text-kg-text-2">
                  Art. {variant?.sku.replace(/-3M$/, "") ?? product.slug}
                </div>
                <h3 className="min-h-11 text-[17px] leading-[1.3] font-medium">
                  <Link href={`/producten/${product.slug}`} className="text-inherit no-underline hover:no-underline">
                    {product.name}
                  </Link>
                </h3>
                <div className="mt-auto flex justify-between border-t border-kg-lijn pt-2.5 font-mono text-[14px] tabular-nums">
                  <span style={{ color: status.color }}>{status.text}</span>
                  <span className="text-right">
                    <VatPrice incl={variant?.price ?? product.price} labeled={false} />
                    <span className="kg-vat mt-1 block text-[12px] font-normal text-kg-text-2">
                      <span className="kg-vat-incl">
                        {lengthCaption(product.saleUnit === "sheet" ? "3050 × 1300 mm" : variant?.length, "incl")}
                      </span>
                      <span className="kg-vat-excl">
                        {lengthCaption(product.saleUnit === "sheet" ? "3050 × 1300 mm" : variant?.length, "excl")}
                      </span>
                    </span>
                  </span>
                </div>
                <div className="mt-1 flex gap-2">
                  <Link
                    href={`/producten/${product.slug}`}
                    className={cn(buttonVariants({ variant: "primary", size: "sm" }), "flex-1 no-underline hover:no-underline")}
                  >
                    In bestelling
                  </Link>
                  {product.sampleable && color ? (
                    <SampleAddButton
                      sample={{
                        id: color.sampleId,
                        brandSlug: product.brandSlug,
                        brandName: product.brand,
                        colorName: color.name,
                        hex: color.hex,
                        ral: color.ral,
                      }}
                      label="Staal"
                    />
                  ) : null}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
