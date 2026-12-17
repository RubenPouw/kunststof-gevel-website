import Link from "next/link";

import { ProductPhoto } from "@/components/brand/product-photo";
import { ShippingEstimate, VatLengthCaption, VatPrice } from "@/components/brand/vat-price";
import { SampleAddButton } from "@/components/samples/sample-add-button";
import { buttonVariants } from "@/components/ui/button";
import type { Product } from "@/lib/catalog/types";
import { productHasPrice } from "@/lib/catalog/helpers";
import { priceUnitSuffix } from "@/lib/catalog/price-unit";
import { customerDeliveryLine } from "@/lib/lead-time";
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
  const delivery = customerDeliveryLine({
    category: product.category,
    slug: product.slug,
    inStock: variant?.inStock ?? product.inStock,
    stockText: variant?.stockText ?? product.stockText,
  });
  const unit = priceUnitSuffix({
    saleUnit: product.saleUnit,
    length: product.saleUnit === "sheet" ? "3050 × 1300 mm" : variant?.length,
    category: product.category,
    name: product.name,
  });
  const sku = (variant?.sku ?? product.slug).replace(/-3M$/, "");

  return (
    <article className="flex flex-col border border-kg-lijn bg-white">
      <Link href={`/producten/${product.slug}`} className="relative block p-2 text-inherit no-underline hover:no-underline">
        <ProductPhoto
          image={product.images[0]}
          alt={productAlt(product)}
          sizes="(min-width: 1024px) 280px, 50vw"
          fallback={color?.hex}
          className="kg-card-photo"
        />
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 px-3.5 pb-3.5">
        <p className="font-mono text-[13px] text-kg-text-2">
          Art. {sku}
          {product.brand ? ` · ${product.brand}` : ""}
        </p>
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
              <VatPrice incl={incl} labeled={false} suffix={` ${unit}`} />
              <VatLengthCaption
                length={product.saleUnit === "sheet" ? "3050 × 1300 mm" : variant?.length}
                withVat={false}
                className="mt-1 block text-[12px] text-kg-text-2"
              />
              <span className="mt-1 block text-[12px] text-kg-text-2">
                <ShippingEstimate />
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
