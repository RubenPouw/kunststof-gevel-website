import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { BelgiumLeadForm } from "@/components/belgie/lead-form";
import { Bevel } from "@/components/brand/section-head";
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

const hero = {
  src: "/projecten/keralit-190mm-gevel-renovatie.webp",
  alt: "Gevel met Keralit panelen boven een bakstenen ondergevel",
};

const brands = [
  {
    href: "/keralit-gevelbekleding",
    label: "Keralit",
    text: "Stijf gevelpaneel met een fijne houtstructuur. U bestelt de planken per hele lengte.",
    src: "/projecten/keralit-190mm-plafond-overkapping.webp",
    alt: "Overkapping met Keralit 190 mm als plafond boven een terras in België",
    fit: "cover" as const,
  },
  {
    href: "/merken/vinyplus",
    label: "VinyPlus",
    text: "Volschuim bekleding met een geborstelde structuur.",
    src: "/projecten/vinyplus-quattro-uitbouw.webp",
    alt: "Uitbouw met VinyPlus Quattro in lichte houtlook, horizontaal geplaatst",
    fit: "cover" as const,
  },
  {
    href: "/zierer-steenstrips",
    label: "Zierer",
    text: "Steenstrips voor plint, aanbouw of latei. Een steenbeeld in kunststof, geen rabat.",
    src: "/staal/fillout/zierer-grof-1-antraciet.jpg",
    alt: "Zierer steenstrip in antraciet, wildverband",
    fit: "contain" as const,
  },
] as const;

const gallery = [
  {
    href: "/projecten/keralit-190mm-plafond-overkapping",
    src: "/projecten/keralit-190mm-plafond-detail.webp",
    alt: "Keralit 190 mm plafond in lichte houtlook, van dichtbij",
    caption: "Keralit, plafond",
  },
  {
    href: "/projecten/vinyplus-quattro-uitbouw",
    src: "/projecten/vinyplus-quattro-uitbouw-detail.webp",
    alt: "Detail van VinyPlus Quattro panelen in houtlook op een uitbouw",
    caption: "VinyPlus Quattro",
  },
  {
    href: "/projecten/vinyplus-turners-eiken-antraciet",
    src: "/projecten/vinyplus-turner-eiken-antraciet.webp",
    alt: "Woning met VinyPlus gevel in Turners eiken en een antraciet kader",
    caption: "VinyPlus, Turners eiken",
  },
  {
    href: "/projecten/vinyplus-rondkant-overstek-entree",
    src: "/projecten/vinyplus-rondkant-overstek-entree.webp",
    alt: "Overstek bij de entree in VinyPlus rondkantpaneel, Turners eiken shadow",
    caption: "VinyPlus, overstek",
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
      <header className="grid items-end gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div>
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
            U hoort binnen 24 uur van ons, met transport naar uw postcode.
          </p>
        </div>
        <Bevel size={24} className="relative h-[260px] bg-kg-kalk sm:h-[340px] lg:h-[420px]">
          <Image
            src={hero.src}
            alt={hero.alt}
            fill
            priority
            sizes="(min-width: 1024px) 46vw, 100vw"
            className="object-cover object-center"
          />
        </Bevel>
      </header>

      <ul className="mt-10 grid gap-3 sm:grid-cols-3">
        <Fact icon={<BoxIcon />} label="Materiaal" text="Levering in België op aanvraag" />
        <Fact icon={<LengthIcon />} label="6 meter" text="Speciaal lengtetransport" />
        <Fact icon={<ClockIcon />} label="24 uur" text="Vrijblijvende offerte" />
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
              <Link href={brand.href} className="kg-soft-card block h-full overflow-hidden no-underline hover:no-underline">
                <Bevel size={16} className="relative aspect-[4/3] bg-kg-kalk">
                  <Image
                    src={brand.src}
                    alt={brand.alt}
                    fill
                    sizes="(min-width: 1024px) 30vw, 100vw"
                    className={brand.fit === "contain" ? "object-contain p-4" : "object-cover"}
                  />
                </Bevel>
                <span className="block p-5">
                  <span className="block font-medium text-kg-navy">{brand.label}</span>
                  <span className="mt-2 block text-[15px] leading-normal text-kg-text-2">{brand.text}</span>
                  <span className="mt-4 block text-[14px] font-medium text-kg-navy">Bekijk {brand.label}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 max-w-2xl text-[15px] text-[var(--color-text-soft)]">
          In hetzelfde assortiment vindt u ook <Link href="/merken/kerrafront">Kerrafront</Link> en{" "}
          <Link href="/merken/profex">Profex</Link>. Ook die prijzen staan per hele lengte, inclusief 21% btw.
        </p>
      </section>

      <section className="mt-14" aria-labelledby="projecten-titel">
        <h2 id="projecten-titel">Projectfoto&apos;s</h2>
        <p className="mt-3 max-w-2xl text-[var(--color-text-soft)]">
          Keralit en VinyPlus op gevel, plafond en overstek. De foto&apos;s komen uit uitgevoerde projecten.
        </p>
        <ul className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {gallery.map((photo) => (
            <li key={photo.src}>
              <Link href={photo.href} className="block text-inherit no-underline hover:no-underline">
                <Bevel size={16} className="relative aspect-[4/3] bg-kg-kalk">
                  <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 22vw, 50vw" className="object-cover" />
                </Bevel>
                <span className="mt-2 block font-mono text-[13px] text-kg-text-2">{photo.caption}</span>
              </Link>
            </li>
          ))}
        </ul>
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

function Fact({ icon, label, text }: { icon: ReactNode; label: string; text: string }) {
  return (
    <li className="kg-soft-card flex gap-3 p-4">
      <span className="mt-0.5 text-kg-navy">{icon}</span>
      <span>
        <span className="block font-mono text-[13px] text-kg-text-2">{label}</span>
        <span className="mt-1 block font-medium text-kg-navy">{text}</span>
      </span>
    </li>
  );
}

function BoxIcon() {
  return (
    <svg viewBox="0 0 48 48" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="miter" aria-hidden>
      <path d="M8 16 24 8l16 8v16L24 40 8 32Z" />
      <path d="M8 16l16 8 16-8M24 24v16" />
    </svg>
  );
}

function LengthIcon() {
  return (
    <svg viewBox="0 0 48 48" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="miter" aria-hidden>
      <path d="M6 34h36M10 34v-6M18 34v-10M26 34v-6M34 34v-10M42 34v-6" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 48 48" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="miter" aria-hidden>
      <circle cx="24" cy="24" r="14" />
      <path d="M24 16v9l6 4" />
    </svg>
  );
}
