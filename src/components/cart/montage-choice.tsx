"use client";

import { CavemenMark } from "@/components/brand/marks";
import { ReviewStars } from "@/components/reviews/stars";
import { montageGoogleReview } from "@/data/sourced-google-reviews";
import type { MontageKeuze } from "@/lib/montage-choice";
import { cn } from "@/lib/utils";

export function MontageChoice({
  keuze,
  onChoose,
}: {
  keuze: MontageKeuze | null;
  onChoose: (value: MontageKeuze) => void;
}) {
  return (
    <section className="bg-kg-navy p-4 text-kg-kalk" aria-labelledby="montage-keuze-titel">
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
            "min-h-11 border border-transparent bg-kg-signal px-3 text-left text-[14px] font-medium text-kg-navy",
            keuze === "offerte" && "outline outline-2 outline-offset-2 outline-white",
          )}
        >
          Montageprijs aanvragen
        </button>
      </div>
      <p className="mt-3 text-[13px] leading-snug text-kg-grind">
        Binnen 2 werkdagen een prijs. U zit nergens aan vast.
      </p>
      <figure className="mt-4 border-t border-white/20 pt-3">
        <blockquote className="text-[13px] leading-snug text-kg-kalk">
          {montageGoogleReview.text}
        </blockquote>
        <figcaption className="mt-2 flex flex-wrap items-center gap-2 text-[12px] text-kg-grind">
          <ReviewStars rating={montageGoogleReview.rating} tone="signal" size={12} />
          <span>
            {montageGoogleReview.author}, Google-review
          </span>
        </figcaption>
      </figure>
    </section>
  );
}
