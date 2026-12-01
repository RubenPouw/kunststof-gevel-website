import type { Metadata } from "next";
import Link from "next/link";

import { ReviewStars } from "@/components/reviews/stars";
import { buttonVariants } from "@/components/ui/button";
import { aannemerGoogleReview } from "@/data/sourced-google-reviews";
import { site } from "@/lib/site";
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
      <h1 className="mt-2">Dezelfde materialen opnieuw bestellen, in één klik.</h1>
      <div className="mt-6 space-y-4 text-[var(--color-text-soft)]">
        <p>
          Voor aannemers die hetzelfde werk vaker doen. U typt de lijst niet opnieuw over. In uw account zet één klik
          de regels van een eerdere bestelling terug in de winkelwagen.
        </p>
        <p>
          We werken met een korte lijst merken die we uit voorraad kennen. Dat betekent bekende folies en garantie die
          we uit ons hoofd kennen.
        </p>
        <p>
          Bestellen via de webshop of een projectofferte. Vragen per mail: {site.email}.
        </p>
      </div>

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
        <p className="mt-4 border border-kg-navy bg-white px-3 py-2 text-[14px] text-kg-navy">
          TODO: logo van {aannemerGoogleReview.company}. De Google-review noemt het bedrijf, maar bevat geen logo. In
          de repo staat ook geen logo van deze aannemer. Niet verzonnen.
        </p>
        <Link href="/projecten" className="mt-4 inline-block font-medium">
          Bekijk de projecten
        </Link>
      </section>
    </div>
  );
}
