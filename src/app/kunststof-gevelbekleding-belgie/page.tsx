import type { Metadata } from "next";
import Link from "next/link";

import { BelgiumLeadForm } from "@/components/belgie/lead-form";
import { JsonLd } from "@/components/seo/json-ld";
import { buttonVariants } from "@/components/ui/button";
import { BE_LEAD_PATH } from "@/lib/be-lead";
import { faqJsonLd } from "@/lib/seo/schema";
import { cn } from "@/lib/utils";

const title = "Kunststof gevelbekleding en Keralit in België | Kunststof-gevel.nl";
const description =
  "Kunststof gevelbekleding in België: Keralit, VinyPlus, Kerrafront, Profex en Zierer. Levering op aanvraag, prijs per lengte incl. 21% btw. Reactie binnen 24 uur.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: BE_LEAD_PATH },
  openGraph: {
    title,
    description,
    url: BE_LEAD_PATH,
  },
};

const brands = [
  {
    href: "/keralit-gevelbekleding",
    label: "Keralit",
    text: "Stijf gevelpaneel met een fijne houtstructuur. U bestelt de planken per hele lengte.",
  },
  {
    href: "/merken/vinyplus",
    label: "VinyPlus",
    text: "Volschuim bekleding met een geborstelde structuur. De paneelprijs ligt scherper.",
  },
  {
    href: "/zierer-steenstrips",
    label: "Zierer",
    text: "Steenstrips voor plint, aanbouw of latei. Een steenbeeld in kunststof, geen rabat.",
  },
] as const;

const faqs = [
  {
    q: "Welke btw geldt bij levering in België?",
    a: "Op losse levering aan particulieren geldt 21% btw. Het Belgische 6%-renovatietarief geldt niet op losse materiaalverkoop. Voor zakelijke klanten met een geldig Belgisch btw-nummer is 0% btw verlegd mogelijk (intracommunautaire levering).",
  },
  {
    q: "Telt gevelbekleding mee voor Mijn VerbouwPremie?",
    a: "Gevelbekleding telt alleen mee in combinatie met nieuwe buitenmuurisolatie, niet bij losse vervanging van gevelbekleding.",
  },
  {
    q: "Is vervanging van gevelbekleding in Vlaanderen vergunningsvrij?",
    a: "Vervanging van gevelbekleding zonder volumewijziging is in Vlaanderen in principe vergunningsvrij, altijd onder voorbehoud van gemeentelijke voorschriften, verkavelingsregels of erfgoed.",
  },
  {
    q: "Hoe werkt levering van lengtes van 6 meter?",
    a: "Lengtes van 6 meter gaan via speciaal lengtetransport. De levertijd volgt op aanvraag, na uw Belgische postcode. In de vrijblijvende offerte zit het transport naar die postcode. Een kleurstaal vraagt u apart aan.",
  },
] as const;

export default function BelgieLandingPage() {
  return (
    <div className="container-kg py-12 sm:py-16">
      <JsonLd data={faqJsonLd(faqs)} />
      <header className="max-w-3xl">
        <p className="kicker">België</p>
        <h1 className="mt-2">Kunststof gevelbekleding en Keralit bestellen in België</h1>
        <p className="mt-4 max-w-2xl text-[17px] leading-normal text-[var(--color-text-soft)]">
          U bestelt kunststof gevelbekleding bij ons vanuit Vlaanderen en de rest van België. Wij leveren het materiaal
          op aanvraag en sturen binnen 24 uur een vrijblijvende offerte, inclusief transport naar uw Belgische postcode.
        </p>
        <p className="mt-6">
          <a href="#aanvraag" className={cn(buttonVariants({ variant: "primary", size: "lg" }))}>
            Vraag een offerte aan
          </a>
        </p>
        <p className="mt-3 text-[13px] text-[var(--color-text-muted)]">
          Je hoort binnen 24 uur van ons, met transport naar je postcode.
        </p>
      </header>

      <ul className="mt-10 grid gap-3 sm:grid-cols-3">
        {[
          ["Materiaal", "Levering in België op aanvraag"],
          ["6 meter", "Speciaal lengtetransport"],
          ["24 uur", "Vrijblijvende offerte"],
        ].map(([label, text]) => (
          <li key={label} className="kg-soft-card p-4">
            <p className="font-mono text-[13px] text-kg-text-2">{label}</p>
            <p className="mt-1 font-medium text-kg-navy">{text}</p>
          </li>
        ))}
      </ul>

      <section className="mt-14" aria-labelledby="merken-titel">
        <h2 id="merken-titel">Keralit, VinyPlus en Zierer</h2>
        <p className="mt-3 max-w-2xl text-[var(--color-text-soft)]">
          De prijzen op de site staan per hele lengte, inclusief 21% btw. Voor België rekenen we het transport per
          aanvraag, op basis van uw postcode.
        </p>
        <ul className="mt-6 grid gap-4 lg:grid-cols-3">
          {brands.map((brand) => (
            <li key={brand.href}>
              <Link href={brand.href} className="kg-soft-card block h-full p-5 no-underline hover:no-underline">
                <span className="block font-medium text-kg-navy">{brand.label}</span>
                <span className="mt-2 block text-[15px] leading-normal text-kg-text-2">{brand.text}</span>
                <span className="mt-4 block text-[14px] font-medium text-kg-navy">Bekijk {brand.label}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 max-w-2xl text-[15px] text-[var(--color-text-soft)]">
          In hetzelfde assortiment vindt u ook <Link href="/merken/kerrafront">Kerrafront</Link> en{" "}
          <Link href="/merken/profex">Profex</Link>. Ook die prijzen staan per hele lengte, inclusief 21% btw.
        </p>
      </section>

      <section className="mt-14 max-w-3xl" aria-labelledby="btw-titel">
        <h2 id="btw-titel">Btw voor België</h2>
        <div className="mt-4 grid gap-3">
          <p className="kg-soft-card p-5 text-[15px] leading-normal text-kg-text-2">
            Particulier: op losse levering geldt 21% btw. Het Belgische 6%-renovatietarief geldt niet op losse
            materiaalverkoop.
          </p>
          <p className="kg-soft-card p-5 text-[15px] leading-normal text-kg-text-2">
            Zakelijk: met een geldig Belgisch btw-nummer leveren we met 0% btw. Dat is een intracommunautaire levering,
            btw verlegd.
          </p>
        </div>
      </section>

      <section className="mt-14 max-w-3xl" aria-labelledby="faq-titel">
        <h2 id="faq-titel">Vragen uit Vlaanderen en België</h2>
        <dl className="mt-4 grid gap-3">
          {faqs.map((faq) => (
            <div key={faq.q} className="kg-soft-card p-4 text-kg-navy">
              <dt className="font-medium">{faq.q}</dt>
              <dd className="mt-2 text-[15px] leading-normal text-kg-text-2">
                {faq.a}
                {faq.q.startsWith("Hoe werkt levering") ? (
                  <>
                    {" "}
                    <Link href="/staalaanvraag">Vraag een kleurstaal aan</Link>.
                  </>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-14 max-w-3xl">
        <BelgiumLeadForm />
      </div>
    </div>
  );
}
