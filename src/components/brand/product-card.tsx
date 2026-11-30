import Link from "next/link";

import { ProductPhoto } from "@/components/brand/product-photo";
import { VatPrice } from "@/components/brand/vat-price";
import { SampleAddButton } from "@/components/samples/sample-add-button";
import { buttonVariants } from "@/components/ui/button";
import { lengthCaption } from "@/lib/catalog/brand-profiles";
import type { Product } from "@/lib/catalog/types";
import { productHasPrice } from "@/lib/catalog/helpers";
import { confirmedLeadTimeWeeks, leadTimeLabel } from "@/lib/lead-time";
import { stockLabel } from "@/lib/week";
import { productAlt } from "@/lib/seo/alt";
import { cn } from "@/lib/utils";

export function ProductCard({
  product,
  showSample = false,
}: {
  product: Product;
  showSample?: boolean;
}) {
  const color = product.colors[0];
  const variant = product.variants[0];
  const incl = variant?.price ?? product.price;
  const status = stockLabel(variant?.inStock ?? product.inStock, variant?.stockText ?? product.stockText);
  const delivery = leadTimeLabel(
    variant?.inStock ?? product.inStock ? null : confirmedLeadTimeWeeks(product.category, product.slug),
    status.text,
  );
  const sku = (variant?.sku ?? product.slug).replace(/-3M$/, "");

  return (
    <article className="flex flex-col border border-kg-lijn bg-white">
      <Link href={`/producten/${product.slug}`} className="relative block p-3 text-inherit no-underline hover:no-underline">
        <ProductPhoto
          image={product.images[0]}
          alt={productAlt(product)}
          sizes="(min-width: 1024px) 280px, 50vw"
          fallback={color?.hex}
          className="aspect-[4/3]"
          imageClassName="p-1"
        />
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 px-3.5 pb-3.5">
        <p className="font-mono text-[13px] text-kg-text-2">Art. {sku} · {product.brand}</p>
        <h3 className="min-h-11 text-[17px] leading-[1.3] font-medium">
          <Link href={`/producten/${product.slug}`} className="text-inherit no-underline hover:no-underline">
            {product.name}
          </Link>
        </h3>
        <p className="font-mono text-[13px] text-kg-text-2">
          {product.colors.length > 0 ? `${product.colors.length} ${product.colors.length === 1 ? "kleur" : "kleuren"} · ` : ""}
          {delivery}
        </p>
        <div className="mt-1 font-mono text-[14px]">
          {productHasPrice(product) ? (
            <>
              <VatPrice incl={incl} labeled={false} />
              <span className="kg-vat mt-1 block text-[12px] text-kg-text-2">
                <span className="kg-vat-incl">
                  {lengthCaption(product.saleUnit === "sheet" ? "3050 × 1300 mm" : variant?.length, "incl")}
                </span>
                <span className="kg-vat-excl">
                  {lengthCaption(product.saleUnit === "sheet" ? "3050 × 1300 mm" : variant?.length, "excl")}
                </span>
              </span>
            </>
          ) : (
            "Prijs op aanvraag"
          )}
        </div>
        <div className={cn("mt-2 flex gap-2", showSample && color ? "flex-col sm:flex-row" : "")}>
          <Link
            href={`/producten/${product.slug}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "no-underline hover:no-underline",
              !showSample && "w-full",
            )}
          >
            Bekijk
          </Link>
          {showSample && color ? (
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
}
