"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useActionState } from "react";

import { beginCheckout } from "@/app/afrekenen/actions";
import { VatBoth } from "@/components/brand/vat-price";
import { ColourName } from "@/components/catalog/colour-name";
import { BillieNotice, NewsletterOptOut, PrivacyAfterOrder, TermsCheckbox } from "@/components/legal/notices";
import { buttonVariants } from "@/components/ui/button";
import { quoteOrderDiscount } from "@/lib/catalog/volume-discount";
import { moneyForCartLine, useCart } from "@/lib/cart";
import { montageOverviewLabel } from "@/lib/montage-choice";
import { centsToEuros, formatPrice, orderFromParts, sumMoney } from "@/lib/format";
import { site } from "@/lib/site";
import { trackEcommerce, type EcommerceItem } from "@/lib/tracking/ecommerce";
import { cn } from "@/lib/utils";

export function CheckoutForm({
  klarna,
  riverty,
  belgium = false,
  pickupDefault = false,
  montageEnabled = true,
}: {
  klarna: boolean;
  riverty: boolean;
  belgium?: boolean;
  pickupDefault?: boolean;
  montageEnabled?: boolean;
}) {
  const { lines, materialIncl, shippingQuote, montageKeuze, montageArea } = useCart();
  const montageOpen = montageEnabled && montageArea === "inside";
  const [step, setStep] = useState<1 | 2>(1);
  const [customerType, setCustomerType] = useState<"particulier" | "zakelijk">("particulier");
  const [pickup, setPickup] = useState(pickupDefault);
  const [country, setCountry] = useState<"NL" | "BE">("NL");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [businessTerms, setBusinessTerms] = useState(false);
  const [state, action, pending] = useActionState(beginCheckout, { error: null, checkoutUrl: null });
  const material = sumMoney(lines.flatMap((line) => moneyForCartLine(line)?.money ?? []));
  const volume = quoteOrderDiscount(materialIncl);
  const order = orderFromParts(material, volume.discountIncl, pickup ? 0 : shippingQuote.shippingIncl);
  const net = centsToEuros(order.total.exclCents);
  const vat = centsToEuros(order.total.vatCents);
  const totalIncl = centsToEuros(order.total.inclCents);

  useEffect(() => {
    if (state.checkoutUrl) window.location.assign(state.checkoutUrl);
  }, [state.checkoutUrl]);

  const checkoutItems = useMemo<EcommerceItem[]>(
    () =>
      lines.slice(0, 10).flatMap((line) => {
        const row = moneyForCartLine(line);
        if (!row) return [];
        const resolved = row.resolved;
        return [
          {
            item_id: line.variantSku,
            item_name: resolved.name,
            item_brand: resolved.brand || undefined,
            price: resolved.unitIncl,
            quantity: line.qty,
          },
        ];
      }),
    [lines],
  );
  const checkoutValue = checkoutItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  useEffect(() => {
    if (!checkoutItems.length) return;
    trackEcommerce("begin_checkout", { value: checkoutValue, items: checkoutItems });
  }, [checkoutItems, checkoutValue]);

  useEffect(() => {
    if (step !== 2 || !checkoutItems.length) return;
    trackEcommerce("add_shipping_info", {
      value: checkoutValue,
      items: checkoutItems,
      shipping_tier: pickup ? "Afhalen" : "Verzending",
    });
  }, [checkoutItems, checkoutValue, pickup, step]);

  if (lines.length === 0) {
    return (
      <div className="container-kg max-w-3xl py-12">
        <h1>Afrekenen</h1>
        <p className="mt-4">Uw winkelwagen is leeg.</p>
        <Link href="/winkelwagen" className="mt-4 inline-block">
          Terug naar winkelwagen
        </Link>
      </div>
    );
  }

  return (
    <div className="container-kg max-w-3xl py-12">
      <p className="font-mono text-[13px] text-kg-text-2">Stap {step} van 2</p>
      <h1 className="mt-2">{step === 1 ? "Gegevens" : "Levering"}</h1>
      <p className="mt-2 text-[15px] text-kg-text-2">U rekent af zonder account.</p>

      <form action={action} className="mt-8 grid gap-8">
        <input
          type="hidden"
          name="lines"
          value={JSON.stringify(
            lines.map((line) => ({
              productSlug: line.productSlug,
              variantSku: line.variantSku,
              quantity: line.qty,
              shopifyVariantId: line.shopifyVariantId,
              kind: line.kind,
              kozijnLayout: line.kozijnLayout,
              kozijnQuery: line.kozijnQuery,
            })),
          )}
        />
        <input type="hidden" name="montageKeuze" value={montageOpen ? (montageKeuze ?? "") : ""} />
        <input type="hidden" name="customerType" value={customerType} />
        <input type="hidden" name="pickup" value={pickup ? "1" : "0"} />
        <input type="hidden" name="country" value={pickup ? "NL" : country} />

        <div className={step === 1 ? "grid gap-8" : "hidden"}>
            <div className="flex gap-2">
              {(["particulier", "zakelijk"] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setCustomerType(type)}
                  className={cn(
                    "min-h-11 px-4 text-[14px] font-semibold capitalize",
                    customerType === type ? "bg-kg-ink text-white" : "border border-kg-lijn bg-white",
                  )}
                >
                  {type}
                </button>
              ))}
            </div>
            <div className="grid gap-4 bg-white p-5 sm:grid-cols-2">
              <Field label="Naam" name="name" autoComplete="name" />
              <Field label="E-mail" name="email" type="email" autoComplete="email" />
              <Field label="Telefoon" name="phone" type="tel" autoComplete="tel" />
              {customerType === "zakelijk" ? (
                <>
                  <Field label="Bedrijf" name="company" autoComplete="organization" />
                  <Field label="KvK" name="kvk" />
                  <Field label="Btw-nummer" name="btw" />
                </>
              ) : null}
            </div>
            <button type="button" className={buttonVariants({ variant: "primary" })} onClick={() => setStep(2)}>
              Verder naar levering
            </button>
        </div>
        {step === 2 ? (
          <>
            <div className="grid gap-4 bg-white p-5">
              <label className="flex min-h-11 items-start gap-3 text-[15px]">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={pickup}
                  onChange={(event) => setPickup(event.target.checked)}
                />
                <span>
                  Gratis afhalen in Hedel, op afspraak
                  <span className="mt-1 block text-[13px] font-normal text-kg-text-2">
                    {site.address}. Alleen op afspraak, niet als balie.
                  </span>
                </span>
              </label>
              {pickup ? null : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {belgium ? (
                    <label className="flex flex-col gap-1.5 text-[13px] font-semibold sm:col-span-2">
                      Land
                      <select
                        value={country}
                        onChange={(event) => setCountry(event.target.value === "BE" ? "BE" : "NL")}
                        className="min-h-11 border border-kg-lijn bg-white px-3 text-[15px] font-normal outline-none"
                      >
                        <option value="NL">Nederland</option>
                        <option value="BE">België</option>
                      </select>
                    </label>
                  ) : null}
                  <Field label="Adres" name="address" autoComplete="street-address" />
                  <Field label="Postcode" name="postcode" autoComplete="postal-code" />
                  <Field label="Plaats" name="city" autoComplete="address-level2" />
                </div>
              )}
              <Field label="Referentie" name="reference" required={false} />
              <Field label="Gewenste leverdatum" name="deliveryDate" type="date" required={false} />
              <fieldset>
                <legend className="text-[14px] font-semibold">Betalen</legend>
                <div className="mt-2 grid gap-2">
                  <PayOption name="checkout" label="Direct betalen in de checkout" defaultChecked />
                  {customerType === "zakelijk" ? (
                    <>
                      <PayOption name="rekening" label="Op rekening voor zakelijke klanten" />
                      <BillieNotice />
                    </>
                  ) : null}
                  {klarna ? <PayOption name="klarna" label="Klarna" /> : null}
                  {riverty ? <PayOption name="riverty" label="Riverty, achteraf betalen" /> : null}
                </div>
              </fieldset>
            </div>

            {state.error ? (
              <p className="border border-kg-navy bg-white px-4 py-3 text-[14px] text-kg-navy" role="alert">
                {state.error}
              </p>
            ) : null}

            <aside className="border border-kg-lijn bg-kg-kalk p-5">
              <h2 className="text-[22px]">Samenvatting</h2>
              <ul className="mt-3 space-y-3 text-[14px]">
                {lines.map((line) => {
                  const row = moneyForCartLine(line);
                  if (!row) return null;
                  const resolved = row.resolved;
                  const lineExcl = centsToEuros(row.money.exclCents);
                  const lineIncl = centsToEuros(row.money.inclCents);
                  const detail = resolved.kind === "kozijn" ? resolved.skuLabel : line.variantSku;
                  return (
                    <li key={line.variantSku} className="flex items-start justify-between gap-4">
                      <span>
                        {resolved.name} · <ColourName value={resolved.colorName} /> · {detail} × {line.qty}
                      </span>
                      <VatBoth incl={lineIncl} excl={lineExcl} className="text-[14px] font-bold" />
                    </li>
                  );
                })}
              </ul>
              {montageOpen ? (
                <p className="mt-4 font-mono text-[13px]">{montageOverviewLabel(montageKeuze)}</p>
              ) : null}
              <p className="mt-4 text-[15px]">
                {pickup ? (
                  "Afhalen in Hedel: geen verzending."
                ) : order.shipping.inclCents ? (
                  <span className="inline-flex items-baseline gap-2">
                    Verzending
                    <VatBoth incl={shippingQuote.shippingIncl} excl={shippingQuote.shippingExcl} />
                  </span>
                ) : (
                  "Verzending deze bestelling: gratis."
                )}
              </p>
              <dl className="mt-4 space-y-2 border-t border-kg-lijn pt-4 font-mono text-[14px]">
                {volume.applied ? (
                  <div className="flex justify-between gap-3">
                    <dt>Korting</dt>
                    <dd>-{formatPrice(volume.discountExcl)}</dd>
                  </div>
                ) : null}
                <div className="flex justify-between gap-3">
                  <dt>Totaal excl. btw</dt>
                  <dd>{formatPrice(net)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Btw 21%</dt>
                  <dd>{formatPrice(vat)}</dd>
                </div>
                <div className="flex justify-between gap-3 text-[18px] font-bold">
                  <dt>Totaal incl. 21% btw</dt>
                  <dd>{formatPrice(totalIncl)}</dd>
                </div>
              </dl>
              <TermsCheckbox checked={termsAccepted} onChange={setTermsAccepted} />
              {customerType === "zakelijk" ? (
                <label className="mt-3 flex items-start gap-3 text-[14px] leading-snug">
                  <input
                    type="checkbox"
                    name="termsBusiness"
                    value="ja"
                    checked={businessTerms}
                    onChange={(event) => setBusinessTerms(event.target.checked)}
                    className="mt-1"
                  />
                  <span>Ik bestel als zakelijke klant en ga akkoord met de algemene voorwaarden voor zakelijke klanten.</span>
                </label>
              ) : null}
              <NewsletterOptOut />
              <div className="mt-5 flex flex-wrap gap-2">
                <button type="button" className={buttonVariants({ variant: "secondary" })} onClick={() => setStep(1)}>
                  Terug
                </button>
                <button
                  type="submit"
                  disabled={pending || !termsAccepted || (customerType === "zakelijk" && !businessTerms)}
                  className={buttonVariants({ variant: "primary" })}
                >
                  {pending ? "Bestelling starten…" : "Bestelling met betalingsverplichting"}
                </button>
              </div>
              <PrivacyAfterOrder />
              <p className="mt-3 text-[13px] text-kg-text-2">
                U betaalt in de checkout, behalve op rekening voor zakelijke klanten. Wij verzenden na ontvangst van uw
                betaling. Er is pas een bestelling als de betaling lukt. Het bedrag in de checkout is het bedrag dat u
                betaalt, inclusief btw. Montage zit niet in dat bedrag.
              </p>
              <p className="mt-3 text-[13px] text-kg-text-2">
                <Link href="/algemene-voorwaarden">Voorwaarden</Link>
                {" · "}
                <Link href="/privacy">Privacy</Link>
                {" · "}
                <Link href="/herroepingsrecht">Herroepingsrecht</Link>
                {" · "}
                <a href={site.whatsapp}>WhatsApp {site.mobileDisplay}</a>
              </p>
            </aside>
          </>
        ) : null}
      </form>
    </div>
  );
}

function PayOption({ name, label, defaultChecked = false }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="flex min-h-11 items-center gap-3 text-[15px]">
      <input type="radio" name="payment" value={name} defaultChecked={defaultChecked} />
      {label}
    </label>
  );
}

function Field({
  label,
  name,
  type = "text",
  autoComplete,
  required = true,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-[13px] font-semibold">
      {label}
      <input
        name={name}
        type={type}
        autoComplete={autoComplete}
        required={required}
        className="min-h-11 border border-kg-lijn bg-white px-3 text-[15px] font-normal outline-none"
      />
    </label>
  );
}
