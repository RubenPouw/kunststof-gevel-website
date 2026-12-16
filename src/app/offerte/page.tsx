import type { Metadata } from "next";
import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { QuoteForm } from "@/components/quote-form";
import { buttonVariants } from "@/components/ui/button";
import { MONTAGE_REQUEST_PATH } from "@/lib/montage-quote";
import { inclVat, formatPrice } from "@/lib/format";
import { materialIndicationPerM2 } from "@/lib/quote";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Offerte voor materiaal",
  description:
    "Vraag een offerte aan voor het materiaal van kunststof gevelbekleding. Montage vraagt u apart aan.",
  alternates: { canonical: "/offerte" },
};

export default function OffertePage() {
  return (
    <div className="container-kg grid gap-10 py-12 sm:py-16 lg:grid-cols-[1fr_minmax(0,28rem)]">
      <div>
        <p className="kicker">Offerte</p>
        <h1 className="mt-2">Offerte voor materiaal.</h1>
        <p className="mt-4 max-w-xl text-[var(--color-text-soft)]">
          Dit formulier is alleen voor het materiaal. Vul het geveloppervlak in. U ziet een indicatie
          voor het materiaal. De vaste prijs volgt na foto&apos;s of een opname.
        </p>
        <div className="mt-6">
          <Logo size={28} tagline href="" />
        </div>
        <ul className="mt-8 space-y-3 text-[15px]">
          <li>
            <span className="mr-2 font-bold text-brand">✓</span>
            Reactie op werkdagen binnen 24 uur
          </li>
          <li>
            <span className="mr-2 font-bold text-brand">✓</span>
            <span className="kg-vat">
              <span className="kg-vat-incl">
                Indicatie tussen {formatPrice(inclVat(materialIndicationPerM2.low))} en{" "}
                {formatPrice(inclVat(materialIndicationPerM2.high))} per m² incl. btw
              </span>
              <span className="kg-vat-excl">
                Indicatie tussen € {materialIndicationPerM2.low} en € {materialIndicationPerM2.high} per m² excl. btw
              </span>
            </span>
          </li>
          <li>
            <span className="mr-2 font-bold text-brand">✓</span>
            Liever direct? <a href={site.phoneHref}>{site.phone}</a>
          </li>
        </ul>
        <div className="mt-8 border border-kg-navy bg-kg-kalk p-5">
          <p className="text-[16px] font-semibold">Liever met montage?</p>
          <p className="mt-2 text-[15px]">
            Montage is een apart formulier. Daar vraagt u de offerte met montage aan.
          </p>
          <Link
            href={MONTAGE_REQUEST_PATH}
            className={cn(buttonVariants({ variant: "primary", size: "lg" }), "mt-4 inline-flex")}
          >
            Vraag een montage-offerte aan
          </Link>
        </div>
      </div>
      <QuoteForm />
    </div>
  );
}
