import type { Metadata } from "next";
import Link from "next/link";

import { ReviewStars } from "@/components/reviews/stars";
import { buttonVariants } from "@/components/ui/button";
import { ZakelijkAccountForm } from "@/components/zakelijk/account-form";
import { aannemerGoogleReview } from "@/data/sourced-google-reviews";
import { ORDER_DISCOUNT_INCL, ORDER_DISCOUNT_THRESHOLD_INCL } from "@/lib/catalog/volume-discount";
import { exclVat, formatPrice, FREE_SHIPPING_FROM, SHIPPING_FLAT } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Zakelijk",
  description: "Opnieuw bestellen in één klik. De regels van een eerdere bestelling gaan terug in uw winkelwagen.",
  alternates: { canonical: "/zakelijk" },
};

const steps = [
  {
    title: "Bestel de materialen",
    text: "U kiest de panelen en profielen in de shop en rekent af. De levertijd bevestigen we daarna per mail.",
  },
  {
    title: "Binnen 1 werkdag de levertijd",
    text: "Wij mailen u de levertijd. U hoeft daar niet voor te bellen.",
  },
  {
    title: "Volgende klus, één klik",
    text: "In uw account staat de bestelling. Opnieuw bestellen zet die regels terug in de winkelwagen.",
  },
];

export default function ZakelijkPage() {
  return (
    <div className="container-kg max-w-3xl py-12 sm:py-16">
      <p className="kicker">Zakelijk</p>
      <h1 className="mt-2">Voor aannemers die vaker bestellen</h1>
      <ul className="mt-6 grid gap-2 text-[16px] text-[var(--color-text-soft)]">
        <li>Op rekening voor zakelijke klanten, na een zakelijk account.</li>
        <li>
          Verzending {formatPrice(SHIPPING_FLAT)}, gratis vanaf € {FREE_SHIPPING_FROM}.
        </li>
        <li>
          <span className="kg-vat">
            <span className="kg-vat-incl">
              {formatPrice(ORDER_DISCOUNT_INCL)} korting vanaf {formatPrice(ORDER_DISCOUNT_THRESHOLD_INCL)} incl. btw op
              het materiaal.
            </span>
            <span className="kg-vat-excl">
              {formatPrice(exclVat(ORDER_DISCOUNT_INCL))} korting vanaf {formatPrice(exclVat(ORDER_DISCOUNT_THRESHOLD_INCL))}{" "}
              excl. btw op het materiaal.
            </span>
          </span>
        </li>
        <li>Op voorraad: levering binnen 3 werkdagen. Kozijnen: levering binnen 4 weken. 10 jaar garantie op kleur.</li>
      </ul>
      <p className="mt-4 text-[15px]">
        Voor zakelijke klanten gelden de{" "}
        <Link href="/algemene-voorwaarden-zakelijk">algemene voorwaarden zakelijke klanten</Link>.
      </p>
      <p className="mt-6 flex flex-wrap gap-3">
        <a href="#zakelijk-account" className={cn(buttonVariants({ variant: "primary" }), "no-underline hover:no-underline")}>
          Zakelijk account aanvragen
        </a>
        <Link href="/zakelijk/snelbestellen" className={cn(buttonVariants({ variant: "outline" }), "no-underline hover:no-underline")}>
          Snelbestellen
        </Link>
      </p>
      <p className="mt-6 text-[var(--color-text-soft)]">
        Met een zakelijk account maakt u vaste prijsafspraken met ons. Uw eerdere bestellingen staan overzichtelijk bij
        elkaar, en hetzelfde materiaal bestelt u opnieuw met één klik. Dat scheelt tijd bij elk volgend project.
      </p>
      <ZakelijkAccountForm />

      <section className="mt-10" aria-labelledby="zo-werkt-het">
        <h2 id="zo-werkt-het" className="text-[22px] font-bold tracking-[-0.03em]">
          Zo werkt het
        </h2>
        <ol className="mt-4 grid gap-4">
          {steps.map((step, index) => (
            <li key={step.title} className="border border-kg-lijn bg-white p-5">
              <p className="font-mono text-[13px] text-kg-text-2">Stap {index + 1}</p>
              <h3 className="mt-1 text-[18px] font-bold tracking-[-0.03em]">{step.title}</h3>
              <p className="mt-2 text-[15px] text-kg-text-2">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/account" className={cn(buttonVariants({ variant: "primary" }), "no-underline hover:no-underline")}>
          Naar uw bestellingen
        </Link>
        <Link href="/offerte" className={cn(buttonVariants({ variant: "outline" }), "no-underline hover:no-underline")}>
          Vraag een projectofferte
        </Link>
      </div>

      <section className="mt-12 border border-kg-lijn bg-kg-kalk p-6" aria-labelledby="aannemersbewijs">
        <h2 id="aannemersbewijs" className="text-[22px] font-bold tracking-[-0.03em]">
          Aannemers
        </h2>
        <figure className="mt-4">
          <blockquote className="text-[15px] leading-snug">{aannemerGoogleReview.text}</blockquote>
          <figcaption className="mt-3 flex flex-wrap items-center gap-2 text-[14px]">
            <ReviewStars rating={aannemerGoogleReview.rating} size={14} />
            <span>
              {aannemerGoogleReview.author}, {aannemerGoogleReview.company}. Google-review.
            </span>
          </figcaption>
        </figure>
        <Link href="/projecten" className="mt-4 inline-block font-medium">
          Bekijk de projecten
        </Link>
      </section>
    </div>
  );
}
