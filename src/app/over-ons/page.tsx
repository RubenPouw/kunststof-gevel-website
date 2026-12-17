import type { Metadata } from "next";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Over ons",
  description:
    `${site.company} levert kunststof gevelbekleding vanuit de showroom in Hedel, op afspraak.`,
  alternates: { canonical: "/over-ons" },
};

export default function OverOnsPage() {
  return (
    <div className="container-kg max-w-3xl py-12 sm:py-16">
      <p className="kicker">Over ons</p>
      <h1 className="mt-2">Webshop eerst. Montage als u wilt.</h1>
      <div className="mt-8 space-y-5 text-[var(--color-text-soft)]">
        <p>
          {site.name} is een handelsnaam van {site.company}. Vestigings- en postadres: {site.officeAddress}. KvK{" "}
          {site.kvk}, btw {site.btw}. Mail <a href={site.emailHref}>{site.email}</a> of bel{" "}
          <a href={site.phoneHref}>{site.phone}</a>. De showroom, het afhaalpunt en het retouradres aan de {site.address}{" "}
          zijn alleen op afspraak. Hedel is geen postadres. U bestelt online, of wij rekenen een vaste prijs voor
          plaatsing.
        </p>
        <p>
          We werken landelijk, met vaste ploegen en een korte lijst merken die
          we kennen. Dat betekent: geen exotische kleuren die zes weken op zich
          laten wachten, wel systemen waarvan we de garantie en de
          montagevoorschriften uit ons hoofd kennen.
        </p>
        <p>
          Particulier of aannemer: dezelfde prijsafspraak. Na opname krijgt u
          één bedrag, inclusief hoekprofielen, startlatten en afvoer van
          zaagresten.
        </p>
      </div>

      <dl className="mt-12 grid gap-4 sm:grid-cols-2">
        <div className="border border-[var(--color-border)] bg-surface p-5">
          <dt className="text-[13px] text-[var(--color-text-muted)]">Vestiging en post</dt>
          <dd className="mt-1 font-heading text-[22px] font-semibold">{site.officeAddress}</dd>
        </div>
        <div className="border border-[var(--color-border)] bg-surface p-5">
          <dt className="text-[13px] text-[var(--color-text-muted)]">Showroom, afhaalpunt en retouradres</dt>
          <dd className="mt-1 font-heading text-[22px] font-semibold">
            <Link href="/showroom">{site.address}</Link>
          </dd>
          <dd className="mt-1 text-[14px] text-[var(--color-text-muted)]">Alleen op afspraak, geen postadres.</dd>
        </div>
        <div className="border border-[var(--color-border)] bg-surface p-5">
          <dt className="text-[13px] text-[var(--color-text-muted)]">Bereikbaar</dt>
          <dd className="mt-1 font-heading text-[22px] font-semibold">{site.hours}</dd>
        </div>
      </dl>

      <Link href="/offerte" className={buttonVariants({ variant: "primary", size: "lg" }) + " mt-10 inline-flex"}>
        Plan een opname
      </Link>
    </div>
  );
}
