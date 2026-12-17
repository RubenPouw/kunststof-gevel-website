"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import { ProductPhoto } from "@/components/brand/product-photo";
import { ShippingEstimate, VatLengthCaption, VatPrice } from "@/components/brand/vat-price";
import { ColourName } from "@/components/catalog/colour-name";
import { ColourSwatch } from "@/components/catalog/colour-swatch";
import { SquareMetrePrice } from "@/components/catalog/square-metre-price";
import { buttonVariants } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { colourOptionText } from "@/lib/catalog/colours";
import type { ListingCardModel } from "@/lib/catalog/listing";
import {
  lowestLengthPrice,
  realListingLengths,
  rowAddsToCart,
  rowCanBuy,
  rowCartButtonLabel,
  rowColourMode,
  rowLengthChosen,
  rowLengthMode,
  rowVariant,
} from "@/lib/catalog/listing-row-choice";
import { describeMeasure, isRealListedLength } from "@/lib/catalog/measures";
import { pricePerSquareMetre } from "@/lib/catalog/square-metre";
import { priceUnitSuffix } from "@/lib/catalog/price-unit";
import { formatLengthMm } from "@/lib/format";
import { customerDeliveryLine } from "@/lib/lead-time";
import { productAlt } from "@/lib/seo/alt";
import { cn } from "@/lib/utils";
import { stockLabel } from "@/lib/week";

const controlClass = "h-11 w-full min-w-0 border border-kg-navy bg-white px-2 font-mono text-[13px] text-kg-navy";

export function ListingRow({ card }: { card: ListingCardModel }) {
  const cart = useCart();
  const lengthSelectRef = useRef<HTMLSelectElement>(null);
  const [index, setIndex] = useState(card.activeIndex);
  const [length, setLength] = useState("");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const swatch = card.swatches[index] ?? card.swatches[0];
  const lengthChoices = realListingLengths(swatch);
  const colourMode = rowColourMode(card.swatches.length);
  const lengthMode = rowLengthMode(lengthChoices.length);
  const lengthChosen = rowLengthChosen(lengthMode, length, lengthChoices);
  const variant = rowVariant(swatch, lengthChoices, length);
  const incl = variant?.price ?? 0;
  const fromPrice = lowestLengthPrice(lengthChoices);
  const canBuy = rowCanBuy({
    hasPrice: card.hasPrice,
    lengthMode,
    lengthChosen,
    choices: lengthChoices,
    selectedPrice: incl,
  });
  const buttonLabel = rowCartButtonLabel({ canBuy, lengthMode, lengthChosen, added });
  const singleLength = lengthMode === "text" ? lengthChoices[0]?.length : "";
  const status = stockLabel(variant?.inStock ?? false, variant?.stockText);
  const delivery = variant
    ? customerDeliveryLine({
        category: card.category,
        slug: card.slug,
        inStock: variant.inStock,
        stockText: variant.stockText,
      })
    : "";
  const unit = priceUnitSuffix({
    saleUnit: card.saleUnit,
    length: card.saleUnit === "sheet" ? "3050 × 1300 mm" : (variant?.length || singleLength || lengthChoices[0]?.length),
    category: card.category,
    name: card.name,
  });
  const sku = (variant?.sku ?? "").replace(/-3M$/, "");
  const perM2 = variant
    ? pricePerSquareMetre({
        priceIncl: incl,
        workingWidthMm: card.saleUnit === "sheet" ? undefined : card.workingWidthMm,
        length: card.saleUnit === "sheet" ? undefined : variant.length,
        sheetM2: card.saleUnit === "sheet" ? card.sheetM2 : undefined,
      })
    : undefined;
  const image = variant?.image ?? swatch?.image;
  const measure = describeMeasure(card.name, lengthChoices.length ? (variant?.length ?? "") : "stuk", card.workingWidthMm);
  const captionLength = card.saleUnit === "sheet" ? "3050 × 1300 mm" : variant?.length;

  function pickColour(nextIndex: number) {
    const match = card.swatches[nextIndex];
    setIndex(nextIndex);
    const choices = realListingLengths(match);
    if (choices.length > 1 && !choices.some((item) => item.length === length && isRealListedLength(item.length))) {
      setLength("");
    }
  }

  function add() {
    if (!rowAddsToCart(buttonLabel) || !variant || !swatch || !(variant.price > 0)) return;
    cart.add({
      productSlug: card.slug,
      variantSku: variant.sku,
      qty,
      name: card.name,
      brand: card.brand,
      colorName: swatch.name,
      price: variant.price,
      shopifyVariantId: variant.shopifyVariantId,
      hex: swatch.hex,
      image: image?.url,
      length: variant.length,
      skuLabel: sku,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  }

  function onCartClick() {
    if (buttonLabel === "Kies lengte") {
      lengthSelectRef.current?.focus();
      return;
    }
    add();
  }

  const measureText =
    measure.text === "Stuk"
      ? "Per stuk"
      : measure.label === "Werkende breedte"
        ? `${measure.text} werkend`
        : `${measure.label} ${measure.text}`;

  const cartText =
    added && buttonLabel === "Toegevoegd"
      ? `Toegevoegd · ${cart.lines.length} ${cart.lines.length === 1 ? "regel" : "regels"}`
      : buttonLabel;

  return (
    <article className="kg-soft-card grid w-full min-w-0 items-center gap-3 p-4 [grid-template-areas:'thumb_info_price'_'tools_tools_buy'] grid-cols-[72px_minmax(0,1fr)_auto] min-[1200px]:grid-cols-[72px_minmax(0,1fr)_minmax(0,auto)_auto_auto] min-[1200px]:[grid-template-areas:'thumb_info_tools_price_buy']">
      <Link href={`/producten/${card.slug}`} className="shrink-0 text-inherit no-underline hover:no-underline [grid-area:thumb]">
        <ProductPhoto
          image={image}
          alt={productAlt(card, swatch?.name)}
          sizes="72px"
          fallback={swatch?.hex}
          bevel={8}
          className="size-[72px]"
          imageClassName="p-1"
        />
      </Link>
      <div className="min-w-0 [grid-area:info]">
          {sku ? <p className="font-mono text-[13px] break-words text-kg-text-2">Art. {sku}</p> : null}
          <h3 className="mt-0.5 text-[16px] leading-snug font-medium break-words">
            <Link href={`/producten/${card.slug}`} className="text-inherit no-underline hover:no-underline">
              {card.name}
            </Link>
          </h3>
          {lengthChoices.length > 0 && card.workingWidthMm ? (
            <p className="mt-1 font-mono text-[13px] text-kg-text-2">{card.workingWidthMm} mm werkend</p>
          ) : null}
          {singleLength ? (
            <p className="mt-0.5 font-mono text-[12px] text-kg-text-2">{formatLengthMm(singleLength)}</p>
          ) : null}
          {variant ? (
            <p className="mt-1 font-mono text-[13px]" style={{ color: status.color }}>
              {delivery}
            </p>
          ) : null}
      </div>

      <div className="flex min-w-0 flex-wrap items-center gap-2 [grid-area:tools]">
          {colourMode === "text" && swatch ? (
            <ColourName value={swatch.name} className="font-mono text-[12px] text-kg-text-2" />
          ) : null}
          {colourMode === "select" && swatch ? (
            <div className="flex min-w-0 items-center gap-2">
              <ColourSwatch name={swatch.name} hex={swatch.hex} family={swatch.family} size={18} />
              <label className="min-w-0">
                <span className="sr-only">Kleur</span>
                <select
                  aria-label="Kleur"
                  value={String(index)}
                  onChange={(event) => pickColour(Number(event.target.value))}
                  className={cn(controlClass, "w-full max-w-[12rem]")}
                >
                  {card.swatches.map((item, itemIndex) => (
                    <option key={item.sampleId || `${item.name}-${itemIndex}`} value={itemIndex}>
                      {colourOptionText(item.name)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ) : null}
        {lengthMode === "select" ? (
          <label className="block min-w-0">
            <span className="sr-only">Lengte</span>
            <select
              ref={lengthSelectRef}
              aria-label="Lengte"
              value={lengthChosen ? length : ""}
              onChange={(event) => setLength(event.target.value)}
              className={controlClass}
            >
              <option value="">Kies lengte</option>
              {lengthChoices.map((item) => (
                <option key={item.length} value={item.length}>
                  {formatLengthMm(item.length)}
                </option>
              ))}
            </select>
          </label>
        ) : lengthMode === "measure" ? (
          <p className="flex h-11 min-w-0 items-center border border-kg-navy bg-white px-2 font-mono text-[13px] leading-tight text-kg-navy">
            <span className="sr-only">{measure.label}</span>
            {measureText}
          </p>
        ) : null}

        <div className="flex h-11 min-w-0 items-stretch border border-kg-navy">
          <button
            type="button"
            className="grid w-11 place-items-center text-[18px] text-kg-navy"
            aria-label="Minder"
            onClick={() => setQty((current) => Math.max(1, current - 1))}
          >
            −
          </button>
          <input
            value={qty}
            inputMode="numeric"
            aria-label="Aantal"
            onChange={(event) => {
              const next = Number.parseInt(event.target.value.replace(/\D/g, ""), 10);
              setQty(Number.isFinite(next) && next > 0 ? next : 1);
            }}
            className="w-full border-x border-kg-navy bg-white text-center font-mono text-[14px] text-kg-navy outline-none"
          />
          <button
            type="button"
            className="grid w-11 place-items-center text-[18px] text-kg-navy"
            aria-label="Meer"
            onClick={() => setQty((current) => current + 1)}
          >
            +
          </button>
        </div>
      </div>

        <div className="min-w-0 text-right font-mono [grid-area:price]">
          {variant && incl > 0 ? (
            <span className="block">
              <span className="block text-[18px] leading-none font-medium text-kg-navy">
                <VatPrice incl={incl} labeled={false} suffix={` ${unit}`} />
              </span>
              <VatLengthCaption length={captionLength} withVat={false} className="mt-1 block text-[12px] text-kg-text-2" />
            </span>
          ) : buttonLabel === "Kies lengte" && fromPrice ? (
            <span className="block text-[18px] leading-none font-medium text-kg-navy">
              vanaf <VatPrice incl={fromPrice} labeled={false} suffix={` ${unit}`} />
            </span>
          ) : (
            <span className="text-[14px] text-kg-text-2">Prijs op aanvraag</span>
          )}
          {variant && incl > 0 ? <SquareMetrePrice incl={perM2} /> : null}
          {variant && incl > 0 ? (
            <p className="mt-1 text-[12px] font-normal text-kg-text-2">
              <ShippingEstimate />
            </p>
          ) : null}
        </div>

        {canBuy ? (
          <button
            type="button"
            onClick={onCartClick}
            aria-label="Voeg toe aan winkelwagen"
            className={cn(buttonVariants({ variant: "primary", size: "sm" }), "h-auto min-h-11 w-full min-w-0 px-2 whitespace-normal text-center leading-tight [grid-area:buy]")}
          >
            {cartText}
          </button>
        ) : (
          <Link
            href={`/producten/${card.slug}`}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-11 w-full min-w-0 px-2 whitespace-normal text-center leading-tight no-underline hover:no-underline [grid-area:buy]")}
          >
            Bekijk
          </Link>
        )}
    </article>
  );
}
