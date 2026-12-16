"use client";

import { FormEvent, useState } from "react";

import { MontageRequestForm } from "@/components/cart/montage-request-form";
import { formatNlPostcode, type MontagePostcodeResult } from "@/data/montage-postcodes";
import {
  CART_MONTAGE_INDICATION,
  cartMontageAreaLabel,
  cartMontageDescription,
  type CartMontageItem,
} from "@/lib/cart-montage-request";
import type { MontageKeuze } from "@/lib/montage-choice";

const fieldClass =
  "min-h-11 w-full border border-kg-lijn bg-white px-3 text-[15px] text-kg-navy outline-none focus:border-kg-navy";

export const MONTAGE_REQUEST_SENT =
  "Bedankt, uw montage-aanvraag is verstuurd. We nemen contact met u op.";

export function MontageChoice({
  onChoose,
  postcode,
  area,
  onPostcode,
  items,
  requestSent = false,
  onRequestSent,
}: {
  onChoose: (value: MontageKeuze) => void;
  postcode: string;
  area: MontagePostcodeResult;
  onPostcode: (value: string) => void;
  items: readonly CartMontageItem[];
  requestSent?: boolean;
  onRequestSent?: () => void;
}) {
  if (area === "inside" && items.length > 0) {
    if (requestSent) {
      return <SentBlock onChange={() => onPostcode("")} />;
    }
    return (
      <InsideBlock
        postcode={postcode}
        items={items}
        onChange={() => onPostcode("")}
        onSent={() => {
          onChoose("offerte");
          onRequestSent?.();
        }}
      />
    );
  }
  if (area === "inside") {
    return <InsideEmpty postcode={postcode} onChange={() => onPostcode("")} />;
  }
  if (area === "outside") {
    return <OutsideBlock postcode={postcode} onChange={() => onPostcode("")} />;
  }
  return <SmallBlock onPostcode={onPostcode} />;
}

function SmallBlock({ onPostcode }: { onPostcode: (value: string) => void }) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = formatNlPostcode(draft);
    if (!parsed) {
      setError("Vul een Nederlandse postcode in, bijvoorbeeld 3511 of 3511 AB.");
      return;
    }
    setError(null);
    onPostcode(parsed.label);
  }

  return (
    <section className="mt-6 border border-kg-lijn bg-kg-kalk p-4" aria-labelledby="montage-klein-titel">
      <h2 id="montage-klein-titel" className="text-[18px] font-bold tracking-[-0.03em]">
        Laten monteren?
      </h2>
      <p className="mt-2 text-[14px] leading-snug text-kg-text-2">
        Wij monteren alleen in de buurt van Utrecht, ongeveer een uur rijden.
      </p>
      <form onSubmit={onSubmit} autoComplete="off" data-1p-ignore="" data-lpignore="true" className="mt-3 grid gap-2">
        <label className="grid gap-1 text-[13px] font-medium">
          Postcode
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            name="postal-code"
            autoComplete="postal-code"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            inputMode="text"
            enterKeyHint="done"
            maxLength={7}
            data-1p-ignore=""
            data-lpignore="true"
            data-bwignore=""
            data-protonpass-ignore="true"
            data-form-type="other"
            className={fieldClass}
            aria-label="Postcode"
          />
        </label>
        <button
          type="submit"
          data-1p-ignore=""
          className="min-h-11 border border-kg-navy bg-white px-3 text-left text-[14px] font-medium text-kg-navy"
        >
          Check postcode
        </button>
      </form>
      {error ? (
        <p className="mt-2 border border-kg-navy bg-white px-3 py-2 text-[14px] text-kg-navy" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}

function OutsideBlock({ postcode, onChange }: { postcode: string; onChange: () => void }) {
  return (
    <section
      className="mt-6 border border-[var(--kg-orange-hover)] bg-[var(--kg-orange-300)] p-4"
      aria-labelledby="montage-buiten-titel"
    >
      <h2 id="montage-buiten-titel" className="text-[18px] font-bold tracking-[-0.03em] text-kg-navy">
        Laten monteren?
      </h2>
      <p className="mt-2 text-[15px] font-medium leading-snug text-kg-navy" role="status">
        In postcode {postcode} monteren wij niet.
      </p>
      <p className="mt-2 text-[14px] leading-snug text-kg-navy">
        De knop hierboven blijft Bestelling met betalingsverplichting. Zelf monteren is goed te doen. De handleiding van het merk gaat met
        uw bestelling mee.
      </p>
      <button type="button" onClick={onChange} className="mt-3 font-mono text-[13px] text-kg-navy underline">
        Andere postcode
      </button>
    </section>
  );
}

function InsideEmpty({ postcode, onChange }: { postcode: string; onChange: () => void }) {
  return (
    <section className="mt-6 border border-kg-lijn bg-kg-kalk p-4" aria-labelledby="montage-leeg-titel">
      <h2 id="montage-leeg-titel" className="text-[18px] font-bold tracking-[-0.03em]">
        Laten monteren?
      </h2>
      <p className="mt-2 text-[14px] leading-snug text-kg-text-2">
        Postcode {postcode} valt in ons montagegebied. Leg eerst producten in de winkelwagen, dan opent hier de
        aanvraag. {CART_MONTAGE_INDICATION}
      </p>
      <button type="button" onClick={onChange} className="mt-3 font-mono text-[13px] text-kg-text-2 underline">
        Andere postcode
      </button>
    </section>
  );
}

function SentBlock({ onChange }: { onChange: () => void }) {
  return (
    <section className="mt-6 border border-kg-navy bg-kg-kalk p-4" aria-labelledby="montage-verstuurd-titel">
      <h2 id="montage-verstuurd-titel" className="sr-only">
        Montage-aanvraag verstuurd
      </h2>
      <p className="text-[14px] leading-snug text-kg-navy" role="status">
        {MONTAGE_REQUEST_SENT}
      </p>
      <button type="button" onClick={onChange} className="mt-3 font-mono text-[13px] text-kg-text-2 underline">
        Andere postcode
      </button>
    </section>
  );
}

function InsideBlock({
  postcode,
  items,
  onChange,
  onSent,
}: {
  postcode: string;
  items: readonly CartMontageItem[];
  onChange: () => void;
  onSent: () => void;
}) {
  const area = cartMontageAreaLabel(items);
  return (
    <section id="montage-aanvraag" className="mt-6 border border-kg-lijn bg-white p-4" aria-labelledby="montage-aanvraag-titel">
      <h2 id="montage-aanvraag-titel" className="text-[18px] font-bold tracking-[-0.03em]">
        Offerte aanvragen incl. montage
      </h2>
      <p className="mt-2 text-[14px] leading-snug text-kg-text-2">
        Postcode {postcode} valt in ons montagegebied, ongeveer een uur rijden rond Utrecht.
      </p>
      <p className="mt-2 text-[14px] leading-snug text-kg-navy">{CART_MONTAGE_INDICATION}</p>
      <MontageRequestForm
        postcode={postcode}
        items={items}
        initialArea={area}
        initialDescription={cartMontageDescription(postcode, items)}
        onSent={onSent}
      />
      <button type="button" onClick={onChange} className="mt-3 font-mono text-[13px] text-kg-text-2 underline">
        Andere postcode
      </button>
    </section>
  );
}
