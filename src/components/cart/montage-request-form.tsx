"use client";

import { FormEvent, useState, type ReactNode } from "react";

import { buttonVariants } from "@/components/ui/button";
import { useLeadDefaults } from "@/lib/account";
import {
  buildCartMontageQuote,
  CART_MONTAGE_INDICATION,
  type CartMontageItem,
} from "@/lib/cart-montage-request";
import { formatLengthMm } from "@/lib/format";
import { cn } from "@/lib/utils";

const fieldClass =
  "min-h-11 w-full border border-kg-lijn bg-white px-3 text-[15px] text-kg-navy outline-none focus:border-kg-navy";

export function MontageRequestForm({
  postcode,
  items,
  initialDescription,
  initialArea,
  onSent,
}: {
  postcode: string;
  items: readonly CartMontageItem[];
  initialDescription: string;
  initialArea: string;
  onSent: () => void;
}) {
  const defaults = useLeadDefaults();
  return (
    <RequestFields
      key={`${postcode}-${defaults.email || "gast"}`}
      defaults={defaults}
      postcode={postcode}
      items={items}
      initialDescription={initialDescription}
      initialArea={initialArea}
      onSent={onSent}
    />
  );
}

function RequestFields({
  defaults,
  postcode,
  items,
  initialDescription,
  initialArea,
  onSent,
}: {
  defaults: { name: string; email: string; phone: string };
  postcode: string;
  items: readonly CartMontageItem[];
  initialDescription: string;
  initialArea: string;
  onSent: () => void;
}) {
  const [name, setName] = useState(defaults.name);
  const [email, setEmail] = useState(defaults.email);
  const [phone, setPhone] = useState(defaults.phone);
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [area, setArea] = useState(initialArea);
  const [description, setDescription] = useState(initialDescription);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setError(null);
    const form = new FormData(event.currentTarget);
    const website = String(form.get("companyWebsite") ?? "");
    setPending(true);
    try {
      const response = await fetch("/api/offerte", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(
          buildCartMontageQuote({
            items,
            postcode,
            description,
            address,
            city,
            areaM2: area,
            name,
            email,
            phone,
            companyWebsite: website,
          }),
        ),
      });
      const data = (await response.json().catch(() => null)) as { ok?: boolean; error?: string; reference?: string } | null;
      if (!response.ok || !data?.ok) {
        setError(data?.error || "De aanvraag is niet aangekomen. Probeer het opnieuw.");
        return;
      }
      setReference(data.reference ?? "");
      onSent();
    } catch {
      setError("De aanvraag is niet aangekomen. Probeer het opnieuw.");
    } finally {
      setPending(false);
    }
  }

  if (reference) {
    return (
      <p className="mt-4 border border-kg-navy bg-kg-kalk px-3 py-3 text-[14px] leading-snug text-kg-navy" role="status">
        Aanvraag verstuurd.{reference ? ` Referentie ${reference}.` : ""} We reageren op werkdagen. {CART_MONTAGE_INDICATION}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-4 grid gap-3">
      <p className="sr-only" aria-hidden>
        <label>
          Website
          <input name="companyWebsite" tabIndex={-1} autoComplete="off" data-1p-ignore="" />
        </label>
      </p>
      <ul className="border border-kg-lijn" aria-label="Producten in de winkelwagen">
        {items.map((item, index) => (
          <li key={`${item.name}-${item.length}-${index}`} className="border-b border-kg-lijn px-3 py-2 text-[14px] last:border-b-0">
            <p className="font-medium">{item.name}</p>
            <p className="mt-1 text-kg-text-2">Kleur {item.colorName.trim() || "niet gekozen"}</p>
            <p className="font-mono text-[13px] text-kg-text-2">
              Lengte {item.length.trim() ? formatLengthMm(item.length) : "niet van toepassing"}
            </p>
            <p className="font-mono text-[13px]">Aantal {item.qty}</p>
          </li>
        ))}
      </ul>
      <Field label="Naam" htmlFor="montage-naam">
        <input id="montage-naam" name="name" autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} className={fieldClass} />
      </Field>
      <Field label="E-mail" htmlFor="montage-email">
        <input id="montage-email" name="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className={fieldClass} />
      </Field>
      <Field label="Telefoon" htmlFor="montage-telefoon">
        <input id="montage-telefoon" name="phone" type="tel" autoComplete="tel" required value={phone} onChange={(event) => setPhone(event.target.value)} className={fieldClass} />
      </Field>
      <Field label="Adres" htmlFor="montage-adres">
        <input id="montage-adres" name="address" autoComplete="street-address" required value={address} onChange={(event) => setAddress(event.target.value)} className={fieldClass} />
      </Field>
      <Field label="Plaats" htmlFor="montage-plaats">
        <input id="montage-plaats" name="city" autoComplete="address-level2" required value={city} onChange={(event) => setCity(event.target.value)} className={fieldClass} />
      </Field>
      <Field label="Geveloppervlak (m²)" htmlFor="montage-oppervlak">
        <input
          id="montage-oppervlak"
          name="areaM2"
          inputMode="decimal"
          required
          value={area}
          onChange={(event) => setArea(event.target.value)}
          className={cn(fieldClass, "font-mono")}
        />
        <span className="text-[13px] leading-snug text-kg-text-2">
          {initialArea
            ? "Vooraf ingevuld uit de winkelwagen. Pas het aan als het oppervlak anders is."
            : "Vul het geveloppervlak in m² in. Niet elk artikel in de winkelwagen heeft een oppervlak."}
        </span>
      </Field>
      <Field label="Omschrijving" htmlFor="montage-omschrijving">
        <textarea
          id="montage-omschrijving"
          name="message"
          rows={8}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className={cn(fieldClass, "h-auto min-h-36 py-2")}
        />
      </Field>
      {error ? (
        <p className="border border-kg-navy bg-white px-3 py-2 text-[14px] text-kg-navy" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className={cn(buttonVariants({ variant: "primary", block: true }))}>
        {pending ? "Verzenden…" : "Aanvraag versturen"}
      </button>
      <p className="text-[13px] leading-snug text-kg-text-2">Geen spam. We gebruiken uw gegevens alleen voor deze aanvraag.</p>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className="grid gap-1 text-[13px] font-medium">
      {label}
      {children}
    </label>
  );
}
