"use client";

import { FormEvent, useState } from "react";

import { CavemenMark } from "@/components/brand/marks";
import { ReviewStars } from "@/components/reviews/stars";
import { formatNlPostcode, type MontagePostcodeResult } from "@/data/montage-postcodes";
import { montageGoogleReview } from "@/data/sourced-google-reviews";
import type { MontageKeuze } from "@/lib/montage-choice";
import { cn } from "@/lib/utils";

const fieldClass =
  "min-h-11 w-full border border-kg-lijn bg-white px-3 text-[15px] text-kg-navy outline-none focus:border-kg-navy";

export function MontageReview() {
  return (
    <figure className="mt-4 border-t border-kg-lijn pt-3">
      <blockquote className="text-[13px] leading-snug text-kg-text-2">{montageGoogleReview.text}</blockquote>
      <figcaption className="mt-2 flex flex-wrap items-center gap-2 text-[12px] text-kg-text-2">
        <ReviewStars rating={montageGoogleReview.rating} size={12} />
        <span>{montageGoogleReview.author}, Google-review</span>
      </figcaption>
    </figure>
  );
}

export function MontageChoice({
  keuze,
  onChoose,
  postcode,
  area,
  onPostcode,
}: {
  keuze: MontageKeuze | null;
  onChoose: (value: MontageKeuze) => void;
  postcode: string;
  area: MontagePostcodeResult;
  onPostcode: (value: string) => void;
}) {
  if (area === "inside") {
    return (
      <LargeBlock
        keuze={keuze}
        onChoose={onChoose}
        postcode={postcode}
        onChange={() => onPostcode("")}
      />
    );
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
      <form onSubmit={onSubmit} className="mt-3 grid gap-2">
        <label className="grid gap-1 text-[13px] font-medium">
          Postcode
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            autoComplete="postal-code"
            inputMode="text"
            maxLength={7}
            className={fieldClass}
            aria-label="Postcode"
          />
        </label>
        <button
          type="submit"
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
    <section className="mt-6 border border-kg-lijn bg-kg-kalk p-4" aria-labelledby="montage-buiten-titel">
      <h2 id="montage-buiten-titel" className="text-[18px] font-bold tracking-[-0.03em]">
        Laten monteren?
      </h2>
      <p className="mt-2 text-[14px] leading-snug text-kg-text-2">
        In postcode {postcode} monteren wij niet. Zelf monteren is goed te doen. De handleiding van het merk gaat met
        uw bestelling mee.
      </p>
      <button type="button" onClick={onChange} className="mt-3 font-mono text-[13px] text-kg-text-2 underline">
        Andere postcode
      </button>
    </section>
  );
}

function LargeBlock({
  keuze,
  onChoose,
  postcode,
  onChange,
}: {
  keuze: MontageKeuze | null;
  onChoose: (value: MontageKeuze) => void;
  postcode: string;
  onChange: () => void;
}) {
  return (
    <section className="mt-6 bg-kg-navy p-4 text-kg-kalk" aria-labelledby="montage-keuze-titel">
      <div className="flex items-center gap-2">
        <span role="img" aria-label="Cavemen">
          <CavemenMark size={28} />
        </span>
      </div>
      <h2 id="montage-keuze-titel" className="mt-3 text-[20px] leading-tight font-bold tracking-[-0.03em]">
        Zelf monteren of laten doen?
      </h2>
      <p className="mt-2 text-[14px] leading-snug text-kg-grind">
        Wij plaatsen uw gevelbekleding vakkundig. U krijgt eerst een vrijblijvende prijs. Uw bestelling gaat gewoon door.
      </p>
      <div className="mt-4 grid gap-2">
        <button
          type="button"
          aria-pressed={keuze === "zelf"}
          onClick={() => onChoose("zelf")}
          className={cn(
            "min-h-11 border px-3 text-left text-[14px] font-medium",
            keuze === "zelf"
              ? "border-kg-kalk bg-kg-kalk text-kg-navy"
              : "border-kg-grind bg-transparent text-kg-kalk",
          )}
        >
          Ik monteer zelf
        </button>
        <button
          type="button"
          aria-pressed={keuze === "offerte"}
          onClick={() => onChoose("offerte")}
          className={cn(
            "min-h-11 border px-3 text-left text-[14px] font-medium",
            keuze === "offerte"
              ? "border-kg-kalk bg-kg-kalk text-kg-navy"
              : "border-kg-grind bg-transparent text-kg-kalk",
          )}
        >
          Montageprijs aanvragen
        </button>
      </div>
      <p className="mt-3 text-[13px] leading-snug text-kg-grind">
        Binnen 2 werkdagen een prijs. U zit nergens aan vast.
      </p>
      <p className="mt-3 font-mono text-[12px] text-kg-grind">Postcode {postcode}</p>
      <button type="button" onClick={onChange} className="mt-1 font-mono text-[13px] text-kg-grind underline">
        Andere postcode
      </button>
    </section>
  );
}
