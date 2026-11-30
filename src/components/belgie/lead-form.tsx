"use client";

import { useActionState, useEffect, useState, type ReactNode } from "react";

import { submitBelgiumQuote, type BelgiumLeadState } from "@/app/kunststof-gevelbekleding-belgie/actions";
import { buttonVariants } from "@/components/ui/button";
import { BE_BRANDS, BE_CUSTOMER_TYPES, beLeadDataLayer } from "@/lib/be-lead";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const fieldClass =
  "min-h-11 w-full border border-[var(--color-border-strong)] bg-surface px-3 text-[15px] outline-none focus:border-brand focus:shadow-[inset_0_0_0_1px_var(--color-focus)]";

const initialState: BelgiumLeadState = { error: null, reference: null, quiet: false };

export function BelgiumLeadForm() {
  const [state, action, pending] = useActionState(submitBelgiumQuote, initialState);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [postcode, setPostcode] = useState("");
  const [city, setCity] = useState("");
  const [customerType, setCustomerType] = useState("");
  const [vat, setVat] = useState("");
  const [brand, setBrand] = useState("");
  const [areaM2, setAreaM2] = useState("");
  const [message, setMessage] = useState("");
  const sent = Boolean(state.reference) || state.quiet;

  useEffect(() => {
    if (!state.reference || state.quiet) return;
    const payload = beLeadDataLayer(true);
    if (!payload) return;
    const key = `kg-generate-lead-${state.reference}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // Meten mag de bedanktekst niet tegenhouden.
    }
    const win = window as Window & { dataLayer?: Array<Record<string, string>> };
    win.dataLayer = win.dataLayer || [];
    win.dataLayer.push(payload);
    document.getElementById("aanvraag")?.scrollIntoView({ block: "start" });
  }, [state.reference, state.quiet]);

  return (
    <section
      id="aanvraag"
      aria-labelledby="aanvraag-titel"
      className="kg-soft-card scroll-mt-[calc(var(--kg-chrome)+16px)] overflow-hidden"
    >
      <div className="h-1 bg-kg-signal" aria-hidden />
      <div className="p-6 sm:p-8">
        {sent ? (
          <Thanks reference={state.reference} />
        ) : (
          <form
            action={action}
            autoComplete="on"
            onReset={(event) => {
              event.preventDefault();
            }}
          >
            <h2 id="aanvraag-titel" className="text-[22px] leading-snug font-medium tracking-[-0.03em] sm:text-[26px]">
              Vraag een offerte voor België aan
            </h2>
            <p className="mt-3 max-w-xl text-[16px] leading-normal text-kg-text-2">
              Materiaal en transport naar uw Belgische postcode. Wij reageren binnen 24 uur met een vrijblijvende offerte.
            </p>
            <p className="sr-only" aria-hidden>
              <label>
                Website
                <input name="companyWebsite" tabIndex={-1} autoComplete="off" />
              </label>
            </p>

            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              <Field label="Naam" htmlFor="be-naam">
                <input
                  id="be-naam"
                  name="name"
                  autoComplete="name"
                  required
                  maxLength={120}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className={fieldClass}
                />
              </Field>
              <Field label="E-mailadres" htmlFor="be-email">
                <input
                  id="be-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={400}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className={fieldClass}
                />
              </Field>
              <Field label="Telefoonnummer" htmlFor="be-telefoon">
                <input
                  id="be-telefoon"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  maxLength={20}
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  className={fieldClass}
                />
              </Field>
              <Field label="Belgische postcode" htmlFor="be-postcode">
                <input
                  id="be-postcode"
                  name="postcode"
                  autoComplete="postal-code"
                  inputMode="numeric"
                  required
                  maxLength={4}
                  placeholder="2000"
                  value={postcode}
                  onChange={(event) => setPostcode(event.target.value)}
                  className={fieldClass}
                />
              </Field>
              <Field label="Plaats of gemeente" htmlFor="be-plaats">
                <input
                  id="be-plaats"
                  name="city"
                  autoComplete="address-level2"
                  required
                  maxLength={80}
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  className={fieldClass}
                />
              </Field>
              <fieldset className="sm:col-span-2">
                <legend className="text-[13px] font-semibold">Particulier of zakelijk</legend>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:gap-6">
                  {BE_CUSTOMER_TYPES.map((option) => (
                    <label key={option} className="flex min-h-11 items-center gap-3 text-[15px]">
                      <input
                        type="radio"
                        name="customerType"
                        value={option}
                        required
                        checked={customerType === option}
                        onChange={() => setCustomerType(option)}
                        className="size-4 accent-[var(--kg-navy)]"
                      />
                      {option}
                    </label>
                  ))}
                </div>
              </fieldset>
              {customerType === "Zakelijk" ? (
                <div className="sm:col-span-2">
                  <Field label="Belgisch btw-nummer (niet verplicht)" htmlFor="be-btw">
                    <input
                      id="be-btw"
                      name="vat"
                      autoComplete="off"
                      maxLength={20}
                      placeholder="BE0123456789"
                      value={vat}
                      onChange={(event) => setVat(event.target.value)}
                      className={fieldClass}
                    />
                  </Field>
                  <p className="mt-1.5 text-[13px] text-kg-text-2">
                    Met een geldig Belgisch btw-nummer kunnen we met 0% btw leveren (btw verlegd).
                  </p>
                </div>
              ) : null}
              <div className="sm:col-span-2">
                <Field label="Gewenst merk" htmlFor="be-merk">
                  <select
                    id="be-merk"
                    name="brand"
                    required
                    value={brand}
                    onChange={(event) => setBrand(event.target.value)}
                    className={fieldClass}
                  >
                    <option value="" disabled>
                      Kies een merk
                    </option>
                    {BE_BRANDS.map((brand) => (
                      <option key={brand} value={brand}>
                        {brand}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field label="Geschat oppervlak (m²)" htmlFor="be-oppervlak">
                <input
                  id="be-oppervlak"
                  name="areaM2"
                  inputMode="decimal"
                  maxLength={12}
                  placeholder="40"
                  value={areaM2}
                  onChange={(event) => setAreaM2(event.target.value)}
                  className={fieldClass}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Toelichting, gewenste lengtes of kleur" htmlFor="be-toelichting">
                  <textarea
                    id="be-toelichting"
                    name="message"
                    rows={4}
                    maxLength={2000}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    className={cn(fieldClass, "min-h-28 py-3")}
                  />
                </Field>
                <p className="mt-1.5 text-[13px] text-kg-text-2">
                  Vul een schatting in m² in, of beschrijf hier de gewenste lengtes.
                </p>
              </div>
            </div>

            {state.error ? (
              <p className="mt-4 border border-kg-ink px-4 py-3 text-[14px] text-kg-ink" role="alert">
                {state.error}
              </p>
            ) : null}

            <div className="mt-6 flex flex-col gap-3 sm:items-start">
              <button type="submit" disabled={pending} className={cn(buttonVariants({ variant: "primary", size: "lg" }))}>
                {pending ? "Verzenden…" : "Vraag een vrijblijvende offerte aan"}
              </button>
              <p className="max-w-xl text-[13px] text-[var(--color-text-muted)]">
                Je krijgt binnen 24 uur een vrijblijvende offerte, inclusief transport naar je Belgische postcode. Geen
                spam. We gebruiken je gegevens alleen voor deze aanvraag.{" "}
                <a href="/privacy" className="underline">
                  Privacy
                </a>
                . Liever bellen? <a href={site.phoneHref}>{site.phone}</a>
                {" of WhatsApp "}
                <a href={site.whatsapp}>{site.mobileDisplay}</a>.
              </p>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

function Thanks({ reference }: { reference: string | null }) {
  return (
    <div>
      <p className="font-bold text-kg-navy">✓</p>
      <h2 id="aanvraag-titel" className="mt-4 text-[22px] leading-snug font-medium tracking-[-0.03em] sm:text-[26px]">
        Bedankt. Uw aanvraag voor België is binnen.
      </h2>
      <p className="mt-3 max-w-xl text-[16px] leading-normal text-kg-text-2">
        Wij reageren binnen 24 uur met een vrijblijvende offerte, inclusief transport naar uw Belgische postcode.
        {reference ? (
          <>
            {" "}
            Referentie <span className="font-mono text-[13px] text-kg-navy">{reference}</span>.
          </>
        ) : null}
      </p>
      <p className="mt-4 text-[15px]">
        Liever bellen? <a href={site.phoneHref}>{site.phone}</a>
        {" of WhatsApp "}
        <a href={site.whatsapp}>{site.mobileDisplay}</a>.
      </p>
    </div>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={htmlFor} className="text-[13px] font-semibold">
        {label}
      </label>
      {children}
    </div>
  );
}
