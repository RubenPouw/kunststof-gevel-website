import Image from "next/image";
import Link from "next/link";

import { GoogleReviewInline } from "@/components/reviews/google-line";
import {
  archiveCards,
  caseSpecs,
  variantMetadata,
  type ArchiveCard,
} from "@/components/projects/variants/catalog";
import { MontagePanel } from "@/components/projects/variants/montage-panel";
import { PreviewBar } from "@/components/projects/variants/preview-bar";
import { site } from "@/lib/site";

export const metadata = variantMetadata("Projecten voorbeeld, offerte", "/projecten/variant-b");

const featuredSlugs = [
  "kerrafront-chalet",
  "vinyplus-quattro-uitbouw",
  "keralit-190mm-plafond-overkapping",
];

const steps = [
  {
    n: "01",
    title: "Opname",
    text: "U stuurt foto's van de huidige gevel, de maten en de gewenste kleur. Inmeten ter plaatse is geen belofte.",
  },
  {
    n: "02",
    title: "Offerte",
    text: "U ontvangt een offerte voor materiaal, en voor montage als u dat aanvinkt. Prijzen incl. btw. Wij doen ons best binnen 24 uur te reageren.",
  },
  {
    n: "03",
    title: "Montage",
    text: "Cavemen plaatst de bekleding. Zelf monteren blijft mogelijk. U zet het vinkje uit als u alleen materiaal wilt.",
  },
] as const;

export default function ProjectenVariantB() {
  const cards = archiveCards();
  const featured = featuredSlugs
    .map((slug) => cards.find((card) => card.slug === slug))
    .filter((card): card is ArchiveCard => Boolean(card));
  const rest = cards.filter((card) => !featuredSlugs.includes(card.slug));

  return (
    <div className="pb-24">
      <PreviewBar current="b" />
      <section className="container-kg pt-8 sm:pt-12">
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(340px,460px)] lg:gap-14">
          <div className="lg:col-start-1 lg:row-start-1">
            <p className="kicker">Montage door Cavemen</p>
            <h1 className="mt-3 max-w-xl text-[40px] leading-[1.02] font-bold tracking-[-0.045em] sm:text-[56px]">
              Vraag de montage aan bij het werk dat u ziet.
            </h1>
            <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-kg-text-2">
              Stuur de situatie door. Wij rekenen materiaal en montage door. De projecten hieronder komen uit het eigen
              archief.
            </p>
          </div>
          <MontagePanel
            idPrefix="variant-b"
            heading="Montage-offerte"
            className="lg:sticky lg:top-[calc(var(--kg-chrome)+16px)] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-h-[calc(100vh-var(--kg-chrome)-2rem)] lg:overflow-y-auto"
          />
          <div className="lg:col-start-1 lg:row-start-2">
            <ul className="grid gap-px border border-kg-lijn bg-kg-lijn sm:grid-cols-3">
              <li className="bg-white p-4">
                <p className="font-mono text-[13px] text-kg-text-2">Google</p>
                <div className="mt-2">
                  <GoogleReviewInline />
                </div>
              </li>
              <li className="bg-white p-4">
                <p className="font-mono text-[13px] text-kg-text-2">Jaren ervaring</p>
                <p className="mt-2 text-[16px] leading-snug font-medium">Nog niet vastgelegd</p>
              </li>
              <li className="bg-white p-4">
                <p className="font-mono text-[13px] text-kg-text-2">Showroom</p>
                <p className="mt-2 text-[16px] leading-snug font-medium">
                  <Link href="/showroom">Hedel, alleen op afspraak</Link>
                </p>
              </li>
            </ul>
            <p className="mt-5 text-[15px] text-kg-text-2">
              Liever bellen? <a href={site.phoneHref}>{site.phone}</a>
              {" of WhatsApp "}
              <a href={site.whatsapp}>{site.mobileDisplay}</a>.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-16 bg-kg-kalk sm:mt-20" aria-labelledby="stappen-titel">
        <div className="container-kg py-12 sm:py-16">
          <h2 id="stappen-titel">Zo werkt het</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3 md:gap-10">
            {steps.map((step) => (
              <li key={step.n}>
                <p className="font-mono text-[13px] text-kg-text-2">{step.n}</p>
                <h3 className="mt-2 text-[20px] font-medium tracking-[-0.02em]">{step.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-kg-text-2">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-kg pt-16 sm:pt-20" aria-labelledby="cases-titel">
        <div className="mb-8 flex items-baseline justify-between gap-4 border-b border-kg-navy pb-2.5">
          <h2 id="cases-titel">Uit het archief</h2>
          <p className="font-mono text-[13px] text-kg-text-2">m² en duur nog leeg</p>
        </div>
        <ul className="grid gap-12">
          {featured.map((card) => (
            <li key={card.slug}>
              <CaseStudy card={card} />
            </li>
          ))}
        </ul>
        {rest.length ? (
          <div className="mt-14">
            <h3 className="text-[17px] font-medium">Ook in het archief</h3>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              {rest.map((card) => (
                <li key={card.slug} className="border border-kg-lijn">
                  <Link href={card.href} className="grid grid-cols-[112px_minmax(0,1fr)] no-underline hover:no-underline">
                    <span className="relative block aspect-square bg-kg-kalk">
                      <Image
                        src={card.photos[0].src}
                        alt=""
                        fill
                        sizes="112px"
                        className="object-cover"
                        style={{ objectPosition: card.photos[0].position }}
                      />
                    </span>
                    <span className="flex flex-col justify-center px-4 py-3">
                      <span className="text-[15px] font-medium">{card.title}</span>
                      <span className="mt-1 font-mono text-[12px] text-kg-text-2">
                        {card.brand} · {card.color}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>
    </div>
  );
}

function CaseStudy({ card }: { card: ArchiveCard }) {
  const photo = card.photos[0];
  return (
    <article className="grid items-center gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-12">
      <Link href={card.href} className="block no-underline hover:no-underline">
        <span className="relative block aspect-[4/3] overflow-hidden bg-kg-kalk bevel-16">
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
            style={{ objectPosition: photo.position }}
          />
        </span>
      </Link>
      <div>
        <p className="font-mono text-[13px] text-kg-text-2">
          {card.brand} · {card.useLabel}
        </p>
        <h3 className="mt-2 text-[26px] leading-snug font-medium tracking-[-0.03em]">
          <Link href={card.href} className="text-inherit no-underline hover:underline">
            {card.rowTitle}
          </Link>
        </h3>
        <p className="mt-3 text-[16px] leading-relaxed text-kg-text-2">{card.rowText}</p>
        <dl className="mt-5 grid grid-cols-2 gap-px border border-kg-lijn bg-kg-lijn">
          {caseSpecs(card).map((spec) => (
            <div key={spec.label} className="bg-white px-3 py-3">
              <dt className="font-mono text-[12px] text-kg-text-2">{spec.label}</dt>
              <dd className={spec.missing ? "mt-1 text-[14px] text-kg-text-2" : "mt-1 text-[15px] font-medium"}>
                {spec.value}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-[15px]">
          <Link href={card.articleHref}>{card.articleLabel}</Link>
        </p>
      </div>
    </article>
  );
}
