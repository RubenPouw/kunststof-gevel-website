"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { ProductPhoto } from "@/components/brand/product-photo";
import { ColourName } from "@/components/catalog/colour-name";
import { FacadeComplete } from "@/components/catalog/facade-complete";
import { ShippingEstimate, VatLengthCaption, VatPrice } from "@/components/brand/vat-price";
import { MontageChoice } from "@/components/cart/montage-choice";
import { CartPromise, PrivacyAfterOrder, TermsCheckbox } from "@/components/legal/notices";
import { buttonVariants } from "@/components/ui/button";
import { quoteOrderDiscount } from "@/lib/catalog/volume-discount";
import type { CartMontageItem } from "@/lib/cart-montage-request";
import { moneyForCartLine, resolveCartLine, useCart } from "@/lib/cart";
import { deliveryIndication } from "@/lib/lead-time";
import { centsToEuros, formatLengthMm, formatPrice, orderFromParts, sumMoney } from "@/lib/format";
import { kozijnCartDetails } from "@/lib/kozijnen/cart-line";
import { PROFILE } from "@/lib/kozijnen/config";
import { montageOverviewLabel } from "@/lib/montage-choice";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

export function CartView({ montageEnabled = true }: { montageEnabled?: boolean }) {
  const {
    lines,
    setQty,
    remove,
    materialIncl,
    montageKeuze,
    setMontageKeuze,
    montagePostcode,
    setMontagePostcode,
    montageArea,
    shippingQuote,
  } = useCart();
  const [pickup, setPickup] = useState(false);
  const [montageSent, setMontageSent] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const montageOpen = montageEnabled && montageArea === "inside";
  const montageItems: CartMontageItem[] = lines.flatMap((line) => {
    const resolved = resolveCartLine(line);
    if (!resolved) return [];
    return [
      {
        name: resolved.name,
        colorName: resolved.colorName,
        length: resolved.length,
        qty: line.qty,
        areaM2: resolved.areaM2,
        kind: resolved.kind,
      },
    ];
  });
  const montageQuote = montageOpen && montageItems.length > 0 && !montageSent;
  const checkoutHref = pickup ? "/afrekenen?afhalen=1" : "/afrekenen";

  useEffect(() => {
    if (!montageSent) return;
    const order = document.getElementById("naar-bestellen");
    if (typeof order?.scrollIntoView === "function") {
      order.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }, [montageSent]);
  const priced = lines.flatMap((line) => moneyForCartLine(line)?.money ?? []);
  const material = sumMoney(priced);
  const volume = quoteOrderDiscount(materialIncl);
  const order = orderFromParts(material, volume.discountIncl, pickup ? 0 : shippingQuote.shippingIncl);
  const net = centsToEuros(order.total.exclCents);
  const vat = centsToEuros(order.total.vatCents);
  const totalIncl = centsToEuros(order.total.inclCents);

  return (
    <div className="container-kg py-10">
      <div className="grid items-start gap-8 lg:grid-cols-[8fr_4fr]">
        <div>
          <h1 className="display-pdp">Winkelwagen · {lines.length} regels</h1>

          {lines.length === 0 ? (
            <div className="mt-8 border border-kg-lijn bg-white p-8">
              <p>Uw winkelwagen is leeg.</p>
              <Link
                href="/gevelbekleding"
                className={cn(buttonVariants({ variant: "primary" }), "mt-6 inline-flex no-underline hover:no-underline")}
              >
                Bekijk voorraad
              </Link>
            </div>
          ) : (
            <div className="mt-8">
              <div className="hidden border-b border-kg-navy pb-2 font-mono text-[13px] text-kg-text-2 sm:grid sm:grid-cols-[2fr_0.7fr_0.9fr_1.4fr]">
                <span>Artikel</span>
                <span className="text-right">Aantal</span>
                <span className="text-right">Prijs</span>
                <span className="text-right">Levering</span>
              </div>
              <ul>
                {lines.map((line) => {
                  const row = moneyForCartLine(line);
                  if (!row) return null;
                  const resolved = row.resolved;
                  const lineIncl = centsToEuros(row.money.inclCents);
                  const lineExcl = centsToEuros(row.money.exclCents);
                  const lead =
                    resolved.kind === "kozijn"
                      ? `${PROFILE.leadTimeWeeks} weken`
                      : deliveryIndication({ inStock: resolved.inStock, kozijn: false });
                  const leadColor = resolved.kind === "kozijn" || !resolved.inStock ? "var(--kg-navy)" : "var(--kg-stock)";
                  return (
                    <li
                      key={line.variantSku}
                      className="grid items-start gap-3 border-b border-kg-lijn py-4 sm:grid-cols-[2fr_0.7fr_0.9fr_1.4fr]"
                    >
                      <div className="flex items-center gap-3">
                        <ProductPhoto
                          image={resolved.image ? { url: resolved.image, alt: resolved.name } : undefined}
                          alt={resolved.name}
                          sizes="56px"
                          fallback={resolved.hex}
                          bevel={8}
                          className="size-14 shrink-0 border border-kg-lijn"
                        />
                        <div>
                          <p className="text-[15px] font-medium">{resolved.name}</p>
                          {resolved.colorName ? (
                            <p className="text-[14px] text-kg-navy">
                              <ColourName value={resolved.colorName} />
                            </p>
                          ) : null}
                          <p className="font-mono text-[13px] text-kg-navy">
                            {resolved.skuLabel}
                            {resolved.length &&
                            resolved.kind === "product" &&
                            !resolved.skuLabel.includes(formatLengthMm(resolved.length))
                              ? ` · ${formatLengthMm(resolved.length)}`
                              : ""}
                          </p>
                          {resolved.kind === "kozijn" && line.kozijnLayout && line.kozijnQuery ? (
                            <ul className="mt-2 space-y-0.5 text-[13px] leading-snug text-kg-navy">
                              {kozijnCartDetails(line.kozijnLayout, line.kozijnQuery).map((detail) => (
                                <li key={detail.label}>
                                  <span className="font-mono text-[12px]">{detail.label}: </span>
                                  {detail.value}
                                </li>
                              ))}
                            </ul>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => remove(line.variantSku)}
                            className="mt-1 font-mono text-[12px] text-kg-text-2 underline"
                          >
                            Verwijderen
                          </button>
                        </div>
                      </div>
                      <input
                        type="number"
                        min={1}
                        value={line.qty}
                        onChange={(event) =>
                          setQty(line.variantSku, Math.max(1, Number(event.target.value) || 1))
                        }
                        className="h-10 w-16 justify-self-end bg-kg-kalk px-2 text-right font-mono text-[14px]"
                        aria-label={`Aantal ${resolved.name}`}
                      />
                      <p className="text-right font-mono text-[14px] tabular-nums">
                        <VatPrice incl={lineIncl} excl={lineExcl} stacked />
                        {resolved.kind === "product" ? (
                          <VatLengthCaption length={resolved.length} className="mt-1 block text-[12px] text-kg-text-2" />
                        ) : null}
                      </p>
                      <p
                        className="text-right font-mono text-[13px] whitespace-nowrap"
                        style={{ color: leadColor }}
                      >
                        {lead}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <div className="mt-6 border border-kg-lijn bg-kg-kalk p-4">
            <label className="flex min-h-11 items-start gap-3 text-[15px]">
              <input
                type="checkbox"
                className="mt-1"
                checked={pickup}
                onChange={(event) => setPickup(event.target.checked)}
              />
              <span>
                Gratis afhalen in Hedel, op afspraak
                <span className="mt-1 block text-[13px] text-kg-text-2">
                  {site.address}. U kiest dit ook bij het afrekenen. Kom niet onaangekondigd langs.
                </span>
              </span>
            </label>
          </div>
          <FacadeComplete lines={lines} />
        </div>

        <aside
          className={cn(
            "h-fit border border-kg-lijn bg-white p-6",
            montageQuote ? "" : "lg:sticky lg:top-[calc(var(--kg-chrome)+12px)]",
          )}
        >
          <h2 className="font-mono text-[13px] text-kg-text-2">Overzicht</h2>
          <p className="mt-3 text-[14px] text-kg-text-2">
            <ShippingEstimate />
          </p>
          <dl className="mt-4 space-y-2 font-mono text-[14px]">
            <div className="flex justify-between gap-3">
              <dt>Materiaal</dt>
              <dd>
                <VatPrice incl={centsToEuros(order.material.inclCents)} excl={centsToEuros(order.material.exclCents)} />
              </dd>
            </div>
            {volume.applied ? (
              <div className="flex justify-between gap-3">
                <dt>Korting</dt>
                <dd>
                  -<VatPrice incl={volume.discountIncl} excl={volume.discountExcl} />
                </dd>
              </div>
            ) : null}
            {montageOpen ? (
              <div className="flex justify-between gap-3">
                <dt>Montage</dt>
                <dd>{montageQuote ? "offerte op maat" : montageOverviewLabel(montageKeuze)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between gap-3">
              <dt>Verzending</dt>
              <dd>
                {pickup ? (
                  "afhalen"
                ) : order.shipping.inclCents ? (
                  <VatPrice incl={shippingQuote.shippingIncl} excl={shippingQuote.shippingExcl} />
                ) : (
                  "gratis"
                )}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>
                <span className="kg-vat">
                  <span className="kg-vat-incl">Waarvan btw 21%</span>
                  <span className="kg-vat-excl">Btw 21%</span>
                </span>
              </dt>
              <dd>{formatPrice(vat)}</dd>
            </div>
          </dl>
          <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-kg-lijn pt-4">
            <span className="text-[15px]">
              <span className="kg-vat">
                <span className="kg-vat-incl">Totaal incl. btw</span>
                <span className="kg-vat-excl">Totaal excl. btw</span>
              </span>
            </span>
            <span className="font-mono text-[28px] font-bold">
              <VatPrice incl={totalIncl} excl={net} labeled={false} />
            </span>
          </div>
          {!pickup && shippingQuote.remainingIncl > 0 && lines.length > 0 ? (
            <p className="mt-2 text-[15px]">
              Nog <VatPrice incl={shippingQuote.remainingIncl} excl={shippingQuote.remainingExcl} /> tot gratis
              verzending.
            </p>
          ) : null}
          {lines.length > 0 && !volume.codeApplied && !volume.applied && volume.nextKortingIncl > 0 ? (
            <p className="mt-2 text-[15px]">
              Nog <VatPrice incl={volume.remainingIncl} excl={volume.remainingExcl} /> tot{" "}
              <VatPrice incl={volume.nextKortingIncl} /> korting.
            </p>
          ) : null}
          {lines.length > 0 ? (
            <>
              <CartPromise />
              <TermsCheckbox checked={termsAccepted} onChange={setTermsAccepted} />
            </>
          ) : null}
          {montageQuote || lines.length === 0 ? null : termsAccepted ? (
            <Link
              id="naar-bestellen"
              href={checkoutHref}
              className={cn(buttonVariants({ variant: "signal", block: true }), "mt-5 no-underline hover:no-underline")}
            >
              Bestelling met betalingsverplichting
            </Link>
          ) : lines.length === 0 ? null : (
            <button
              id="naar-bestellen"
              type="button"
              disabled
              className={cn(buttonVariants({ variant: "signal", block: true }), "mt-5 opacity-45")}
            >
              Bestelling met betalingsverplichting
            </button>
          )}
          <Link
            href="/offerte"
            className={cn(
              buttonVariants({ variant: "outline", block: true }),
              montageQuote ? "mt-5" : "mt-2",
              "no-underline hover:no-underline",
            )}
          >
            Bewaar als offerte
          </Link>
          {lines.length > 0 ? <PrivacyAfterOrder /> : null}
          {montageQuote ? (
            termsAccepted ? (
              <Link href={checkoutHref} className="mt-2 block text-center text-[13px] text-kg-text-2 underline">
                Alleen materialen bestellen
              </Link>
            ) : (
              <button type="button" disabled className="mt-2 block w-full text-center text-[13px] text-kg-text-2">
                Alleen materialen bestellen
              </button>
            )
          ) : null}
          {montageEnabled ? (
            <MontageChoice
              onChoose={setMontageKeuze}
              postcode={montagePostcode}
              area={montageArea}
              onPostcode={setMontagePostcode}
              items={montageItems}
              requestSent={montageSent}
              onRequestSent={() => setMontageSent(true)}
            />
          ) : null}
        </aside>
      </div>
    </div>
  );
}
